

from typing import Any


from schemas import IdSchema


from ninja import Router
from ninja.errors import HttpError
from schemas import IdSchema, SuccessSchema, ForbiddenSchema
from utils.auth import JWTAuth, check_permission
from .schema import MonitorLogSchema
from .models import Alert, ActivityLog, SeverityChoices
from billing.models import Invoice, Bill
from django.utils import timezone
from datetime import timedelta
from transaction.models import Transaction

router = Router(auth=JWTAuth(), tags=["monitoring"])


@router.post("/check-alerts", operation_id="check_alerts",response={200:SuccessSchema[None], 403: ForbiddenSchema})
def check_alerts(request):
    permission_check = check_permission(request.user, 'monitor.view_activitylog')
    if permission_check:
        return permission_check
    try:
    
        overdue = Invoice.objects.filter(
            due_date__lt=timezone.now(),
            status='unpaid'
        )
        if overdue.exists():
            Alert.objects.create(
                title=f"Overdue Invoices- checked at {timezone.now().strftime('%Y-%m-%d %H:%M:%S')}",
                message=f"There are {overdue.count()} overdue invoices.",
                severity=SeverityChoices.CRITICAL,
                is_read=False,
                user=None
            )

    
        overdue = Bill.objects.filter(
            due_date__lt=timezone.now()
        ).exclude(status__in=['paid', 'cancelled'])
        
        if overdue.exists():
            Alert.objects.create(
                title=f"Bills Overdue- checked at {timezone.now().strftime('%Y-%m-%d %H:%M:%S')}",
                message=f"There are {overdue.count()} overdue bills to be paid.",
                severity=SeverityChoices.CRITICAL,
                is_read=False,
                user=None
            )

     
        unreviewed = Transaction.objects.filter(approval_info__isnull=True)
        
        if unreviewed.exists():
            Alert.objects.create(
                title=f"Unreviewed Transactions- checked at {timezone.now().strftime('%Y-%m-%d %H:%M:%S')}",
                message=f"There are {unreviewed.count()} unreviewed transactions.",
                severity=SeverityChoices.WARNING,
                is_read=False,
                user=None
            )
        
        return 200,SuccessSchema[None](detail="Alerts checked",data=None)
    except Exception as e:
        raise HttpError(400, f"Alerts checking failed: {str(e)}")

@router.get("/", operation_id="get_monitor_logs", response={200: MonitorLogSchema, 403: ForbiddenSchema})
def get_monitor_logs(request):
    permission_check = check_permission(request.user, 'monitor.view_activitylog')
    if permission_check:
        return permission_check
    try:
        alerts = list(Alert.objects.select_related('user',).all().order_by('-created_at')[:50])
        activity_logs = list(ActivityLog.objects.select_related('user').all().order_by('-timestamp')[:50])
        return MonitorLogSchema(alerts=alerts, activity_logs=activity_logs)
    except Exception as e:
        raise HttpError(400, f"Monitor logs retrieval failed: {str(e)}")


@router.put("/mark-all-alerts-as-read", operation_id="mark_all_alerts_as_read",response={200:SuccessSchema[None], 403: ForbiddenSchema})
def mark_all_alerts_as_read(request ):
    permission_check = check_permission(request.user, 'monitor.view_activitylog')
    if permission_check:
        return permission_check
    try:
        Alert.objects.all().update(is_read=True)
        return 200,SuccessSchema[None](detail="All alerts marked as read",data=None)
    except Exception as e:
        raise HttpError(400, f"All alerts marking as read failed: {str(e)}")

@router.put("/mark-all-activity-logs-as-read", operation_id="mark_all_activity_logs_as_read",response={200:SuccessSchema[None], 403: ForbiddenSchema})
def mark_all_activity_logs_as_read(request):
    permission_check = check_permission(request.user, 'monitor.view_activitylog')
    if permission_check:
        return permission_check
    try:
        ActivityLog.objects.all().update(is_read=True)
        return 200,SuccessSchema[None](detail="All activity logs marked as read",data=None)
    except Exception as e:
        raise HttpError(400, f"All activity logs marking as read failed: {str(e)}")

@router.put("/alert/{alert_id}", operation_id="mark_alert_as_read",response={200:SuccessSchema[IdSchema], 403: ForbiddenSchema})
def mark_alert_as_read(request, alert_id: int):
    permission_check = check_permission(request.user, 'monitor.view_activitylog')
    if permission_check:
        return permission_check
    try:
        alert = Alert.objects.get(id=alert_id)
        alert.is_read = True
        alert.save()
        return 200,SuccessSchema[IdSchema](detail="Alert marked as read",data=IdSchema(id=alert_id))
    except Exception as e:
        
        raise HttpError(400, f"Alert marking as read failed: {str(e)}")

@router.put("/activity-log/{activity_log_id}", operation_id="mark_activity_log_as_read",response={200:SuccessSchema[IdSchema], 403: ForbiddenSchema})
def mark_activity_log_as_read(request, activity_log_id: int):
    permission_check = check_permission(request.user, 'monitor.view_activitylog')
    if permission_check:
        return permission_check
    try:
        activity_log = ActivityLog.objects.get(id=activity_log_id)
        activity_log.is_read = True
        activity_log.save()
        return 200,SuccessSchema[IdSchema](detail="Activity log marked as read",data=IdSchema(id=activity_log_id))
    except Exception as e:
        raise HttpError(400, f"Activity log marking as read failed: {str(e)}")


@router.delete("/clear-all-alerts", operation_id="clear_all_alerts",response={200:SuccessSchema[None], 403: ForbiddenSchema})
def clear_all_alerts(request):
    permission_check = check_permission(request.user, 'monitor.view_activitylog')
    if permission_check:
        return permission_check
    try:
        Alert.objects.all().delete()
        return 200,SuccessSchema[None](detail="All alerts cleared",data=None)
    except Exception as e:
        raise HttpError(400, f"All alerts clearing failed: {str(e)}")