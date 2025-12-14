from django.contrib import admin
from .models import Bill,Invoice,PaymentDetails, InvoiceReminder
# Register your models here.
admin.site.register(Bill)
admin.site.register(Invoice)
admin.site.register(PaymentDetails)
admin.site.register(InvoiceReminder)
