"""
Django signals for Transaction and ApprovalInfo models.
"""
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.db import transaction
from .models import Transaction, ApprovalInfo, TransactionStatus
from .schema import TransactionReadSchema, ApproveableTransactionReadSchema
from account.models import Account
from utils.pusher_service import publish_created, publish_updated, publish_deleted


def serialize_transaction(trans: Transaction, include_approval_info: bool = False) -> dict:
    """Serialize transaction to dict for Pusher."""
    if include_approval_info:
        return ApproveableTransactionReadSchema.from_orm(trans).model_dump(mode='json')
    else:
        return TransactionReadSchema.from_orm(trans).model_dump(mode='json')



@receiver(post_save, sender=Transaction)
def transaction_saved(sender, instance: Transaction, created, **kwargs):
    """Send Pusher event when transaction is created or updated."""
    # Skip if this is from a migration or fixture load
    if kwargs.get('raw', False):
        return
    
    # Serialize transaction
    include_approval = instance.approval_info is not None or instance.created_by is not None
    data = serialize_transaction(instance, include_approval_info=include_approval)
    
    if created:
        # New transaction created
        published=publish_created(
            "transactions",
            "transaction.created",
            data
        )
        
        
        # If it's pending, also notify on approvals channel
        if instance.status == TransactionStatus.PENDING and instance.approval_info is None:
            publish_created(
                "approvals",
                "approval.pending",
                data
            )

    else:
        # Transaction updated
        publish_updated(
            "transactions",
            "transaction.updated",
            data
        )
        
        # If approval status changed, notify
        if instance.approval_info:
            publish_updated(
                "approvals",
                "approval.updated",
                data
            )
        
        # If status changed to completed/failed, update account balance
        if instance.status in [TransactionStatus.COMPLETED, TransactionStatus.FAILED]:
            # Send account balance update
            account_data = {
                "id": instance.account.id,
                "name": instance.account.name,
                "balance": float(instance.account.balance),
            }
            publish_updated(
                "accounts",
                "account.balance_updated",
                account_data
            )


@receiver(post_delete, sender=Transaction)
def transaction_deleted(sender, instance: Transaction, **kwargs):
    """Send Pusher event when transaction is deleted."""
    data = {
        "id": str(instance.id),
    }
    publish_deleted(
        "transactions",
        "transaction.deleted",
        data
    )


@receiver(post_save, sender=ApprovalInfo)
def approval_info_saved(sender, instance: ApprovalInfo, created, **kwargs):
    """Send Pusher event when approval info is created or updated."""
    if kwargs.get('raw', False):
        return
    
    try:
        # Get the transaction
        trans = instance.transaction if hasattr(instance, 'transaction') else None
        if not trans:
            # Try to get it via reverse relation
            trans = Transaction.objects.filter(approval_info=instance).first()
        
        if trans:
            # Serialize with approval info
            data = serialize_transaction(trans, include_approval_info=True)
            
            if created:
                publish_created(
                    "approvals",
                    "approval.created",
                    data
                )
            else:
                publish_updated(
                    "approvals",
                    "approval.updated",
                    data
                )
            
            # Also update transaction channel
            publish_updated(
                "transactions",
                "transaction.updated",
                data
            )
            
            # Update account balance if approved/rejected
            if trans.status in [TransactionStatus.COMPLETED, TransactionStatus.FAILED]:
                account_data = {
                    "id": trans.account.id,
                    "name": trans.account.name,
                    "balance": float(trans.account.balance),
                }
                publish_updated(
                    "accounts",
                    "account.balance_updated",
                    account_data
                )
    except Exception as e:
        print(f"Error in approval_info_saved signal: {str(e)}")

