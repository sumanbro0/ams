
from typing import Optional
from ninja import Schema
from schemas import FileSchema
from .models import Role
class LoginSchema(Schema):
    username: str
    password: str

class TokenSchema(Schema):
    access: str
    refresh: str
    permissions: list[str] = []

class RefreshSchema(Schema):
    refresh: str

class UserProfileSchema(Schema):
    id: int
    role: Role
    avatar: Optional[str] = None

    @staticmethod
    def resolve_avatar(obj, context):
        try:
            if not hasattr(obj, 'avatar') or not obj.avatar:
                return None
            request = context.get('request')
            if not request:
                return None
            return request.build_absolute_uri(obj.avatar.url)
        except (AttributeError, TypeError):
            return None

    class Config:
        from_attributes = True

class UserSchema(Schema):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
    userprofile: Optional[UserProfileSchema] = None
    permissions: list[str] = []


    

    class Config:
        from_attributes = True

