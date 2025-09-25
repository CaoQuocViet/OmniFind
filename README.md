# OmniFind - Google Trends Clone

A comprehensive Google Trends clone built with modern web technologies, featuring real-time search trend analysis and visualization.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│   Frontend      │◄──►│   Backend       │◄──►│  AI Service     │
│   (Next.js)     │    │   (NestJS)      │    │  (Python Flask) │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Tech Stack

#### Frontend (`/frontend`)
- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Custom components with Tailwind
- **Charts**: Chart.js / Recharts for trend visualization
- **State Management**: Zustand or Context API

#### Backend (`/backend`)
- **Framework**: NestJS with Fastify adapter
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI

#### AI Service (`/ai-service`)
- **Framework**: Flask
- **Language**: Python 3.9+
- **Google Trends**: pytrends library
- **Data Processing**: pandas, numpy
- **API**: RESTful endpoints
- **Caching**: Redis for trend data caching

## 🚀 Features

### Core Features
- [x] Real-time search trend analysis
- [x] Historical trend data visualization
- [x] Geographic trend mapping
- [x] Related topics and queries
- [x] Trend comparison (multiple keywords)
- [x] Export functionality (CSV, PNG)

### Advanced Features
- [x] Trending searches by region
- [x] Category-based filtering
- [x] Time range selection
- [x] Search suggestions
- [x] Trend alerts and notifications
- [x] Custom dashboards

## 📦 Project Structure

```
OmniFind/
├── frontend/           # Next.js frontend application
│   ├── src/
│   │   ├── app/       # App router pages
│   │   ├── components/ # Reusable UI components
│   │   ├── lib/       # Utilities and configurations
│   │   └── types/     # TypeScript type definitions
│   ├── public/        # Static assets
│   └── package.json
├── backend/           # NestJS backend API
│   ├── src/
│   │   ├── modules/   # Feature modules
│   │   ├── common/    # Shared utilities
│   │   └── main.ts    # Application entry point
│   ├── prisma/        # Database schema and migrations
│   └── package.json
├── ai-service/        # Python Flask AI service
│   ├── app/
│   │   ├── routes/    # API routes
│   │   ├── services/  # Business logic
│   │   └── utils/     # Helper functions
│   ├── requirements.txt
│   └── app.py
└── README.md
```

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+ and npm/yarn
- Python 3.9+
- PostgreSQL 14+
- Redis 6+

### Quick Start

1. **Clone the repository**
```bash
git clone <repository-url>
cd OmniFind
```

2. **Install dependencies for all services**
```bash
# Frontend
cd frontend && npm install

# Backend
cd ../backend && npm install

# AI Service
cd ../ai-service && pip install -r requirements.txt
```

3. **Setup environment variables**
```bash
# Copy and configure environment files
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
cp ai-service/.env.example ai-service/.env
```

4. **Run database migrations**
```bash
cd backend && npx prisma migrate dev
```

5. **Start all services**
```bash
# Terminal 1 - AI Service
cd ai-service && python app.py

# Terminal 2 - Backend
cd backend && npm run start:dev

# Terminal 3 - Frontend
cd frontend && npm run dev
```

## 🔧 API Endpoints

### Backend API (Port 3001)
- `GET /api/trends/search` - Get search trends
- `GET /api/trends/related` - Get related topics/queries
- `GET /api/trends/geographic` - Get geographic data
- `POST /api/trends/compare` - Compare multiple keywords

### AI Service API (Port 5000)
- `POST /api/trends/analyze` - Analyze trend data with pytrends
- `GET /api/trends/suggestions` - Get search suggestions
- `GET /api/trends/realtime` - Real-time trending searches

## 🧪 Testing

```bash
# Frontend tests
cd frontend && npm run test

# Backend tests
cd backend && npm run test

# AI Service tests
cd ai-service && python -m pytest
```

## 📊 Build & Deployment

### Production Build
```bash
# Frontend
cd frontend && npm run build

# Backend
cd backend && npm run build

# AI Service (Docker)
cd ai-service && docker build -t omnifind-ai .
```

### Docker Deployment
```bash
docker-compose up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Google Trends for inspiration
- pytrends library for Google Trends API access
- All open source contributors