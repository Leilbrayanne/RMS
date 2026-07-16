from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone
import uuid

from app.api import deps
from app.models.user import User
from app.models.lease import Lease
from app.models.payment import Payment, SecurityDeposit
from app.models.property import Unit
from app.schemas.payment import (
    Payment as PaymentSchema,
    PaymentCreate,
    PaymentSummary,
    OutstandingBalance,
    SecurityDeposit as SecurityDepositSchema,
    SecurityDepositCreate
)

router = APIRouter()

@router.post("/process", response_model=PaymentSchema, status_code=status.HTTP_201_CREATED)
def process_rent_payment(
    payment_in: PaymentCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["tenant", "admin"]))
):
    lease = db.query(Lease).filter(Lease.id == payment_in.lease_id).first()
    if not lease:
        raise HTTPException(status_code=404, detail="Active lease agreement not found")
        
    if current_user.role == "tenant" and lease.tenant_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to pay for this lease")
        
    db_payment = Payment(
        lease_id=payment_in.lease_id,
        amount=payment_in.amount,
        payment_method=payment_in.payment_method,
        status=payment_in.status or "completed",
        invoice_number=payment_in.invoice_number or f"INV-{int(datetime.now(timezone.utc).timestamp())}",
        transaction_id=payment_in.transaction_id or f"TXN-{str(uuid.uuid4())[:8].upper()}"
    )
    db.add(db_payment)
    db.commit()
    db.refresh(db_payment)
    
    # Publish asynchronous domain event
    from app.core.broker import emit_event
    emit_event("payment.received", {
        "payment_id": db_payment.id,
        "lease_id": db_payment.lease_id,
        "amount": db_payment.amount,
        "payment_method": db_payment.payment_method,
        "status": db_payment.status,
        "invoice_number": db_payment.invoice_number,
        "transaction_id": db_payment.transaction_id
    })
    
    return db_payment

@router.get("/history", response_model=List[PaymentSchema])
def get_payment_history(
    db: Session = Depends(deps.get_db),
    lease_id: Optional[str] = None,
    current_user: User = Depends(deps.get_current_user)
):
    query = db.query(Payment)
    
    if current_user.role == "tenant":
        query = query.join(Lease).filter(Lease.tenant_id == current_user.id)
    elif current_user.role == "landlord":
        query = query.join(Lease).join(Lease.unit).join(Unit.property).filter(Unit.property.has(landlord_id=current_user.id))
        
    if lease_id:
        query = query.filter(Payment.lease_id == lease_id)
        
    return query.order_by(Payment.payment_date.desc()).all()

@router.get("/summary", response_model=PaymentSummary)
def get_payment_summary(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    query = db.query(Payment)
    
    if current_user.role == "tenant":
        query = query.join(Lease).filter(Lease.tenant_id == current_user.id)
    elif current_user.role == "landlord":
        # Landlords can only see summaries from properties they own
        from app.models.property import Unit
        query = query.join(Lease).join(Lease.unit).join(Unit.property).filter(Unit.property.has(landlord_id=current_user.id))
        
    payments = query.all()
    
    total_amount = sum(p.amount for p in payments)
    completed_amount = sum(p.amount for p in payments if p.status == "completed")
    pending_amount = sum(p.amount for p in payments if p.status == "pending")
    
    return {
        "total_amount": total_amount,
        "total_count": len(payments),
        "completed_amount": completed_amount,
        "pending_amount": pending_amount
    }

@router.get("/{id}/receipt")
def generate_payment_receipt(
    id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    payment = db.query(Payment).filter(Payment.id == id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment transaction not found")
        
    # Enforce auth verification
    if current_user.role == "tenant" and payment.lease.tenant_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to download this receipt")
        
    # Serves a beautifully formatted web receipt HTML layout
    return {
        "receipt_id": payment.id,
        "invoice_number": payment.invoice_number,
        "transaction_id": payment.transaction_id,
        "payment_date": payment.payment_date.isoformat(),
        "amount": payment.amount,
        "payment_method": payment.payment_method.upper(),
        "status": payment.status.upper(),
        "tenant_name": payment.lease.tenant.full_name,
        "property_address": payment.lease.unit.property.address,
        "unit_name": payment.lease.unit.name,
        "download_url": f"https://api.rems-platform.local/v1/receipts/{payment.id}.pdf"
    }

@router.post("/invoices", status_code=status.HTTP_201_CREATED)
def generate_outstanding_invoices(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["admin", "manager"]))
):
    # Generates pending invoice payment records for active leases
    active_leases = db.query(Lease).filter(Lease.status == "active").all()
    invoices_created = 0
    
    for lease in active_leases:
        # Check if already billed for this billing cycle
        timestamp_prefix = datetime.now(timezone.utc).strftime("%Y%m")
        invoice_num = f"INV-{lease.id[:4].upper()}-{timestamp_prefix}"
        
        existing_invoice = db.query(Payment).filter(Payment.invoice_number == invoice_num).first()
        if not existing_invoice:
            db_payment = Payment(
                lease_id=lease.id,
                amount=lease.rent_amount,
                payment_method="cash",
                status="pending",
                invoice_number=invoice_num,
                transaction_id=f"TXN-BILL-{str(uuid.uuid4())[:8].upper()}"
            )
            db.add(db_payment)
            invoices_created += 1
            
    db.commit()
    return {"message": f"Successfully generated {invoices_created} pending invoices for active leases."}

@router.get("/outstanding", response_model=List[OutstandingBalance])
def list_arrears_balances(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["landlord", "manager", "admin"]))
):
    # Gather all leases with pending payments (arrears)
    pending_payments = db.query(Payment).filter(Payment.status == "pending").all()
    outstanding = []
    
    for payment in pending_payments:
        lease = payment.lease
        # Filter for landlords' scope
        if current_user.role == "landlord" and lease.unit.property.landlord_id != current_user.id:
            continue
            
        outstanding.append({
            "lease_id": lease.id,
            "tenant_name": lease.tenant.full_name,
            "unit_name": lease.unit.name,
            "property_name": lease.unit.property.name,
            "outstanding_amount": payment.amount,
            "last_payment_date": payment.created_at
        })
        
    return outstanding
