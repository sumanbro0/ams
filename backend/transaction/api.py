from typing import Optional
import uuid
from django.db.models import Q
from ninja import File, Router,Query, UploadedFile
from ninja.errors import HttpError
from ninja.pagination import paginate,PageNumberPagination
from .models import Transaction,TransactionStatus
from .schema import TransactionReadSchema,TransactionWriteSchema,TransactionUpdateSchema,TransactionFilter,TransactionSelectListSchema
from schemas import UuidSchema,SuccessSchema
from utils.auth import JWTAuth

router = Router(auth=JWTAuth(), tags=["transactions"])

@router.get("/",response=list[TransactionReadSchema],operation_id="get_transactions")
@paginate(PageNumberPagination)
def transaction(request,filters:Query[TransactionFilter]):
    try:
        return filters.filter(Transaction.objects.all().order_by('-updated_at','-created_at'))
    except Exception as e:
        raise HttpError(400,f"Transaction retrieval failed: {str(e)}")
    

@router.get("/select-list",response=list[TransactionSelectListSchema],operation_id="get_transaction_select_list")
def transaction_select_list(request,query:Optional[str]=Query(None)):
    try:
        transactions=Transaction.objects.all()
        if query:
            transactions=transactions.filter(
                Q(category__icontains=query) | Q(description__icontains=query)
            )
        return transactions.values("id","category","description")[:20]
    except Exception as e:
        raise HttpError(400,f"Transaction select list retrieval failed: {str(e)}")


@router.post("/",response={200:SuccessSchema[UuidSchema]},operation_id="create_transaction")
def create_transaction(request,data:TransactionWriteSchema,receipt:UploadedFile=File(...)):
    try:
        
        trans=Transaction.objects.create(**data.dict(exclude={"account","status"}),receipt=receipt,account_id=data.account,status=TransactionStatus.PENDING)
        return 200,SuccessSchema(detail="Transaction created successfully",data=UuidSchema(id=trans.id))
    except Exception as e:
        raise HttpError(400,f"Transaction creation failed: {str(e)}")


@router.put("/{id}",response={200:SuccessSchema[UuidSchema]},operation_id="update_transaction")
def update_transaction(request,id:uuid.UUID,data:TransactionUpdateSchema,receipt:Optional[UploadedFile]=File(None)):
    try:
        transaction=Transaction.objects.get(id=id)
        for key,value in data.dict(exclude_unset=True,exclude={"account"}).items():
            setattr(transaction,key,value)
        if data.account:
            transaction.account_id=data.account
        transaction.receipt=receipt or transaction.receipt
        transaction.save()
        return 200,SuccessSchema(detail="Transaction updated successfully",data=UuidSchema(id=id))
    except Exception as e:
        raise HttpError(400,f"Transaction update failed: {str(e)}")

@router.patch("/{id}",response={200:SuccessSchema}, operation_id="mark_as_approved")


@router.delete("/{id}",response={200:SuccessSchema[UuidSchema]},operation_id="delete_transaction")
def delete_transaction(request,id:uuid.UUID):
    try:
        transaction=Transaction.objects.get(id=id)
        transaction.delete()
        return 200,SuccessSchema(detail="Transaction deleted successfully",data=UuidSchema(id=id))
    except Exception as e:
        raise HttpError(400,f"Transaction deletion failed: {str(e)}")
