from ninja import Router,Query
from ninja.errors import HttpError
from ninja.pagination import paginate,PageNumberPagination
from schemas import ErrorSchema,SuccessSchema,IdSchema
from .schema import AccountSchema,AccountReadSchema,AccountUpdateSchema, AccountsFilter,AccountSummarySchema,AccountSelectSchema
from .models import Account,AccountTypeChoices
from utils.auth import JWTAuth
from django.db import models


router = Router(auth=JWTAuth(), tags=["bank_accounts"])


@router.get("/", operation_id="get_account",response=list[AccountReadSchema])
@paginate(PageNumberPagination)
def account(request, filters: Query[AccountsFilter]):
    return filters.filter(Account.objects.all().order_by('-updated_at','-created_at'))

@router.get("/select",operation_id="get_select_account",response=list[AccountSelectSchema])
def account_select(request):
    try:
        accounts=Account.objects.all()
        return accounts
    except Exception as e:
        return HttpError(status_code=400,detail=str(e))


@router.get(
    "/summary",
    operation_id="get_account_summary",
    response={200: SuccessSchema[AccountSummarySchema]}
)
def account_summary(request):
    # Single query with conditional aggregation
    try:
        summary = Account.objects.aggregate(
            total_assets=models.Sum(
                'balance',
                filter=models.Q(account_type=AccountTypeChoices.ASSET)
            ),
            total_liabilities=models.Sum(
                'balance',
                filter=models.Q(account_type=AccountTypeChoices.LIABILITY)
            ),
            total_income=models.Sum(
                'balance',
                filter=models.Q(account_type=AccountTypeChoices.INCOME)
            ),
            total_expenses=models.Sum(
                'balance',
                filter=models.Q(account_type=AccountTypeChoices.EXPENSE)
            ),
        )
        
        # Handle None values (no accounts of that type)
        data = AccountSummarySchema(
            total_assets=summary['total_assets'] or 0,
            total_liabilities=summary['total_liabilities'] or 0,
            total_income=summary['total_income'] or 0,
            total_expenses=summary['total_expenses'] or 0,
        )
        
        return SuccessSchema(detail="Account summary", data=data)
    except Exception as e:
        return HttpError(status_code=400,detail=str(e))

    
@router.post("/",operation_id="create_account",response={201: SuccessSchema[IdSchema]})
def create_account(request,payload: AccountSchema):
    try:
        account=Account.objects.create(**payload.dict(),balance=payload.opening_balance)
        return SuccessSchema(detail="Account created successfully",data=IdSchema(id=account.id))
    except Exception as e:
        return HttpError(status_code=400,detail=str(e))


@router.put("/{id}",operation_id="update_account",response={204: SuccessSchema[IdSchema]})
def update_account(request,id:int,payload: AccountUpdateSchema):
    try:
        payload=payload.dict(exclude_unset=True)
        payload.pop("balance",None)  # Prevent balance update here
        Account.objects.filter(id=id).update(**payload)
        return SuccessSchema(detail="Account updated successfully",data=IdSchema(id=id))
    except Exception as e:
        return HttpError(status_code=400,detail=str(e))

@router.delete("/{id}",operation_id="delete_account",response={204: SuccessSchema[IdSchema]})
def delete_account(request,id:int):
    try:
        Account.objects.get(id=id).delete()
        return SuccessSchema(detail="Account deleted successfully",data=IdSchema(id=id))

    except Exception as e:
        return HttpError(status_code=400,detail=str(e))
