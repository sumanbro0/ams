from django.db import models
from transaction.models import Transaction
from django.utils import timezone
from django.contrib.auth.models import User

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

    class Meta:
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['-updated_at','-created_at']),
        ]

    def __str__(self):
        return f"{self.bill_number} - {self.vendor_name}"




class Invoice(models.Model):
    invoice_number = models.CharField(max_length=100, unique=True)
    customer_name = models.CharField(max_length=255)
    email = models.EmailField(blank=True, null=True)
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

    class Meta:
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['-updated_at','-created_at']),
        ]


    @property
    def is_overdue(self):
        return self.status != InvoiceStatus.PAID and self.due_date < timezone.now().date()


class InvoiceReminder(models.Model):
    invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='reminders')
    sent_to = models.EmailField()
    message = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)
    sent_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ['-sent_at']
        indexes = [
            models.Index(fields=['invoice', '-sent_at']),
        ]

    def __str__(self):
        return f"Reminder for {self.invoice.invoice_number} sent to {self.sent_to} on {self.sent_at}"