
from ninja import Schema
from .models import SeverityChoices
from security.schema import UserSchema

class AlertSchema(Schema):
    id: int
    title: str
    message: str
    severity: SeverityChoices
    is_read: bool
    created_at: str
    user:UserSchema | None = None

    class Config:
        from_attributes = True

class ActivityLogSchema(Schema):
    id: int
    action: str
    entity: str
    entity_id: str
    is_success: bool
    details: str
    created_at: str
    user:UserSchema | None = None

    class Config:
        from_attributes = True

class MonitorLogSchema(Schema):
    alerts: list[AlertSchema]
    activity_logs: list[ActivityLogSchema]

    class Config:
        from_attributes = True