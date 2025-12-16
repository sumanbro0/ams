from django.shortcuts import render
from .models import ActivityLog,Alert, SeverityChoices

# Create your views here.


def log_activity(action, entity, entity_id, user=None, is_success=True, details=""):
    ActivityLog.objects.create(
        user=user,
        action=action,
        entity=entity,
        entity_id=entity_id,
        is_success=is_success,
        details=details
    )


def create_alert(message, severity=SeverityChoices.INFO, user=None):
    Alert.objects.create(
        user=user,
        message=message,
        severity=severity
    )