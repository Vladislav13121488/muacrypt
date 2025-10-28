from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Any
import uuid
from datetime import datetime, timezone, timezone
from telegram_service import telegram_service


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class Customer(BaseModel):
    name: str
    phone: str  
    address: str

class OrderItem(BaseModel):
    id: int
    name: str
    weight: str
    newPrice: float
    quantity: int

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer: Customer
    items: List[OrderItem]
    total: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    customer: Customer
    items: List[OrderItem]
    total: float

class ConsultationRequest(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    comment: str = ""
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ConsultationCreate(BaseModel):
    name: str
    phone: str
    comment: str = ""

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate):
    try:
        # Create order object
        order_dict = order_data.dict()
        order_obj = Order(**order_dict)
        
        # Save to database
        await db.orders.insert_one(order_obj.dict())
        
        # Send notification to Telegram
        telegram_data = {
            "customer": order_obj.customer.dict(),
            "items": [item.dict() for item in order_obj.items],
            "total": order_obj.total,
            "timestamp": order_obj.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        }
        
        telegram_sent = telegram_service.send_order_message(telegram_data)
        if not telegram_sent:
            logger.warning("Failed to send order notification to Telegram")
        
        return order_obj
        
    except Exception as e:
        logger.error(f"Error creating order: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create order")

@api_router.get("/orders", response_model=List[Order])
async def get_orders():
    orders = await db.orders.find().to_list(1000)
    return [Order(**order) for order in orders]

@api_router.options("/consultations")
async def consultation_options():
    """Handle preflight OPTIONS requests for CORS"""
    return {"message": "OK"}

@api_router.post("/consultations", response_model=ConsultationRequest)
async def create_consultation(consultation_data: ConsultationCreate):
    try:
        logger.info(f"🔥 Consultation request received from frontend")
        logger.info(f"📋 Consultation data: {consultation_data}")
        
        # Create consultation object
        consultation_dict = consultation_data.dict()
        consultation_obj = ConsultationRequest(**consultation_dict)
        
        logger.info(f"💾 Saving consultation to database: {consultation_obj.dict()}")
        
        # Save to database
        await db.consultations.insert_one(consultation_obj.dict())
        
        # Send notification to Telegram
        telegram_data = {
            "type": "consultation",
            "customer": {
                "name": consultation_obj.name,
                "phone": consultation_obj.phone,
                "comment": consultation_obj.comment
            },
            "timestamp": consultation_obj.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        }
        
        logger.info(f"📤 Sending to Telegram: {telegram_data}")
        
        telegram_sent = telegram_service.send_consultation_message(telegram_data)
        if not telegram_sent:
            logger.warning("⚠️ Failed to send consultation notification to Telegram")
        else:
            logger.info("✅ Consultation sent to Telegram successfully")
        
        return consultation_obj
        
    except Exception as e:
        logger.error(f"❌ Error creating consultation: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create consultation request")

@api_router.get("/consultations", response_model=List[ConsultationRequest])
async def get_consultations():
    consultations = await db.consultations.find().to_list(1000)
    return [ConsultationRequest(**consultation) for consultation in consultations]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[
        "http://localhost:3000",
        "https://ikradeluxe.com.ua",
        "http://ikradeluxe.com.ua",
        "https://www.ikradeluxe.com.ua",
        "http://www.ikradeluxe.com.ua",
        "https://premium-caviar.preview.emergentagent.com",
        "*"  # Временно для отладки
    ],
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()