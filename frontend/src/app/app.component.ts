import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { DataPreviewTableComponent } from './components/data-preview-table.component';
import { HowToUseComponent } from './components/how-to-use.component';
import { MetricCardComponent } from './components/metric-card.component';
import { UiCardComponent } from './components/ui-card.component';
import { AnalyzeResponse, PreviewResponse } from './models/types';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    BaseChartDirective,
    UiCardComponent,
    MetricCardComponent,
    HowToUseComponent,
    DataPreviewTableComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  selectedFile: File | null = null;
  previewData: PreviewResponse | null = null;
  analysisResult: AnalyzeResponse | null = null;
  loading = false;
  error = '';

  analysisType: 'auto' | 'classification' | 'regression' | 'clustering' = 'auto';
  targetColumn = '';
  modelName = '';
  uploadCompleted = false;
  processingStage = 'Idle';
  successMessage = '';
  isDragging = false;
  histogramCharts: { title: string; data: ChartConfiguration<'bar'>['data'] }[] = [];
  scatterChartData: ChartConfiguration<'scatter'>['data'] | null = null;

  modelOptions: Record<string, string[]> = {
    classification: ['logistic_regression', 'random_forest_classifier'],
    regression: ['linear_regression', 'decision_tree_regressor'],
    clustering: ['kmeans'],
  };

  constructor(
    private readonly api: ApiService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
    console.log('[UI] File selected', this.selectedFile);
    this.processingStage = this.selectedFile ? 'File selected' : 'Idle';
    this.successMessage = this.selectedFile ? `Selected file: ${this.selectedFile.name}` : '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(): void {
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files?.[0] ?? null;
    if (!file) {
      return;
    }
    this.selectedFile = file;
    this.processingStage = 'File dropped';
    this.successMessage = `Selected file: ${file.name}`;
    console.log('[UI] File dropped', file);
  }

  upload(): void {
    console.log('[UI] Upload button clicked');
    if (!this.selectedFile) {
      this.error = 'Please choose CSV or XLSX file first.';
      this.processingStage = 'Upload blocked: no file selected';
      console.warn('[UI] Upload blocked: no file selected');
      return;
    }
    this.error = '';
    this.loading = true;
    this.successMessage = '';
    this.processingStage = 'Uploading dataset';
    this.uploadCompleted = false;
    console.log('[UI] Upload started');
    this.cdr.detectChanges();

    this.api.uploadFile(this.selectedFile).subscribe({
      next: (result) => {
        console.log('[UI] Upload succeeded, updating preview state', result);
        this.previewData = result;
        this.analysisResult = null;
        this.uploadCompleted = true;
        this.histogramCharts = [];
        this.scatterChartData = null;
        this.loading = false;
        this.processingStage = 'Preview ready';
        this.successMessage = 'Dataset uploaded successfully.';
        this.cdr.detectChanges();
        console.log('[UI] Preview rendered');
      },
      error: (err) => {
        console.error('[UI] Upload failed in component', err);
        this.error =
          err?.name === 'TimeoutError'
            ? 'Upload timeout. Dataset is too large or backend is busy.'
            : err?.error?.detail || 'Upload failed.';
        this.uploadCompleted = false;
        this.loading = false;
        this.processingStage = 'Upload failed';
        this.cdr.detectChanges();
      },
    });
  }

  analyze(): void {
    console.log('[UI] Analyze button clicked');
    if (!this.previewData) {
      this.error = 'Upload dataset first.';
      this.processingStage = 'Analyze blocked: preview missing';
      console.warn('[UI] Analyze blocked: preview missing');
      return;
    }
    this.error = '';
    this.loading = true;
    this.successMessage = '';
    this.processingStage = 'Running analysis';
    console.log('[UI] Analysis started', {
      datasetId: this.previewData.dataset_id,
      analysisType: this.analysisType,
      targetColumn: this.targetColumn,
      modelName: this.modelName,
    });
    this.cdr.detectChanges();

    this.api
      .analyze({
        dataset_id: this.previewData.dataset_id,
        analysis_type: this.analysisType,
        target_column: this.targetColumn || null,
        model_name: this.modelName || null,
      })
      .subscribe({
        next: (result) => {
          console.log('[UI] Analysis succeeded, updating results', result);
          this.analysisResult = result;
          this.buildCharts(result);
          this.loading = false;
          this.processingStage = 'Analysis complete';
          this.successMessage = 'Analysis completed successfully.';
          this.cdr.detectChanges();
          console.log('[UI] Results rendered');
        },
        error: (err) => {
          console.error('[UI] Analysis failed in component', err);
          this.error =
            err?.name === 'TimeoutError'
              ? 'Analysis timeout. Try smaller dataset or choose a lighter model.'
              : err?.error?.detail || 'Analysis failed.';
          this.loading = false;
          this.processingStage = 'Analysis failed';
          this.cdr.detectChanges();
        },
      });
  }

  get tableColumns(): string[] {
    return this.previewData?.columns ?? [];
  }

  get previewRows(): Record<string, unknown>[] {
    return this.previewData?.rows ?? [];
  }

  get previewNumericColumns(): string[] {
    return this.previewData?.numeric_columns ?? [];
  }

  get metricsList(): { label: string; value: string; hint: string }[] {
    if (!this.analysisResult) {
      return [];
    }

    return Object.entries(this.analysisResult.metrics).map(([key, value]) => ({
      label: key.replace(/_/g, ' '),
      value: typeof value === 'number' ? value.toFixed(4) : String(value),
      hint: `Computed for ${this.analysisResult?.selected_model}`,
    }));
  }

  get featureImportanceMax(): number {
    return Math.max(...(this.analysisResult?.feature_importance ?? []).map((item) => item.importance), 0);
  }

  get correlationColumns(): string[] {
    return Object.keys(this.analysisResult?.correlation_matrix ?? {});
  }

  get histogramEntries(): [string, { bins: number[]; counts: number[] }][] {
    const hist = this.analysisResult?.charts?.histograms ?? {};
    return Object.entries(hist);
  }

  get hasResults(): boolean {
    return !!this.analysisResult;
  }

  get hasPreview(): boolean {
    return !!this.previewData;
  }

  get inferredTaskTypeForAuto(): 'classification' | 'regression' | 'clustering' {
    if (!this.targetColumn) {
      return 'clustering';
    }
    return this.previewNumericColumns.includes(this.targetColumn) ? 'regression' : 'classification';
  }

  get availableModelOptions(): string[] {
    if (this.analysisType === 'auto') {
      return this.modelOptions[this.inferredTaskTypeForAuto];
    }
    return this.modelOptions[this.analysisType];
  }

  onAnalysisTypeChange(): void {
    if (this.modelName && !this.availableModelOptions.includes(this.modelName)) {
      this.modelName = '';
    }
  }

  onTargetColumnChange(): void {
    if (this.analysisType === 'auto' && this.modelName && !this.availableModelOptions.includes(this.modelName)) {
      this.modelName = '';
    }
  }

  correlationCellValue(row: string, column: string): number {
    return this.analysisResult?.correlation_matrix?.[row]?.[column] ?? 0;
  }

  correlationCellStyle(value: number): string {
    const opacity = Math.min(Math.abs(value), 1);
    const color = value >= 0 ? `79, 70, 229` : `14, 165, 233`;
    return `background: rgba(${color}, ${0.08 + opacity * 0.35})`;
  }

  featureImportanceWidth(value: number): number {
    if (!this.featureImportanceMax) {
      return 0;
    }
    return (value / this.featureImportanceMax) * 100;
  }

  private buildCharts(result: AnalyzeResponse): void {
    console.log('[UI] Building charts');
    this.histogramCharts = this.histogramEntries.map(([title, hist]) => ({
      title,
      data: {
        labels: hist.bins.slice(0, -1).map((value) => value.toFixed(2)),
        datasets: [{ data: hist.counts, label: title }],
      },
    }));

    const scatter = result.charts?.scatter;
    this.scatterChartData = scatter
      ? {
          datasets: [
            {
              label: `${scatter.x_col} vs ${scatter.y_col}`,
              data: scatter.points,
            },
          ],
        }
      : null;
    console.log('[UI] Charts built', {
      histogramCount: this.histogramCharts.length,
      hasScatter: !!this.scatterChartData,
    });
  }
}
