import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, DateTime, Date, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.core.database import Base
import enum

class LeaseStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    RENEWED = "renewed"
    TERMINATED = "terminated"
    EXPIRED = "expired"

class Currency(str, enum.Enum):
    CFA = "XOF"
    USD = "USD"
    EUR = "EUR"

class Lease(Base):
    __tablename__ = "leases"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    unit_id = Column(String(36), ForeignKey("units.id", ondelete="CASCADE"), nullable=False)
    tenant_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    rent_amount = Column(Float, nullable=False)
    currency = Column(Enum(Currency), default=Currency.CFA, nullable=False)
    status = Column(Enum(LeaseStatus), default=LeaseStatus.ACTIVE, nullable=False)
    agreement_document_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    
    # Relationships
    unit = relationship("Unit", back_populates="leases")
    tenant = relationship("User")
    payments = relationship("Payment", back_populates="lease", cascade="all, delete-orphan")
    security_deposits = relationship("SecurityDeposit", back_populates="lease", cascade="all, delete-orphan")

class TenantApplication(Base):
    __tablename__ = "tenant_applications"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    unit_id = Column(String(36), ForeignKey("units.id", ondelete="CASCADE"), nullable=False)
    tenant_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(50), default="pending", nullable=False)  # pending, approved, rejected
    notes = Column(String(1000), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    
    # Relationships
    unit = relationship("Unit")
    tenant = relationship("User")
