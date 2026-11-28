import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { PaginationMeta } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-admin-requests',
  standalone: true,
  imports: [FormsModule, RouterLink, PaginationComponent, StatusBadgeComponent, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'রক্তের আবেদন ব্যবস্থাপনা' : 'Blood Request Management' }}</h1>

    <div class="card filter-bar">
      <input class="form-control" [(ngModel)]="search" placeholder="Request # / Patient / Hospital..." />
      <select class="form-control" [(ngModel)]="status">
        <option value="">All Statuses</option>
        <option value="PENDING">PENDING</option>
        <option value="VERIFIED">VERIFIED</option>
        <option value="PUBLISHED">PUBLISHED</option>
        <option value="FULFILLED">FULFILLED</option>
        <option value="EXPIRED">EXPIRED</option>
        <option value="REJECTED">REJECTED</option>
        <option value="CANCELLED">CANCELLED</option>
      </select>
      <button type="button" class="btn btn-navy" (click)="load(1)">Filter</button>
    </div>

    <app-state-feedback
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && !error() && items().length === 0"
      emptyMessage="No blood requests found."
      (retry)="load(1)"
    />

    @if (items().length > 0) {
      <div class="table-responsive">
        <table class="nbb-table">
          <thead>
            <tr>
              <th>Request #</th>
              <th>Group</th>
              <th>Hospital</th>
              <th>Required At</th>
              <th>Tracking Stage</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (r of items(); track r.id) {
              <tr>
                <td><strong>{{ r.requestNumber }}</strong></td>
                <td><span class="pill pill-danger">{{ r.bloodGroup?.code }}</span></td>
                <td>{{ r.hospitalName }} ({{ r.upazila?.nameEn }})</td>
                <td>{{ r.requiredAt | dhakaDate }}</td>
                <td><app-status-badge [status]="r.trackingStage || r.status" /></td>
                <td><app-status-badge [status]="r.status" /></td>
                <td>
                  <a [routerLink]="['/admin/requests', r.id]" class="btn btn-outline btn-sm">
                    {{ i18n.locale() === 'bn' ? 'দাতা নির্ধারণ ও বিস্তারিত' : 'Assign Donors & Details' }}
                  </a>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [meta]="meta()" (pageChange)="load($event)" />
    }
  `,
  styles: [
    `
      .filter-bar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
      .filter-bar .form-control { flex: 1 1 200px; }
    `,
  ],
})
export class AdminRequestsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly items = signal<any[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  search = '';
  status = '';

  ngOnInit(): void {
    this.load(1);
  }

  load(page: number): void {
    this.loading.set(true);
    this.api
      .getPaged<any[]>('/admin/blood-requests', {
        search: this.search || undefined,
        status: this.status || undefined,
        page,
        limit: 15,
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
