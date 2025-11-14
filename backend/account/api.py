from ninja import Router

router = Router()

@router.get("/")
def account(request):
    return {"message": "Account"}