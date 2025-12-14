from unfold.admin import ModelAdmin
from django.contrib.admin import register
from .models import Transaction, ApprovalInfo


@register(Transaction)
class TransactionAdmin(ModelAdmin):
    list_display = ['id', 'voucher_number', 'amount', 'transaction_type', 'category', 'account', 'status', 'payment_method', 'date', 'created_by', 'created_at']
    search_fields = ['voucher_number', 'description', 'category', 'account__name']
    list_filter = ['transaction_type', 'status', 'payment_method', 'date', 'created_at', 'account']
    list_display_links = ['id', 'voucher_number']
    readonly_fields = ['created_at', 'updated_at']
    
    compressed_fields = True
    warn_unsaved_form = True


@register(ApprovalInfo)
class ApprovalInfoAdmin(ModelAdmin):
    list_display = ['id', 'is_approved', 'reviewed_by', 'reviewed_at', 'remarks']
    search_fields = ['remarks', 'reviewed_by__username']
    list_filter = ['is_approved', 'reviewed_at', 'reviewed_by']
    list_display_links = ['id']
    readonly_fields = ['reviewed_at']
    
    compressed_fields = True
    warn_unsaved_form = True