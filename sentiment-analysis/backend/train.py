"""Train a sentiment model on the Redmi 6 Amazon reviews CSV.

Labels come from the star rating:
  4-5 stars -> positive | 3 stars -> neutral | 1-2 stars -> negative
Run:  python train.py
"""
import json
import re
from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.pipeline import Pipeline

BASE = Path(__file__).parent
DATA = BASE / "data" / "redmi6.csv"
OUT = BASE / "models"
OUT.mkdir(exist_ok=True)


def clean(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"http\S+", " ", text)
    text = re.sub(r"[^a-z0-9\s']", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def rating_to_label(r: str) -> str:
    stars = float(str(r).split()[0])
    return "positive" if stars >= 4 else "neutral" if stars == 3 else "negative"


def load() -> pd.DataFrame:
    # The Kaggle file is Windows-1252 encoded (bullets etc.), not UTF-8
    df = pd.read_csv(DATA, encoding="cp1252")
    df["text"] = (df["Review Title"].fillna("") + " " + df["Comments"].fillna("")).map(clean)
    df["label"] = df["Rating"].map(rating_to_label)
    df = df[df["text"].str.len() > 1].drop_duplicates("text").reset_index(drop=True)
    return df


def build_pipeline() -> Pipeline:
    return Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True)),
        ("clf", LogisticRegression(max_iter=2000, C=4.0, class_weight="balanced")),
    ])


def main():
    df = load()
    print(f"Samples after cleaning/dedup: {len(df)}")
    print(df["label"].value_counts().to_string(), "\n")

    X, y = df["text"], df["label"]
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

    pipe = build_pipeline().fit(X_tr, y_tr)
    pred = pipe.predict(X_te)
    acc = accuracy_score(y_te, pred)
    f1 = f1_score(y_te, pred, average="macro")
    print(classification_report(y_te, pred, zero_division=0))

    # Small dataset -> a single split is noisy, so also report 5-fold CV
    cv_pred = cross_val_predict(build_pipeline(), X, y, cv=StratifiedKFold(5, shuffle=True, random_state=42))
    cv_acc = accuracy_score(y, cv_pred)
    cv_f1 = f1_score(y, cv_pred, average="macro")
    print(f"Hold-out acc={acc:.3f} macro-F1={f1:.3f} | 5-fold CV acc={cv_acc:.3f} macro-F1={cv_f1:.3f}")

    # Final model: refit on all data
    final = build_pipeline().fit(X, y)
    joblib.dump(final, OUT / "sentiment_model.joblib")

    vec, clf = final.named_steps["tfidf"], final.named_steps["clf"]
    names = vec.get_feature_names_out()
    top = {}
    for i, cls in enumerate(clf.classes_):
        idx = clf.coef_[i].argsort()[-10:][::-1]
        top[cls] = [str(names[j]) for j in idx]

    metrics = {
        "samples": int(len(df)),
        "class_distribution": {k: int(v) for k, v in df["label"].value_counts().items()},
        "holdout_accuracy": round(float(acc), 4),
        "holdout_macro_f1": round(float(f1), 4),
        "cv_accuracy": round(float(cv_acc), 4),
        "cv_macro_f1": round(float(cv_f1), 4),
        "top_words": top,
        "label_rule": "4-5 stars = positive, 3 = neutral, 1-2 = negative",
    }
    (OUT / "metrics.json").write_text(json.dumps(metrics, indent=2))
    print("Saved model + metrics to", OUT)


if __name__ == "__main__":
    main()
