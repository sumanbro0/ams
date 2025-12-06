from django.shortcuts import render
from django.db.models import QuerySet, Sum, Avg, Case, When, FloatField,F,Count, Q
from django.db.models.functions import TruncMonth
from datetime import date, timedelta
from .schema import First_row_stats,IncomeStatement,CashFlowChartData,CashFlowSummarySchema,KeyMetricsSchema,PaymentMethodCountSchema,CategoryBreakdownSchema,TrendSchema
from .models import TransactionType,Transaction,TransactionStatus

# Create your views here.
def get_first_row_stats(
    transactions: QuerySet[Transaction],
    period_revenue_transactions: QuerySet[Transaction],
    period_expense_transactions: QuerySet[Transaction],
    past_date_from: date, past_date_to: date
) -> First_row_stats:

    total_income = period_revenue_transactions.aggregate(total_amount=Sum("amount"))["total_amount"] or 0
    total_expense = period_expense_transactions.aggregate(total_amount=Sum("amount"))["total_amount"] or 0
    
    total_transactions = period_revenue_transactions.count()

    net_profit = total_income - total_expense

    past_total_income = transactions.filter(
        transaction_type=TransactionType.DEPOSIT,
        date__gte=past_date_from,
        date__lte=past_date_to
    ).aggregate(total_amount=Sum("amount"))["total_amount"] or 0

    past_total_expense = transactions.filter(
        transaction_type=TransactionType.WITHDRAW,
        date__gte=past_date_from,
        date__lte=past_date_to
    ).aggregate(total_amount=Sum("amount"))["total_amount"] or 0

    past_net_profit = past_total_income - past_total_expense
    past_total_transactions = transactions.filter(
        date__gte=past_date_from,
        date__lte=past_date_to
    ).count()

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
    period_revenue_transactions: QuerySet[Transaction],
    period_expense_transactions: QuerySet[Transaction]
) -> IncomeStatement:
    
    revenue_data = period_revenue_transactions.values('category').annotate(total_amount=Sum('amount'))
    expense_data = period_expense_transactions.values('category').annotate(total_amount=Sum('amount'))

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
    date_to: date
) -> CashFlowSummarySchema:
    
    starting_balance = transactions.filter(
        date__lt=date_from
    ).aggregate(balance=Sum(
        Case(
            When(transaction_type=TransactionType.DEPOSIT, then='amount'),
            When(transaction_type=TransactionType.WITHDRAW, then=F('amount') * -1),
            default=0,
            output_field=FloatField()
        )
    ))['balance'] or 0

    ending_balance = transactions.filter(
        date__lte=date_to
    ).aggregate(balance=Sum(
        Case(
            When(transaction_type=TransactionType.DEPOSIT, then='amount'),
            When(transaction_type=TransactionType.WITHDRAW, then=F('amount') * -1),
            default=0,
            output_field=FloatField()
        )
    ))['balance'] or 0

    total_deposits = transactions.filter(
        transaction_type=TransactionType.DEPOSIT,
        date__gte=date_from,
        date__lte=date_to
    ).aggregate(total=Sum('amount'))['total'] or 0

    total_withdrawals = transactions.filter(
        transaction_type=TransactionType.WITHDRAW,
        date__gte=date_from,
        date__lte=date_to
    ).aggregate(total=Sum('amount'))['total'] or 0

    periodly_data = transactions.filter(
        date__gte=date_from,
        date__lte=date_to
    )

    chart_data = [CashFlowChartData(date=t.date, balance=t.amount) for t in periodly_data.order_by('date')]

    return CashFlowSummarySchema(
        starting_balance=starting_balance,
        ending_balance=ending_balance,
        total_deposits=total_deposits,
        total_withdrawals=total_withdrawals,
        chart_data=chart_data
    )

def get_key_metrics(period_transactions: QuerySet[Transaction]) -> tuple[KeyMetricsSchema, list[CategoryBreakdownSchema]]:
    avg_transaction_value = period_transactions.aggregate(avg_value=Avg('amount'))['avg_value'] or 0
    failed_transactions_count = period_transactions.filter(
        status=TransactionStatus.FAILED
    ).count()
    most_used_payment_method = period_transactions.values('payment_method').annotate(
        usage_count=Count('payment_method')
    ).order_by('-usage_count').first()
    top_spending_categories = period_transactions.filter(
        transaction_type=TransactionType.WITHDRAW
    ).values('category').annotate(
        total_spent=Sum('amount')
    ).order_by('-total_spent')
    top_spending_category = top_spending_categories.first()

    # Handle None cases


    return KeyMetricsSchema(
        avg_transaction_size=avg_transaction_value,
        failed_transactions=failed_transactions_count,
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