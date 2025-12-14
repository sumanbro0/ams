from unfold.admin import ModelAdmin
from django.contrib.admin import register
from .models import Alert, ActivityLog


@register(Alert)
class AlertAdmin(ModelAdmin):
    list_display = ['id', 'title', 'severity', 'is_read', 'user', 'created_at']
    search_fields = ['title', 'message']
    list_filter = ['severity', 'is_read', 'created_at']
    list_display_links = ['id', 'title']
    
    compressed_fields = True
    warn_unsaved_form = True


@register(ActivityLog)
class ActivityLogAdmin(ModelAdmin):
    list_display = ['id', 'timestamp', 'user', 'action', 'entity', 'entity_id', 'is_success', 'is_read', 'created_at']
    search_fields = ['entity', 'entity_id', 'details', 'user__username']
    list_filter = ['action', 'entity', 'is_success', 'is_read', 'created_at']
    list_display_links = ['id', 'timestamp']
    
    compressed_fields = True
    warn_unsaved_form = True
