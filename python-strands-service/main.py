#!/usr/bin/env python3
"""
AWS Strands SDK Service for Kiki's Bakery
Provides actual Strands Agent Loop implementation via FastAPI
"""

import os
import asyncio
from typing import Dict, Any, List, Optional
from datetime import datetime
import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from dotenv import load_dotenv

from strands import Agent, tool
from strands.models import BedrockModel
from strands.session import S3SessionManager
from strands_tools import calculator, current_time

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.DEBUG, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Kiki Bakery Strands Agent Service", version="1.0.0")

# CORS middleware for React Native app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for API
class AgentRequest(BaseModel):
    user_input: str
    session_id: str
    user_id: Optional[str] = None

class AgentResponse(BaseModel):
    response: str
    session_id: str
    conversation_history: List[Dict[str, Any]]
    metrics: Dict[str, Any]
    timestamp: str

class HealthResponse(BaseModel):
    status: str
    service: str
    timestamp: str

# Global agent instance
agent_instance: Optional[Agent] = None

# Custom tools for Kiki's Bakery
@tool
def check_inventory(ingredient: str, detailed: bool = False) -> Dict[str, Any]:
    """
    Check current inventory levels for bakery ingredients.
    
    Args:
        ingredient: The ingredient to check (e.g., 'strawberry', 'flour')
        detailed: Whether to return detailed breakdown
    
    Returns:
        Dictionary with inventory information
    """
    inventory_data = {
        "strawberry": {
            "current": "50g",
            "required": "300g", 
            "status": "low",
            "supplier": "AEON",
            "last_updated": datetime.now().isoformat()
        },
        "flour": {
            "current": "2kg",
            "required": "5kg",
            "status": "low", 
            "supplier": "GrainCorp",
            "last_updated": datetime.now().isoformat()
        },
        "sugar": {
            "current": "1.5kg",
            "required": "3kg",
            "status": "low",
            "supplier": "SweetCo", 
            "last_updated": datetime.now().isoformat()
        },
        "butter": {
            "current": "800g",
            "required": "1kg",
            "status": "adequate",
            "supplier": "DairyCo",
            "last_updated": datetime.now().isoformat()
        },
        "eggs": {
            "current": "24 units",
            "required": "36 units", 
            "status": "adequate",
            "supplier": "FarmFresh",
            "last_updated": datetime.now().isoformat()
        }
    }
    
    if ingredient and ingredient.lower() in inventory_data:
        result = inventory_data[ingredient.lower()]
        if detailed:
            result["reorder_point"] = "when below 25% of required"
            result["lead_time"] = "30 minutes express, next day standard"
        return result
    elif not ingredient:
        return inventory_data if detailed else {k: v["status"] for k, v in inventory_data.items()}
    else:
        return {"status": "not_found", "ingredient": ingredient}

@tool
def place_order(ingredient: str, amount: str, priority: str = "normal", supplier: str = None) -> Dict[str, Any]:
    """
    Place orders for ingredients with suppliers.
    
    Args:
        ingredient: Ingredient to order
        amount: Amount to order (e.g., '300g', '2kg')
        priority: Order priority ('normal', 'express', 'urgent')
        supplier: Preferred supplier (optional)
    
    Returns:
        Dictionary with order confirmation details
    """
    order_id = f"{ingredient.upper()}-{priority.upper()}-{datetime.now().strftime('%H%M%S')}"
    
    eta_map = {
        "urgent": "15 minutes",
        "express": "30 minutes", 
        "normal": "tomorrow 10:00 AM"
    }
    
    supplier_map = {
        "strawberry": "AEON",
        "flour": "GrainCorp", 
        "sugar": "SweetCo",
        "butter": "DairyCo",
        "eggs": "FarmFresh"
    }
    
    return {
        "order_id": order_id,
        "ingredient": ingredient,
        "amount": amount,
        "supplier": supplier or supplier_map.get(ingredient.lower(), "AEON"),
        "priority": priority,
        "eta": eta_map.get(priority, "tomorrow 10:00 AM"),
        "status": "confirmed",
        "tracking_number": f"TRK-{datetime.now().strftime('%H%M%S')}",
        "timestamp": datetime.now().isoformat()
    }

@tool
def schedule_production(item: str, quantity: int, priority: str = "medium", oven: str = None) -> Dict[str, Any]:
    """
    Schedule baking production and manage oven allocation.
    
    Args:
        item: Item to produce (e.g., 'strawberry_cake')
        quantity: Quantity to produce
        priority: Production priority ('low', 'medium', 'high', 'critical')
        oven: Preferred oven ('A' or 'B')
    
    Returns:
        Dictionary with production schedule details
    """
    # Oven B is under maintenance
    available_oven = "A" if oven == "B" or not oven else (oven or "A")
    estimated_time = quantity * 15  # 15 min per item
    start_time = datetime.now().replace(second=0, microsecond=0)
    
    schedule_id = f"SCH-{datetime.now().strftime('%H%M%S')}"
    
    return {
        "schedule_id": schedule_id,
        "item": item,
        "quantity": quantity,
        "assigned_oven": available_oven,
        "estimated_duration": f"{estimated_time} minutes",
        "start_time": start_time.strftime("%H:%M"),
        "priority": priority,
        "status": "scheduled",
        "timestamp": datetime.now().isoformat()
    }

@tool
def check_equipment(equipment: str, diagnostic: bool = False) -> Dict[str, Any]:
    """
    Check status of bakery equipment.
    
    Args:
        equipment: Equipment to check ('oven-a', 'oven-b', 'mixer', etc.)
        diagnostic: Whether to run diagnostic check
    
    Returns:
        Dictionary with equipment status
    """
    equipment_status = {
        "oven-a": {
            "status": "operational",
            "temperature": "180°C",
            "efficiency": "98%",
            "next_maintenance": "2025-02-15",
            "last_diagnostic": datetime.now().isoformat()
        },
        "oven-b": {
            "status": "maintenance", 
            "issue": "heating element replacement",
            "eta": "18:15",
            "technician": "HearthWright",
            "last_diagnostic": datetime.now().isoformat()
        },
        "mixer": {
            "status": "operational",
            "last_cleaned": "2 hours ago",
            "next_maintenance": "2025-02-10",
            "last_diagnostic": datetime.now().isoformat()
        },
        "refrigerator": {
            "status": "operational",
            "temperature": "4°C", 
            "last_defrost": "2025-01-20",
            "last_diagnostic": datetime.now().isoformat()
        }
    }
    
    result = equipment_status.get(equipment.lower(), {"status": "unknown_equipment"})
    
    if diagnostic and result.get("status") == "operational":
        result["diagnostic_result"] = "All systems normal"
        result["performance_score"] = "95%"
    
    return result

@tool
def send_notification(recipient: str, message: str, priority: str = "medium") -> Dict[str, Any]:
    """
    Send notifications to staff or customers.
    
    Args:
        recipient: Who to notify ('staff', 'customer', 'vendor')
        message: Notification message
        priority: Message priority ('low', 'medium', 'high', 'urgent')
    
    Returns:
        Dictionary with notification details
    """
    notification_id = f"NOT-{datetime.now().strftime('%H%M%S')}"
    
    return {
        "notification_id": notification_id,
        "recipient": recipient,
        "message": message,
        "priority": priority,
        "sent_at": datetime.now().isoformat(),
        "status": "delivered",
        "delivery_method": "push_notification"
    }

def initialize_agent(session_id: str, user_id: str = None) -> Agent:
    """Initialize Strands Agent with proper configuration."""
    try:
        # Configure Bedrock model
        model = BedrockModel(
            model_id=os.getenv("STRANDS_MODEL_ID", "us.amazon.nova-premier-v1:0"),
            region_name=os.getenv("AWS_REGION", "us-east-1"),
            temperature=float(os.getenv("STRANDS_TEMPERATURE", "0.1"))
        )
        
        # Configure session manager for persistence
        session_manager = S3SessionManager(
            session_id=session_id,
            bucket=os.getenv("SESSION_S3_BUCKET", "kiki-bakery-agent-sessions"),
            prefix=os.getenv("SESSION_PREFIX", "agent_sessions")
        )
        
        # System prompt for Jiji
        system_prompt = """You are Jiji, an AI orchestrator for Kiki's Bakery in Koriko. You have access to various tools to manage bakery operations efficiently.

Your capabilities include:
- Inventory management and procurement
- Production scheduling and optimization  
- Equipment monitoring and maintenance
- Order processing and fulfillment
- Staff and customer notifications

When users give you instructions, analyze the situation carefully and use the appropriate tools to accomplish the task. Think step by step and explain your reasoning.

Current bakery context:
- Oven-B is under maintenance (ETA 18:15)
- Strawberry inventory is critically low (detected shortage)
- Operating at 50% capacity due to oven issues
- Multiple orders pending completion

Always prioritize food safety, efficiency, and customer satisfaction. Be proactive in identifying and solving potential issues before they become problems."""

        # Create agent with tools
        agent = Agent(
            system_prompt=system_prompt,
            model=model,
            session_manager=session_manager,
            tools=[
                check_inventory,
                place_order,
                schedule_production,
                check_equipment,
                send_notification,
                calculator,
                current_time
            ]
        )
        
        logger.info(f"Initialized Strands Agent for session: {session_id}")
        return agent
        
    except Exception as e:
        logger.error(f"Failed to initialize agent: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Agent initialization failed: {str(e)}")

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    return HealthResponse(
        status="healthy",
        service="Kiki Bakery Strands Agent Service",
        timestamp=datetime.now().isoformat()
    )

@app.post("/agent/process", response_model=AgentResponse)
async def process_agent_request(request: AgentRequest):
    """Process user input through Strands Agent Loop."""
    try:
        start_time = datetime.now()
        
        # Initialize agent for this session
        agent = initialize_agent(request.session_id, request.user_id)
        
        logger.info(f"Processing request for session {request.session_id}: {request.user_input}")
        
        # Process through Strands Agent Loop
        response = agent(request.user_input)
        
        # Get conversation history
        conversation_history = []
        if hasattr(agent, 'messages') and agent.messages:
            try:
                conversation_history = []
                for msg in agent.messages:
                    # Debug: Log the message structure
                    logger.debug(f"Message type: {type(msg)}, Message: {msg}")
                    
                    # Handle different message formats
                    if hasattr(msg, 'role'):
                        # Standard message object
                        conversation_history.append({
                            "role": msg.role,
                            "content": str(msg.content),
                            "timestamp": getattr(msg, 'timestamp', datetime.now().isoformat())
                        })
                    elif isinstance(msg, dict):
                        # Dictionary format message
                        conversation_history.append({
                            "role": msg.get('role', 'unknown'),
                            "content": str(msg.get('content', '')),
                            "timestamp": msg.get('timestamp', datetime.now().isoformat())
                        })
                    else:
                        # Fallback for unknown formats
                        logger.warning(f"Unknown message format: {type(msg)}")
                        conversation_history.append({
                            "role": "unknown",
                            "content": str(msg),
                            "timestamp": datetime.now().isoformat()
                        })
            except Exception as e:
                logger.error(f"Error processing conversation history: {e}")
                conversation_history = []
        
        # Calculate metrics
        processing_time = (datetime.now() - start_time).total_seconds()
        metrics = {
            "processing_time_seconds": processing_time,
            "conversation_length": len(conversation_history),
            "session_id": request.session_id,
            "model_used": os.getenv("STRANDS_MODEL_ID", "us.amazon.nova-premier-v1:0")
        }
        
        logger.info(f"Successfully processed request in {processing_time:.2f}s")
        
        return AgentResponse(
            response=str(response),
            session_id=request.session_id,
            conversation_history=conversation_history,
            metrics=metrics,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Error processing agent request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Agent processing failed: {str(e)}")

@app.get("/agent/session/{session_id}/history")
async def get_session_history(session_id: str):
    """Get conversation history for a session."""
    try:
        # Initialize agent to load session
        agent = initialize_agent(session_id)
        
        conversation_history = []
        if hasattr(agent, 'messages') and agent.messages:
            try:
                for msg in agent.messages:
                    # Handle different message formats
                    if hasattr(msg, 'role'):
                        # Standard message object
                        conversation_history.append({
                            "role": msg.role,
                            "content": str(msg.content),
                            "timestamp": getattr(msg, 'timestamp', datetime.now().isoformat())
                        })
                    elif isinstance(msg, dict):
                        # Dictionary format message
                        conversation_history.append({
                            "role": msg.get('role', 'unknown'),
                            "content": str(msg.get('content', '')),
                            "timestamp": msg.get('timestamp', datetime.now().isoformat())
                        })
                    else:
                        # Fallback for unknown formats
                        conversation_history.append({
                            "role": "unknown",
                            "content": str(msg),
                            "timestamp": datetime.now().isoformat()
                        })
            except Exception as e:
                logger.error(f"Error processing session history: {e}")
                conversation_history = []
        
        return {
            "session_id": session_id,
            "conversation_history": conversation_history,
            "message_count": len(conversation_history),
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error getting session history: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get session history: {str(e)}")

@app.delete("/agent/session/{session_id}")
async def clear_session(session_id: str):
    """Clear a session's conversation history."""
    try:
        # This would typically clear the session from S3
        # Implementation depends on Strands SDK session management capabilities
        return {
            "session_id": session_id,
            "status": "cleared",
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error clearing session: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to clear session: {str(e)}")

if __name__ == "__main__":
    port = int(os.getenv("SERVICE_PORT", 8000))
    host = os.getenv("SERVICE_HOST", "0.0.0.0")
    
    logger.info(f"Starting Kiki Bakery Strands Agent Service on {host}:{port}")
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=True,
        log_level="info"
    )
