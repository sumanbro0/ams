# from unfold.admin import ModelAdmin
from django.contrib.admin import ModelAdmin,site,register

from django.contrib.auth.models import Group
from .models import UserProfile


@register(UserProfile)
class UserProfileAdmin(ModelAdmin):
    list_display = ['id', 'user__username', 'user__email', 'get_role']
    search_fields = ['user__username', 'user__email']
    list_filter = ['user__groups__name']
    list_display_links = ['id', 'user__username', 'user__email']
    
    compressed_fields = True
    warn_unsaved_form = True
    
    def get_role(self, obj):
        return obj.role 
    get_role.short_description = 'Role'



Group._meta.verbose_name = 'Role'
Group._meta.verbose_name_plural = 'Roles'