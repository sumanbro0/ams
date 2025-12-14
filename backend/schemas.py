from ninja import Schema
from typing import TypeVar,Generic
import uuid
T=TypeVar('T')
class ErrorSchema(Schema):
    detail: str

class SuccessSchema(Schema,Generic[T]):
    detail: str
    data:T

class FileSchema(Schema):
    id: int
    url: str

class ForbiddenSchema(Schema):
    detail: str

class IdSchema(Schema):
    id: int

class UuidSchema(Schema):
    id: uuid.UUID

class SidSchema(Schema):
    id: str