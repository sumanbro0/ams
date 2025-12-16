from ninja.security import HttpBearer
from rest_framework_simplejwt.tokens import AccessToken
from django.contrib.auth.models import User
from django.core.cache import cache
from functools import wraps


from schemas import ForbiddenSchema

class JWTAuth(HttpBearer):
    def authenticate(self, request, token):
        try:
            access_token = AccessToken(token)
            user_id = access_token['user_id']
            if not user_id:
                return None
            
            cache_key = f"user_{user_id}"
            user = cache.get(cache_key)
            if user is None:
                user = User.objects.get(id=user_id)
                cache.set(cache_key, user, timeout=300)
            
            request.user = user
            return user
        except:
            return None

def check_permission(user, permission_codename):
    """
    Check if user has the specified permission.
    Returns None if permission is granted, or a tuple of (403, ForbiddenSchema) if denied.
    """
    if not user or not user.has_perm(permission_codename):
        print("permission denied",permission_codename)
        return 403, ForbiddenSchema(detail=f"cannot perform this action, Permission denied")
    return None

def check_if_any_permission(user, permission_codenames):
    """
    Check if user has any of the specified permissions.
    Returns None if permission is granted, or a tuple of (403, ForbiddenSchema) if denied.
    """
    if not user or not any(user.has_perm(perm) for perm in permission_codenames):
        print("permission denied",permission_codenames)
        return 403, ForbiddenSchema(detail=f"cannot perform this action, Permission denied")
    return None



def require_permission(permission_codename):
    def decorator(func):
        @wraps(func)
        def wrapper(request, *args, **kwargs):
            user = request.user
            if not user or not user.is_authenticated:
                return 403, ForbiddenSchema(detail="Authentication required")
            
            if not user.has_perm(permission_codename):
                return 403, ForbiddenSchema(detail="Permission denied")
            
            return func(request, *args, **kwargs)
        return wrapper
    return decorator
