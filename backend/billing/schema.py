from typing import List,Optional
from ninja import Schema,ModelSchema
from datetime import date,datetime

from security.schema import UserSchema
from .models import BillStatus,InvoiceStatus
from django.db.models import Q
from decimal import Decimal



# Schemas
class BillSummarySchema(Schema):
    total_unpaid: Optional[float] = 0.0 
    overdue_bills: Optional[int]=0
    due_this_week: Optional[int]=0
    monthly_average: Optional[float]=0.0
    

class PaymentDetailsInputSchema(Schema):
    transaction: str
    note: str | None = None


class PaymentDetailsSchema(Schema):
    transaction: str
    note: str | None = None

    @staticmethod
    def resolve_transaction(obj):
        return str(obj.transaction.id)
    




class BillSchema(Schema):
    id: int
    bill_number: str
    vendor_name: str
    amount: float
    due_date: date
    issue_date: date
    status: BillStatus
    note: str | None = None
    created_at: datetime
    updated_at: datetime


class BillCreateSchema(Schema):
    bill_number: str
    vendor_name: str
    amount: float
    due_date: date
    issue_date: date
    status: BillStatus
    note: str | None = None

class BillUpdateSchema(Schema):
    bill_number: str | None = None
    vendor_name: str | None = None
    amount: float | None = None
    due_date: date | None = None
    issue_date: date | None = None
    status: BillStatus | None = None
    note: str | None = None

class BillFilter(Schema):
    query: str | None = None
    status: BillStatus | None = None


    def filter(self,qs):
        if self.query:
            qs=qs.filter(Q(bill_number__icontains=self.query) | Q(vendor_name__icontains=self.query))
        if self.status:
            qs=qs.filter(status=self.status)
        return qs


class InvoiceItemSchema(Schema):
    description: str
    quantity: int
    rate: Decimal
    amount: Decimal


class InvoiceFilter(Schema):
    query: Optional[str] = None
    status: Optional[InvoiceStatus] = None

    def filter(self, qs):
        if self.query:
            qs = qs.filter(Q(invoice_number__icontains=self.query) | Q(customer_name__icontains=self.query))
        if self.status:
            qs = qs.filter(status=self.status)
        return qs

class InvoiceItemInput(Schema):
    description: str
    quantity: int
    rate: Decimal
    
    @property
    def amount(self):
        return self.quantity * self.rate
    
class InvoiceReminderInfo(Schema):
    message: Optional[str] = None

class InvoiceReminderOutSchema(Schema):
    id: int
    invoice_id: int
    sent_to: str
    message: str
    sent_at: datetime
    sent_by: Optional[UserSchema] = None

    class Config:
        from_attributes = True

class InvoiceCreateSchema(Schema):
    invoice_number: str
    customer_name: str
    email: Optional[str] = None
    issue_date: date
    due_date: date
    items: List[InvoiceItemInput]
    tax_rate: Decimal
    discount: Decimal = Decimal('0')
    note: Optional[str] = None

class InvoiceUpdateSchema(Schema):
    customer_name: Optional[str] = None
    email: Optional[str] = None
    issue_date: Optional[date] = None
    due_date: Optional[date] = None
    items: Optional[List[InvoiceItemInput]] = None
    tax_rate: Optional[Decimal] = None
    discount: Optional[Decimal] = None
    status: Optional[str] = None
    note: Optional[str] = None

class InvoiceOutSchema(Schema):
    id: int
    invoice_number: str
    customer_name: str
    email: Optional[str] = None
    issue_date: date
    due_date: date
    items: List[InvoiceItemSchema]
    subtotal: Decimal
    tax_rate: Decimal
    tax_amount: Decimal
    discount: Decimal
    total: Decimal
    status: InvoiceStatus
    note: Optional[str]
    is_overdue: bool
    created_at: datetime
    updated_at: datetime

    @staticmethod
    def resolve_items(obj):
        return obj.invoice_items
    
    @staticmethod
    def resolve_subtotal(obj):
        items = obj.invoice_items if isinstance(obj.invoice_items, list) else []
        return sum(Decimal(str(item.get('amount', 0))) for item in items)
    
    @staticmethod
    def resolve_tax_amount(obj):
        items = obj.invoice_items if isinstance(obj.invoice_items, list) else []
        subtotal = sum(Decimal(str(item.get('amount', 0))) for item in items)
        return (subtotal * obj.tax_rate) / 100
    
    @staticmethod
    def resolve_total(obj):
        return obj.total_amount
    
    class Config:
        from_attributes = True