from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# Unit schemas
class UnitBase(BaseModel):
    name: str
    description: Optional[str] = None
    rent_amount: float
    security_deposit: float
    is_available: Optional[bool] = True

class UnitCreate(UnitBase):
    pass

class UnitUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    rent_amount: Optional[float] = None
    security_deposit: Optional[float] = None
    is_available: Optional[bool] = None

class Unit(UnitBase):
    id: str
    property_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Property schemas
class PropertyBase(BaseModel):
    name: str
    description: Optional[str] = None
    address: str
    type: Optional[str] = "residential"  # residential, commercial
    image_url: Optional[str] = None

class PropertyCreate(PropertyBase):
    pass

class PropertyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    type: Optional[str] = None
    image_url: Optional[str] = None

class Property(PropertyBase):
    id: str
    landlord_id: str
    created_at: datetime
    updated_at: datetime
    units: List[Unit] = []

    class Config:
        from_attributes = True
