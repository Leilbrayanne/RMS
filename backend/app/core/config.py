import os
from pydantic import BaseModel
from typing import List

class Settings(BaseModel):
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "Real Estate Management System (REMS)")
    API_V1_STR: str = os.getenv("API_V1_STR", "/api/v1")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "REMS_SUPER_SECRET_SECURITY_TOKEN_ENCRYPTION_KEY")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    REFRESH_TOKEN_EXPIRE_DAYS: int = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))
    
    # CORS Origins
    BACKEND_CORS_ORIGINS: List[str] = ["*"]
    
    # Database
    # Default to SQLite for immediate execution, can be configured to PostgreSQL via environment
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./rems.db")

settings = Settings()
