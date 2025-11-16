
from ninja import Schema
from schemas import FileSchema

class LoginSchema(Schema):
    username: str
    password: str

class TokenSchema(Schema):
    access: str
    refresh: str

class RefreshSchema(Schema):
    refresh: str

class UserProfileSchema(Schema):
    id: int
    role: str
    avatar: str

    @staticmethod
    def resolve_avatar(obj,context):
        request = context['request']
        return request.build_absolute_uri(obj.avatar.url)

    class Config:
        from_attributes = True

class UserSchema(Schema):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
    userprofile: UserProfileSchema

    class Config:
        from_attributes = True

