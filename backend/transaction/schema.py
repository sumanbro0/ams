from uuid import UUID
from ninja import Schema,FilterSchema,UploadedFile
from .models import PaymentMethod,TransactionStatus,TransactionType,Transaction
from datetime import date,datetime
from typing import Optional
from django.db.models import Q
from django.db.models.query import QuerySet
from security.models import Role


class SimpleTransactionUserProfileSchema(Schema):
    role: Optional[Role]= None

class SimpleTransactionUserSchema(Schema):
    id: int
    username: str
    first_name: str
    last_name: str
    email: str
    userprofile: Optional[SimpleTransactionUserProfileSchema]= None
# Schemas
class RelatedAccountRead(Schema):
    id: int
    name: str


class TransactionReadSchema(Schema):
    id: UUID
    amount: float
    transaction_type: TransactionType
    category: str
    description: str
    account: RelatedAccountRead
    voucher_number: str
    status: TransactionStatus
    receipt: Optional[str]=None
    payment_method: PaymentMethod
    date: date
    created_at: datetime
    updated_at: datetime
    
    @staticmethod
    def resolve_receipt(obj,context):
        request=context.get("request")
        if not request:
            return None
        if obj.receipt:
            return request.build_absolute_uri(obj.receipt.url)
        return None
    
class ApproveableTransactionReadSchema(TransactionReadSchema):
    approval_info: Optional['TransactionApproveInfoReadSchema']= None
    created_by: Optional[SimpleTransactionUserSchema]= None

    class Config:
        from_attributes = True

class TransactionWriteSchema(Schema):
    amount: float
    transaction_type: TransactionType
    category: str
    description: str
    account: str
    voucher_number: str
    payment_method: PaymentMethod
    date: date


class TransactionUpdateSchema(Schema):
    amount: Optional[float] = None
    transaction_type: Optional[TransactionType] = None
    category: Optional[str] = None
    description: Optional[str] = None
    account: Optional[str] = None
    voucher_number: Optional[str] = None
    status: Optional[TransactionStatus] = None
    payment_method: Optional[PaymentMethod] = None
    date: Optional[str] = None

class TransactionFilter(FilterSchema):
    query: Optional[str] = None
    transaction_type: Optional[TransactionType] = None
    method: Optional[PaymentMethod] = None
    date_from: Optional[date] = None
    date_to: Optional[date] = None

    def filter(self,queryset:QuerySet[Transaction]):
        if self.query:
            queryset = queryset.filter(Q(account__name__icontains=self.query) | Q(description__icontains=self.query) | Q(category__icontains=self.query) | Q(voucher_number__icontains=self.query))
        if self.transaction_type:
            queryset = queryset.filter(transaction_type=self.transaction_type)
        if self.method:
            queryset = queryset.filter(payment_method=self.method)
        if self.date_from:
            queryset = queryset.filter(date__gte=self.date_from)
        if self.date_to:
            queryset = queryset.filter(date__lte=self.date_to)
        return queryset


class TransactionSelectListSchema(Schema):
    id: UUID
    category: str
    description: str


class TransactionApproveInfoReadSchema(Schema):
    id: UUID
    is_approved: bool
    reviewed_by: Optional[SimpleTransactionUserSchema]= None
    reviewed_at: datetime
    remarks: Optional[str]= None

    class Config:
        from_attributes = True


class TransactionApproveSchema(Schema):
    is_approved: bool
    remarks: Optional[str]= None

class CategoryBreakdownSchema(Schema):
    category: str
    total_amount: float

    class Config:
        from_attributes = True

class IncomeStatement(Schema):
    revenue:list[CategoryBreakdownSchema]
    expense:list[CategoryBreakdownSchema]
    net_income: float

    class Config:
        from_attributes = True

class CashFlowChartData(Schema):
    date: date
    balance: float

class CashFlowSummarySchema(Schema):
    starting_balance: float
    ending_balance: float
    total_deposits: float
    total_withdrawals: float
    chart_data: list[CashFlowChartData]


    class Config:
        from_attributes = True


class AccountTransactionSummarySchema(Schema):
    account_id: str
    account_name: str
    total_transactions: int
    balance: float


    class Config:
        from_attributes = True

class TransactionStatusCountSchema(Schema):
    status: TransactionStatus
    count: int

    class Config:
        from_attributes = True

class PaymentMethodCountSchema(Schema):
    payment_method: PaymentMethod
    count: int

    class Config:
        from_attributes = True  


class KeyMetricsSchema(Schema):
    avg_transaction_size: float
    failed_transactions: int
    most_used_payment_method: PaymentMethodCountSchema
    top_spending_category: CategoryBreakdownSchema

    class Config:
        from_attributes = True

class TrendSchema(Schema):
    month:str
    deposits: float
    withdrawals: float
    
    class Config:
        from_attributes = True

class First_row_stats(Schema):
    total_income: float
    total_expense: float
    net_profit: float
    transactions_count: int

    past_total_income: float
    past_total_expense: float
    past_net_profit: float
    past_transactions_count: int

    class Config:
        from_attributes = True

class ReportSchema(Schema):
    first_row_stats: Optional[First_row_stats]= None
    income_statement: Optional[IncomeStatement]= None
    cash_flow_summary: Optional[CashFlowSummarySchema]= None
    account_summaries: list[AccountTransactionSummarySchema] = []
    transaction_status_counts: list[TransactionStatusCountSchema] = [] 
    top_spending_categories: list[CategoryBreakdownSchema] = []
    payment_method_counts: list[PaymentMethodCountSchema] = []
    status_breakdown: list[TransactionStatusCountSchema] = []
    trends: list[TrendSchema] = []
    key_metrics: Optional[KeyMetricsSchema] = None
    date_from: date
    date_to: date

    class Config:
        from_attributes = True

# New schemas for parallel endpoints
class FinancialsSchema(Schema):
    income_statement: Optional[IncomeStatement] = None
    cash_flow_summary: Optional[CashFlowSummarySchema] = None
    account_summaries: list[AccountTransactionSummarySchema] = []

    class Config:
        from_attributes = True

class AnalyticsSchema(Schema):
    trends: list[TrendSchema] = []
    transaction_status_counts: list[TransactionStatusCountSchema] = []
    payment_method_counts: list[PaymentMethodCountSchema] = []

    class Config:
        from_attributes = True

class InsightsSchema(Schema):
    key_metrics: Optional[KeyMetricsSchema] = None
    top_spending_categories: list[CategoryBreakdownSchema] = []

    class Config:
        from_attributes = True