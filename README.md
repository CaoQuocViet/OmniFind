# OmniFind - AI-Enhanced Google Trends Analysis

> 🚀 **Complete Google Trends clone with AI-powered natural language processing**

OmniFind combines comprehensive Google Trends functionality with intelligent AI capabilities, allowing users to analyze search trends through both traditional keyword searches and natural language queries.

## ✨ Key Features

### 🎯 Complete Google Trends Clone
- Interest over time analysis with customizable timeframes
- Regional/geographic trend distribution  
- Related topics and queries discovery
- Real-time trending searches by country
- Multi-keyword comparison (up to 5 keywords)
- Top charts and historical data access

### 🤖 AI-Enhanced Analysis  
- **Natural Language Queries**: Ask questions like:
  - *"Top 20 language certifications trending this year?"*
  - *"ACB-related issues searched most in the last 6 months?"*
  - *"Compare cryptocurrency trends across Asian markets"*
- **Intelligent Insights**: AI-generated trend explanations
- **Smart Suggestions**: Automatic keyword optimization
- **Contextual Recommendations**: Related topics and content ideas

### 📊 Advanced Visualizations
- Interactive charts (line, bar, heatmaps, geographic maps)
- Real-time data updates
- Mobile-responsive design
- Data export (CSV/JSON)

## 🏗️ Architecture

```
Frontend (Next.js) ←→ Backend (NestJS) ←→ AI Service (Flask + pytrends)
     ↓                      ↓                        ↓
   Port 3000            Port 3001               Port 5000
                           ↓
                    Database (SQLite)
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: NestJS, Fastify, Prisma ORM, SQLite  
- **AI Service**: Flask, pytrends, Pandas
- **Future**: OpenAI/LLM integration

## 🚀 Quick Start

```bash
# 1. Clone & Setup Environment
git clone https://github.com/your-username/omnifind.git && cd omnifind
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
cp ai-service/.env.example ai-service/.env

# 2. Backend (Terminal 1)
cd backend && npm install && npx prisma migrate dev && npm run start:dev

# 3. AI Service (Terminal 2)  
cd ai-service && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt && python app.py

# 4. Frontend (Terminal 3)
cd frontend && npm install && npm run dev
```

**Access**: http://localhost:3000

## 📋 Main APIs

```bash
# Interest over time
curl -X POST $NEXT_PUBLIC_AI_SERVICE_URL/api/trends/interest \
  -d '{"keywords": ["python"], "timeframe": "today 12-m"}'

# Trending searches  
curl $NEXT_PUBLIC_AI_SERVICE_URL/api/trends/trending?country=US
```

## 📚 Documentation

- **[Hướng Dẫn Tiếng Việt](HUONG-DAN.md)** - Complete Vietnamese guide
- **[System Requirements](requirements.md)** - Detailed functional requirements
- **[API Docs](http://localhost:3001/api/docs)** - Swagger documentation

## 🤝 Contributing

1. Fork repository → Create feature branch → Commit → Push → PR
2. Follow Vietnamese comments in code for local development

---

**Built with ❤️ for intelligent trend analysis**
