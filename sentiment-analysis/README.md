# Customer Sentiment Analysis (Redmi 6 reviews)

FastAPI + scikit-learn backend, React (Vite) frontend, Docker Compose.

## Run with Docker
```bash
docker compose up --build
```
- Frontend: http://localhost:3000
- API docs (Swagger): http://localhost:8000/docs

The backend image trains the model on `backend/data/redmi6.csv` during build.

## Run locally (no Docker)
```bash
# backend
cd backend
pip install -r requirements.txt
python train.py                      # trains + saves models/sentiment_model.joblib
uvicorn app.main:app --reload --port 8000

# frontend (new terminal)
cd frontend
npm install
npm run dev                          # http://localhost:5173 (proxies /api -> :8000)
```

## How the model works
- Dataset: Kaggle Redmi 6 Amazon reviews (280 rows; 231 after removing duplicates/empties).
- Labels derived from star rating: 4-5 = positive, 3 = neutral, 1-2 = negative.
- Text = review title + comments, lowercased and cleaned.
- Pipeline: TF-IDF (1-2 grams) -> Logistic Regression (class_weight=balanced).
- Results: ~83% accuracy (hold-out and 5-fold CV), macro-F1 ~0.56.
  The dataset is small and ~74% positive, so the **neutral class is weak**.
  To improve: collect more reviews, or fine-tune a transformer (e.g. DistilBERT).

## API
| Method | Endpoint | Body |
|---|---|---|
| GET | `/api/health` | - |
| POST | `/api/predict` | `{"text": "..."}` |
| POST | `/api/predict/batch` | `{"texts": ["...", "..."]}` |
| POST | `/api/predict/csv` | multipart file with a `Comments`/`text`/`review` column |
| GET | `/api/metrics` | - |

## Structure
```
sentiment-analysis/
├── docker-compose.yml
├── backend/   (Dockerfile, train.py, app/main.py, data/redmi6.csv, models/)
└── frontend/  (Dockerfile, nginx.conf, src/App.jsx, src/App.css)
```
