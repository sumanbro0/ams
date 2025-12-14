from django.contrib import admin
from .models import Alert, ActivityLog
# Register your models here.

admin.site.register(Alert)
admin.site.register(ActivityLog)
