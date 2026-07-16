from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date

from app.api import deps
from app.models.user import User
from app.models.property import Unit
from app.models.lease import Lease, TenantApplication
from app.schemas.lease import (
    Lease as LeaseSchema,
    LeaseCreate,
    LeaseUpdate,
    TenantApplication as TenantApplicationSchema,
    TenantApplicationCreate,
    TenantApplicationUpdate
)

router = APIRouter()

# Tenant Application Routes
@router.post("/apply", response_model=TenantApplicationSchema, status_code=status.HTTP_201_CREATED)
def apply_for_unit(
    application_in: TenantApplicationCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["tenant"]))
):
    unit = db.query(Unit).filter(Unit.id == application_in.unit_id).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Rentable unit not found")
    if not unit.is_available:
        raise HTTPException(status_code=400, detail="Unit is currently not available for rent")
        
    db_application = TenantApplication(
        unit_id=application_in.unit_id,
        tenant_id=current_user.id,
        notes=application_in.notes,
        status="pending"
    )
    db.add(db_application)
    db.commit()
    db.refresh(db_application)
    return db_application

@router.get("/applications", response_model=List[TenantApplicationSchema])
def list_applications(
    db: Session = Depends(deps.get_db),
    status: Optional[str] = None,
    current_user: User = Depends(deps.get_current_user)
):
    query = db.query(TenantApplication)
    
    # Tenants can only see their own applications
    if current_user.role == "tenant":
        query = query.filter(TenantApplication.tenant_id == current_user.id)
    # Landlords only see applications for their own properties
    elif current_user.role == "landlord":
        query = query.join(Unit).join(Unit.property).filter(Unit.property.has(landlord_id=current_user.id))
        
    if status:
        query = query.filter(TenantApplication.status == status)
        
    return query.all()

@router.put("/applications/{id}", response_model=TenantApplicationSchema)
def review_application(
    id: str,
    application_in: TenantApplicationUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    db_app = db.query(TenantApplication).filter(TenantApplication.id == id).first()
    if not db_app:
        raise HTTPException(status_code=404, detail="Rental application not found")
        
    # Landlords can only review applications for their own properties
    if current_user.role == "landlord":
        unit = db.query(Unit).filter(Unit.id == db_app.unit_id).first()
        if unit.property.landlord_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to review this application")
            
    db_app.status = application_in.status
    if application_in.notes:
        db_app.notes = application_in.notes
        
    # If approved, mark the unit as unavailable
    if application_in.status == "approved":
        unit = db.query(Unit).filter(Unit.id == db_app.unit_id).first()
        unit.is_available = False
        db.add(unit)
        
    db.add(db_app)
    db.commit()
    db.refresh(db_app)
    return db_app


# Lease Agreement Routes
@router.post("/", response_model=LeaseSchema, status_code=status.HTTP_201_CREATED)
def create_lease(
    lease_in: LeaseCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    unit = db.query(Unit).filter(Unit.id == lease_in.unit_id).first()
    if not unit:
        raise HTTPException(status_code=404, detail="Rentable unit not found")
        
    if current_user.role == "landlord" and unit.property.landlord_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to create a lease for this property")
        
    db_lease = Lease(
        unit_id=lease_in.unit_id,
        tenant_id=lease_in.tenant_id,
        start_date=lease_in.start_date,
        end_date=lease_in.end_date,
        rent_amount=lease_in.rent_amount,
        status=lease_in.status or "active",
        agreement_document_url=lease_in.agreement_document_url
    )
    db.add(db_lease)
    db.commit()
    db.refresh(db_lease)
    
    # Publish asynchronous domain event
    from app.core.broker import emit_event
    emit_event("lease.created", {
        "lease_id": db_lease.id,
        "unit_id": db_lease.unit_id,
        "tenant_id": db_lease.tenant_id,
        "rent_amount": db_lease.rent_amount,
        "start_date": db_lease.start_date,
        "end_date": db_lease.end_date
    })
    
    return db_lease

@router.get("/", response_model=List[LeaseSchema])
def list_leases(
    db: Session = Depends(deps.get_db),
    status: Optional[str] = None,
    current_user: User = Depends(deps.get_current_user)
):
    query = db.query(Lease)
    
    if current_user.role == "tenant":
        query = query.filter(Lease.tenant_id == current_user.id)
    elif current_user.role == "landlord":
        query = query.join(Unit).join(Unit.property).filter(Unit.property.has(landlord_id=current_user.id))
        
    if status:
        query = query.filter(Lease.status == status)
        
    return query.all()

@router.get("/{id}", response_model=LeaseSchema)
def get_lease(
    id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    lease = db.query(Lease).filter(Lease.id == id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
        
    # Access checks
    if current_user.role == "tenant" and lease.tenant_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this lease")
    elif current_user.role == "landlord":
        if lease.unit.property.landlord_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to view this lease")
            
    return lease

@router.post("/{id}/renew", response_model=LeaseSchema)
def renew_lease(
    id: str,
    end_date: date,
    rent_amount: Optional[float] = None,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    lease = db.query(Lease).filter(Lease.id == id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
        
    if current_user.role == "landlord" and lease.unit.property.landlord_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to renew this lease")
        
    lease.end_date = end_date
    if rent_amount is not None:
        lease.rent_amount = rent_amount
    lease.status = "renewed"
    
    db.add(lease)
    db.commit()
    db.refresh(lease)
    return lease

@router.post("/{id}/terminate", response_model=LeaseSchema)
def terminate_lease(
    id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    lease = db.query(Lease).filter(Lease.id == id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
        
    if current_user.role == "landlord" and lease.unit.property.landlord_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to terminate this lease")
        
    lease.status = "terminated"
    
    # Mark unit as available again
    unit = lease.unit
    unit.is_available = True
    db.add(unit)
    
    db.add(lease)
    db.commit()
    db.refresh(lease)
    return lease
