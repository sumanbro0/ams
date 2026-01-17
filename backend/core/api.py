from ninja import NinjaAPI, Router, Schema
from security.api import router as security_router
from billing.api import router as billing_router
from transaction.api import router as transaction_router
from transaction.report_api import router as report_router
from account.api import router as account_router
from billing.invoice_api import router as invoice_router
from monitor.api import router as monitor_router
from transaction.models import Transaction
from monitor.models import Alert
from utils.auth import JWTAuth, check_permission
from schemas import SuccessSchema, ForbiddenSchema

api = NinjaAPI(
    servers=[
        {"url": "http://127.0.0.1:8000", "description": "Local Development"},
    ]
)

api.add_router("/security",security_router)
api.add_router("/billing",billing_router)
api.add_router("/transaction",transaction_router)
api.add_router("/reports",report_router)
api.add_router("/account",account_router)
api.add_router("/invoice",invoice_router)
api.add_router("/monitor",monitor_router)

# Counts endpoint
counts_router = Router(auth=JWTAuth(), tags=["counts"])

class CountsSchema(Schema):
    pending_approvals: int
    unread_alerts: int

@counts_router.get("/counts", response={200: SuccessSchema[CountsSchema], 403: ForbiddenSchema}, operation_id="get_counts")
def get_counts(request):
    """Get counts for sidebar items."""
    # Check permissions - user needs to be authenticated
    if not request.user.is_authenticated:
        return 403, ForbiddenSchema(detail="Authentication required")
    
    try:
        # Count pending approvals (transactions with approval_info__isnull=True)
        pending_approvals = Transaction.objects.filter(approval_info__isnull=True).count()
        
        # Count unread alerts
        unread_alerts = Alert.objects.filter(is_read=False).count()
        
        counts = CountsSchema(
            pending_approvals=pending_approvals,
            unread_alerts=unread_alerts
        )
        
        return 200, SuccessSchema(detail="Counts retrieved successfully", data=counts)
    except Exception as e:
        from ninja.errors import HttpError
        raise HttpError(400, f"Failed to retrieve counts: {str(e)}")

api.add_router("", counts_router)