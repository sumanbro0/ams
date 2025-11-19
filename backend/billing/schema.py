from typing import Optional
from ninja import Schema
from datetime import date,datetime
from .models import BillStatus
from django.db.models import Q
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