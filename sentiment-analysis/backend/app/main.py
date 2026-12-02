import io
import json
import re
from pathlib import Path
from typing import List

import joblib
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"
MODEL_PATH = MODEL_DIR / "sentiment_model.joblib"
METRICS_PATH = MODEL_DIR / "metrics.json"

app = FastAPI(title="Customer Sentiment Analysis API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

model = None


def clean(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"http\S+", " ", text)
    text = re.sub(r"[^a-z0-9\s']", " ", text)
    return re.sub(r"\s+", " ", text).strip()


@app.on_event("startup")
def load_model():
    global model
    if not MODEL_PATH.exists():
        raise RuntimeError("Model not found. Run `python train.py` first.")
    model = joblib.load(MODEL_PATH)


class ReviewIn(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)


class BatchIn(BaseModel):
    texts: List[str] = Field(..., min_length=1, max_length=500)


def predict(texts: List[str]):
    cleaned = [clean(t) for t in texts]
    probs = model.predict_proba(cleaned)
    classes = list(model.classes_)
    out = []
    for raw, p in zip(texts, probs):
        scores = {c: round(float(s), 4) for c, s in zip(classes, p)}
        label = max(scores, key=scores.get)
        out.append({"text": raw, "sentiment": label, "confidence": scores[label], "scores": scores})
    return out


@app.get("/api/health")
def health():
    return {"status": "ok", "model_loaded": model is not None}


@app.post("/api/predict")
def predict_one(body: ReviewIn):
    return predict([body.text])[0]


@app.post("/api/predict/batch")
def predict_batch(body: BatchIn):
    results = predict(body.texts)
    summary = {}
    for r in results:
        summary[r["sentiment"]] = summary.get(r["sentiment"], 0) + 1
    return {"count": len(results), "summary": summary, "results": results}


@app.post("/api/predict/csv")
async def predict_csv(file: UploadFile = File(...)):
    """Upload a CSV with a 'Comments' (or 'text'/'review') column."""
    raw = await file.read()
    try:
        try:
            df = pd.read_csv(io.BytesIO(raw))
        except UnicodeDecodeError:
            df = pd.read_csv(io.BytesIO(raw), encoding="cp1252")
    except Exception:
        raise HTTPException(400, "Could not parse CSV")
    col = next((c for c in df.columns if c.lower() in ("comments", "text", "review", "review text")), None)
    if col is None:
        raise HTTPException(400, "CSV needs a 'Comments', 'text' or 'review' column")
    texts = df[col].dropna().astype(str).tolist()[:500]
    if not texts:
        raise HTTPException(400, "No reviews found")
    return predict_batch(BatchIn(texts=texts))


@app.get("/api/metrics")
def metrics():
    if not METRICS_PATH.exists():
        raise HTTPException(404, "metrics.json missing")
    return json.loads(METRICS_PATH.read_text())
