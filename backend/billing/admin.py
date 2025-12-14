from unfold.admin import ModelAdmin
from django.contrib.admin import register
from .models import Bill, Invoice, PaymentDetails, InvoiceReminder


@register(Bill)
class BillAdmin(ModelAdmin):
    list_display = ['id', 'bill_number', 'vendor_name', 'amount', 'status', 'issue_date', 'due_date', 'created_at']
    search_fields = ['bill_number', 'vendor_name']
    list_filter = ['status', 'issue_date', 'due_date', 'created_at']
    list_display_links = ['id', 'bill_number']
    
    compressed_fields = True
    warn_unsaved_form = True


@register(Invoice)
class InvoiceAdmin(ModelAdmin):
    list_display = ['id', 'invoice_number', 'customer_name', 'email', 'total_amount', 'status', 'issue_date', 'due_date', 'created_at']
    search_fields = ['invoice_number', 'customer_name', 'email']
    list_filter = ['status', 'issue_date', 'due_date', 'created_at']
    list_display_links = ['id', 'invoice_number']
    
    compressed_fields = True
    warn_unsaved_form = True


@register(PaymentDetails)
class PaymentDetailsAdmin(ModelAdmin):
    list_display = ['id', 'transaction', 'note']
    search_fields = ['note']
    list_display_links = ['id', 'transaction']
    
    compressed_fields = True
    warn_unsaved_form = True


@register(InvoiceReminder)
class InvoiceReminderAdmin(ModelAdmin):
    list_display = ['id', 'invoice', 'sent_to', 'sent_at', 'sent_by']
    search_fields = ['invoice__invoice_number', 'sent_to']
    list_filter = ['sent_at', 'sent_by']
    list_display_links = ['id', 'invoice']
    
    compressed_fields = True
    warn_unsaved_form = True
