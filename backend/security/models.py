from django.db import models
from django.contrib.auth.models import User
# Create your models here.

class Role(models.TextChoices):
    ACCOUNTANT = 'ACCOUNTANT', 'Accountant'
    MANAGER = 'MANAGER', 'Manager'
    CUSTOMER = 'CUSTOMER', 'Customer'


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)

    @property
    def role(self):
        """Get role from user's groups."""
        group_names = {g.name for g in self.user.groups.all()}  # Uses prefetched data
        if Role.MANAGER in group_names:
            return Role.MANAGER
        elif Role.ACCOUNTANT in group_names:
            return Role.ACCOUNTANT
        return Role.CUSTOMER

    def __str__(self):
        return f"{self.user.username} - {self.role}"