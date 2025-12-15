"""
Utility functions for monitoring - alerts and activity logging.
"""
from django.contrib.auth.models import User
from typing import Optional
from .models import Alert, ActivityLog, SeverityChoices, ActionChoices
from utils.format import format_currency
from django.conf import settings


# Constants
LARGE_TRANSACTION_THRESHOLD = settings.LARGE_TRANSACTION_THRESHOLD


def create_alert(
    title: str,
    message: str,
    severity: str = SeverityChoices.INFO,
    user: Optional[User] = None
) -> Alert:
    """
    Create an alert in the system.
    
    Args:
        title: Alert title
        message: Alert message/description
        severity: Severity level (INFO, WARNING, CRITICAL)
        user: Optional user to associate the alert with (None for system-wide)
    
    Returns:
        Created Alert instance
    """
    return Alert.objects.create(
        title=title,
        message=message,
        severity=severity,
        user=user
    )


def log_activity(
    user: Optional[User],
    action: str,
    entity: str,
    entity_id: str,
    details: str,
    is_success: bool = True
) -> ActivityLog:
    """
    Log an activity in the system.
    
    Args:
        user: User who performed the action (None for system actions)
        action: Action type (CREATE, UPDATE, DELETE, LOGIN)
        entity: Entity type being acted upon (e.g., "Transaction", "Bill")
        entity_id: ID of the entity
        details: Description of the activity
        is_success: Whether the action was successful
    
    Returns:
        Created ActivityLog instance
    """
    return ActivityLog.objects.create(
        user=user,
        action=action,
        entity=entity,
        entity_id=str(entity_id),
        details=details,
        is_success=is_success
    )


def create_large_transaction_alert(
    transaction_id: str,
    amount: float,
    transaction_type: str,
    account_name: str,
    user: Optional[User] = None
) -> Optional[Alert]:
    """
    Create an alert for large transactions (>20k NPR).
    
    Args:
        transaction_id: ID of the transaction
        amount: Transaction amount
        transaction_type: Type of transaction (DEPOSIT/WITHDRAW)
        account_name: Name of the associated account
        user: Optional user to notify
    
    Returns:
        Alert instance if created, None if amount below threshold
    """
    if amount > LARGE_TRANSACTION_THRESHOLD:
        formatted_amount = format_currency(amount)
        return create_alert(
            title="Large Transaction Alert",
            message=f"A large {transaction_type.lower()} transaction of {formatted_amount} has been submitted for account '{account_name}'. Transaction ID: {transaction_id}",
            severity=SeverityChoices.WARNING,
            user=user
        )
    return None


def create_failed_operation_alert(
    operation: str,
    error_message: str,
    entity: str = "",
    entity_id: str = "",
    user: Optional[User] = None
) -> Alert:
    """
    Create an alert for failed critical operations.
    
    Args:
        operation: Name of the operation that failed
        error_message: Error description
        entity: Entity type involved (optional)
        entity_id: Entity ID involved (optional)
        user: Optional user to notify
    
    Returns:
        Created Alert instance
    """
    entity_info = f" [{entity}:{entity_id}]" if entity and entity_id else ""
    return create_alert(
        title=f"Operation Failed: {operation}",
        message=f"Critical operation '{operation}' failed{entity_info}. Error: {error_message}",
        severity=SeverityChoices.CRITICAL,
        user=user
    )


def create_security_alert(
    event_type: str,
    message: str,
    user: Optional[User] = None,
    severity: str = SeverityChoices.WARNING
) -> Alert:
    """
    Create an alert for security events.
    
    Args:
        event_type: Type of security event (e.g., "Login Failed", "Unauthorized Access")
        message: Event description
        user: Optional user involved
        severity: Severity level (default: WARNING)
    
    Returns:
        Created Alert instance
    """
    return create_alert(
        title=f"Security Event: {event_type}",
        message=message,
        severity=severity,
        user=user
    )


def log_transaction_activity(
    user: User,
    action: str,
    transaction_id: str,
    amount: float,
    transaction_type: str,
    account_name: str,
    is_success: bool = True,
    additional_info: str = ""
) -> ActivityLog:
    """
    Log transaction-related activity with formatted currency.
    
    Args:
        user: User performing the action
        action: Action type (CREATE, UPDATE, DELETE)
        transaction_id: ID of the transaction
        amount: Transaction amount
        transaction_type: Type of transaction
        account_name: Name of the associated account
        is_success: Whether the action was successful
        additional_info: Any additional details
    
    Returns:
        Created ActivityLog instance
    """
    formatted_amount = format_currency(amount)
    details = f"{transaction_type} of {formatted_amount} for account '{account_name}'"
    if additional_info:
        details += f". {additional_info}"
    
    return log_activity(
        user=user,
        action=action,
        entity="Transaction",
        entity_id=transaction_id,
        details=details,
        is_success=is_success
    )


def log_bill_activity(
    user: User,
    action: str,
    bill_id: int,
    amount: float,
    vendor: str,
    is_success: bool = True,
    additional_info: str = ""
) -> ActivityLog:
    """
    Log bill-related activity with formatted currency.
    
    Args:
        user: User performing the action
        action: Action type (CREATE, UPDATE, DELETE)
        bill_id: ID of the bill
        amount: Bill amount
        vendor: Vendor name
        is_success: Whether the action was successful
        additional_info: Any additional details
    
    Returns:
        Created ActivityLog instance
    """
    formatted_amount = format_currency(amount)
    details = f"Bill of {formatted_amount} for vendor '{vendor}'"
    if additional_info:
        details += f". {additional_info}"
    
    return log_activity(
        user=user,
        action=action,
        entity="Bill",
        entity_id=str(bill_id),
        details=details,
        is_success=is_success
    )


def log_invoice_activity(
    user: User,
    action: str,
    invoice_id: int,
    amount: float,
    customer_name: str,
    invoice_number: str,
    is_success: bool = True,
    additional_info: str = ""
) -> ActivityLog:
    """
    Log invoice-related activity with formatted currency.
    
    Args:
        user: User performing the action
        action: Action type (CREATE, UPDATE, DELETE)
        invoice_id: ID of the invoice
        amount: Invoice total amount
        customer_name: Customer name
        invoice_number: Invoice number
        is_success: Whether the action was successful
        additional_info: Any additional details
    
    Returns:
        Created ActivityLog instance
    """
    formatted_amount = format_currency(amount)
    details = f"Invoice #{invoice_number} of {formatted_amount} for customer '{customer_name}'"
    if additional_info:
        details += f". {additional_info}"
    
    return log_activity(
        user=user,
        action=action,
        entity="Invoice",
        entity_id=str(invoice_id),
        details=details,
        is_success=is_success
    )


def log_account_activity(
    user: User,
    action: str,
    account_id: int,
    account_name: str,
    account_type: str,
    is_success: bool = True,
    additional_info: str = ""
) -> ActivityLog:
    """
    Log account-related activity.
    
    Args:
        user: User performing the action
        action: Action type (CREATE, UPDATE, DELETE)
        account_id: ID of the account
        account_name: Name of the account
        account_type: Type of account
        is_success: Whether the action was successful
        additional_info: Any additional details
    
    Returns:
        Created ActivityLog instance
    """
    details = f"Account '{account_name}' ({account_type})"
    if additional_info:
        details += f". {additional_info}"
    
    return log_activity(
        user=user,
        action=action,
        entity="Account",
        entity_id=str(account_id),
        details=details,
        is_success=is_success
    )


def log_auth_activity(
    user: Optional[User],
    action: str,
    username: str,
    is_success: bool = True,
    additional_info: str = ""
) -> ActivityLog:
    """
    Log authentication-related activity.
    
    Args:
        user: User involved (None for failed logins)
        action: Action type (LOGIN)
        username: Username attempted
        is_success: Whether the action was successful
        additional_info: Any additional details (e.g., IP address)
    
    Returns:
        Created ActivityLog instance
    """
    details = f"User '{username}' {'logged in successfully' if is_success else 'login failed'}"
    if additional_info:
        details += f". {additional_info}"
    
    return log_activity(
        user=user,
        action=action,
        entity="User",
        entity_id=username,
        details=details,
        is_success=is_success
    )