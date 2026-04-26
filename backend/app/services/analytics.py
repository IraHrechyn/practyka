from __future__ import annotations

from typing import Any, Dict

import numpy as np
import pandas as pd

MAX_ANALYTICS_ROWS = 20000
MAX_SCATTER_POINTS = 700


def _sample_for_analytics(df: pd.DataFrame) -> pd.DataFrame:
    if len(df) <= MAX_ANALYTICS_ROWS:
        return df
    return df.sample(n=MAX_ANALYTICS_ROWS, random_state=42)


def summary_statistics(df: pd.DataFrame) -> Dict[str, Dict[str, float]]:
    sampled_df = _sample_for_analytics(df)
    numeric_df = sampled_df.select_dtypes(include=["number"])
    if numeric_df.empty:
        return {}
    stats = numeric_df.describe().T[["mean", "50%", "std"]].rename(columns={"50%": "median"})
    return {
        column: {metric: float(value) for metric, value in values.items()}
        for column, values in stats.to_dict(orient="index").items()
    }


def correlation_matrix(df: pd.DataFrame) -> Dict[str, Dict[str, float]]:
    sampled_df = _sample_for_analytics(df)
    numeric_df = sampled_df.select_dtypes(include=["number"])
    if numeric_df.shape[1] < 2:
        return {}
    corr = numeric_df.corr().fillna(0.0)
    return {
        row: {col: float(value) for col, value in cols.items()}
        for row, cols in corr.to_dict(orient="index").items()
    }


def chart_payload(df: pd.DataFrame) -> Dict[str, Any]:
    sampled_df = _sample_for_analytics(df)
    numeric_df = sampled_df.select_dtypes(include=["number"])

    histograms: Dict[str, Any] = {}
    for col in numeric_df.columns[:6]:
        series = numeric_df[col].dropna()
        if series.empty:
            continue
        counts, bins = np.histogram(series, bins=10)
        histograms[col] = {
            "bins": bins.tolist(),
            "counts": counts.tolist(),
        }

    scatter = None
    if numeric_df.shape[1] >= 2:
        first_two = numeric_df.columns[:2].tolist()
        scatter = {
            "x_col": first_two[0],
            "y_col": first_two[1],
            "points": [
                {"x": float(x), "y": float(y)}
                for x, y in numeric_df[first_two].dropna().head(MAX_SCATTER_POINTS).to_numpy()
            ],
        }

    return {
        "histograms": histograms,
        "scatter": scatter,
    }
