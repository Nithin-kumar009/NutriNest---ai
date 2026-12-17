# NUTRINEST AI

AI-Based Personalized Nutrition and Diet Recommendation Web Application

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Supabase account (free tier)
- USDA FoodData Central API key (free)

### 1. Clone and Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

### 2. Setup Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your values
python -m app.main
```

### 3. Setup Supabase
1. Create a new Supabase project
2. Go to SQL Editor and run `backend/database/schema.sql`
3. Get credentials from Settings → API:
   - Project URL → `SUPABASE_URL`
   - Anon key → `SUPABASE_ANON_KEY` (both frontend & backend)
   - Service role key → `SUPABASE_SERVICE_KEY` (backend only)

### 4. Get USDA API Key
1. Sign up at https://fdc.nal.usda.gov/api-key-signup.html
2. Add key to backend `.env` as `USDA_API_KEY`

## 📁 Project Structure

```
NUTRINEST-AI/
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API & Supabase clients
│   │   ├── context/         # React contexts (Auth)
│   │   ├── App.jsx          # Router
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Design system
│   ├── package.json
│   └── vercel.json          # Vercel config
├── backend/                  # FastAPI
│   ├── app/
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic (USDA, etc.)
│   │   ├── config.py        # Settings
│   │   └── main.py          # FastAPI app
│   ├── database/
│   │   └── schema.sql       # Supabase schema
│   ├── requirements.txt
│   └── render.yaml          # Render config
├── vercel.json              # Vercel deployment
├── render.yaml              # Render deployment
└── README.md
```

## 🌐 Deployment

### Frontend → Vercel
1. Push to GitHub
2. Import in Vercel
3. Add environment variables:
   - `VITE_API_URL` = your Render URL
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
4. Deploy

### Backend → Render
1. Create new Web Service in Render
2. Connect GitHub repo
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables from `backend/.env.production.example`
5. Deploy

### Database → Supabase
Already configured via `backend/database/schema.sql`

## ✨ Features Implemented

### Authentication
- User registration with profile data
- Login/logout with Supabase Auth
- Protected routes
- Profile management

### Dashboard
- Daily macro tracking (calories, protein, carbs, fat)
- Today's meal plan overview
- Exercise recommendations
- Weekly calorie chart (Recharts)
- Macro distribution pie chart

### Profile
- Complete profile form (age, gender, height, weight, activity level)
- Dietary preferences (Vegetarian, Non-Vegetarian, Vegan, Eggetarian)
- Fitness goals (Weight Loss, Gain, Maintain)
- Health conditions checklist
- Allergies & intolerances
- Custom dietary restrictions

### Diet Plan
- 5 meals/day (Breakfast, Morning Snack, Lunch, Evening Snack, Dinner)
- Per-meal macro breakdown
- Portion sizes with USDA-sourced nutrition
- Foods to prefer / limit lists
- General nutrition guidance

### Exercise
- Cardio, Strength, Flexibility recommendations
- Duration, frequency, intensity per activity
- Weekly schedule
- Safety notes with condition-specific warnings

### Meal Tracking
- Search USDA FoodData Central for foods
- Add custom foods
- Log meals by type
- Daily macro summary with progress bars
- Weekly summary view

### AI Nutrition Assistant
- Chat interface with quick questions
- Contextual responses based on profile
- Meal ideas, food swaps, macro guidance
- Hydration, supplement info
- Safety disclaimer

## 🔧 Tech Stack

- **Frontend**: React 18, Vite, React Router, Recharts
- **Backend**: FastAPI, Uvicorn, Pydantic, httpx
- **Database**: Supabase (PostgreSQL + Auth)
- **Nutrition Data**: USDA FoodData Central API
- **Deployment**: Vercel (frontend), Render (backend)

## 📋 Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

### Backend (.env)
```
APP_NAME="NUTRINEST AI"
DEBUG=true
CORS_ORIGINS='["http://localhost:5173","http://127.0.0.1:5173"]'
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
USDA_API_KEY=
USDA_BASE_URL="https://api.nal.usda.gov/fdc/v1"
AI_PROVIDER="mock"
AI_API_KEY=
AI_MODEL="gpt-4o-mini"
```

## 🏥 Health & Safety

This application provides general nutrition information only. It:
- Does NOT diagnose conditions
- Does NOT prescribe treatments or medications
- Does NOT replace doctors or registered dietitians
- Includes allergy/restriction checking
- Has calorie safety bounds (1200-3500 kcal)
- Recommends medical clearance for exercise

## 📄 License

MIT License - Built for educational purposes (B.Tech final year project)