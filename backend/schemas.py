from ninja import Schema
from typing import TypeVar,Generic
T=TypeVar('T')
class ErrorSchema(Schema):
    detail: str

class SuccessSchema(Schema,Generic[T]):
    detail: str
    data:T

class FileSchema(Schema):
    id: int
    url: str


class IdSchema(Schema):
    id: int