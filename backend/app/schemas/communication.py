from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# Message schemas
class MessageBase(BaseModel):
    receiver_id: str
    content: str

class MessageCreate(MessageBase):
    pass

class Message(MessageBase):
    id: str
    sender_id: str
    created_at: datetime

    class Config:
        from_attributes = True

# Notification schemas
class NotificationBase(BaseModel):
    title: str
    content: str

class NotificationCreate(NotificationBase):
    user_id: str

class Notification(NotificationBase):
    id: str
    user_id: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

# CalendarAppointment schemas
class CalendarAppointmentBase(BaseModel):
    title: str
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime

class CalendarAppointmentCreate(CalendarAppointmentBase):
    pass

class CalendarAppointment(CalendarAppointmentBase):
    id: str
    user_id: str
    created_at: datetime

    class Config:
        from_attributes = True
