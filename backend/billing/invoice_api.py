from decimal import Decimal
from ninja import File, Router,Query, UploadedFile
from ninja.errors import HttpError
from typing import List
from django.shortcuts import get_object_or_404
from ninja.pagination import paginate, PageNumberPagination
from utils.format import format_currency
from utils.auth import JWTAuth, check_permission
from schemas import ForbiddenSchema
from .schema import InvoiceFilter, InvoiceReminderInfo,PaymentDetailsInputSchema, InvoiceReminderOutSchema
from .models import Invoice,InvoiceStatus,PaymentDetails, InvoiceReminder
from .schema import InvoiceCreateSchema, InvoiceUpdateSchema, InvoiceOutSchema
from django.db import IntegrityError
from psycopg2.errors import UniqueViolation
from monitor.utils import (
    log_invoice_activity,
    create_failed_operation_alert
)
from monitor.models import ActionChoices
from django.core.mail import EmailMessage
from django.conf import settings

router = Router(tags=["invoices"],auth=JWTAuth())

def calculate_invoice_totals(items, tax_rate, discount):
    """Helper to calculate invoice totals"""
    subtotal = sum(Decimal(item['quantity']) * Decimal(item['rate']) for item in items)
    
    tax_amount = (subtotal * tax_rate) / 100
    total = subtotal + tax_amount - discount
    return total

@router.post("/", response={200: InvoiceOutSchema, 403: ForbiddenSchema},operation_id="create_invoice")
def create_invoice(request, payload: InvoiceCreateSchema):
    permission_check = check_permission(request.user, 'billing.add_invoice')
    if permission_check:
        return permission_check
    # Convert items to dict format with calculated amounts
    try:
        items_data = []
        for idx, item in enumerate(payload.items):
            items_data.append({
                "id": str(idx + 1),
                "description": item.description,
                "quantity": item.quantity,
                "rate": float(item.rate),
                "amount": float(item.quantity * item.rate)
            })
        
        # Calculate total
        total = calculate_invoice_totals(items_data, payload.tax_rate, payload.discount)
        
        invoice = Invoice.objects.create(
            invoice_number=payload.invoice_number,
            customer_name=payload.customer_name,
            email=payload.email,
            issue_date=payload.issue_date,
            due_date=payload.due_date,
            invoice_items=items_data,
            tax_rate=payload.tax_rate,
            discount=payload.discount,
            total_amount=total,
            note=payload.note
        )
        
        # Log activity
        log_invoice_activity(
            user=request.user,
            action=ActionChoices.CREATE,
            invoice_id=invoice.id,
            amount=float(total),
            customer_name=payload.customer_name,
            invoice_number=payload.invoice_number
        )
        
        return invoice
    except IntegrityError as e:
        orig = getattr(e, "orig", getattr(e, "__cause__", None))
        if isinstance(orig, UniqueViolation) or (orig and "duplicate" in str(orig).lower()):
            create_failed_operation_alert(
                operation="Create Invoice",
                error_message=f"Invoice with number '{payload.invoice_number}' already exists.",
                user=request.user
            )
            raise HttpError(400, f"Invoice with number '{payload.invoice_number}' already exists.")
        create_failed_operation_alert(
            operation="Create Invoice",
            error_message=str(e),
            user=request.user
        )
        raise HttpError(400, f"Invoice creation failed: {str(e)}")
    except Exception as e:
        create_failed_operation_alert(
            operation="Create Invoice",
            error_message=str(e),
            user=request.user
        )
        raise HttpError(400, f"Invoice creation failed: {str(e)}")

@router.get("/", response=List[InvoiceOutSchema],operation_id="list_invoices")
@paginate(PageNumberPagination)
def list_invoices(request,filters:Query[InvoiceFilter]):
    permission_check = check_permission(request.user, 'billing.view_invoice')
    if permission_check:
        return permission_check
    try:
        qs = filters.filter(Invoice.objects.all().order_by('-updated_at','-created_at'))
        return qs
    except Exception as e:
        raise HttpError(400, f"Invoice retrieval failed: {str(e)}")

@router.get("/{invoice_id}", response={200: InvoiceOutSchema, 403: ForbiddenSchema},operation_id="get_invoice")
def get_invoice(request, invoice_id: int):
    permission_check = check_permission(request.user, 'billing.view_invoice')
    if permission_check:
        return permission_check
    return get_object_or_404(Invoice, id=invoice_id)

@router.put("/{invoice_id}", response={200: InvoiceOutSchema, 403: ForbiddenSchema},operation_id="update_invoice")
def update_invoice(request, invoice_id: int, payload: InvoiceUpdateSchema):
    permission_check = check_permission(request.user, 'billing.change_invoice')
    if permission_check:
        return permission_check
    try:
        invoice = get_object_or_404(Invoice, id=invoice_id)
    
        update_data = payload.dict(exclude_unset=True)
        
        # Handle items update
        if 'items' in update_data:
            items_data = []
            for item in update_data['items']:
                items_data.append({
                    "description": item.get("description"),
                    "quantity": item.get("quantity"),
                    "rate": float(item.get("rate")),
                    "amount": float(item.get("quantity") * item.get("rate"))
                })
            update_data['invoice_items'] = items_data
            del update_data['items']
            
            # Recalculate total if items changed
            tax_rate = update_data.get('tax_rate', invoice.tax_rate)
            discount = update_data.get('discount', invoice.discount)
            update_data['total_amount'] = calculate_invoice_totals(items_data, tax_rate, discount)
        
        # Apply updates
        for field, value in update_data.items():
            setattr(invoice, field, value)
        
        invoice.save()
        
        # Log activity
        log_invoice_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            invoice_id=invoice_id,
            amount=float(invoice.total_amount),
            customer_name=invoice.customer_name,
            invoice_number=invoice.invoice_number,
            additional_info="Invoice details updated"
        )
        
        return invoice
    except IntegrityError as e:
        orig = getattr(e, "orig", getattr(e, "__cause__", None))
        if isinstance(orig, UniqueViolation) or (orig and "duplicate" in str(orig).lower()):
            create_failed_operation_alert(
                operation="Update Invoice",
                error_message=f"Invoice with number '{payload.invoice_number}' already exists.",
                entity="Invoice",
                entity_id=str(invoice_id),
                user=request.user
            )
            raise HttpError(400, f"Invoice with number '{payload.invoice_number}' already exists.")
        create_failed_operation_alert(
            operation="Update Invoice",
            error_message=str(e),
            entity="Invoice",
            entity_id=str(invoice_id),
            user=request.user
        )
        raise HttpError(400, f"Invoice update failed: {str(e)}")
    except Exception as e:
        create_failed_operation_alert(
            operation="Update Invoice",
            error_message=str(e),
            entity="Invoice",
            entity_id=str(invoice_id),
            user=request.user
        )
        raise HttpError(400, f"Invoice update failed: {str(e)}")
    
@router.post("/{invoice_id}/mark-paid", response={200: InvoiceOutSchema, 403: ForbiddenSchema},operation_id="mark_invoice_as_paid")
def mark_invoice_as_paid(request, invoice_id: int, payload: PaymentDetailsInputSchema):
    permission_check = check_permission(request.user, 'billing.change_invoice')
    if permission_check:
        return permission_check
    try:
        invoice = get_object_or_404(Invoice, id=invoice_id)
        payment_details=PaymentDetails.objects.create(
            transaction_id=payload.transaction,
            note=payload.note,
        )
        invoice.status = InvoiceStatus.PAID
        invoice.payment_details = payment_details
        invoice.save()
        
        # Log activity
        log_invoice_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            invoice_id=invoice_id,
            amount=float(invoice.total_amount),
            customer_name=invoice.customer_name,
            invoice_number=invoice.invoice_number,
            additional_info="Invoice marked as paid"
        )
        
        return invoice
    except Exception as e:
        create_failed_operation_alert(
            operation="Mark Invoice Paid",
            error_message=str(e),
            entity="Invoice",
            entity_id=str(invoice_id),
            user=request.user
        )
        raise HttpError(400, f"Marking invoice as paid failed: {str(e)}")
    
@router.patch("/{invoice_id}/mark-unpaid", response={200: InvoiceOutSchema, 403: ForbiddenSchema},operation_id="mark_invoice_as_unpaid")
def mark_invoice_as_unpaid(request, invoice_id: int):
    permission_check = check_permission(request.user, 'billing.change_invoice')
    if permission_check:
        return permission_check
    try:
        invoice = get_object_or_404(Invoice, id=invoice_id)
        invoice.status = InvoiceStatus.UNPAID
        invoice.payment_details = None
        invoice.save()
        
        # Log activity
        log_invoice_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            invoice_id=invoice_id,
            amount=float(invoice.total_amount),
            customer_name=invoice.customer_name,
            invoice_number=invoice.invoice_number,
            additional_info="Invoice marked as unpaid"
        )
        
        return invoice
    except Exception as e:
        create_failed_operation_alert(
            operation="Mark Invoice Unpaid",
            error_message=str(e),
            entity="Invoice",
            entity_id=str(invoice_id),
            user=request.user
        )
        raise HttpError(400, f"Marking invoice as unpaid failed: {str(e)}")
    
@router.post("/{invoice_id}/send-reminder", response={200: InvoiceOutSchema, 403: ForbiddenSchema}, operation_id="send_payment_reminder")
def send_payment_reminder(request, invoice_id: int, payload: InvoiceReminderInfo, attachment: UploadedFile = File(None)):
    permission_check = check_permission(request.user, 'billing.change_invoice')
    if permission_check:
        return permission_check
    try:
        invoice = get_object_or_404(Invoice, id=invoice_id)
        
        # Check if email is provided
        if not invoice.email:
            raise HttpError(400, "Invoice email address is required to send reminder. Please update the invoice with an email address.")
        
        # Send email reminder
        subject = f"Payment Reminder: Invoice {invoice.invoice_number}"
        message = payload.message or f"""
        Dear {invoice.customer_name},

        This is a friendly reminder that invoice {invoice.invoice_number} for {format_currency(float(invoice.total_amount))} was due on {invoice.due_date.strftime('%B %d, %Y')}.

        Please arrange payment at your earliest convenience.

        Thank you for your business.

        """
        
        try:
            # Create EmailMessage instead of using send_mail
            email = EmailMessage(
                subject=subject,
                body=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[invoice.email],
            )
            
            # Attach file if provided
            if attachment:
                email.attach(f"invoice-{invoice.invoice_number}.pdf", attachment.read(), attachment.content_type)
            
            email.send(fail_silently=False)
            
        except Exception as email_error:
            create_failed_operation_alert(
                operation="Send Payment Reminder",
                error_message=f"Failed to send email: {str(email_error)}",
                entity="Invoice",
                entity_id=str(invoice_id),
                user=request.user
            )
            raise HttpError(400, f"Failed to send email reminder: {str(email_error)}")
        
        invoice.status = InvoiceStatus.SENT
        invoice.save()
        
        # Save reminder to history
        reminder = InvoiceReminder.objects.create(
            invoice=invoice,
            sent_to=invoice.email,
            message=message,
            sent_by=request.user
        )
        
        # Log activity
        log_invoice_activity(
            user=request.user,
            action=ActionChoices.UPDATE,
            invoice_id=invoice_id,
            amount=float(invoice.total_amount),
            customer_name=invoice.customer_name,
            invoice_number=invoice.invoice_number,
            additional_info=f"Payment reminder sent to {invoice.email}"
        )
        
        return invoice
    except HttpError:
        raise
    except Exception as e:
        create_failed_operation_alert(
            operation="Send Payment Reminder",
            error_message=str(e),
            entity="Invoice",
            entity_id=str(invoice_id),
            user=request.user
        )
        raise HttpError(400, f"Sending payment reminder failed: {str(e)}")

@router.delete("/{invoice_id}",response={200: dict, 403: ForbiddenSchema},operation_id="delete_invoice")
def delete_invoice(request, invoice_id: int):
    permission_check = check_permission(request.user, 'billing.delete_invoice')
    if permission_check:
        return permission_check
    try:
        invoice = get_object_or_404(Invoice, id=invoice_id)
        
        # Store info before deletion for logging
        amount = float(invoice.total_amount)
        customer_name = invoice.customer_name
        invoice_number = invoice.invoice_number
        
        invoice.delete()
        
        # Log activity
        log_invoice_activity(
            user=request.user,
            action=ActionChoices.DELETE,
            invoice_id=invoice_id,
            amount=amount,
            customer_name=customer_name,
            invoice_number=invoice_number
        )
        
        return {"success": True}
    except Exception as e:
        create_failed_operation_alert(
            operation="Delete Invoice",
            error_message=str(e),
            entity="Invoice",
            entity_id=str(invoice_id),
            user=request.user
        )
        raise HttpError(400, f"Invoice deletion failed: {str(e)}")

@router.patch("/{invoice_id}/status", response={200: InvoiceOutSchema, 403: ForbiddenSchema},operation_id="update_invoice_status")
def update_status(request, invoice_id: int, status: InvoiceStatus):
    permission_check = check_permission(request.user, 'billing.change_invoice')
    if permission_check:
        return permission_check
    invoice = get_object_or_404(Invoice, id=invoice_id)
    invoice.status = status
    invoice.save()
    return invoice

@router.get("/{invoice_id}/reminders", response={200: List[InvoiceReminderOutSchema], 403: ForbiddenSchema}, operation_id="list_invoice_reminders")
def list_invoice_reminders(request, invoice_id: int):
    permission_check = check_permission(request.user, 'billing.view_invoice')
    if permission_check:
        return permission_check
    try:
        invoice = get_object_or_404(Invoice, id=invoice_id)
        reminders = InvoiceReminder.objects.filter(invoice=invoice).order_by('-sent_at')
        return list(reminders)
    except Exception as e:
        raise HttpError(400, f"Failed to retrieve reminders: {str(e)}")