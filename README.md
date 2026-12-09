# GlowLog – Beauty Product Tracker

GlowLog is a full-stack beauty product management application designed to help users organize their beauty products, maintain usage records, track preferences and evaluate product suitability against their personal beauty profile.

## Features

- **Beauty Profile:** Maintain skin type, skin concerns, ingredient preferences and beauty-related preferences.
- **Product Analyzer:** Add, edit and manage beauty products with ingredient information and product attributes.
- **My Library:** Organize products with search, filtering, sorting and favourites.
- **Usage Journal:** Track product usage, starting dates, quantities, completion dates and repurchase decisions.
- **Insights Dashboard:** View product statistics and usage summaries.
- **Product Suitability Analysis:** Rule-based comparison of product attributes against saved profile preferences, with explanations, warnings and missing information.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS
- Lucide React

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic

**Database**
- SQLite

## Project Structure

```text
GlowLog/
├── backend/
│   ├── app/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── main.py
│   ├── requirements.txt
│   └── migration scripts
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Jassi220205/GlowLog.git
cd GlowLog
```

### 2. Set up the backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --port 8000
```

API documentation:

http://127.0.0.1:8000/docs

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend

npm install
npm run dev
```

Open the frontend at:

http://localhost:5173

## Product Suitability Disclaimer

GlowLog uses rule-based comparisons to evaluate product attributes against user-provided preferences.

Its results are informational and do not establish clinical suitability, guarantee product safety or replace professional advice.

## Future Enhancements

- AI-powered beauty product recommendations
- Ingredient intelligence and analysis
- Online product information retrieval
- Personalized recommendation engine
- Enhanced product insights

## Author

**Jassmitha**

GitHub: https://github.com/Jassi220205