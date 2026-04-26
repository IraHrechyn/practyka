# AutoML Data Analyzer

Web application for automated data analysis with machine learning.

## Project structure

- `backend/` - FastAPI API, preprocessing, analytics, and ML pipeline.
- `frontend/` - Angular client for file upload, preview, configuration, and charts.

## Backend setup (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs on `http://localhost:8000`.

## Frontend setup (Angular)

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:4200`.

## Implemented features

- Upload CSV/XLSX dataset
- Data preview (rows, dtypes, missing values, duplicates)
- Automatic preprocessing:
  - duplicate removal
  - missing value handling
  - one-hot encoding
  - numeric scaling
- Descriptive analytics:
  - mean, median, std
  - correlation matrix
  - histogram/scatter payloads
- ML tasks:
  - Classification: Logistic Regression, Random Forest
  - Regression: Linear Regression, Decision Tree Regressor
  - Clustering: K-Means
- AutoML mode:
  - target categorical -> classification
  - target numeric -> regression
  - no target -> clustering
- Metrics:
  - accuracy
  - MSE / RMSE
  - silhouette score (when clustering has more than one cluster)
