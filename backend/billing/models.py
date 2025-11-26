from django.db import models
from transaction.models import Transaction
from django.utils import timezone

# Create your models here.
class BillStatus(models.TextChoices):
    UNPAID = "unpaid", "Unpaid"
    PAID = "paid", "Paid"
    OVERDUE = "overdue", "Overdue"
    CANCELLED = "cancelled", "Cancelled"


class InvoiceStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    SENT = "sent", "Sent"
    PAID = "paid", "Paid"
    CANCELLED = "cancelled", "Cancelled"
    
class PaymentDetails(models.Model):
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE)
    note = models.TextField(blank=True, null=True)

class Bill(models.Model):
    bill_number = models.CharField(max_length=100, unique=True)
    vendor_name= models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=BillStatus.choices, default=BillStatus.UNPAID)
    issue_date = models.DateField()
    due_date = models.DateField()
    note = models.TextField(blank=True, null=True)
    payment_details = models.OneToOneField(PaymentDetails, on_delete=models.SET_NULL, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.bill_number} - {self.vendor_name}"




class Invoice(models.Model):
    invoice_number = models.CharField(max_length=100, unique=True)
    customer_name = models.CharField(max_length=255)
    issue_date = models.DateField()
    due_date = models.DateField()
    invoice_items = models.JSONField()
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=InvoiceStatus.choices, default=InvoiceStatus.DRAFT)
    note = models.TextField(blank=True, null=True)
    payment_details = models.OneToOneField(PaymentDetails, on_delete=models.SET_NULL, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


    @property
    def is_overdue(self):
        return self.status != InvoiceStatus.PAID and self.due_date < timezone.now().date()