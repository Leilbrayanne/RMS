from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.api import deps
from app.models.user import User
from app.models.property import Unit
from app.models.maintenance import MaintenanceRequest, Vendor
from app.schemas.maintenance import (
    MaintenanceRequest as MaintenanceRequestSchema,
    MaintenanceRequestCreate,
    MaintenanceRequestUpdate,
    Vendor as VendorSchema,
    VendorCreate
)

router = APIRouter()

# Maintenance Ticket Routes
@router.post("/requests", response_model=MaintenanceRequestSchema, status_code=status.HTTP_201_CREATED)
def submit_maintenance_ticket(
    request_in: MaintenanceRequestCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["tenant"]))
):
    unit = db.query(Unit).filter(Unit.id == request_in.unit_id).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Rentable unit not found")
        
    db_request = MaintenanceRequest(
        unit_id=request_in.unit_id,
        tenant_id=current_user.id,
        title=request_in.title,
        description=request_in.description,
        priority=request_in.priority or "medium",
        status="pending",
        image_url=request_in.image_url
    )
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    
    # Publish asynchronous domain event
    from app.core.broker import emit_event
    emit_event("maintenance.requested", {
        "request_id": db_request.id,
        "unit_id": db_request.unit_id,
        "tenant_id": db_request.tenant_id,
        "title": db_request.title,
        "priority": db_request.priority
    })
    
    return db_request

@router.get("/requests", response_model=List[MaintenanceRequestSchema])
def list_maintenance_tickets(
    db: Session = Depends(deps.get_db),
    status: Optional[str] = None,
    current_user: User = Depends(deps.get_current_user)
):
    query = db.query(MaintenanceRequest)
    
    if current_user.role == "tenant":
        query = query.filter(MaintenanceRequest.tenant_id == current_user.id)
    elif current_user.role == "landlord":
        query = query.join(Unit).join(Unit.property).filter(Unit.property.has(landlord_id=current_user.id))
        
    if status:
        query = query.filter(MaintenanceRequest.status == status)
        
    return query.all()

@router.put("/requests/{id}", response_model=MaintenanceRequestSchema)
def update_maintenance_ticket(
    id: str,
    request_in: MaintenanceRequestUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    db_req = db.query(MaintenanceRequest).filter(MaintenanceRequest.id == id).first()
    if not db_req:
        raise HTTPException(status_code=404, detail="Maintenance ticket not found")
        
    if current_user.role == "landlord":
        unit = db_req.unit
        if unit.property.landlord_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to edit this ticket")
            
    for field, value in request_in.model_dump(exclude_unset=True).items():
        setattr(db_req, field, value)
        
    db.add(db_req)
    db.commit()
    db.refresh(db_req)
    return db_req

@router.post("/requests/{id}/assign", response_model=MaintenanceRequestSchema)
def dispatch_vendor_to_ticket(
    id: str,
    vendor_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    db_req = db.query(MaintenanceRequest).filter(MaintenanceRequest.id == id).first()
    if not db_req:
        raise HTTPException(status_code=404, detail="Maintenance ticket not found")
        
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not registered in the system")
        
    if current_user.role == "landlord" and db_req.unit.property.landlord_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to assign vendors for this ticket")
        
    db_req.vendor_id = vendor_id
    db_req.status = "assigned"
    
    db.add(db_req)
    db.commit()
    db.refresh(db_req)
    return db_req


# Specialty Vendor Routes
@router.post("/vendors", response_model=VendorSchema, status_code=status.HTTP_201_CREATED)
def onboard_specialty_vendor(
    vendor_in: VendorCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["manager", "admin"]))
):
    db_vendor = Vendor(
        name=vendor_in.name,
        specialty=vendor_in.specialty,
        phone=vendor_in.phone,
        email=vendor_in.email
    )
    db.add(db_vendor)
    db.commit()
    db.refresh(db_vendor)
    return db_vendor

@router.get("/vendors", response_model=List[VendorSchema])
def list_system_vendors(
    db: Session = Depends(deps.get_db),
    specialty: Optional[str] = None,
    current_user: User = Depends(deps.get_current_user)
):
    query = db.query(Vendor)
    if specialty:
        query = query.filter(Vendor.specialty == specialty)
    return query.all()
