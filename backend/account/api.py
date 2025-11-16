from ninja import Router,Query
from ninja.pagination import paginate,PageNumberPagination
from schemas import ErrorSchema,SuccessSchema,IdSchema
from .schema import AccountSchema,AccountReadSchema,AccountUpdateSchema, AccountsFilter,AccountSummarySchema
from .models import Account,AccountTypeChoices
from utils.auth import JWTAuth
from django.db import models


router = Router(auth=JWTAuth())


@router.get("/", operation_id="get_account",response=list[AccountReadSchema])
@paginate(PageNumberPagination)
def account(request, filters: Query[AccountsFilter]):
    return filters.filter(Account.objects.all())


@router.get(
    "/summary",
    operation_id="get_account_summary",
    response={200: SuccessSchema[AccountSummarySchema], 400: ErrorSchema, 401: ErrorSchema}
)
def account_summary(request):
    # Single query with conditional aggregation
    try:
        summary = Account.objects.aggregate(
            total_assets=models.Sum(
                'opening_balance',
                filter=models.Q(account_type=AccountTypeChoices.ASSET)
            ),
            total_liabilities=models.Sum(
                'opening_balance',
                filter=models.Q(account_type=AccountTypeChoices.LIABILITY)
            ),
            total_income=models.Sum(
                'opening_balance',
                filter=models.Q(account_type=AccountTypeChoices.INCOME)
            ),
            total_expenses=models.Sum(
                'opening_balance',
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
        
        return 200, SuccessSchema(detail="Account summary", data=data)
    except Exception as e:
        return 400, ErrorSchema(detail=str(e))

    
@router.post("/",operation_id="create_account",response={201: SuccessSchema[IdSchema],400: ErrorSchema,401: ErrorSchema})
def create_account(request,payload: AccountSchema):
    try:
        account=Account.objects.create(**payload.dict())
        return 201,SuccessSchema(detail="Account created successfully",data=IdSchema(id=account.id))
    except Exception as e:
        return 400, ErrorSchema(detail=str(e))


@router.put("/{id}",operation_id="update_account",response={204: SuccessSchema[IdSchema],400: ErrorSchema,401: ErrorSchema})
def update_account(request,id:int,payload: AccountUpdateSchema):
    try:
        payload=payload.dict(exclude_unset=True)
        Account.objects.filter(id=id).update(**payload)
        return 204,SuccessSchema(detail="Account updated successfully",data=IdSchema(id=id))
    except Exception as e:
        return 400, ErrorSchema(detail=str(e))

@router.delete("/{id}",operation_id="delete_account",response={204: SuccessSchema[IdSchema],400: ErrorSchema,401: ErrorSchema})
def delete_account(request,id:int):
    try:
        Account.objects.get(id=id).delete()
        return 204,SuccessSchema(detail="Account deleted successfully",data=IdSchema(id=id))

    except Exception as e:
        return 400, ErrorSchema(detail=str(e))
