
from datetime import datetime
from typing import Optional
from ninja import Schema
from .models import SeverityChoices

class SimpleUserSchema(Schema):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str


class AlertSchema(Schema):
    id: int
    title: str
    message: str
    severity: SeverityChoices
    is_read: bool
    created_at: datetime
    user:Optional[SimpleUserSchema] = None

    class Config:
        from_attributes = True

class ActivityLogSchema(Schema):
    id: int
    action: str
    entity: str
    entity_id: str
    is_success: bool
    is_read: bool
    details: str
    created_at: datetime
    user:Optional[SimpleUserSchema] = None

    class Config:
        from_attributes = True

class MonitorLogSchema(Schema):
    alerts: list[AlertSchema]
    activity_logs: list[ActivityLogSchema]

    class Config:
        from_attributes = True