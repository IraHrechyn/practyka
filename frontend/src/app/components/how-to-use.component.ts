import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-how-to-use',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="guide fade-in">
      <div class="guide__header">
        <div>
          <p class="eyebrow">How to Use the Application</p>
          <h3>Analyze data in six simple steps</h3>
        </div>
        <span class="guide__icon material-symbols-outlined">tips_and_updates</span>
      </div>

      <ol class="guide__steps">
        <li>Upload your dataset (CSV or Excel format)</li>
        <li>Review the preview of your data</li>
        <li>
          Select the type of analysis:
          <span>Auto, Classification, Regression, or Clustering</span>
        </li>
        <li>(Optional) Select target column</li>
        <li>Click "Run Analysis"</li>
        <li>View results, metrics, and visualizations</li>
      </ol>

      <div class="guide__tips">
        <h4>Tips</h4>
        <ul>
          <li>Dataset should have column headers.</li>
          <li>Avoid too many missing values.</li>
          <li>For best results, select the correct target column.</li>
        </ul>
      </div>
    </div>
  `,
  styles: [
    `
      .guide {
        display: grid;
        gap: 1rem;
      }

      .guide__header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: center;
      }

      .eyebrow {
        margin: 0;
        color: #6366f1;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      h3,
      h4 {
        margin: 0.25rem 0 0;
        color: #0f172a;
      }

      .guide__icon {
        color: #4f46e5;
        font-size: 2rem;
      }

      .guide__steps,
      .guide__tips ul {
        margin: 0;
        padding-left: 1.15rem;
        color: #334155;
      }

      .guide__steps {
        display: grid;
        gap: 0.65rem;
      }

      .guide__steps span {
        display: block;
        color: #64748b;
        font-size: 0.9rem;
        margin-top: 0.15rem;
      }

      .guide__tips {
        border-top: 1px solid rgba(148, 163, 184, 0.18);
        padding-top: 1rem;
      }
    `,
  ],
})
export class HowToUseComponent {}
