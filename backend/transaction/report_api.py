from datetime import date, timedelta
from django.db.models import Sum, Avg, Case, When, FloatField, F, Count, Q
from django.db.models.functions import TruncMonth
from django.core.cache import cache
from ninja import Router
from ninja.errors import HttpError
from account.models import Account
from schemas import SuccessSchema, ForbiddenSchema
from .schema import (
    First_row_stats,
    IncomeStatement,
    CashFlowChartData,
    CashFlowSummarySchema,
    AccountTransactionSummarySchema,
    TransactionStatusCountSchema,
    PaymentMethodCountSchema,
    CategoryBreakdownSchema,
    KeyMetricsSchema,
    TrendSchema,
    FinancialsSchema,
    AnalyticsSchema,
    InsightsSchema,
)
from .models import TransactionType, Transaction, TransactionStatus
from .views import (
    get_first_row_stats,
    get_income_statements,
    get_cash_flow_summary,
    get_key_metrics,
)
from utils.auth import check_permission,JWTAuth


router = Router(auth=JWTAuth(), tags=["Transactions"])


def get_cache_ttl(date_to: date) -> int:
    if date_to < date.today():
        return 1800
    return 300


def get_period_transactions(date_from: date, date_to: date):
    return Transaction.objects.select_related("account").filter(
        date__gte=date_from,
        date__lte=date_to
    )


def get_all_transactions_up_to(date_to: date):
    return Transaction.objects.select_related("account").filter(
        date__lte=date_to
    )


@router.get("/summary", response={200: SuccessSchema[First_row_stats | None], 403: ForbiddenSchema}, operation_id="get_report_summary")
def get_report_summary(request, date_from: date, date_to: date):
    permission_check = check_permission(request.user, 'transaction.view_report')
    if permission_check:
        return permission_check
    
    try:
        cache_key = f"report_summary_{date_from}_{date_to}"
        cached_summary = cache.get(cache_key)
        if cached_summary:
            return 200, SuccessSchema(detail="Summary retrieved from cache", data=cached_summary)
        
        period_length = (date_to - date_from).days + 1
        past_date_to = date_from - timedelta(days=1)
        past_date_from = past_date_to - timedelta(days=period_length - 1)
        
        transactions = get_all_transactions_up_to(date_to)
        period_transactions = get_period_transactions(date_from, date_to)
        
        if not period_transactions.exists():
            return 200, SuccessSchema(detail="No transactions found for the specified period", data=None)
        
        period_stats = period_transactions.aggregate(
            total_amount=Sum("amount"),
            total_income=Sum("amount", filter=Q(transaction_type=TransactionType.DEPOSIT)),
            total_expense=Sum("amount", filter=Q(transaction_type=TransactionType.WITHDRAW)),
            avg_value=Avg('amount'),
        )
        
        total_transactions = period_transactions.count()
        
        summary_data = get_first_row_stats(
            transactions,
            period_transactions,
            past_date_from,
            past_date_to,
            period_stats=period_stats,
            total_transactions=total_transactions
        )
        
        cache.set(cache_key, summary_data, timeout=get_cache_ttl(date_to))
        return 200, SuccessSchema(detail="Summary generated successfully", data=summary_data)
    except Exception as e:
        from ninja.errors import HttpError
        raise HttpError(400, f"Summary generation failed: {str(e)}")


@router.get("/financials", response={200: SuccessSchema[FinancialsSchema | None], 403: ForbiddenSchema}, operation_id="get_report_financials")
def get_report_financials(request, date_from: date, date_to: date):
    permission_check = check_permission(request.user, 'transaction.view_report')
    if permission_check:
        return permission_check
    
    try:
        cache_key = f"report_financials_{date_from}_{date_to}"
        cached_financials = cache.get(cache_key)
        if cached_financials:
            return 200, SuccessSchema(detail="Financials retrieved from cache", data=cached_financials)
        
        transactions = get_all_transactions_up_to(date_to)
        period_transactions = get_period_transactions(date_from, date_to)
        
        if not period_transactions.exists():
            return 200, SuccessSchema(detail="No transactions found for the specified period", data=None)
        
        revenue_data = period_transactions.filter(transaction_type=TransactionType.DEPOSIT).values('category').annotate(total_amount=Sum('amount'))
        expense_data = period_transactions.filter(transaction_type=TransactionType.WITHDRAW).values('category').annotate(total_amount=Sum('amount'))
        
        balances = transactions.aggregate(
            starting_balance=Sum(
                Case(
                    When(date__lt=date_from, transaction_type=TransactionType.DEPOSIT, then='amount'),
                    When(date__lt=date_from, transaction_type=TransactionType.WITHDRAW, then=F('amount') * -1),
                    default=0,
                    output_field=FloatField()
                )
            ),
            ending_balance=Sum(
                Case(
                    When(date__lte=date_to, transaction_type=TransactionType.DEPOSIT, then='amount'),
                    When(date__lte=date_to, transaction_type=TransactionType.WITHDRAW, then=F('amount') * -1),
                    default=0,
                    output_field=FloatField()
                )
            ),
            total_deposits=Sum(
                'amount',
                filter=Q(date__gte=date_from, date__lte=date_to, transaction_type=TransactionType.DEPOSIT)
            ),
            total_withdrawals=Sum(
                'amount',
                filter=Q(date__gte=date_from, date__lte=date_to, transaction_type=TransactionType.WITHDRAW)
            ),
        )
        
        periodly_data = period_transactions.order_by('date')
        
        income_statement = get_income_statements(period_transactions, revenue_data, expense_data)
        
        cash_flow_summary = get_cash_flow_summary(
            transactions,
            date_from,
            date_to,
            balances=balances,
            periodly_data=periodly_data
        )
        
        accounts_with_transactions = Account.objects.filter(
            transaction__date__gte=date_from,
            transaction__date__lte=date_to
        ).distinct()
        
        account_summaries = []
        for acc in accounts_with_transactions:
            total_trans = period_transactions.filter(account=acc).count()
            account_summaries.append(AccountTransactionSummarySchema(
                account_id=str(acc.id),
                account_name=acc.name,
                balance=float(acc.balance),
                total_transactions=total_trans
            ))
        
        financials_data = {
            'income_statement': income_statement,
            'cash_flow_summary': cash_flow_summary,
            'account_summaries': account_summaries
        }
        
        cache.set(cache_key, financials_data, timeout=get_cache_ttl(date_to))
        return 200, SuccessSchema(detail="Financials generated successfully", data=financials_data)
    except Exception as e:
        raise HttpError(400, f"Financials generation failed: {str(e)}")


@router.get("/analytics", response={200: SuccessSchema[AnalyticsSchema | None], 403: ForbiddenSchema}, operation_id="get_report_analytics")
def get_report_analytics(request, date_from: date, date_to: date):
    permission_check = check_permission(request.user, 'transaction.view_report')
    if permission_check:
        return permission_check
    
    try:
        cache_key = f"report_analytics_{date_from}_{date_to}"
        cached_analytics = cache.get(cache_key)
        if cached_analytics:
            return 200, SuccessSchema(detail="Analytics retrieved from cache", data=cached_analytics)
        
        period_transactions = get_period_transactions(date_from, date_to)
        
        if not period_transactions.exists():
            return 200, SuccessSchema(detail="No transactions found for the specified period", data=None)
        
        status_counts = period_transactions.values('status').annotate(count=Count('status'))
        status_breakdown = [TransactionStatusCountSchema(status=s['status'], count=s['count']) for s in status_counts]
        
        payment_method_counts = period_transactions.values('payment_method').annotate(count=Count('payment_method'))
        payment_breakdown = [PaymentMethodCountSchema(payment_method=p['payment_method'], count=p['count']) for p in payment_method_counts]
        
        six_months_ago = date_to - timedelta(days=180)
        trends_transactions = Transaction.objects.filter(date__gte=six_months_ago, date__lte=date_to)
        
        trends_data = trends_transactions.annotate(
            month=TruncMonth('date')
        ).values('month').annotate(
            total_deposit=Sum(
                'amount',
                filter=Q(transaction_type=TransactionType.DEPOSIT),
                default=0
            ),  
            total_withdraw=Sum(
                'amount',
                filter=Q(transaction_type=TransactionType.WITHDRAW),
                default=0
            )
        ).order_by('month')
        
        trends = [TrendSchema(
            month=t['month'].strftime('%Y-%m'),
            deposits=float(t['total_deposit']),
            withdrawals=float(t['total_withdraw'])
        ) for t in trends_data]
        
        analytics_data = {
            'trends': trends,
            'transaction_status_counts': status_breakdown,
            'payment_method_counts': payment_breakdown
        }
        
        cache.set(cache_key, analytics_data, timeout=3600)
        return 200, SuccessSchema(detail="Analytics generated successfully", data=analytics_data)
    except Exception as e:
        raise HttpError(400, f"Analytics generation failed: {str(e)}")


@router.get("/insights", response={200: SuccessSchema[InsightsSchema | None], 403: ForbiddenSchema}, operation_id="get_report_insights")
def get_report_insights(request, date_from: date, date_to: date):
    permission_check = check_permission(request.user, 'transaction.view_report')
    if permission_check:
        return permission_check
    
    try:
        cache_key = f"report_insights_{date_from}_{date_to}"
        cached_insights = cache.get(cache_key)
        if cached_insights:
            return 200, SuccessSchema(detail="Insights retrieved from cache", data=cached_insights)
        
        period_transactions = get_period_transactions(date_from, date_to)
        
        if not period_transactions.exists():
            return 200, SuccessSchema(detail="No transactions found for the specified period", data=None)
        
        key_metrices = period_transactions.aggregate(
            total_amount=Sum("amount"),
            total_income=Sum("amount", filter=Q(transaction_type=TransactionType.DEPOSIT)),
            total_expense=Sum("amount", filter=Q(transaction_type=TransactionType.WITHDRAW)),
            avg_value=Avg('amount'),
            failed_transactions_count=Count('id', filter=Q(status=TransactionStatus.FAILED)),
        )
        
        most_used_payment_method = period_transactions.values('payment_method').annotate(
            usage_count=Count('payment_method')
        ).order_by('-usage_count').first()
        
        top_spending_categories = period_transactions.filter(
            transaction_type=TransactionType.WITHDRAW
        ).values('category').annotate(
            total_spent=Sum('amount')
        ).order_by('-total_spent')
        
        key_metrics, top_spending_categories_list = get_key_metrics(
            period_transactions,
            key_metrices=key_metrices,
            most_used_payment_method=most_used_payment_method,
            top_spending_categories=top_spending_categories
        )
        
        insights_data = {
            'key_metrics': key_metrics,
            'top_spending_categories': top_spending_categories_list
        }
        
        cache.set(cache_key, insights_data, timeout=get_cache_ttl(date_to))
        return 200, SuccessSchema(detail="Insights generated successfully", data=insights_data)
    except Exception as e:
        raise HttpError(400, f"Insights generation failed: {str(e)}")
