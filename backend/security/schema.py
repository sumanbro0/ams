
from ninja import Schema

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

class UserSchema(Schema):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
    profile: UserProfileSchema

