from django.shortcuts import render
from django.db.models import QuerySet, Sum, Avg, Case, When, FloatField,F,Count, Q
from django.db.models.functions import TruncMonth
from datetime import date, timedelta
from .schema import First_row_stats,IncomeStatement,CashFlowChartData,CashFlowSummarySchema,KeyMetricsSchema,PaymentMethodCountSchema,CategoryBreakdownSchema,TrendSchema
from .models import TransactionType,Transaction,TransactionStatus

# Create your views here.
def get_first_row_stats(
    transactions: QuerySet[Transaction],
    period_transactions: QuerySet[Transaction],
    past_date_from: date, 
    past_date_to: date,
    period_stats: dict = None,
    total_transactions: int = None
) -> First_row_stats:

    if period_stats is None:
        period_stats = period_transactions.aggregate(
            total_amount=Sum("amount"),
            total_income=Sum("amount", filter=Q(transaction_type=TransactionType.DEPOSIT)),
            total_expense=Sum("amount", filter=Q(transaction_type=TransactionType.WITHDRAW)),
        )
    
    if total_transactions is None:
        total_transactions = period_transactions.count()
    
    total_expense = period_stats["total_expense"] or 0
    total_income= period_stats["total_income"] or 0

    net_profit = total_income - total_expense

    past_total = transactions.filter(date__gte=past_date_from, date__lte=past_date_to).aggregate(
        total_income=Sum("amount", filter=Q(transaction_type=TransactionType.DEPOSIT)),
        total_expense=Sum("amount", filter=Q(transaction_type=TransactionType.WITHDRAW)),
        total_transactions=Count("id"),
        )
    past_total_income = past_total["total_income"] or 0
    past_total_expense = past_total["total_expense"] or 0
    past_total_transactions = past_total["total_transactions"] or 0

    past_net_profit = past_total_income - past_total_expense


    return First_row_stats(
        total_income=total_income,
        total_expense=total_expense,
        net_profit=net_profit,
        transactions_count=total_transactions,
        past_total_income=past_total_income,
        past_total_expense=past_total_expense,
        past_net_profit=past_net_profit,
        past_transactions_count=past_total_transactions,
    )

def get_income_statements(
    period_transactions: QuerySet[Transaction],
    revenue_data: list = None,
    expense_data: list = None
) -> IncomeStatement:
    
    if revenue_data is None:
        revenue_data = period_transactions.filter(transaction_type=TransactionType.DEPOSIT).values('category').annotate(total_amount=Sum('amount'))
    
    if expense_data is None:
        expense_data = period_transactions.filter(transaction_type=TransactionType.WITHDRAW).values('category').annotate(total_amount=Sum('amount'))

    net_revenue = sum([r["total_amount"] for r in revenue_data])
    net_expense = sum([r["total_amount"] for r in expense_data])

    return IncomeStatement(
        revenue=list(revenue_data),
        expense=list(expense_data),
        net_income=net_revenue - net_expense
    )
def get_cash_flow_summary(
    transactions: QuerySet[Transaction],
    date_from: date,
    date_to: date,
    balances: dict = None,
    periodly_data: list[Transaction] = None
) -> CashFlowSummarySchema:
    
    if balances is None:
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
    
    if periodly_data is None:
        periodly_data = transactions.filter(date__gte=date_from, date__lte=date_to)
    
    starting_balance = balances['starting_balance'] or 0
    ending_balance = balances['ending_balance'] or 0
    total_deposits = balances['total_deposits'] or 0
    total_withdrawals = balances['total_withdrawals'] or 0

    chart_data = [CashFlowChartData(date=t.date, balance=t.amount) for t in periodly_data]

    return CashFlowSummarySchema(
        starting_balance=starting_balance,
        ending_balance=ending_balance,
        total_deposits=total_deposits,
        total_withdrawals=total_withdrawals,
        chart_data=chart_data
    )

def get_key_metrics(
    period_transactions: QuerySet[Transaction],
    key_metrices: dict = None,
    most_used_payment_method: dict = None,
    top_spending_categories: list = None
) -> tuple[KeyMetricsSchema, list[CategoryBreakdownSchema]]:
    
    if key_metrices is None:
        key_metrices = period_transactions.aggregate(
            avg_value=Avg('amount'),
            failed_transactions_count=Count('id', filter=Q(status=TransactionStatus.FAILED)),
        )
    
    if most_used_payment_method is None:
        most_used_payment_method = period_transactions.values('payment_method').annotate(
            usage_count=Count('payment_method')
        ).order_by('-usage_count').first()
    
    if top_spending_categories is None:
        top_spending_categories = period_transactions.filter(
            transaction_type=TransactionType.WITHDRAW
        ).values('category').annotate(
            total_spent=Sum('amount')
        ).order_by('-total_spent')
    
    top_spending_category = top_spending_categories[0] if top_spending_categories else None

    # Handle None cases


    return KeyMetricsSchema(
        avg_transaction_size=key_metrices['avg_value'] or 0,
        failed_transactions=key_metrices['failed_transactions_count'] or 0,
        most_used_payment_method=PaymentMethodCountSchema(
            payment_method=most_used_payment_method['payment_method'] if most_used_payment_method else '', 
            count=most_used_payment_method['usage_count'] if most_used_payment_method else 0
        ),
        top_spending_category=CategoryBreakdownSchema(
            category=top_spending_category['category'] if top_spending_category else '', 
            total_amount=top_spending_category['total_spent'] if top_spending_category else 0
        )
    ), [CategoryBreakdownSchema(
        category=cat['category'], 
        total_amount=cat['total_spent']
    ) for cat in top_spending_categories]

def get_last_6_months_trends(
    transactions: QuerySet[Transaction],
    date_to: date
) -> list[TrendSchema]:
    trends_last_6_months = transactions.annotate(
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

    return [TrendSchema(
        month=t['month'].strftime('%Y-%m'),  # Format as string
        deposits=float(t['total_deposit']),  # Match schema field name
        withdrawals=float(t['total_withdraw'])  # Match schema field name
    ) for t in trends_last_6_months]
