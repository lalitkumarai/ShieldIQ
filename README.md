# 🛡️ ShieldIQ — AI-Powered Fraud Detection System

A production-ready, full-stack fraud detection web application with real-time analytics, ML-powered anomaly detection, and a premium fintech dashboard.

![ShieldIQ](https://img.shields.io/badge/ShieldIQ-v1.0-6366f1?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![Python](https://img.shields.io/badge/Python-FastAPI-009688?style=flat-square&logo=python)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb)

---

## ✨ Features

### 📊 Dashboard
- Real-time transaction monitoring with live feed
- Interactive charts (trend lines, pie charts, heatmaps)
- Risk score gauge visualization
- Top risky users list
- Fraud alert panel

### 🧠 Machine Learning
- **Logistic Regression** — Fast baseline classification
- **Random Forest** — High-accuracy ensemble model
- **Isolation Forest** — Unsupervised anomaly detection
- Explainable predictions with risk reasons
- Rule-based fallback when ML service is unavailable

### 🔐 Security
- JWT-based authentication
- Role-based access control (Admin / Analyst / User)
- Protected API routes

### ⚡ Advanced
- Live transaction feed simulation
- Case management (investigate/resolve)
- Notes/comments on transactions
- CSV/PDF report export
- In-app notification system
- Dark/Light mode toggle
- Responsive design (mobile + desktop)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ and npm
- **MongoDB** running locally (or MongoDB Atlas)
- **Python** 3.9+ (for ML service)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/ShieldIQ.git
cd ShieldIQ

# Install all dependencies
npm run install-all
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 3. Seed the Database

```bash
cd server
node seed/seedData.js
```

This creates:
- 3 demo users (admin, analyst, user)
- 900+ sample transactions
- 30 fraud alerts

### 4. Start the Application

```bash
# From root directory — starts both frontend and backend
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **ML Service**: http://localhost:8000 (optional, see below)

### 5. Login with Demo Credentials

| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Admin   | admin@shieldiq.com      | admin123    |
| Analyst | analyst@shieldiq.com    | analyst123  |
| User    | user@shieldiq.com       | user123     |

---

## 🤖 ML Service Setup (Optional)

The backend has a built-in rule-based fallback, but for full ML predictions:

```bash
cd ml-service

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Train models
python train.py

# Start ML service
python app/main.py
```

### ML API

**POST** `/predict`
```json
{
  "amount": 5000,
  "hour": 3,
  "is_foreign": true,
  "is_new_device": true,
  "velocity_1h": 5
}
```

**Response:**
```json
{
  "fraud_probability": 0.82,
  "label": "fraud",
  "risk_score": 82,
  "reasons": [
    "High transaction amount",
    "Transaction at unusual hour (3:00)",
    "Foreign transaction detected",
    "New device used",
    "High velocity: 5 transactions/hour"
  ],
  "model_used": "random_forest"
}
```

---

## 📁 Project Structure

```
ShieldIQ/
├── client/                    # React + Vite Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── layout/        # Sidebar, Navbar, Layout
│   │   │   ├── charts/        # Recharts visualizations
│   │   │   └── common/        # GlassCard, Badge, Skeleton
│   │   ├── pages/             # Route pages
│   │   ├── context/           # Auth, Theme, Notification
│   │   ├── services/          # API client
│   │   └── App.jsx            # Root component
│   └── tailwind.config.js     # Design system
│
├── server/                    # Node.js + Express Backend
│   ├── config/                # Database config
│   ├── middleware/             # Auth, error handling
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API endpoints
│   └── seed/                  # Sample data
│
├── ml-service/                # Python FastAPI ML Service
│   ├── app/main.py            # API server
│   ├── train.py               # Model training
│   └── requirements.txt       # Python deps
│
└── README.md
```

---

## 🌍 Deployment Guide

### Frontend → Vercel
```bash
cd client
npm run build
# Deploy with Vercel CLI or connect GitHub repo
```

### Backend → Render
1. Create a new Web Service on Render
2. Set root directory to `server`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add environment variables

### Database → MongoDB Atlas
1. Create a free cluster at mongodb.com
2. Get the connection string
3. Update `MONGO_URI` in environment

### ML Service → Render / Railway
1. Create Python web service
2. Set root to `ml-service`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port 8000`

---

## 🧪 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/transactions` | List transactions |
| GET | `/api/transactions/:id` | Get single transaction |
| POST | `/api/transactions` | Create transaction |
| PATCH | `/api/transactions/:id/status` | Update status |
| POST | `/api/transactions/:id/notes` | Add note |
| GET | `/api/alerts` | List alerts |
| PATCH | `/api/alerts/:id` | Update alert |
| GET | `/api/dashboard/stats` | Dashboard data |
| GET | `/api/reports/summary` | Report summary |
| GET | `/api/reports/export` | Export CSV |
| POST | `/api/ml/predict` | ML prediction |
| GET | `/api/users` | List users (admin) |
| PATCH | `/api/users/:id/role` | Update user role (admin) |
| GET | `/api/health` | API health check |

---

## 📄 License

MIT License — Built for portfolio and educational purposes.
