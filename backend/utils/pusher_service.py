"""
Pusher service utility for sending realtime events.
"""
import json
from datetime import datetime, date
from decimal import Decimal
from types import MappingProxyType
from typing import Any, Dict, Optional
from uuid import UUID
from enum import Enum
from django.conf import settings
import pusher

# Initialize Pusher client
pusher_client = None


def serialize_for_json(obj: Any) -> Any:
    """
    Recursively serialize data for JSON, converting UUIDs, Decimals, dates, enums, and other non-serializable types.
    """
    # Handle None
    if obj is None:
        return None
    
    # Handle basic types that are already JSON-serializable
    if isinstance(obj, (str, int, float, bool)):
        return obj
    
    # Handle UUID
    if isinstance(obj, UUID):
        return str(obj)
    
    # Handle Decimal
    if isinstance(obj, Decimal):
        return float(obj)
    
    # Handle dates and datetimes
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    
    # Handle mappingproxy (immutable dict-like object) - must check before dict
    if isinstance(obj, MappingProxyType):
        return {key: serialize_for_json(value) for key, value in obj.items()}
    
    # Handle enums (Django TextChoices and Python enums)
    # Check for Enum first, then check for enum-like objects
    if isinstance(obj, Enum):
        return obj.value if hasattr(obj, 'value') else str(obj)
    
    # Check if it's an enum member (Django TextChoices pattern)
    # Django TextChoices have a 'value' and 'label' attribute
    if hasattr(obj, 'value') and hasattr(obj, 'label') and not isinstance(obj, (str, int, float, bool)):
        try:
            return obj.value
        except (AttributeError, TypeError):
            pass
    
    # Check if it's a simple enum-like object with just 'value'
    if hasattr(obj, 'value') and not isinstance(obj, (str, int, float, bool, dict, list, tuple)):
        try:
            value = obj.value
            # Recursively serialize the value
            return serialize_for_json(value)
        except (AttributeError, TypeError):
            pass
    
    # Handle dict (check after mappingproxy)
    if isinstance(obj, dict):
        return {key: serialize_for_json(value) for key, value in obj.items()}
    
    # Handle list and tuple
    if isinstance(obj, (list, tuple)):
        return [serialize_for_json(item) for item in obj]
    
    # Handle set
    if isinstance(obj, set):
        return [serialize_for_json(item) for item in obj]
    
    # Handle objects with __dict__ attribute (but skip types, modules, and classes)
    if hasattr(obj, '__dict__'):
        # Skip if it's a type, module, or class
        if isinstance(obj, type) or (hasattr(obj, '__module__') and hasattr(obj, '__name__')):
            return str(obj)
        try:
            return serialize_for_json(obj.__dict__)
        except (AttributeError, TypeError, RecursionError):
            return str(obj)
    
    # Final fallback - convert to string representation
    try:
        return str(obj)
    except Exception:
        return None


def get_pusher_client():
    """Get or initialize Pusher client."""
    global pusher_client
    if pusher_client is None:
        pusher_client = pusher.Pusher(
            app_id=settings.PUSHER_APP_ID,
            key=settings.PUSHER_KEY,
            secret=settings.PUSHER_SECRET,
            cluster=settings.PUSHER_CLUSTER,
            ssl=True
        )
    return pusher_client


def publish_event(
    channel: str,
    event: str,
    data: Any,
    event_type: str = "created"
) -> bool:
    """
    Publish an event to Pusher channel.
    
    Args:
        channel: Pusher channel name (e.g., 'transactions')
        event: Event name (e.g., 'transaction.created')
        data: Data to send (will be serialized to JSON)
        event_type: Type of event ('created', 'updated', 'deleted')
    
    Returns:
        bool: True if successful, False otherwise
    """
    try:
        if not settings.PUSHER_APP_ID or not settings.PUSHER_KEY:
            # Pusher not configured, skip silently
            return False
        
        client = get_pusher_client()
        
        # Serialize data to ensure UUIDs and other types are JSON-serializable
        serialized_data = serialize_for_json(data)
        
        # Prepare payload
        payload = {
            "event": event_type,
            "data": serialized_data,
            "timestamp": datetime.now().isoformat()
        }
        
        # Trigger event
        client.trigger(channel, event, payload)
        return True
    except Exception as e:
        # Log error but don't fail the request
        print(f"Pusher error: {str(e)}")
        return False


def publish_created(channel: str, event: str, data: Any) -> bool:
    """Publish a 'created' event."""
    published=publish_event(channel, event, data, "created")
    print("Published created event:", published,channel, event, data)
    if not published:
        print("Failed to publish created event:", channel, event, data)
    return published


def publish_updated(channel: str, event: str, data: Any) -> bool:
    """Publish an 'updated' event."""
    published=publish_event(channel, event, data, "updated")
    print("Published updated event:", published,channel, event, data)
    if not published:
        print("Failed to publish updated event:", channel, event, data)
    return published


def publish_deleted(channel: str, event: str, data: Any) -> bool:
    """Publish a 'deleted' event."""
    published=publish_event(channel, event, data, "deleted")
    print("Published deleted event:", published,channel, event, data)
    if not published:
        print("Failed to publish deleted event:", channel, event, data)
    return published

