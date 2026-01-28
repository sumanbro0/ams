from ninja import  Router,Query
from ninja.errors import HttpError
from ninja.pagination import paginate,PageNumberPagination
from django.db.models import Sum,Q,Case,When,IntegerField
from datetime import date,timedelta
from .models import Bill,PaymentDetails
from .schema import BillSchema,BillCreateSchema,BillUpdateSchema,BillFilter,BillSummarySchema,PaymentDetailsInputSchema
from schemas import IdSchema,SuccessSchema,ForbiddenSchema
from utils.auth import JWTAuth, check_permission
from monitor.utils import (
    log_bill_activity,
    create_failed_operation_alert
)
from monitor.models import ActionChoices

router = Router(auth=JWTAuth(), tags=["bills"])

@router.get("/",response=list[BillSchema],operation_id="get_bills")
@paginate(PageNumberPagination)
def bill(request,filters:Query[BillFilter]):
    permission_check = check_permission(request.user, 'billing.view_bill')
    if permission_check:
        return permission_check
    try:
        return filters.filter(Bill.objects.all().order_by('-updated_at','-created_at'))
    except Exception as e:
        raise HttpError(400,f"Bill retrieval failed: {str(e)}")
    
@router.get("/summary",response=BillSummarySchema,operation_id="get_bill_summary")
def bill(request):
    permission_check = check_permission(request.user, 'billing.view_bill')
    if permission_check:
        return permission_check
    try:
        today = date.today()
        week_end = today + timedelta(days=7)

        summary = Bill.objects.aggregate(
            total_unpaid=Sum('amount', filter=Q(status='unpaid')),

            overdue_bills=Sum(
                Case(
                    When(Q(status='unpaid') & Q(due_date__lt=today), then=1),
                    default=0,
                    output_field=IntegerField()
                )
            ),

            due_this_week=Sum(
                Case(
                    When(
                        Q(status='unpaid') &
                        Q(due_date__gte=today) &
                        Q(due_date__lte=week_end),
                        then=1
                    ),
                    default=0,
                    output_field=IntegerField()
                )
            ),

            monthly_average=(
                Sum('amount', filter=Q(issue_date__month=today.month))
                / today.day * 30
            )
        )
        return summary
    except Exception as e:
        raise HttpError(400,f"Bill summary retrieval failed: {str(e)}")


@router.post("/",response={200:SuccessSchema[IdSchema], 403: ForbiddenSchema},operation_id="create_bill")
def create_bill(request,data:BillCreateSchema):
    permission_check = check_permission(request.user, 'billing.add_bill')
    if permission_check:
        return permission_check
    try:
        bill=Bill.objects.create(**data.dict())
        
        # Log activity
        log_bill_activity(
            user=request.user,
            action=ActionChoices.CREATE,
            bill_id=bill.id,
            amount=float(bill.amount),
            vendor=bill.vendor
        )
        
        return 200,SuccessSchema(detail="Bill created successfully",data=IdSchema(id=bill.id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Create Bill",
            error_message=str(e),
            user=request.user
        )
        raise HttpError(400,f"Bill creation failed: {str(e)}")
    
@router.post("/{id}/mark-paid",response={200:SuccessSchema[IdSchema], 403: ForbiddenSchema},operation_id="mark_bill_as_paid")
def mark_paid(request,id:int,data:PaymentDetailsInputSchema):
    permission_check = check_permission(request.user, 'billing.change_bill')
    if permission_check:
        return permission_check
    try:
        bill=Bill.objects.get(id=id)
        bill.status='paid'
        detail=PaymentDetails.objects.create(transaction_id=data.transaction,note=data.note)
        bill.payment_details=detail
        bill.save()
        
        # Log activity
        log_bill_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            bill_id=id,
            amount=float(bill.amount),
            vendor=bill.vendor,
            additional_info="Bill marked as paid"
        )
        
        return 200,SuccessSchema(detail="Bill marked as paid successfully",data=IdSchema(id=id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Mark Bill Paid",
            error_message=str(e),
            entity="Bill",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400,f"Marking bill as paid failed: {str(e)}")



@router.put("/{id}",response={200:SuccessSchema[IdSchema], 403: ForbiddenSchema},operation_id="update_bill")
def update_bill(request,id:int,data:BillUpdateSchema):
    permission_check = check_permission(request.user, 'billing.change_bill')
    if permission_check:
        return permission_check
    try:
        bill=Bill.objects.get(id=id)
        for key,value in data.dict(exclude_unset=True).items():
            setattr(bill,key,value)
        
        bill.save()
        
        # Log activity
        log_bill_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            bill_id=id,
            amount=float(bill.amount),
            vendor=bill.vendor,
            additional_info="Bill details updated"
        )
        
        return 200,SuccessSchema(detail="Bill updated successfully",data=IdSchema(id=id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Update Bill",
            error_message=str(e),
            entity="Bill",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400,f"Bill update failed: {str(e)}")

@router.put("/{id}/mark-unpaid",response={200:SuccessSchema[IdSchema], 403: ForbiddenSchema},operation_id="mark_bill_as_unpaid")
def mark_unpaid(request,id:int):
    permission_check = check_permission(request.user, 'billing.change_bill')
    if permission_check:
        return permission_check
    try:
        bill=Bill.objects.get(id=id)
        bill.status='unpaid'
        if bill.payment_details:
            bill.payment_details.delete()
        bill.payment_details = None
        bill.save()
        
        # Log activity
        log_bill_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            bill_id=id,
            amount=float(bill.amount),
            vendor=bill.vendor,
            additional_info="Bill marked as unpaid"
        )
        
        return 200,SuccessSchema(detail="Bill marked as unpaid successfully",data=IdSchema(id=id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Mark Bill Unpaid",
            error_message=str(e),
            entity="Bill",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400,f"Marking bill as unpaid failed: {str(e)}")



@router.delete("/{id}",response={200:SuccessSchema[IdSchema], 403: ForbiddenSchema},operation_id="delete_bill")
def delete_bill(request,id:int):
    permission_check = check_permission(request.user, 'billing.delete_bill')
    if permission_check:
        return permission_check
    try:
        bill=Bill.objects.get(id=id)
        
        # Store info before deletion for logging
        amount = float(bill.amount)
        vendor = bill.vendor
        
        bill.delete()
        
        # Log activity
        log_bill_activity(
            user=request.user,
            action=ActionChoices.DELETE,
            bill_id=id,
            amount=amount,
            vendor=vendor
        )
        
        return 200,SuccessSchema(detail="Bill deleted successfully",data=IdSchema(id=id))
    except Exception as e:
        create_failed_operation_alert(
            operation="Delete Bill",
            error_message=str(e),
            entity="Bill",
            entity_id=str(id),
            user=request.user
        )
        raise HttpError(400,f"Bill deletion failed: {str(e)}")
    

