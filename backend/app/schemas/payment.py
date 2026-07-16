from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# Payment schemas
class PaymentBase(BaseModel):
    lease_id: str
    amount: float
    payment_method: str  # momo, om, stripe, paypal, cash
    status: Optional[str] = "completed"  # completed, pending, failed
    invoice_number: Optional[str] = None
    transaction_id: Optional[str] = None

class PaymentCreate(PaymentBase):
    pass

class PaymentUpdate(BaseModel):
    status: Optional[str] = None
    transaction_id: Optional[str] = None

class Payment(PaymentBase):
    id: str
    payment_date: datetime
    created_at: datetime

    class Config:
        from_attributes = True

# SecurityDeposit schemas
class SecurityDepositBase(BaseModel):
    lease_id: str
    amount_held: float
    amount_refunded: Optional[float] = 0.0
    status: Optional[str] = "held"  # held, refunded, partially_refunded

class SecurityDepositCreate(SecurityDepositBase):
    pass

class SecurityDepositUpdate(BaseModel):
    amount_refunded: Optional[float] = None
    status: Optional[str] = None
    refund_date: Optional[datetime] = None

class SecurityDeposit(SecurityDepositBase):
    id: str
    refund_date: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Analytics & Summary schemas
class PaymentSummary(BaseModel):
    total_amount: float
    total_count: int
    completed_amount: float
    pending_amount: float

class OutstandingBalance(BaseModel):
    lease_id: str
    tenant_name: str
    unit_name: str
    property_name: str
    outstanding_amount: float
    last_payment_date: Optional[datetime] = None
