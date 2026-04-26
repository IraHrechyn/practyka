import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ui-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="ui-card" [class.padded]="padded">
      <header class="ui-card__header" *ngIf="title || subtitle">
        <div>
          <h3 *ngIf="title">{{ title }}</h3>
          <p *ngIf="subtitle">{{ subtitle }}</p>
        </div>
        <ng-content select="[card-actions]"></ng-content>
      </header>
      <div class="ui-card__body">
        <ng-content></ng-content>
      </div>
    </section>
  `,
  styles: [
    `
      .ui-card {
        background: rgba(255, 255, 255, 0.92);
        border: 1px solid rgba(148, 163, 184, 0.14);
        border-radius: 18px;
        box-shadow: 0 14px 40px rgba(15, 23, 42, 0.08);
        backdrop-filter: blur(10px);
      }

      .padded {
        padding: 1.25rem;
      }

      .ui-card__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1rem;
      }

      .ui-card__header h3 {
        margin: 0;
        font-size: 1.05rem;
        color: #0f172a;
      }

      .ui-card__header p {
        margin: 0.35rem 0 0;
        color: #64748b;
        font-size: 0.92rem;
      }

      .ui-card__body {
        min-width: 0;
      }
    `,
  ],
})
export class UiCardComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() padded = true;
}
