from django.db import models
from decimal import Decimal
class AccountTypeChoices(models.TextChoices):
    ASSET="ASSET"
    LIABILITY="LIABILITY"
    INCOME="INCOME"
    EXPENSE="EXPENSE"
    


# Create your models here.
class Account(models.Model):
    name=models.CharField(max_length=100)
    number=models.CharField(max_length=100)
    account_type=models.CharField(choices=AccountTypeChoices.choices,default=AccountTypeChoices.ASSET)
    category=models.CharField(max_length=100)
    opening_balance=models.DecimalField(max_digits=10,decimal_places=2)
    balance=models.DecimalField(max_digits=10,decimal_places=2,default=Decimal('0.00'))
    is_active=models.BooleanField(default=True)
    created_at=models.DateTimeField(auto_now_add=True,null=True,blank=True)
    updated_at=models.DateTimeField(auto_now=True,null=True,blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['account_type']),
            models.Index(fields=['is_active']),
            models.Index(fields=['-updated_at','-created_at']),
        ]

    def __str__(self):
        return self.name
    
    