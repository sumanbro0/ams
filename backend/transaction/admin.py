from django.contrib import admin
from .models import Transaction,ApprovalInfo
# Register your models here.
admin.site.register(Transaction)
admin.site.register(ApprovalInfo)