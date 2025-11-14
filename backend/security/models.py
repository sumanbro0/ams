from django.db import models
from django.contrib.auth.models import User
# Create your models here.

class Role(models.TextChoices):
    ACCOUNTANT = 'ACCOUNTANT', 'Accountant'
    MANAGER = 'MANAGER', 'Manager'
    CUSTOMER = 'CUSTOMER', 'Customer'


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(choices=Role.choices, default=Role.MANAGER, max_length=20)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)

    def __str__(self):
        return f"{self.user.username} - {self.role}"