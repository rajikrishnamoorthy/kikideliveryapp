# 🍰 Kiki Delivery App - AI-Powered Bakery Management

A React Native delivery app with integrated AWS Strands SDK for intelligent bakery operations management. Features real-time AI agent orchestration, automated event sequencing, and comprehensive bakery workflow automation.

## 🚀 Key Features

### 🤖 AI Agent Integration
- **AWS Strands SDK** with Amazon Nova Pro LLM
- **Real-time agent orchestration** for bakery operations
- **Automated event sequencing** with 5-second intervals
- **Session management** with S3 persistence
- **Tool orchestration** for inventory, production, and delivery management

### 📱 Mobile App Features
- **React Native** cross-platform mobile app
- **Admin Command Center** with live AI agent pipeline
- **Real-time event monitoring** and progress tracking
- **Interactive chat interface** with AI agent
- **Comprehensive bakery management** dashboard

### 🏗️ Architecture
- **Hybrid Python-TypeScript** architecture
- **FastAPI microservice** for AWS Strands SDK
- **RESTful API** communication between frontend and backend
- **S3 session persistence** for conversation continuity
- **Real-time event streaming** simulation

## 🛠️ Technology Stack

### Frontend
- **React Native** with Expo
- **TypeScript** for type safety
- **AsyncStorage** for local session management
- **Metro bundler** with Node.js polyfills

### Backend
- **Python FastAPI** microservice
- **AWS Strands SDK** for AI agent orchestration
- **Amazon Nova Pro** LLM for reasoning
- **Amazon S3** for session persistence
- **Boto3** for AWS integration

### AI & ML
- **AWS Strands SDK** - Model-driven AI agent framework
- **Amazon Nova Pro** - Advanced reasoning LLM
- **Tool orchestration** - Dynamic function calling
- **Session management** - Persistent conversation context

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.8+
- **AWS Account** with Bedrock access
- **Expo CLI** for React Native development
- **iOS Simulator** or **Android Emulator**

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/kiki-delivery-app.git
cd kiki-delivery-app
```

### 2. Install Dependencies
```bash
# Install React Native dependencies
npm install

# Install Python dependencies
cd python-strands-service
pip install -r requirements.txt
```

### 3. Configure AWS Credentials
```bash
# Copy environment template
cp python-strands-service/env.example python-strands-service/.env

# Edit .env file with your AWS credentials
# AWS_ACCESS_KEY_ID=your_access_key
# AWS_SECRET_ACCESS_KEY=your_secret_key
# AWS_REGION=us-east-1
# STRANDS_MODEL_ID=us.amazon.nova-premier-v1:0
```

### 4. Create S3 Bucket
```bash
# Create S3 bucket for session storage
aws s3 mb s3://kiki-bakery-agent-sessions --region us-east-1
```

### 5. Start the Services
```bash
# Terminal 1: Start Python Strands service
cd python-strands-service
python main.py

# Terminal 2: Start React Native app
npx expo start
```

## 🎯 Usage

### Admin Command Center
1. **Navigate** to Admin → Command Center
2. **View live AI agent pipeline** with automated event sequencing
3. **Monitor progress** with real-time event updates
4. **Interact** with AI agent through chat interface

### AI Agent Pipeline
The Jiji Orchestrator AI Agent Pipeline automatically:
- **Displays events** every 5 seconds
- **Shows progress** with completion percentage
- **Loops continuously** through all 18 bakery events
- **Demonstrates** AWS Strands SDK capabilities

### Event Examples
```
15:10 → Oven-B DOWN
15:10 → Capacity now 50%
15:10 → Voice Agent → book vendor HearthWright
15:20 → ingredient_low for strawberry
15:20 → Express order placed: str-exp-001
```

## 🏗️ Project Structure

```
KikiDeliveryApp/
├── src/
│   ├── screens/
│   │   └── admin/
│   │       └── CommandCenterScreen.tsx    # Main AI agent interface
│   ├── services/
│   │   ├── jijiStrandsAgent.ts           # AI agent wrapper
│   │   ├── eventSequencer.ts             # Event sequencing logic
│   │   └── strandsApiClient.ts           # Python service client
│   └── components/                       # Reusable UI components
├── python-strands-service/
│   ├── main.py                          # FastAPI + Strands SDK
│   ├── requirements.txt                 # Python dependencies
│   └── env.example                      # Environment template
└── assets/                              # App icons and images
```

## 🔧 Configuration

### Environment Variables
```bash
# AWS Configuration
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1

# Strands Configuration
STRANDS_MODEL_ID=us.amazon.nova-premier-v1:0
STRANDS_TEMPERATURE=0.1
STRANDS_MAX_ITERATIONS=10

# Session Management
SESSION_S3_BUCKET=kiki-bakery-agent-sessions
SESSION_PREFIX=agent_sessions

# Service Configuration
SERVICE_PORT=8000
SERVICE_HOST=0.0.0.0
```

## 🤖 AI Agent Capabilities

### Tool Orchestration
- **Inventory Management** - Check stock levels and place orders
- **Production Scheduling** - Manage oven allocation and baking queues
- **Equipment Monitoring** - Track equipment status and maintenance
- **Vendor Communication** - Automated supplier coordination
- **Delivery Optimization** - Route planning and rider management

### Session Management
- **Persistent Conversations** - Maintains context across sessions
- **S3 Storage** - Cloud-based session persistence
- **Multi-user Support** - Isolated session management
- **Conversation History** - Full audit trail of interactions

## 📊 Demo Scenarios

### Bakery Crisis Management
The app demonstrates a complete bakery crisis scenario:
1. **Equipment Failure** - Oven-B goes down
2. **Capacity Reduction** - Production drops to 50%
3. **Inventory Shortage** - Strawberry stock critically low
4. **Vendor Coordination** - Automated maintenance booking
5. **Production Recovery** - Intelligent rescheduling and optimization

### Real-time Event Flow
- **18 sequential events** with 5-second intervals
- **Automated tool triggering** based on event context
- **Live progress tracking** with completion percentage
- **Continuous looping** for demonstration purposes

## 🚀 Deployment

### Local Development
```bash
# Start both services
npm run dev  # Starts React Native + Python service
```

### Production Deployment
```bash
# Build React Native app
npx expo build

# Deploy Python service
# Configure production environment variables
# Set up AWS IAM roles and permissions
```

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **AWS Strands SDK** for advanced AI agent capabilities
- **Amazon Nova Pro** for intelligent reasoning
- **React Native** and **Expo** for mobile development
- **FastAPI** for Python microservice architecture

## 📞 Support

For support and questions:
- **Create an issue** in this repository
- **Check the documentation** for common solutions
- **Review the code** for implementation details

---

**Built with ❤️ using AWS Strands SDK and React Native**
