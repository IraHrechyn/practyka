from __future__ import annotations

from typing import Dict, Optional, Tuple

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def clean_dataframe(df: pd.DataFrame, target_column: Optional[str]) -> Tuple[pd.DataFrame, Dict[str, int]]:
    before_rows = df.shape[0]
    duplicate_count = int(df.duplicated().sum())
    cleaned_df = df.drop_duplicates().copy()

    report = {
        "rows_before": int(before_rows),
        "rows_after": int(cleaned_df.shape[0]),
        "duplicates_removed": duplicate_count,
    }

    if target_column and target_column in cleaned_df.columns:
        cleaned_df = cleaned_df.dropna(subset=[target_column]).copy()
        report["rows_after_target_dropna"] = int(cleaned_df.shape[0])

    return cleaned_df, report


def build_preprocessor(X: pd.DataFrame) -> tuple[ColumnTransformer, list[str], list[str]]:
    numeric_columns = X.select_dtypes(include=["number"]).columns.tolist()
    categorical_columns = [c for c in X.columns if c not in numeric_columns]

    numeric_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )

    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numeric_pipeline, numeric_columns),
            ("cat", categorical_pipeline, categorical_columns),
        ]
    )
    return preprocessor, numeric_columns, categorical_columns
