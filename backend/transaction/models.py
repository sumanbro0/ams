from email.policy import default
import uuid
from django.db import models
from account.models import Account
from django.contrib.auth.models import User
# Create your models here.
class TransactionType(models.TextChoices):
    DEPOSIT='deposit'
    WITHDRAW='withdraw'


class TransactionStatus(models.TextChoices):
    PENDING='pending'
    COMPLETED='completed'
    FAILED='failed'

class PaymentMethod(models.TextChoices):
    CASH='cash'
    BANK_TRANSFER='bank_transfer'
    ESEWA='esewa'
    KHALTI='khalti'
    FONEPAY='fonepay'
    IMEPAY='imepay'
    CONNECT_IPS='connect_ips'
    OTHER='other'

class ApprovalInfo(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    is_approved=models.BooleanField(default=False)
    reviewed_by=models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    reviewed_at=models.DateTimeField(auto_now_add=True)
    remarks=models.TextField(blank=True,null=True)


    def __str__(self):
        return f"Approved by {self.reviewed_by.username if self.reviewed_by else 'Unknown'} at {self.reviewed_at}"
    
class Transaction(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    amount=models.DecimalField(max_digits=10,decimal_places=2)
    transaction_type=models.CharField(max_length=20,choices=TransactionType.choices)
    category=models.CharField(max_length=100)
    description=models.TextField()
    account=models.ForeignKey(Account,on_delete=models.CASCADE)
    voucher_number=models.CharField(max_length=100)
    status=models.CharField(max_length=20,choices=TransactionStatus.choices,default=TransactionStatus.PENDING)
    receipt=models.FileField(upload_to='receipts',blank=True,null=True)
    payment_method=models.CharField(max_length=20,choices=PaymentMethod.choices)
    date=models.DateField()
    approval_info=models.OneToOneField(ApprovalInfo, on_delete=models.SET_NULL, null=True, blank=True)
    created_by=models.ForeignKey('auth.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='transactions_created')
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)

    class Meta:
        permissions = [
            ("view_report", "Can view transaction reports"),
        ]
        indexes = [
            models.Index(fields=['-updated_at', '-created_at']), 
            models.Index(fields=['status']),
            models.Index(fields=['payment_method']),  
            models.Index(fields=['approval_info']),  
            models.Index(fields=['account', '-updated_at']), 
            models.Index(fields=['date', 'transaction_type']),
            models.Index(fields=['date', 'status']),
            models.Index(fields=['transaction_type', 'category']),
            models.Index(fields=['category']),  # For category aggregations in reports
        ]



    def __str__(self):
        return f"{self.amount} {self.transaction_type} {self.category}"
