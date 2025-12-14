"""
Django signals for Alert and ActivityLog models.
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Alert, ActivityLog
from utils.pusher_service import publish_created, publish_updated
from .schema import AlertSchema, ActivityLogSchema

def serialize_alert(alert: Alert) -> dict:
    """Serialize alert to dict for Pusher."""
    return AlertSchema.from_orm(alert).model_dump(mode='json')


def serialize_activity_log(activity_log: ActivityLog) -> dict:
    """Serialize activity log to dict for Pusher."""
    return ActivityLogSchema.from_orm(activity_log).model_dump(mode='json')


@receiver(post_save, sender=Alert)
def alert_saved(sender, instance: Alert, created, **kwargs):
    """Send Pusher event when alert is created or updated."""
    if kwargs.get('raw', False):
        return
    
    data = serialize_alert(instance)
    
    if created:
        publish_created(
            "monitoring",
            "alert.created",
            data
        )
    else:
        # Only send update if is_read changed
        update_fields = kwargs.get('update_fields')
        if update_fields and 'is_read' in update_fields:
            publish_updated(
                "monitoring",
                "alert.updated",
                data
            )


@receiver(post_save, sender=ActivityLog)
def activity_log_saved(sender, instance: ActivityLog, created, **kwargs):
    """Send Pusher event when activity log is created or updated."""
    if kwargs.get('raw', False):
        return
    
    data = serialize_activity_log(instance)
    
    if created:
        publish_created(
            "monitoring",
            "activity_log.created",
            data
        )
    else:
        # Only send update if is_read changed
        update_fields = kwargs.get('update_fields')
        if update_fields and 'is_read' in update_fields:
            publish_updated(
                "monitoring",
                "activity_log.updated",
                data
            )