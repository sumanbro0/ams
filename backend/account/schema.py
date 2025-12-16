from ninja import Schema,FilterSchema,Field
from .models import AccountTypeChoices
from datetime import datetime
# Schemas
class AccountSchema(Schema):
    id: int
    name: str
    number: str
    account_type: AccountTypeChoices
    category: str
    balance: float
    opening_balance: float
    is_active: bool

class AccountCreateSchema(Schema):
    name: str
    number: str
    account_type: AccountTypeChoices
    category: str
    opening_balance: float
    is_active: bool

class AccountSelectSchema(Schema):
    id: int
    name: str


class AccountReadSchema(AccountSchema):
    created_at: datetime | None = None
    updated_at: datetime | None = None

    class Config:
        from_attributes = True

class AccountUpdateSchema(Schema):
    name: str | None = None
    number: str | None = None
    account_type: AccountTypeChoices | None = None
    category: str | None = None
    opening_balance: float | None = None
    is_active: bool | None = None
    
class AccountsFilter(FilterSchema):
    name: str | None = Field(None, q='name__icontains')
    account_type: AccountTypeChoices | None = None
    is_active: bool | None = None


class AccountSummarySchema(Schema):
    total_assets: float
    total_liabilities: float
    total_income: float
    total_expenses: float