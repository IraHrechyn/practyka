from __future__ import annotations

from pathlib import Path

from fastapi.concurrency import run_in_threadpool
from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas import AnalyzeRequest, AnalyzeResponse, PreviewResponse
from app.services.analytics import chart_payload, correlation_matrix, summary_statistics
from app.services.data_loader import DatasetStore, build_preview
from app.services.modeling import run_pipeline


router = APIRouter(prefix="/api", tags=["analysis"])
store = DatasetStore(base_dir=str(Path(__file__).resolve().parents[2] / "datasets"))


@router.post("/upload", response_model=PreviewResponse)
async def upload_dataset(file: UploadFile = File(...)):
    dataset_id = await run_in_threadpool(store.save_uploaded_file, file)
    df = await run_in_threadpool(store.read_dataset_for_preview, dataset_id)
    preview, _ = build_preview(df)
    return PreviewResponse(dataset_id=dataset_id, **preview)


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_data(payload: AnalyzeRequest):
    df = await run_in_threadpool(store.read_dataset, payload.dataset_id)

    if payload.target_column and payload.target_column not in df.columns:
        raise HTTPException(status_code=400, detail="Target column does not exist.")

    try:
        modeling_result = await run_in_threadpool(
            run_pipeline,
            df,
            payload.target_column,
            payload.analysis_type,
            payload.model_name,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    stats = await run_in_threadpool(summary_statistics, df)
    corr = await run_in_threadpool(correlation_matrix, df)
    charts = await run_in_threadpool(chart_payload, df)

    return AnalyzeResponse(
        task_type=modeling_result["task_type"],
        selected_model=modeling_result["selected_model"],
        metrics=modeling_result["metrics"],
        preprocessing=modeling_result["preprocessing"],
        summary_statistics=stats,
        correlation_matrix=corr,
        feature_importance=modeling_result["feature_importance"],
        charts=charts,
        recommendations=_recommendations(modeling_result["task_type"], modeling_result["metrics"]),
    )


def _recommendations(task_type: str, metrics: dict) -> list[str]:
    if task_type == "classification":
        accuracy = metrics.get("accuracy", 0.0)
        if accuracy >= 0.85:
            return ["Model quality is high. Consider cross-validation for reliability."]
        return ["Accuracy can be improved. Try Random Forest or tune hyperparameters."]
    if task_type == "regression":
        return ["Compare Linear Regression and Decision Tree Regressor for better RMSE."]
    return ["Experiment with different number of clusters and compare silhouette scores."]
