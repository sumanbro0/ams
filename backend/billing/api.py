from ninja import  Router,Query
from ninja.errors import HttpError
from ninja.pagination import paginate,PageNumberPagination

from .models import Bill
from .schema import BillSchema,BillCreateSchema,BillUpdateSchema,BillFilter
from schemas import IdSchema,SuccessSchema
from utils.auth import JWTAuth

router = Router(auth=JWTAuth())

@router.get("/",response=list[BillSchema],operation_id="get_bills")
@paginate(PageNumberPagination)
def bill(request,filters:Query[BillFilter]):
    try:
        return filters.filter(Bill.objects.all().order_by('-updated_at','-created_at'))
    except Exception as e:
        raise HttpError(400,f"Bill retrieval failed: {str(e)}")
    


@router.post("/",response={200:SuccessSchema[IdSchema]},operation_id="create_bill")
def create_bill(request,data:BillCreateSchema):
    try:
        bill=Bill.objects.create(**data.dict())
        return 200,SuccessSchema(detail="Bill created successfully",data=IdSchema(id=bill.id))
    except Exception as e:
        raise HttpError(400,f"Bill creation failed: {str(e)}")


@router.put("/{id}",response={200:SuccessSchema[IdSchema]},operation_id="update_bill")
def update_bill(request,id:int,data:BillUpdateSchema):
    try:
        bill=Bill.objects.get(id=id)
        for key,value in data.dict(exclude_unset=True).items():
            setattr(bill,key,value)
        
        bill.save()
        return 200,SuccessSchema(detail="Bill updated successfully",data=IdSchema(id=id))
    except Exception as e:
        raise HttpError(400,f"Bill update failed: {str(e)}")

@router.delete("/{id}",response={200:SuccessSchema[IdSchema]},operation_id="delete_bill")
def delete_bill(request,id:int):
    try:
        bill=Bill.objects.get(id=id)
        bill.delete()
        return 200,SuccessSchema(detail="Bill deleted successfully",data=IdSchema(id=id))
    except Exception as e:
        raise HttpError(400,f"Bill deletion failed: {str(e)}")