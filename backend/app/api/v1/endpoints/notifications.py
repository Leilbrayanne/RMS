from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.api import deps
from app.models.user import User
from app.models.communication import Notification, CalendarAppointment
from app.schemas.communication import (
    Notification as NotificationSchema,
    NotificationCreate,
    CalendarAppointment as CalendarAppointmentSchema,
    CalendarAppointmentCreate
)

router = APIRouter()

# Notification Dispatch Endpoints
@router.post("/send", response_model=NotificationSchema, status_code=status.HTTP_201_CREATED)
def send_notification_alert(
    notification_in: NotificationCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["admin", "manager", "landlord"]))
):
    # Check recipient user
    recipient = db.query(User).filter(User.id == notification_in.user_id).first()
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient user not found")
        
    db_notification = Notification(
        user_id=notification_in.user_id,
        title=notification_in.title,
        content=notification_in.content,
        is_read=False
    )
    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)
    return db_notification

@router.get("/", response_model=List[NotificationSchema])
def list_my_notifications(
    db: Session = Depends(deps.get_db),
    unread_only: bool = False,
    current_user: User = Depends(deps.get_current_user)
):
    query = db.query(Notification).filter(Notification.user_id == current_user.id)
    if unread_only:
        query = query.filter(Notification.is_read == False)
    return query.order_by(Notification.created_at.desc()).all()


# Calendar Appointment Booking Endpoints
@router.post("/calendar/appointments", response_model=CalendarAppointmentSchema, status_code=status.HTTP_201_CREATED)
def book_calendar_appointment(
    appointment_in: CalendarAppointmentCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    db_appointment = CalendarAppointment(
        title=appointment_in.title,
        description=appointment_in.description,
        start_time=appointment_in.start_time,
        end_time=appointment_in.end_time,
        user_id=current_user.id
    )
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment

@router.get("/calendar/appointments", response_model=List[CalendarAppointmentSchema])
def get_my_calendar_appointments(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    appointments = db.query(CalendarAppointment).filter(
        CalendarAppointment.user_id == current_user.id
    ).order_by(CalendarAppointment.start_time.asc()).all()
    return appointments
