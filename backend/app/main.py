from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.api import api_router
from app.core.database import engine, Base
import app.models  # Crucial to register ORM models for metadata discovery

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Enterprise API backend for the Real Estate Management System (REMS)",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set CORS middleware rules
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Automatically bootstrap database schemas
@app.on_event("startup")
def startup_db_setup():
    Base.metadata.create_all(bind=engine)

# Attach API routers registry
app.include_router(api_router, prefix=settings.API_V1_STR)

from fastapi.responses import HTMLResponse
import os

@app.get("/", response_class=HTMLResponse)
def serve_rems_portal():
    template_path = os.path.join(os.path.dirname(__file__), "templates", "index.html")
    if os.path.exists(template_path):
        with open(template_path, "r", encoding="utf-8") as f:
            return f.read()
    return HTMLResponse("<h3>Portal template not found.</h3>", status_code=404)
