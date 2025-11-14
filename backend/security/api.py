from ninja import Router
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.contrib.auth import authenticate

from .schema import LoginSchema,TokenSchema,RefreshSchema,UserSchema
from utils.auth import JWTAuth
from schemas import ErrorSchema


router = Router(tags=["Security"])



@router.post("/token/", response={200: TokenSchema,400: ErrorSchema},operation_id="login")
def obtain_token(request, payload: LoginSchema):
    try:
        user = authenticate(username=payload.username, password=payload.password)
        if not user:
            return 400, ErrorSchema(detail="Invalid credentials")
        
        refresh = RefreshToken.for_user(user)
        # refresh['role'] = user.profile.role  # Add custom claim
        refresh['role'] = user.userprofile.role
        
        return TokenSchema(access=str(refresh.access_token), refresh=str(refresh))
    except:
        return 400, ErrorSchema(detail="Invalid credentials")

@router.post("/token/refresh/", response={200: TokenSchema,401: ErrorSchema},operation_id="refresh_token")
def refresh_token(request, payload: RefreshSchema):
    try:
        refresh = RefreshToken(payload.refresh)
        # refresh['role'] = refresh.get('role')  # Preserve role claim
        refresh['role'] = refresh.get('role')
        
        return TokenSchema(access=str(refresh.access_token), refresh=str(refresh))
    except:
        return 401, ErrorSchema(detail="Invalid Refresh Token")
    

@router.get("/me", auth=JWTAuth(),operation_id="get_me",response={200: UserSchema,401: ErrorSchema})
def my_endpoint(request):
    try:
        return request.user
    except:
        return 401, ErrorSchema(detail="Invalid Token")
