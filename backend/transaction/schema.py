from uuid import UUID
from ninja import Schema,FilterSchema,UploadedFile
from .models import PaymentMethod,TransactionStatus,TransactionType,Transaction
from datetime import date,datetime
from typing import Optional
from django.db.models import Q
from django.db.models.query import QuerySet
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
    def resolve_receipt(self,context):
        request=context.get("request")
        if not request:
            return None
        if self.receipt:
            return request.build_absolute_uri(self.receipt.url)
        return None



class TransactionWriteSchema(Schema):
    amount: float
    transaction_type: TransactionType
    category: str
    description: str
    account: str
    voucher_number: str
    status: TransactionStatus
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
            queryset = queryset.filter(Q(name__icontains=self.query) | Q(description__icontains=self.query) | Q(category__icontains=self.query))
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