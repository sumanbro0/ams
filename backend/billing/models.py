from django.db import models

# Create your models here.
class BillStatus(models.TextChoices):
    UNPAID = "unpaid", "Unpaid"
    PAID = "paid", "Paid"
    OVERDUE = "overdue", "Overdue"
    CANCELLED = "cancelled", "Cancelled"

class Bill(models.Model):
    bill_number = models.CharField(max_length=100, unique=True)
    vendor_name= models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=BillStatus.choices, default=BillStatus.UNPAID)
    issue_date = models.DateField()
    due_date = models.DateField()
    note = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.bill_number} - {self.vendor_name}"