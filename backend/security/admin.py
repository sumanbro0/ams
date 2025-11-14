from django.contrib import admin
# from unfold.admin import ModelAdmin
from django.contrib.admin import ModelAdmin
from .models import UserProfile
from django.contrib.admin.models import LogEntry
from django.utils.html import format_html

@admin.register(UserProfile)
class UserProfileAdmin(ModelAdmin):
    list_display = ['id','user__username', 'user__email', 'role']
    search_fields = ['user__username', 'user__email', 'role']
    list_filter = ['role']
    list_display_links = ['id','user__username', 'user__email']
    
    compressed_fields = True
    warn_unsaved_form = True
