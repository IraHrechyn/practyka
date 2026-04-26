from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import accuracy_score, mean_squared_error, silhouette_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeRegressor

from app.services.preprocessing import build_preprocessor, clean_dataframe

MAX_TRAINING_ROWS = 60000
MAX_SILHOUETTE_ROWS = 5000


CLASSIFICATION_MODELS = {
    "logistic_regression": LogisticRegression(max_iter=1000),
    "random_forest_classifier": RandomForestClassifier(
        n_estimators=120, random_state=42, n_jobs=-1
    ),
}

REGRESSION_MODELS = {
    "linear_regression": LinearRegression(),
    "decision_tree_regressor": DecisionTreeRegressor(random_state=42),
}

CLUSTERING_MODELS = {
    "kmeans": KMeans(n_clusters=3, random_state=42, n_init=10),
}


def infer_task_type(df: pd.DataFrame, target_column: Optional[str], analysis_type: str) -> str:
    if analysis_type != "auto":
        return analysis_type
    if not target_column:
        return "clustering"

    target = df[target_column]
    if target.dtype == "object" or target.nunique() <= 20:
        return "classification"
    return "regression"


def select_model(task_type: str, model_name: Optional[str]):
    model_map = {
        "classification": CLASSIFICATION_MODELS,
        "regression": REGRESSION_MODELS,
        "clustering": CLUSTERING_MODELS,
    }[task_type]

    if model_name and model_name in model_map:
        return model_name, model_map[model_name]
    name = next(iter(model_map))
    return name, model_map[name]


def run_pipeline(df: pd.DataFrame, target_column: Optional[str], analysis_type: str, model_name: Optional[str]) -> Dict[str, Any]:
    task_type = infer_task_type(df=df, target_column=target_column, analysis_type=analysis_type)
    selected_model_name, model = select_model(task_type=task_type, model_name=model_name)

    cleaned_df, preprocessing_report = clean_dataframe(df=df, target_column=target_column)
    feature_importance: List[Dict[str, Any]] = []

    if len(cleaned_df) > MAX_TRAINING_ROWS:
        cleaned_df = cleaned_df.sample(n=MAX_TRAINING_ROWS, random_state=42)
        preprocessing_report["rows_used_for_training"] = int(MAX_TRAINING_ROWS)
    else:
        preprocessing_report["rows_used_for_training"] = int(len(cleaned_df))

    if task_type in {"classification", "regression"}:
        if not target_column or target_column not in cleaned_df.columns:
            raise ValueError("Target column is required for classification/regression tasks.")

        y = cleaned_df[target_column]
        X = cleaned_df.drop(columns=[target_column])
        preprocessor, _, _ = build_preprocessor(X)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        pipeline = Pipeline(
            steps=[
                ("preprocessor", preprocessor),
                ("model", model),
            ]
        )
        pipeline.fit(X_train, y_train)
        predictions = pipeline.predict(X_test)

        if task_type == "classification":
            metrics = {
                "accuracy": float(accuracy_score(y_test, predictions)),
            }
        else:
            mse = float(mean_squared_error(y_test, predictions))
            metrics = {
                "mse": mse,
                "rmse": float(np.sqrt(mse)),
            }

        if hasattr(pipeline.named_steps["model"], "feature_importances_"):
            transformed_names = pipeline.named_steps["preprocessor"].get_feature_names_out()
            importances = pipeline.named_steps["model"].feature_importances_
            sorted_pairs = sorted(
                zip(transformed_names, importances), key=lambda item: item[1], reverse=True
            )[:15]
            feature_importance = [
                {"feature": str(name), "importance": float(score)} for name, score in sorted_pairs
            ]

    else:
        X = cleaned_df.copy()
        preprocessor, _, _ = build_preprocessor(X)
        X_processed = preprocessor.fit_transform(X)
        labels = model.fit_predict(X_processed)

        metrics = {"clusters": int(len(set(labels)))}
        if len(set(labels)) > 1:
            if X_processed.shape[0] > MAX_SILHOUETTE_ROWS:
                sampled_idx = np.random.RandomState(42).choice(
                    X_processed.shape[0], size=MAX_SILHOUETTE_ROWS, replace=False
                )
                X_for_silhouette = X_processed[sampled_idx]
                labels_for_silhouette = labels[sampled_idx]
                metrics["silhouette_score"] = float(
                    silhouette_score(X_for_silhouette, labels_for_silhouette)
                )
                metrics["silhouette_rows_used"] = int(MAX_SILHOUETTE_ROWS)
            else:
                metrics["silhouette_score"] = float(silhouette_score(X_processed, labels))
                metrics["silhouette_rows_used"] = int(X_processed.shape[0])
        feature_importance = []

    return {
        "task_type": task_type,
        "selected_model": selected_model_name,
        "metrics": metrics,
        "preprocessing": preprocessing_report,
        "feature_importance": feature_importance,
    }
