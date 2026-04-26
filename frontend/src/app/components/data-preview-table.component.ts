import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-data-preview-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="types" *ngIf="columns.length">
      <span class="type-pill" *ngFor="let column of columns" [class.numeric]="isNumeric(column)">
        {{ column }}
        <small>{{ isNumeric(column) ? 'numeric' : 'categorical' }}</small>
      </span>
    </div>

    <div class="table-wrap" *ngIf="rows.length; else empty">
      <table>
        <thead>
          <tr>
            <th *ngFor="let column of columns">{{ column }}</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of rows">
            <td *ngFor="let column of columns">{{ row[column] ?? '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <ng-template #empty>
      <div class="empty-state">Preview will appear here after upload.</div>
    </ng-template>
  `,
  styles: [
    `
      .types {
        display: flex;
        flex-wrap: wrap;
        gap: 0.65rem;
        margin-bottom: 1rem;
      }

      .type-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.45rem 0.8rem;
        border-radius: 999px;
        background: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.18);
        color: #334155;
        font-size: 0.85rem;
        font-weight: 600;
      }

      .type-pill small {
        color: #64748b;
        font-weight: 500;
      }

      .type-pill.numeric {
        background: rgba(79, 70, 229, 0.08);
        color: #3730a3;
      }

      .table-wrap {
        overflow: auto;
        max-height: 360px;
        border: 1px solid rgba(148, 163, 184, 0.16);
        border-radius: 16px;
      }

      table {
        width: 100%;
        min-width: 720px;
        border-collapse: collapse;
        background: #fff;
      }

      th,
      td {
        padding: 0.85rem 1rem;
        border-bottom: 1px solid rgba(226, 232, 240, 0.8);
        text-align: left;
        font-size: 0.92rem;
      }

      th {
        position: sticky;
        top: 0;
        background: #f8fafc;
        color: #0f172a;
        z-index: 1;
      }

      td {
        color: #334155;
      }

      .empty-state {
        display: grid;
        place-items: center;
        min-height: 180px;
        border: 1px dashed rgba(148, 163, 184, 0.4);
        border-radius: 16px;
        color: #64748b;
        background: #f8fafc;
      }
    `,
  ],
})
export class DataPreviewTableComponent {
  @Input() columns: string[] = [];
  @Input() rows: Record<string, unknown>[] = [];
  @Input() numericColumns: string[] = [];

  isNumeric(column: string): boolean {
    return this.numericColumns.includes(column);
  }
}
