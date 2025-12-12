from ninja import Router
from ninja.errors import HttpError
from utils.auth import JWTAuth
from .schema import MonitorLogSchema
from .models import Alert, ActivityLog
from billing.models import Invoice, Bill
from django.utils import timezone
from datetime import timedelta
from transaction.models import Transaction
from django.db.models import Q

router = Router(auth=JWTAuth(), tags=["monitoring"])

def do_alert_checks():
    try:
        # Check overdue invoices
        if not Alert.objects.filter(
            title="Overdue Invoices",
            is_read=False,
            created_at__gte=timezone.now() - timedelta(days=1)
        ).exists():
            overdue = Invoice.objects.filter(
                due_date__lt=timezone.now(),
                status='unpaid'
            )
            if overdue.exists():
                Alert.objects.create(
                    title="Overdue Invoices",
                    message=f"There are {overdue.count()} overdue invoices.",
                    severity='CRITICAL',
                    is_read=False,
                    user=None
                )

        # Check overdue bills
        if not Alert.objects.filter(
            title="Bills Overdue",
            is_read=False,
            created_at__gte=timezone.now() - timedelta(days=1)
        ).exists():
            overdue = Bill.objects.filter(
                due_date__lt=timezone.now()
            ).exclude(status__in=['paid', 'cancelled'])
            
            if overdue.exists():
                Alert.objects.create(
                    title="Bills Overdue",
                    message=f"There are {overdue.count()} overdue bills to be paid.",
                    severity='HIGH',
                    is_read=False,
                    user=None
                )

        # Check unreviewed transactions
        if not Alert.objects.filter(
            title="Unreviewed Transactions",
            is_read=False,
            created_at__gte=timezone.now() - timedelta(days=1)
        ).exists():
            unreviewed = Transaction.objects.filter(approval_info__isnull=True)
            
            if unreviewed.exists():
                Alert.objects.create(
                    title="Unreviewed Transactions",
                    message=f"There are {unreviewed.count()} unreviewed transactions.",
                    severity='MEDIUM',
                    is_read=False,
                    user=None
                )
        
        return True
    except Exception as e:
        return False

@router.get("/", operation_id="get_monitor_logs", response=MonitorLogSchema)
def get_monitor_logs(request):
    try:
        do_alert_checks()
        alerts = list(Alert.objects.all().order_by('-created_at'))
        activity_logs = list(ActivityLog.objects.all().order_by('-timestamp')[:50])
        return MonitorLogSchema(alerts=alerts, activity_logs=activity_logs)
    except Exception as e:
        raise HttpError(400, str(e))