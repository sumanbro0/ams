"""
Django signals for Account model.
"""
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Account
from .schema import AccountReadSchema
from utils.pusher_service import publish_created, publish_updated, publish_deleted


def serialize_account(account: Account) -> dict:
    """Serialize account to dict for Pusher."""
    return AccountReadSchema.from_orm(account).model_dump(mode='json')


@receiver(post_save, sender=Account)
def account_saved(sender, instance: Account, created, **kwargs):
    """Send Pusher event when account is created or updated."""
    if kwargs.get('raw', False):
        return
    
    data = serialize_account(instance)
    
    if created:
        publish_created(
            "accounts",
            "account.created",
            data
        )
    else:
        publish_updated(
            "accounts",
            "account.updated",
            data
        )


@receiver(post_delete, sender=Account)
def account_deleted(sender, instance: Account, **kwargs):
    """Send Pusher event when account is deleted."""
    data = {
        "id": instance.id,
    }
    publish_deleted(
        "accounts",
        "account.deleted",
        data
    )

