export interface PreviewResponse {
  dataset_id: string;
  rows: Record<string, unknown>[];
  columns: string[];
  dtypes: Record<string, string>;
  missing_values: Record<string, number>;
  numeric_columns: string[];
  categorical_columns: string[];
  row_count: number;
  duplicate_count: number;
}

export interface AnalyzePayload {
  dataset_id: string;
  target_column?: string | null;
  analysis_type: 'auto' | 'classification' | 'regression' | 'clustering';
  model_name?: string | null;
}

export interface AnalyzeResponse {
  task_type: string;
  selected_model: string;
  metrics: Record<string, number | string>;
  preprocessing: Record<string, number>;
  summary_statistics: Record<string, Record<string, number>>;
  correlation_matrix: Record<string, Record<string, number>>;
  feature_importance: { feature: string; importance: number }[];
  charts: {
    histograms: Record<string, { bins: number[]; counts: number[] }>;
    scatter?: {
      x_col: string;
      y_col: string;
      points: { x: number; y: number }[];
    } | null;
  };
  recommendations: string[];
}
