

from ninja import Router,Query
from ninja.errors import HttpError
from ninja.pagination import paginate,PageNumberPagination
from schemas import ErrorSchema,SuccessSchema,IdSchema,ForbiddenSchema
from .schema import AccountSchema,AccountReadSchema,AccountUpdateSchema, AccountsFilter,AccountSummarySchema,AccountSelectSchema
from .models import Account,AccountTypeChoices
from utils.auth import JWTAuth, check_permission
from django.db import models
from monitor.utils import (
    log_account_activity,
    create_failed_operation_alert
)
from monitor.models import ActionChoices


router = Router(auth=JWTAuth(), tags=["bank_accounts"])


@router.get("/", operation_id="get_account",response=list[AccountReadSchema])
@paginate(PageNumberPagination)
def account(request, filters: Query[AccountsFilter]):
    permission_check = check_permission(request.user, 'account.view_account')
    if permission_check:
        return permission_check
    return filters.filter(Account.objects.all().order_by('-updated_at','-created_at'))

@router.get("/select",operation_id="get_select_account",response=list[AccountSelectSchema])
def account_select(request):
    permission_check = check_permission(request.user, 'account.view_account')
    if permission_check:
        return permission_check
    try:
        accounts=Account.objects.all()
        return accounts
    except Exception as e:
        return HttpError(status_code=400,detail=str(e))


@router.get(
    "/summary",
    operation_id="get_account_summary",
    response={200: SuccessSchema[AccountSummarySchema], 403: ForbiddenSchema}
)
def account_summary(request):
    permission_check = check_permission(request.user, 'account.view_account')
    if permission_check:
        return permission_check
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

    
@router.post("/",operation_id="create_account",response={201: SuccessSchema[IdSchema], 403: ForbiddenSchema})
def create_account(request,payload: AccountSchema):
    permission_check = check_permission(request.user, 'account.add_account')
    if permission_check:
        return permission_check
    try:
        account=Account.objects.create(**payload.dict(exclude={"id","balance"}),balance=payload.opening_balance)
        
        # Log activity
        log_account_activity(
            user=request.user,
            action=ActionChoices.CREATE,
            account_id=account.id,
            account_name=account.name,
            account_type=account.account_type
        )
        
        return 201,SuccessSchema[IdSchema](detail="Account created successfully",data=IdSchema(id=account.id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Create Account",
            error_message=str(e),
            user=request.user
        )
        return HttpError(status_code=400,detail=str(e))


@router.put("/{id}",operation_id="update_account",response={204: SuccessSchema[IdSchema], 403: ForbiddenSchema})
def update_account(request,id:int,payload: AccountUpdateSchema):
    permission_check = check_permission(request.user, 'account.change_account')
    if permission_check:
        return permission_check
    try:
        account = Account.objects.get(id=id)
        payload_dict = payload.dict(exclude_unset=True)
        payload_dict.pop("balance", None)
        payload_dict.pop("opening_balance", None)

        # Update fields
        for key, value in payload_dict.items():
            setattr(account, key, value)

        # Update balance if opening_balance changed
        if payload.opening_balance != account.opening_balance:
            account.balance = payload.opening_balance if payload.opening_balance is not None else account.balance
            account.opening_balance = payload.opening_balance if payload.opening_balance is not None else account.opening_balance

        account.save()
        
        # Log activity
        log_account_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            account_id=id,
            account_name=account.name,
            account_type=account.account_type,
            additional_info="Account details updated"
        )
        
        return 204,SuccessSchema(detail="Account updated successfully",data=IdSchema(id=id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Update Account",
            error_message=str(e),
            entity="Account",
            entity_id=str(id),
            user=request.user
        )
        return HttpError(status_code=400,detail=str(e))

@router.delete("/{id}",operation_id="delete_account",response={204: SuccessSchema[IdSchema], 403: ForbiddenSchema})
def delete_account(request,id:int):
    permission_check = check_permission(request.user, 'account.delete_account')
    if permission_check:
        return permission_check
    try:
        account = Account.objects.get(id=id)
        
        # Store info before deletion for logging
        account_name = account.name
        account_type = account.account_type
        
        account.delete()
        
        # Log activity
        log_account_activity(
            user=request.user,
            action=ActionChoices.DELETE,
            account_id=id,
            account_name=account_name,
            account_type=account_type
        )
        
        return SuccessSchema(detail="Account deleted successfully",data=IdSchema(id=id))

    except Exception as e:
        create_failed_operation_alert(
            operation="Delete Account",
            error_message=str(e),
            entity="Account",
            entity_id=str(id),
            user=request.user
        )
        return HttpError(status_code=400,detail=str(e))
