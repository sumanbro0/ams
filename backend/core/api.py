from ninja import NinjaAPI
from security.api import router as security_router
from billing.api import router as billing_router
from transaction.api import router as transaction_router
from account.api import router as account_router
from billing.invoice_api import router as invoice_router

api = NinjaAPI(
    servers=[
        {"url": "http://127.0.0.1:8000", "description": "Local Development"},
    ]
)

api.add_router("/security",security_router)
api.add_router("/billing",billing_router)
api.add_router("/transaction",transaction_router)
api.add_router("/account",account_router)
api.add_router("/invoice",invoice_router)