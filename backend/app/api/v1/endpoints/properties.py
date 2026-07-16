from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.api import deps
from app.models.user import User
from app.models.property import Property, Unit
from app.schemas.property import (
    Property as PropertySchema,
    PropertyCreate,
    PropertyUpdate,
    Unit as UnitSchema,
    UnitCreate,
    UnitUpdate
)

router = APIRouter()

@router.get("/", response_model=List[PropertySchema])
def list_properties(
    db: Session = Depends(deps.get_db),
    address: Optional[str] = None,
    type: Optional[str] = None,
    skip: int = 0,
    limit: int = 100
):
    query = db.query(Property)
    if address:
        query = query.filter(Property.address.ilike(f"%{address}%"))
    if type:
        query = query.filter(Property.type == type)
    return query.offset(skip).limit(limit).all()

@router.post("/", response_model=PropertySchema, status_code=status.HTTP_201_CREATED)
def create_property(
    property_in: PropertyCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    db_property = Property(
        name=property_in.name,
        description=property_in.description,
        address=property_in.address,
        type=property_in.type,
        image_url=property_in.image_url,
        landlord_id=current_user.id
    )
    db.add(db_property)
    db.commit()
    db.refresh(db_property)
    
    # Publish asynchronous domain event
    from app.core.broker import emit_event
    emit_event("property.created", {
        "property_id": db_property.id,
        "name": db_property.name,
        "address": db_property.address,
        "landlord_id": db_property.landlord_id
    })
    
    return db_property

@router.get("/{id}", response_model=PropertySchema)
def get_property(
    id: str,
    db: Session = Depends(deps.get_db)
):
    db_property = db.query(Property).filter(Property.id == id).first()
    if not db_property:
        raise HTTPException(status_code=404, detail="Property not found")
    return db_property

@router.put("/{id}", response_model=PropertySchema)
def update_property(
    id: str,
    property_in: PropertyUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    db_property = db.query(Property).filter(Property.id == id).first()
    if not db_property:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Enforce ownership check: landlords can only edit their own properties
    if current_user.role == "landlord" and db_property.landlord_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this property")
        
    for field, value in property_in.model_dump(exclude_unset=True).items():
        setattr(db_property, field, value)
        
    db.add(db_property)
    db.commit()
    db.refresh(db_property)
    return db_property

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_property(
    id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    db_property = db.query(Property).filter(Property.id == id).first()
    if not db_property:
        raise HTTPException(status_code=404, detail="Property not found")
        
    if current_user.role == "landlord" and db_property.landlord_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this property")
        
    db.delete(db_property)
    db.commit()
    return None

# Property Units Endpoints
@router.post("/{id}/units", response_model=UnitSchema, status_code=status.HTTP_201_CREATED)
def create_property_unit(
    id: str,
    unit_in: UnitCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    db_property = db.query(Property).filter(Property.id == id).first()
    if not db_property:
        raise HTTPException(status_code=404, detail="Property not found")
        
    if current_user.role == "landlord" and db_property.landlord_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to manage this property units")
        
    db_unit = Unit(
        name=unit_in.name,
        description=unit_in.description,
        rent_amount=unit_in.rent_amount,
        security_deposit=unit_in.security_deposit,
        is_available=unit_in.is_available,
        property_id=id
    )
    db.add(db_unit)
    db.commit()
    db.refresh(db_unit)
    return db_unit

@router.get("/{id}/units", response_model=List[UnitSchema])
def list_property_units(
    id: str,
    db: Session = Depends(deps.get_db)
):
    db_property = db.query(Property).filter(Property.id == id).first()
    if not db_property:
        raise HTTPException(status_code=404, detail="Property not found")
    return db_property.units
