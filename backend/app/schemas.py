from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class PreviewResponse(BaseModel):
    dataset_id: str
    rows: List[Dict[str, Any]]
    columns: List[str]
    dtypes: Dict[str, str]
    missing_values: Dict[str, int]
    numeric_columns: List[str]
    categorical_columns: List[str]
    row_count: int
    duplicate_count: int


class AnalyzeRequest(BaseModel):
    dataset_id: str
    target_column: Optional[str] = None
    analysis_type: str = Field(default="auto", pattern="^(auto|classification|regression|clustering)$")
    model_name: Optional[str] = None


class AnalyzeResponse(BaseModel):
    task_type: str
    selected_model: str
    metrics: Dict[str, Any]
    preprocessing: Dict[str, Any]
    summary_statistics: Dict[str, Dict[str, float]]
    correlation_matrix: Dict[str, Dict[str, float]]
    feature_importance: List[Dict[str, Any]]
    charts: Dict[str, Any]
    recommendations: List[str]
