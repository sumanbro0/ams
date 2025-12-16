"""
Django signals for Bill and Invoice models.
"""
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Bill, Invoice
from utils.pusher_service import publish_created, publish_updated, publish_deleted
from .schema import BillSchema, InvoiceOutSchema

def serialize_bill(bill: Bill) -> dict:
    """Serialize bill to dict for Pusher."""
    return BillSchema.from_orm(bill).model_dump(mode='json')


def serialize_invoice(invoice: Invoice) -> dict:
    """Serialize invoice to dict for Pusher."""
       
    return InvoiceOutSchema.from_orm(invoice).model_dump(mode='json')


@receiver(post_save, sender=Bill)
def bill_saved(sender, instance: Bill, created, **kwargs):
    """Send Pusher event when bill is created or updated."""
    if kwargs.get('raw', False):
        return
    
    data = serialize_bill(instance)
    
    if created:
        publish_created(
            "bills",
            "bill.created",
            data
        )
    else:
        publish_updated(
            "bills",
            "bill.updated",
            data
        )


@receiver(post_delete, sender=Bill)
def bill_deleted(sender, instance: Bill, **kwargs):
    """Send Pusher event when bill is deleted."""
    data = {
        "id": instance.id,
    }
    publish_deleted(
        "bills",
        "bill.deleted",
        data
    )


@receiver(post_save, sender=Invoice)
def invoice_saved(sender, instance: Invoice, created, **kwargs):
    """Send Pusher event when invoice is created or updated."""
    if kwargs.get('raw', False):
        return
    
    data = serialize_invoice(instance)
    
    if created:
        publish_created(
            "invoices",
            "invoice.created",
            data
        )
    else:
        publish_updated(
            "invoices",
            "invoice.updated",
            data
        )


@receiver(post_delete, sender=Invoice)
def invoice_deleted(sender, instance: Invoice, **kwargs):
    """Send Pusher event when invoice is deleted."""
    data = {
        "id": instance.id,
    }
    publish_deleted(
        "invoices",
        "invoice.deleted",
        data
    )

