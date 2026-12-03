# Customer Sentiment Analysis Using Machine Learning

An AI-powered web application that analyzes customer reviews and classifies them into **Positive, Neutral, or Negative** sentiments using Machine Learning and Natural Language Processing (NLP).

## Project Overview

Customer Sentiment Analysis helps understand customer opinions and product satisfaction by automatically analyzing customer reviews.

This project uses the **Amazon Redmi 6 smartphone reviews dataset** and applies TF-IDF vectorization with Logistic Regression to predict the sentiment of customer reviews.

The application provides both individual review analysis and bulk CSV review analysis through a user-friendly web interface.

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| NLP | TF-IDF Vectorization |
| ML Algorithm | Logistic Regression |
| Data Processing | Pandas |
| Model Storage | Joblib |
| Containerization | Docker, Docker Compose |
| Deployment | Render |

## Dataset Description

- **Dataset:** Amazon Customer Reviews – Redmi 6 Smartphone
- Original Reviews: 280
- Cleaned Reviews: 231
- Sentiment Classes: 3

### Sentiment Distribution

| Sentiment | Star Rating | Reviews | Percentage |
|---|---|---:|---:|
| Positive | 4–5 Stars | 170 | 73.59% |
| Neutral | 3 Stars | 22 | 9.52% |
| Negative | 1–2 Stars | 39 | 16.88% |

Review text is created by combining review titles and comments. Sentiment labels are assigned based on star ratings.

## Key Features

1. **Single Review Analysis:** Enter a customer review and instantly receive its predicted sentiment.
2. **Bulk Review Analysis:** Upload a CSV file to analyze multiple customer reviews simultaneously.
3. **Sentiment Classification:** Classifies reviews into Positive, Neutral, and Negative categories.
4. **Confidence Scores:** Displays confidence scores for each prediction.
5. **Score Visualization:** Graphically displays individual sentiment probabilities.
6. **Model Insights Dashboard:** Provides model performance, dataset information, and important words associated with each sentiment.

### Application Screenshots

Add your application screenshots here to showcase the user interface and prediction results.

## System Architecture

The application follows this workflow:

1. User enters a review or uploads a CSV file.
2. React.js frontend sends the request to the FastAPI backend.
3. TF-IDF vectorizer converts text into numerical features.
4. Logistic Regression predicts the sentiment.
5. The application displays the predicted sentiment, confidence, and class probabilities.

The trained machine learning model is saved using Joblib and loaded by the backend for predictions.

## Model Development Workflow

1. Load the customer review dataset.
2. Remove duplicate and empty reviews.
3. Combine review titles and comments.
4. Clean and preprocess the text.
5. Convert text into numerical features using TF-IDF.
6. Train the Logistic Regression classifier.
7. Evaluate the model using holdout testing and 5-fold cross-validation.
8. Save the trained model for predictions.

## Model Performance

The Logistic Regression model was trained using 231 cleaned customer reviews.

| Evaluation Metric | Score |
|---|---:|
| Holdout Accuracy | 82.98% |
| 5-Fold CV Accuracy | 83.12% |
| Holdout Macro F1 | 55.97% |
| 5-Fold CV Macro F1 | 55.66% |

**Note:** The dataset contains significantly more positive reviews than neutral and negative reviews. The neutral class is the most challenging to predict, which contributes to the lower Macro F1 score compared with accuracy.

## API Endpoints

The FastAPI backend provides the following REST API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks backend status |
| POST | `/api/predict` | Analyzes a single review |
| POST | `/api/predict/batch` | Analyzes multiple text inputs |
| POST | `/api/predict/csv` | Analyzes uploaded CSV files |
| GET | `/api/metrics` | Retrieves model performance metrics |

## Bulk CSV Analysis

The application supports bulk sentiment analysis through CSV uploads.

- Upload a CSV containing customer reviews.
- Automatically detects a `Comments`, `text`, or `review` column.
- Supports a maximum of 500 rows per upload.
- Predicts sentiment for each review.
- Displays Positive, Neutral, and Negative classifications.

## Deployment

The application is deployed using Docker, Docker Compose, and Render.

- **Frontend:** React.js and Vite
- **Backend:** Python and FastAPI
- **Containerization:** Docker and Docker Compose
- **Cloud Deployment:** Render

### Live Application

[Customer Sentiment Analysis – Live Demo](https://customer-sentiment-analysis-1-8xhh.onrender.com/)

### GitHub Repository

[View Source Code on GitHub](https://github.com/chaitanyaNelli/Customer-Sentiment-Analysis.git)

## Future Enhancements

- Increase dataset size using reviews from multiple products.
- Improve neutral sentiment classification.
- Explore advanced NLP models such as BERT and DistilBERT.
- Add product-wise sentiment comparisons.
- Introduce sentiment trends and visual analytics.
- Support customer reviews from other e-commerce platforms.

## References

- Kaggle – Redmi 6 Amazon Customer Reviews Dataset
- [Scikit-learn Documentation](https://scikit-learn.org/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)
- [Pandas Documentation](https://pandas.pydata.org/)
- [Docker Documentation](https://docs.docker.com/)
- [Render Documentation](https://render.com/docs)

## Internship Details

- **Internship:** AICTE – EduSkills Virtual Internship
- **Domain:** Machine Learning & Data Science
- **Project:** Customer Sentiment Analysis Using Machine Learning
- **Duration:** October 2026 – December 2026
- **Student:** Nelli Chaitanya
- **Roll Number:** 23102A010066
- **Department:** Artificial Intelligence and Machine Learning
- **Institution:** Mohan Babu University

---

⭐ If you find this project useful, consider giving the repository a star!
