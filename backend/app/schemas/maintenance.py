from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# Vendor schemas
class VendorBase(BaseModel):
    name: str
    specialty: str
    phone: Optional[str] = None
    email: Optional[str] = None

class VendorCreate(VendorBase):
    pass

class Vendor(VendorBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

# MaintenanceRequest schemas
class MaintenanceRequestBase(BaseModel):
    unit_id: str
    title: str
    description: str
    priority: Optional[str] = "medium"  # low, medium, high
    image_url: Optional[str] = None

class MaintenanceRequestCreate(MaintenanceRequestBase):
    pass

class MaintenanceRequestUpdate(BaseModel):
    status: Optional[str] = None  # pending, assigned, in_progress, resolved, closed
    priority: Optional[str] = None
    vendor_id: Optional[str] = None
    image_url: Optional[str] = None

class MaintenanceRequest(MaintenanceRequestBase):
    id: str
    tenant_id: str
    status: str
    vendor_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    vendor: Optional[Vendor] = None

    class Config:
        from_attributes = True
