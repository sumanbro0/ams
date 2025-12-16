from ninja import Router
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.contrib.auth import authenticate

from .schema import LoginSchema,TokenSchema,RefreshSchema,UserSchema
from utils.auth import JWTAuth
from schemas import ErrorSchema, ForbiddenSchema
from monitor.utils import (
    log_auth_activity,
    create_security_alert
)
from monitor.models import ActionChoices, SeverityChoices


router = Router(tags=["Security"])



@router.post("/token/", response={200: TokenSchema,400: ErrorSchema},operation_id="login")
def obtain_token(request, payload: LoginSchema):
    try:
        user = authenticate(username=payload.username, password=payload.password)
        if not user:
            # Log failed login attempt
            log_auth_activity(
                user=None,
                action=ActionChoices.LOGIN,
                username=payload.username,
                is_success=False,
                additional_info="Invalid credentials"
            )
            
            # Create security alert for failed login
            create_security_alert(
                event_type="Login Failed",
                message=f"Failed login attempt for username '{payload.username}'",
                severity=SeverityChoices.WARNING
            )
            
            return 400, ErrorSchema(detail="Invalid credentials")
        
        refresh = RefreshToken.for_user(user)
        # refresh['role'] = user.profile.role  # Add custom claim
        refresh['role'] = user.userprofile.role
        
        # Log successful login
        log_auth_activity(
            user=user,
            action=ActionChoices.LOGIN,
            username=payload.username,
            is_success=True
        )
        
        # Get user permissions (full format: app.permission_codename)
        permissions = list(user.get_all_permissions())
        
        return TokenSchema(
            access=str(refresh.access_token), 
            refresh=str(refresh),
            permissions=permissions
        )
    except Exception as e:
        # Log failed login due to exception
        log_auth_activity(
            user=None,
            action=ActionChoices.LOGIN,
            username=payload.username,
            is_success=False,
            additional_info=f"Exception: {str(e)}"
        )
        
        # Create security alert for failed login
        create_security_alert(
            event_type="Login Error",
            message=f"Login error for username '{payload.username}': {str(e)}",
            severity=SeverityChoices.CRITICAL
        )
        
        return 400, ErrorSchema(detail="Invalid credentials")

@router.post("/token/refresh/", response={200: TokenSchema,401: ErrorSchema},operation_id="refresh_token")
def refresh_token(request, payload: RefreshSchema):
    try:
        refresh = RefreshToken(payload.refresh)
        # refresh['role'] = refresh.get('role')  # Preserve role claim
        refresh['role'] = refresh.get('role')
        
        return TokenSchema(access=str(refresh.access_token), refresh=str(refresh))
    except Exception as e:
        # Create security alert for invalid token refresh attempt
        create_security_alert(
            event_type="Invalid Token Refresh",
            message=f"Invalid or expired refresh token used. Error: {str(e)}",
            severity=SeverityChoices.WARNING
        )
        
        return 401, ErrorSchema(detail="Invalid Refresh Token")
    

@router.get("/me", auth=JWTAuth(),operation_id="get_me",response={200: UserSchema,401: ErrorSchema})
def my_endpoint(request):
    try:
        user = request.user
        # Get user permissions (full format: app.permission_codename)
        permissions = list(user.get_all_permissions())
        
        # Create user schema with permissions
        user_data = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'userprofile': user.userprofile if hasattr(user, 'userprofile') else None,
            'permissions': permissions
        }
        return UserSchema(**user_data)
    except:
        return 401, ErrorSchema(detail="Invalid Token")
