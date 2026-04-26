from __future__ import annotations

import os
from pathlib import Path
from typing import Tuple
from uuid import uuid4

import pandas as pd
from fastapi import HTTPException, UploadFile


ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}
MAX_PREVIEW_READ_ROWS = 5000


class DatasetStore:
    def __init__(self, base_dir: str) -> None:
        self.base_dir = Path(base_dir)
        self.base_dir.mkdir(parents=True, exist_ok=True)

    def save_uploaded_file(self, file: UploadFile) -> str:
        extension = Path(file.filename or "").suffix.lower()
        if extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(status_code=400, detail="Only CSV and Excel files are supported.")

        dataset_id = str(uuid4())
        destination = self.base_dir / f"{dataset_id}{extension}"

        content = file.file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")

        destination.write_bytes(content)
        return dataset_id

    def resolve_path(self, dataset_id: str) -> Path:
        candidates = list(self.base_dir.glob(f"{dataset_id}.*"))
        if not candidates:
            raise HTTPException(status_code=404, detail="Dataset not found.")
        return candidates[0]

    def read_dataset(self, dataset_id: str) -> pd.DataFrame:
        path = self.resolve_path(dataset_id)
        return read_dataframe(path)

    def read_dataset_for_preview(self, dataset_id: str) -> pd.DataFrame:
        path = self.resolve_path(dataset_id)
        return read_dataframe(path, nrows=MAX_PREVIEW_READ_ROWS)


def read_dataframe(path: Path, nrows: int | None = None) -> pd.DataFrame:
    suffix = path.suffix.lower()
    if suffix == ".csv":
        return pd.read_csv(path, nrows=nrows)
    if suffix in {".xlsx", ".xls"}:
        return pd.read_excel(path, nrows=nrows)
    raise HTTPException(status_code=400, detail="Unsupported file extension.")


def build_preview(df: pd.DataFrame) -> Tuple[dict, dict]:
    rows = df.head(10).fillna("").to_dict(orient="records")
    dtypes = {col: str(dtype) for col, dtype in df.dtypes.items()}
    missing_values = {col: int(value) for col, value in df.isna().sum().items()}

    numeric_columns = df.select_dtypes(include=["number"]).columns.tolist()
    categorical_columns = [c for c in df.columns if c not in numeric_columns]

    preview = {
        "rows": rows,
        "columns": df.columns.tolist(),
        "dtypes": dtypes,
        "missing_values": missing_values,
        "numeric_columns": numeric_columns,
        "categorical_columns": categorical_columns,
        "row_count": int(df.shape[0]),
        "duplicate_count": int(df.duplicated().sum()),
    }

    meta = {
        "numeric_count": len(numeric_columns),
        "categorical_count": len(categorical_columns),
    }
    return preview, meta
