import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { PaginationMeta } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';

@Component({
  selector: 'app-admin-donors',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, StateFeedbackComponent, DonorAvatarComponent],
  template: `
    <div class="section-header">
      <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'রক্তদাতা ব্যবস্থাপনা' : 'Donor Management' }}</h1>
      <a routerLink="/admin/donors/pending" class="btn btn-primary btn-sm">
        {{ i18n.locale() === 'bn' ? 'অপেক্ষমাণ আবেদন' : 'Pending Approvals' }}
      </a>
    </div>

    <div class="card filter-bar">
      <input class="form-control" [(ngModel)]="search" [placeholder]="i18n.locale() === 'bn' ? 'নাম বা ফোন দিয়ে খুঁজুন...' : 'Search name or phone...'" />
      <select class="form-control" [(ngModel)]="approvalStatus">
        <option value="">All Statuses</option>
        <option value="PENDING">PENDING</option>
        <option value="APPROVED">APPROVED</option>
        <option value="REJECTED">REJECTED</option>
        <option value="SUSPENDED">SUSPENDED</option>
      </select>
      <button type="button" class="btn btn-navy" (click)="load(1)">Filter</button>
    </div>

    <app-state-feedback
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && !error() && items().length === 0"
      emptyMessage="No donors match this filter."
      (retry)="load(1)"
    />

    @if (items().length > 0) {
      <div class="table-responsive">
        <table class="nbb-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Group</th>
              <th>Location</th>
              <th>Phone</th>
              <th>Approval</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (d of items(); track d.id) {
              <tr>
                <td>
                  <div class="donor-cell">
                    <app-donor-avatar [src]="d.photoUrl" [name]="d.displayName || d.fullName" [size]="36" />
                    <strong>{{ d.fullName }}</strong>
                  </div>
                </td>
                <td><span class="pill pill-danger">{{ d.bloodGroup?.code }}</span></td>
                <td>{{ d.upazila?.nameEn }}, {{ d.district?.nameEn }}</td>
                <td>{{ d.phoneE164 }}</td>
                <td><app-status-badge [status]="d.approvalStatus" /></td>
                <td>
                  <app-status-badge [status]="d.schedule?.effectiveStatus || d.availabilityStatus" />
                  @if (d.schedule) {
                    <div class="form-hint">{{ i18n.pick(d.schedule.summaryBn, d.schedule.summaryEn) }}</div>
                  }
                </td>
                <td>
                  <a [routerLink]="['/admin/donors', d.id]" class="btn btn-outline btn-sm">Details</a>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (meta(); as m) {
        <div class="pager">
          <button class="btn btn-outline btn-sm" [disabled]="!m.hasPrev" (click)="load(m.page - 1)">Prev</button>
          <span>{{ m.page }} / {{ m.totalPages }} ({{ m.total }})</span>
          <button class="btn btn-outline btn-sm" [disabled]="!m.hasNext" (click)="load(m.page + 1)">Next</button>
        </div>
      }
    }
  `,
  styles: [
    `
      .filter-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 16px;
      }
      .filter-bar .form-control {
        flex: 1 1 200px;
      }
      .donor-cell {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .tbl-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid var(--nbb-border);
        flex-shrink: 0;
      }
      .pager {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
        margin-top: 16px;
      }
    `,
  ],
})
export class AdminDonorsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly items = signal<any[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  search = '';
  approvalStatus = '';

  ngOnInit(): void {
    this.load(1);
  }

  load(page: number): void {
    this.loading.set(true);
    this.api
      .getPaged<any[]>('/admin/donors', {
        search: this.search || undefined,
        approvalStatus: this.approvalStatus || undefined,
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

  donorPhoto(d: any): string | null {
    return d?.photoUrl ?? null;
  }
}
