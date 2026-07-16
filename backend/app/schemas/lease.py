from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date

# TenantApplication schemas
class TenantApplicationBase(BaseModel):
    unit_id: str
    notes: Optional[str] = None

class TenantApplicationCreate(TenantApplicationBase):
    pass

class TenantApplicationUpdate(BaseModel):
    status: str  # pending, approved, rejected
    notes: Optional[str] = None

class TenantApplication(TenantApplicationBase):
    id: str
    tenant_id: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Lease schemas
class LeaseBase(BaseModel):
    unit_id: str
    tenant_id: str
    start_date: date
    end_date: date
    rent_amount: float
    status: Optional[str] = "active"  # draft, active, renewed, terminated, expired
    agreement_document_url: Optional[str] = None

class LeaseCreate(LeaseBase):
    pass

class LeaseUpdate(BaseModel):
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    rent_amount: Optional[float] = None
    status: Optional[str] = None
    agreement_document_url: Optional[str] = None

class Lease(LeaseBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
