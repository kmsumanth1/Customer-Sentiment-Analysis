
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "";

const COLORS = {
  positive: "#16a36a",
  neutral: "#e59a32",
  negative: "#e35b65",
};

const EMOJI = {
  positive: "😊",
  neutral: "😐",
  negative: "😞",
};

const ORDER = ["positive", "neutral", "negative"];

function ScoreBars({ scores = {} }) {
  return (
    <div className="bars">
      {ORDER.filter((k) => k in scores).map((k) => (
        <div className="bar-row" key={k}>
          <span className="bar-label">{k}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{
                width: `${scores[k] * 100}%`,
                background: COLORS[k],
              }}
            />
          </div>
          <span className="bar-pct">
            {(scores[k] * 100).toFixed(1)}%
          </span>
        </div>
      ))}
    </div>
  );
}

function SingleReview() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    if (!text.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`${API}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      setResult(await res.json());
    } catch {
      setError("Could not reach the API. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <div className="card-heading">
        <div>
          <h2>Analyze Customer Review</h2>
          <p className="card-subtitle">
            Discover customer emotions using machine learning.
          </p>
        </div>
        <span className="section-tag">AI POWERED</span>
      </div>

      <textarea
        rows={5}
        placeholder="Write or paste a customer review here... e.g. Battery backup is excellent, but the camera quality is average."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button
        className="primary-btn"
        disabled={!text.trim() || loading}
        onClick={analyze}
      >
        {loading ? "Analyzing review..." : "✦ Analyze Sentiment"}
      </button>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p className="result-label">PREDICTION RESULT</p>

          <div
            className="badge"
            style={{ background: COLORS[result.sentiment] || "#6258e8" }}
          >
            {EMOJI[result.sentiment] || "📊"}
            {result.sentiment?.toUpperCase()}
            <small>
              {(result.confidence * 100).toFixed(1)}% confidence
            </small>
          </div>

          <ScoreBars scores={result.scores} />
        </div>
      )}
    </section>
  );
}

function BatchUpload() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError("");
    setData(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch(`${API}/api/predict/csv`, {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || "CSV upload failed");
      }

      setData(await res.json());
    } catch (err) {
      setError(err.message || "Unable to process CSV file.");
    } finally {
      setLoading(false);
    }
  };

  const total = data?.count || 0;

  return (
    <section className="card">
      <div className="card-heading">
        <div>
          <h2>Bulk Sentiment Analysis</h2>
          <p className="card-subtitle">
            Analyze hundreds of customer reviews in one go.
          </p>
        </div>
        <span className="section-tag">CSV UPLOAD</span>
      </div>

      <div className="upload-area">
        <div className="upload-icon">📂</div>
        <h3>Upload your customer reviews</h3>
        <p>
          Select a CSV file containing Comments, text or review column.
          Maximum 500 rows.
        </p>
        <input
          className="file-input"
          type="file"
          accept=".csv"
          onChange={upload}
          disabled={loading}
        />
      </div>

      {loading && <p className="muted">Analyzing your CSV file...</p>}
      {error && <p className="error">{error}</p>}

      {data && (
        <div className="result">
          <div className="card-heading">
            <div>
              <h2>Analysis Results</h2>
              <p className="card-subtitle">
                {total} customer reviews processed
              </p>
            </div>
            <span className="section-tag">COMPLETED</span>
          </div>

          <div className="stack">
            {ORDER.map((k) => {
              const n = data.summary?.[k] || 0;

              return n > 0 ? (
                <div
                  key={k}
                  style={{
                    width: `${(n / total) * 100}%`,
                    background: COLORS[k],
                  }}
                  title={`${k}: ${n}`}
                />
              ) : null;
            })}
          </div>

          <div className="legend">
            {ORDER.map((k) => (
              <span key={k}>
                <i style={{ background: COLORS[k] }} />
                {k}: {data.summary?.[k] || 0}
              </span>
            ))}
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer Review</th>
                  <th>Sentiment</th>
                  <th>Confidence</th>
                </tr>
              </thead>

              <tbody>
                {(data.results || []).slice(0, 100).map((r, i) => (
                  <tr key={i}>
                    <td>
                      {r.text?.length > 140
                        ? r.text.slice(0, 140) + "..."
                        : r.text}
                    </td>

                    <td>
                      <span
                        className="pill"
                        style={{
                          background: COLORS[r.sentiment] || "#777",
                        }}
                      >
                        {r.sentiment}
                      </span>
                    </td>

                    <td>
                      {(r.confidence * 100).toFixed(0)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {total > 100 && (
            <p className="muted">
              Showing the first 100 of {total} reviews.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function ModelInfo() {
  const [m, setM] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/api/metrics`)
      .then((r) => {
        if (!r.ok) throw new Error("Unable to fetch model metrics");
        return r.json();
      })
      .then(setM)
      .catch(() => setError("Model metrics are currently unavailable."));
  }, []);

  if (!m && !error) {
    return (
      <section className="card">
        <p className="muted">Loading model performance...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card">
        <h2>Model Performance</h2>
        <p className="muted">{error}</p>
      </section>
    );
  }

  return (
    <section className="card">
      <div className="card-heading">
        <div>
          <h2>Machine Learning Model Performance</h2>
          <p className="card-subtitle">
            Evaluation metrics of your trained sentiment model.
          </p>
        </div>
        <span className="section-tag">MODEL INSIGHTS</span>
      </div>

      <div className="model-grid">
        <div className="model-stat">
          <b>{m.samples}</b>
          <span>Training Reviews</span>
        </div>

        <div className="model-stat">
          <b>{(m.holdout_accuracy * 100).toFixed(1)}%</b>
          <span>Holdout Accuracy</span>
        </div>

        <div className="model-stat">
          <b>{(m.cv_accuracy * 100).toFixed(1)}%</b>
          <span>5-Fold CV Accuracy</span>
        </div>

        <div className="model-stat">
          <b>{(m.cv_macro_f1 * 100).toFixed(1)}%</b>
          <span>Macro F1 Score</span>
        </div>
      </div>

      <p className="muted">
        <strong>Labeling rule:</strong> {m.label_rule}
      </p>

      <h3 style={{ fontSize: "13px", marginTop: "24px" }}>
        Important Words by Sentiment
      </h3>

      <div className="words">
        {ORDER.filter((k) => m.top_words?.[k]).map((k) => (
          <div key={k}>
            <h4 style={{ color: COLORS[k] }}>{k}</h4>
            <p>{m.top_words[k].join(", ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [active, setActive] = useState("overview");

  const navigate = (section) => {
    setActive(section);
    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>SentimentAI</h2>
            <span>ANALYTICS PLATFORM</span>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <button
          className={`nav-item ${active === "overview" ? "active" : ""}`}
          onClick={() => navigate("overview")}
        >
          <span className="nav-icon">▦</span>
          <span className="nav-text">Overview</span>
        </button>

        <button
          className={`nav-item ${active === "single" ? "active" : ""}`}
          onClick={() => navigate("single")}
        >
          <span className="nav-icon">✧</span>
          <span className="nav-text">Review Analysis</span>
        </button>

        <button
          className={`nav-item ${active === "bulk" ? "active" : ""}`}
          onClick={() => navigate("bulk")}
        >
          <span className="nav-icon">▤</span>
          <span className="nav-text">Bulk Analysis</span>
        </button>

        <button
          className={`nav-item ${active === "model" ? "active" : ""}`}
          onClick={() => navigate("model")}
        >
          <span className="nav-icon">◈</span>
          <span className="nav-text">Model Insights</span>
        </button>

        <div className="sidebar-bottom">
          <strong>AI SENTIMENT ENGINE</strong>
          <p>Powered by TF-IDF and Logistic Regression.</p>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Dashboard</div>
            <h1>Dashboard Overview</h1>
          </div>

          <div className="topbar-right">
            <div className="status">
              <span className="status-dot" />
              API Connected
            </div>
            <div className="avatar">AI</div>
          </div>
        </div>

        <section className="welcome" id="overview">
          <div>
            <h2>Understand Your Customers Better ✨</h2>
            <p>
              Turn customer feedback into meaningful insights with
              intelligent sentiment analysis.
            </p>
          </div>
          <div className="welcome-icon">📊</div>
        </section>

        <div className="stats">
          <div className="stat-card">
            <div className="stat-top">
              <span className="muted">Platform</span>
              <div
                className="stat-icon"
                style={{ background: "#eeedff" }}
              >
                🤖
              </div>
            </div>
            <strong>AI / ML</strong>
            <p>Sentiment engine</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="muted">Model</span>
              <div
                className="stat-icon"
                style={{ background: "#e7f8ef" }}
              >
                🧠
              </div>
            </div>
            <strong>Logistic</strong>
            <p>Regression classifier</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="muted">Features</span>
              <div
                className="stat-icon"
                style={{ background: "#fff4e4" }}
              >
                ⚡
              </div>
            </div>
            <strong>TF-IDF</strong>
            <p>Text vectorization</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="muted">Sentiment Types</span>
              <div
                className="stat-icon"
                style={{ background: "#ffebee" }}
              >
                💬
              </div>
            </div>
            <strong>03</strong>
            <p>Positive, Neutral, Negative</p>
          </div>
        </div>

        <div className="content-grid">
          <div id="single">
            <SingleReview />
          </div>

          <div id="bulk">
            <BatchUpload />
          </div>
        </div>

        <h2 className="section-title">Model Performance & Insights</h2>

        <div id="model">
          <ModelInfo />
        </div>

        <footer className="footer">
          Customer Sentiment Analysis Platform · Powered by AI & Machine Learning
        </footer>
      </main>
    </div>
  );
}
