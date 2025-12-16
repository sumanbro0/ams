from schemas import UuidSchema
from datetime import date, timedelta
from typing import Optional
import uuid
from django.db.models import Q,F,Sum, Count, Avg, Case, When, FloatField
from ninja import File, Router,Query, UploadedFile
from ninja.errors import HttpError
from ninja.pagination import paginate,PageNumberPagination
from .models import ApprovalInfo, Transaction,TransactionStatus, TransactionType
from account.models import Account
from .schema import ApproveableTransactionReadSchema, TransactionApproveSchema, TransactionReadSchema,TransactionWriteSchema,TransactionUpdateSchema,TransactionFilter,TransactionSelectListSchema,ReportSchema,AccountTransactionSummarySchema
from schemas import UuidSchema,SuccessSchema,ForbiddenSchema
from utils.auth import JWTAuth, check_if_any_permission, check_permission
from utils.format import format_currency
from .views import get_cash_flow_summary, get_first_row_stats, get_income_statements, get_key_metrics, get_last_6_months_trends
from django.db import transaction as db_transaction
from monitor.utils import (
    log_transaction_activity,
    create_large_transaction_alert,
    create_failed_operation_alert,
    ActionChoices
)
from monitor.models import ActionChoices
from django.core.cache import cache



router = Router(auth=JWTAuth(), tags=["transactions"])

@router.get("/",response=list[TransactionReadSchema],operation_id="get_transactions")
@paginate(PageNumberPagination)
def transaction(request,filters:Query[TransactionFilter]):
    permission_check = check_permission(request.user, 'transaction.view_transaction')
    if permission_check:
        return permission_check
    try:
        return filters.filter(Transaction.objects.select_related("account","created_by").all().order_by('-updated_at','-created_at'))
    except Exception as e:
        raise HttpError(400,f"Transaction retrieval failed: {str(e)}")
    

@router.get("/report", response={200: SuccessSchema[ReportSchema | None], 403: ForbiddenSchema}, operation_id="get_report")
def get_report(request, date_from: date, date_to: date):
    permission_check = check_permission(request.user, 'transaction.view_report')
    if permission_check:
        return permission_check
    try:
        cache_key = f"transaction_report_{date_from}_{date_to}"
        cached_report = cache.get(cache_key)
        if cached_report:
            return 200, SuccessSchema(detail="Report retrieved from cache", data=cached_report)        
        period_length = (date_to - date_from).days + 1
        print("Period Length:", period_length)
        
        past_date_to = date_from - timedelta(days=1)
        print("Past Date To:", past_date_to)
        past_date_from = past_date_to - timedelta(days=period_length - 1)
        print("Past Date From:", past_date_from)
        transactions = Transaction.objects.select_related("account").all()
        accounts = Account.objects.all()


        # Use 'date' field instead of 'created_at__date'
        period_transactions = transactions.filter(
            date__gte=date_from,
            date__lte=date_to
        )

        if not period_transactions.exists():
            return 200, SuccessSchema(detail="No transactions found for the specified period", data=None)
        
 

        # Use 'date' field in annotation filter
        acconts = accounts.annotate(
            total_transactions=Count(
                'transaction',
                filter=Q(
                    transaction__date__gte=date_from,
                    transaction__date__lte=date_to
                )
            )
        )
        
        # Pre-compute all data to avoid repeated queries
        period_stats = period_transactions.aggregate(
            total_amount=Sum("amount"),
            total_income=Sum("amount", filter=Q(transaction_type=TransactionType.DEPOSIT)),
            total_expense=Sum("amount", filter=Q(transaction_type=TransactionType.WITHDRAW)),
            avg_value=Avg('amount'),
            failed_transactions_count=Count('id', filter=Q(status=TransactionStatus.FAILED)),
        )
        
        total_transactions = period_transactions.count()
        
        revenue_data = list(period_transactions.filter(transaction_type=TransactionType.DEPOSIT).values('category').annotate(total_amount=Sum('amount')))
        expense_data = list(period_transactions.filter(transaction_type=TransactionType.WITHDRAW).values('category').annotate(total_amount=Sum('amount')))
        periodly_data_list = list(period_transactions.order_by('date'))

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
        
        key_metrices = {
            'total_amount': period_stats['total_amount'] or 0.0,
            'total_income': period_stats['total_income'] or 0.0,
            'total_expense': period_stats['total_expense'] or 0.0,
            'avg_value': period_stats['avg_value'] or 0.0,
            'failed_transactions_count': period_stats['failed_transactions_count'] or 0,
        }
        most_used_payment_method = period_transactions.values('payment_method').annotate(
            usage_count=Count('payment_method')
        ).order_by('-usage_count').first()
        
        top_spending_categories = list(period_transactions.filter(
            transaction_type=TransactionType.WITHDRAW
        ).values('category').annotate(
            total_spent=Sum('amount')
        ).order_by('-total_spent'))
        
        status_counts = list(period_transactions.values('status').annotate(count=Count('status')))
        payment_method_counts = list(period_transactions.values('payment_method').annotate(count=Count('payment_method')))
        
        account_summaries = [AccountTransactionSummarySchema(
            account_id=str(acc.id),
            account_name=acc.name,
            balance=float(acc.balance),
            total_transactions=acc.total_transactions
        ) for acc in acconts]

        key_metrics, top_spending_categories_list = get_key_metrics(
            period_transactions,
            key_metrices=key_metrices,
            most_used_payment_method=most_used_payment_method,
            top_spending_categories=top_spending_categories
        )
        
        res = ReportSchema(
            account_summaries=account_summaries,
            date_from=date_from,
            date_to=date_to,
            first_row_stats=get_first_row_stats(
                transactions,
                period_transactions,
                past_date_from,
                past_date_to,
                period_stats=period_stats,
                total_transactions=total_transactions
            ),
            income_statement=get_income_statements(
                period_transactions,
                revenue_data=revenue_data,
                expense_data=expense_data
            ),
            cash_flow_summary=get_cash_flow_summary(
                transactions,
                date_from,
                date_to,
                balances=balances,
                periodly_data=periodly_data_list
            ),
            transaction_status_counts=status_counts,
            payment_method_counts=payment_method_counts,
            key_metrics=key_metrics,
            trends=get_last_6_months_trends(transactions, date_to),
            top_spending_categories=top_spending_categories_list,
            status_breakdown=status_counts,
        )
        cache.set(cache_key, res, timeout=120) # Cache for 120 seconds 
        
        return 200, SuccessSchema(detail="Report generated successfully", data=res)
    except Exception as e:
        raise HttpError(400, f"Report generation failed: {str(e)}")
    

@router.get("/approval/list",response=list[ApproveableTransactionReadSchema],operation_id="get_approveable_transactions")
@paginate(PageNumberPagination)
def get_approveable_transactions(request,filters:Query[TransactionFilter]):
    permission_check = check_permission(request.user, 'transaction.view_transaction')
    if permission_check:
        return permission_check
    try:
        transactions=Transaction.objects.select_related(
            'created_by__userprofile',
            "approval_info__reviewed_by__userprofile",
            "account"
            ).prefetch_related(
                'approval_info__reviewed_by__groups',
                'created_by__groups'
            ).order_by('-updated_at','-created_at')
        transactions=filters.filter(transactions)

        return transactions
    except Exception as e:
        raise HttpError(400,f"Approveable transactions retrieval failed: {str(e)}")

@router.get("/select-list",response=list[TransactionSelectListSchema],operation_id="get_transaction_select_list")
def transaction_select_list(request,query:Optional[str]=Query(None)):
    permission_check = check_permission(request.user, 'transaction.view_transaction')
    if permission_check:
        return permission_check
    try:
        transactions=Transaction.objects.all()
        if query:
            transactions=transactions.filter(
                Q(category__icontains=query) | Q(description__icontains=query)
            )
        return transactions.values("id","category","description")[:20]
    except Exception as e:
        raise HttpError(400,f"Transaction select list retrieval failed: {str(e)}")


@router.post("/",response={200:SuccessSchema[UuidSchema], 403: ForbiddenSchema},operation_id="create_transaction")
def create_transaction(request,data:TransactionWriteSchema,receipt:UploadedFile=File(...)):
    permission_check = check_permission(request.user, 'transaction.add_transaction')
    if permission_check:
        return permission_check
    try:
        account=Account.objects.get(id=data.account)
        if data.transaction_type==TransactionType.WITHDRAW and account.balance < data.amount:
            raise ValueError("Insufficient funds in the account for withdrawal")
        
        trans=Transaction.objects.create(**data.dict(exclude={"account","status"}),receipt=receipt,account_id=data.account,status=TransactionStatus.PENDING,created_by=request.user)
        
        # Log activity
        log_transaction_activity(
            user=request.user,
            action=ActionChoices.CREATE,
            transaction_id=str(trans.id),
            amount=float(data.amount),
            transaction_type=data.transaction_type,
            account_name=account.name
        )
        
        # Create alert for large transactions (>20k NPR)
        create_large_transaction_alert(
            transaction_id=str(trans.id),
            amount=float(data.amount),
            transaction_type=data.transaction_type,
            account_name=account.name
        )
        
        return 200,SuccessSchema(detail="Transaction created successfully",data=UuidSchema(id=trans.id))
    
    except ValueError as ve:
        # Log failed operation
        create_failed_operation_alert(
            operation="Create Transaction",
            error_message=str(ve),
            user=request.user
        )
        raise HttpError(400,str(ve))
    except Exception as e:
        # Log failed operation
        create_failed_operation_alert(
            operation="Create Transaction",
            error_message=str(e),
            user=request.user
        )
        raise HttpError(400,f"Transaction creation failed: {str(e)}")


@router.put("/{id}",response={200:SuccessSchema[UuidSchema], 403: ForbiddenSchema},operation_id="update_transaction")
def update_transaction(request,id:uuid.UUID,data:TransactionUpdateSchema,receipt:Optional[UploadedFile]=File(None)):
    permission_check = check_permission(request.user, 'transaction.change_transaction')
    if permission_check:
        return permission_check
    try:
        transaction=Transaction.objects.select_related('account').get(id=id)
        for key,value in data.dict(exclude_unset=True,exclude={"account"}).items():
            setattr(transaction,key,value)
        if data.account:
            transaction.account_id=data.account
        transaction.receipt=receipt or transaction.receipt
        transaction.save()
        
        # Log activity
        log_transaction_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            transaction_id=str(id),
            amount=float(transaction.amount),
            transaction_type=transaction.transaction_type,
            account_name=transaction.account.name,
            additional_info="Transaction details updated"
        )
        
        return 200,SuccessSchema(detail="Transaction updated successfully",data=UuidSchema(id=id))
    except Exception as e:
        # Log failed operation
        create_failed_operation_alert(
            operation="Update Transaction",
            error_message=str(e),
            entity="Transaction",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400,f"Transaction update failed: {str(e)}")



@router.post("/{id}/approve", response={200: SuccessSchema[UuidSchema], 403: ForbiddenSchema}, operation_id="approve_transaction")
def approve_transaction(request, id: uuid.UUID, data: TransactionApproveSchema):
    permission_check = check_if_any_permission(request.user, ['transaction.add_approvalinfo', 'transaction.change_approvalinfo'])
    if permission_check:
        return permission_check
    try:
        with db_transaction.atomic():
            # Lock only transaction and account (not approval_info due to nullable FK)
            trans = Transaction.objects.select_for_update().select_related('account').get(id=id)
            
            # Manually fetch approval_info if exists
            try:
                approval_info = ApprovalInfo.objects.select_for_update().get(transaction=trans)
                prev_approved = approval_info.is_approved
            except ApprovalInfo.DoesNotExist:
                approval_info = None
                prev_approved = None

              # Prevent re-processing
            if trans.status in [TransactionStatus.COMPLETED, TransactionStatus.FAILED]:
                raise ValueError("Transaction already processed")

            if (data.is_approved and
                trans.transaction_type == TransactionType.WITHDRAW and
                trans.account.balance < trans.amount):
                raise ValueError("Insufficient funds in the account for withdrawal")
          
            
            # Update or create approval info
            if not approval_info:
                approval_info = ApprovalInfo.objects.create(
                    is_approved=data.is_approved,
                    reviewed_by=request.user,
                    remarks=data.remarks
                )
                trans.approval_info = approval_info
                trans.save()
            else:
                approval_info.is_approved = data.is_approved
                approval_info.reviewed_by = request.user
                approval_info.remarks = data.remarks
                approval_info.save()
            
            # Update transaction status
            trans.status = TransactionStatus.COMPLETED if data.is_approved else TransactionStatus.FAILED
            trans.save()
            
            # Update balance only if approval status changed
            if prev_approved != data.is_approved:
                if trans.transaction_type == TransactionType.DEPOSIT:
                    delta = trans.amount if data.is_approved else -trans.amount
                elif trans.transaction_type == TransactionType.WITHDRAW:
                    delta = -trans.amount if data.is_approved else trans.amount
                
                Account.objects.filter(id=trans.account.id).update(balance=F('balance') + delta)
            
            # Log activity for approval
            approval_status = "approved" if data.is_approved else "rejected"
            formatted_amount = format_currency(float(trans.amount))
            log_transaction_activity(
                user=request.user,
                action=ActionChoices.UPDATE,
                transaction_id=str(id),
                amount=float(trans.amount),
                transaction_type=trans.transaction_type,
                account_name=trans.account.name,
                additional_info=f"Transaction {approval_status}. Remarks: {data.remarks or 'None'}"
            )
            
            # Create alert for large approved transactions (>20k NPR)
            if data.is_approved:
                create_large_transaction_alert(
                    transaction_id=str(id),
                    amount=float(trans.amount),
                    transaction_type=trans.transaction_type,
                    account_name=trans.account.name,
                    user=request.user
                )
            
        return 200, SuccessSchema[UuidSchema](detail="Transaction approved successfully", data=UuidSchema(id=id))
    
    except Transaction.DoesNotExist:
        create_failed_operation_alert(
            operation="Approve Transaction",
            error_message="Transaction not found",
            entity="Transaction",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(404, "Transaction not found")
    except ValueError as ve:
        create_failed_operation_alert(
            operation="Approve Transaction",
            error_message=str(ve),
            entity="Transaction",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400, str(ve))
    except Exception as e:
        create_failed_operation_alert(
            operation="Approve Transaction",
            error_message=str(e),
            entity="Transaction",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400, f"Transaction approval failed: {str(e)}")

@router.delete("/{id}",response={200:SuccessSchema[UuidSchema], 403: ForbiddenSchema},operation_id="delete_transaction")
def delete_transaction(request,id:uuid.UUID):
    permission_check = check_permission(request.user, 'transaction.delete_transaction')
    if permission_check:
        return permission_check
    try:
        transaction=Transaction.objects.select_related('account').get(id=id)
        
        # Store info before deletion for logging
        amount = float(transaction.amount)
        trans_type = transaction.transaction_type
        account_name = transaction.account.name
        
        transaction.delete()
        
        # Log activity
        log_transaction_activity(
            user=request.user,
            action=ActionChoices.DELETE,
            transaction_id=str(id),
            amount=amount,
            transaction_type=trans_type,
            account_name=account_name
        )
        
        return 200,SuccessSchema(detail="Transaction deleted successfully",data=UuidSchema(id=id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Delete Transaction",
            error_message=str(e),
            entity="Transaction",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400,f"Transaction deletion failed: {str(e)}")
