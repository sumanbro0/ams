from unfold.admin import ModelAdmin
from django.contrib.admin import register
from .models import Account


@register(Account)
class AccountAdmin(ModelAdmin):
    list_display = ['id', 'name', 'number', 'account_type', 'category', 'balance', 'is_active', 'created_at']
    search_fields = ['name', 'number', 'category']
    list_filter = ['account_type', 'is_active', 'created_at']
    list_display_links = ['id', 'name']
    readonly_fields = ['created_at', 'updated_at']
    
    compressed_fields = True
    warn_unsaved_form = True
