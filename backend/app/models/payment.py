import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.core.database import Base
import enum

class PaymentMethod(str, enum.Enum):
    MTN_MOBILE_MONEY = "mtn_mobile_money"
    ORANGE_MONEY = "orange_money"
    CREDIT_CARD = "credit_card"
    BANK_TRANSFER = "bank_transfer"
    CASH = "cash"

class PaymentStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"

class Currency(str, enum.Enum):
    CFA = "XOF"
    USD = "USD"
    EUR = "EUR"

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    lease_id = Column(String(36), ForeignKey("leases.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(Enum(Currency), default=Currency.CFA, nullable=False)
    payment_date = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    payment_method = Column(Enum(PaymentMethod), nullable=False)
    status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False)
    invoice_number = Column(String(100), nullable=True)
    transaction_id = Column(String(100), nullable=True)
    phone_number = Column(String(50), nullable=True)  # For mobile money payments
    provider_reference = Column(String(100), nullable=True)  # MTN/Orange transaction reference
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    
    # Relationships
    lease = relationship("Lease", back_populates="payments")

class SecurityDeposit(Base):
    __tablename__ = "security_deposits"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    lease_id = Column(String(36), ForeignKey("leases.id", ondelete="CASCADE"), nullable=False)
    amount_held = Column(Float, nullable=False)
    currency = Column(Enum(Currency), default=Currency.CFA, nullable=False)
    amount_refunded = Column(Float, default=0.0, nullable=False)
    status = Column(String(50), default="held", nullable=False)  # held, refunded, partially_refunded
    refund_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    
    # Relationships
    lease = relationship("Lease", back_populates="security_deposits")
