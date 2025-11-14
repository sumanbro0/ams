from ninja import Router

router = Router()

@router.get("/")
def billing(request):
    return {"message": "Billing"}
