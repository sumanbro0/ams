from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import UserProfile
from django.contrib.auth.models import User,Group
from django.contrib.auth.signals import user_logged_in, user_logged_out, user_login_failed
from django.core.cache import cache

def get_client_ip(request):
    """Extract client IP from request."""
    if request is None:
        return "Unknown"
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip or "Unknown"


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)
        
        # Import here to avoid circular imports
        from monitor.utils import create_security_alert, log_activity
        from monitor.models import SeverityChoices, ActionChoices
        
        # Log new user creation
        log_activity(
            user=None,  # System action
            action=ActionChoices.CREATE,
            entity="User",
            entity_id=str(instance.id),
            details=f"New user account created: {instance.username}",
            is_success=True
        )
        
        # Create security alert for new user registration
        create_security_alert(
            event_type="New User Registration",
            message=f"New user account registered: {instance.username} ({instance.email or 'No email'})",
            severity=SeverityChoices.INFO
        )
    else:
        cache_key = f"user_{instance.id}"
        keys=cache.keys(f"perm_{instance.id}_*")
        cache.delete_many(keys)
        cache.delete(cache_key)



@receiver(user_logged_in)
def log_user_login(sender, request, user, **kwargs):
    """Log successful Django login events."""
    from monitor.utils import log_auth_activity, create_security_alert
    from monitor.models import ActionChoices, SeverityChoices
    
    ip = get_client_ip(request)
    
    log_auth_activity(
        user=user,
        action=ActionChoices.LOGIN,
        username=user.username,
        is_success=True,
        additional_info=f"IP: {ip}"
    )


@receiver(user_logged_out)
def log_user_logout(sender, request, user, **kwargs):
    """Log user logout events."""
    from monitor.utils import log_activity
    from monitor.models import ActionChoices
    
    if user:
        ip = get_client_ip(request)
        
        log_activity(
            user=user,
            action=ActionChoices.LOGIN,  # Using LOGIN for auth-related actions
            entity="User",
            entity_id=str(user.id),
            details=f"User '{user.username}' logged out. IP: {ip}",
            is_success=True
        )


@receiver(user_login_failed)
def log_user_login_failed(sender, credentials, request, **kwargs):
    """Log failed login attempts from Django signals."""
    from monitor.utils import log_auth_activity, create_security_alert
    from monitor.models import ActionChoices, SeverityChoices
    
    username = credentials.get('username', 'Unknown')
    ip = get_client_ip(request)
    
    log_auth_activity(
        user=None,
        action=ActionChoices.LOGIN,
        username=username,
        is_success=False,
        additional_info=f"Failed login attempt. IP: {ip}"
    )
    
    # Create security alert for failed login
    create_security_alert(
        event_type="Login Failed",
        message=f"Failed login attempt for username '{username}' from IP: {ip}",
        severity=SeverityChoices.WARNING
    )