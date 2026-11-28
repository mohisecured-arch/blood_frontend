import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { PaginationMeta } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-audit-logs',
  standalone: true,
  imports: [FormsModule, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'সিস্টেম অডিট লগ' : 'Audit Logs' }}</h1>

    <div class="card filter-bar">
      <input class="form-control" [(ngModel)]="action" placeholder="Filter by action (e.g. DONOR_APPROVED)" />
      <button type="button" class="btn btn-navy" (click)="load(1)">Filter</button>
    </div>

    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load(1)" />

    @if (items().length > 0) {
      <div class="table-responsive">
        <table class="nbb-table">
          <thead>
            <tr>
              <th>Time (Dhaka)</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Entity ID</th>
              <th>Actor</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            @for (log of items(); track log.id) {
              <tr>
                <td>{{ log.createdAt | dhakaDate }}</td>
                <td><code>{{ log.action }}</code></td>
                <td>{{ log.entityType }}</td>
                <td><code>{{ log.entityId || '—' }}</code></td>
                <td>{{ log.actorUser?.displayName || log.actorRole || 'System' }}</td>
                <td>{{ log.ipAddress || '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (meta(); as m) {
        <div class="pager">
          <button class="btn btn-outline btn-sm" [disabled]="!m.hasPrev" (click)="load(m.page - 1)">Prev</button>
          <span>{{ m.page }} / {{ m.totalPages }}</span>
          <button class="btn btn-outline btn-sm" [disabled]="!m.hasNext" (click)="load(m.page + 1)">Next</button>
        </div>
      }
    }
  `,
  styles: [
    `
      .filter-bar { display: flex; gap: 10px; margin-bottom: 16px; }
      .filter-bar .form-control { flex: 1; }
      .pager { display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 16px; }
    `,
  ],
})
export class AdminAuditLogsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly items = signal<any[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  action = '';

  ngOnInit(): void {
    this.load(1);
  }

  load(page: number): void {
    this.loading.set(true);
    this.api
      .getPaged<any[]>('/admin/audit-logs', {
        action: this.action || undefined,
        page,
        limit: 20,
      })
      .subscribe({
        next: (res) => {
          this.items.set(res.items);
          this.meta.set(res.meta);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(this.i18n.t('errorGeneric'));
          this.loading.set(false);
        },
      });
  }
}
