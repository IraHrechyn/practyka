import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="metric-card fade-in">
      <div class="metric-card__label">{{ label }}</div>
      <div class="metric-card__value">{{ value }}</div>
      <div class="metric-card__hint" *ngIf="hint">{{ hint }}</div>
    </article>
  `,
  styles: [
    `
      .metric-card {
        background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
        border: 1px solid rgba(148, 163, 184, 0.16);
        border-radius: 16px;
        padding: 1rem;
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
      }

      .metric-card__label {
        color: #64748b;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }

      .metric-card__value {
        margin-top: 0.5rem;
        color: #0f172a;
        font-size: 1.6rem;
        font-weight: 700;
      }

      .metric-card__hint {
        margin-top: 0.45rem;
        color: #475569;
        font-size: 0.85rem;
      }
    `,
  ],
})
export class MetricCardComponent {
  @Input() label = '';
  @Input() value = '';
  @Input() hint = '';
}
