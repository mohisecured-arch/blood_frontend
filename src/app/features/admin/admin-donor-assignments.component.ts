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
  selector: 'app-admin-donor-assignments',
  standalone: true,
  imports: [FormsModule, RouterLink, PaginationComponent, StateFeedbackComponent, StatusBadgeComponent, DhakaDatePipe],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1rem;">
      <h1 class="section-title" style="margin:0;">
        {{ i18n.locale() === 'bn' ? 'রক্তদাতা নির্ধারণ ও সাড়া লগ' : 'Donor Assignments & Responses' }}
      </h1>
      <a routerLink="/admin/tracking" class="btn btn-outline">
        {{ i18n.locale() === 'bn' ? 'আবেদন ট্র্যাকিং' : 'Back to Tracking' }}
      </a>
    </div>

    <form class="card" (ngSubmit)="search()" style="margin-bottom:1.25rem;">
      <div class="grid grid-3" style="gap:0.75rem; align-items:end;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label" for="as-q">{{ i18n.locale() === 'bn' ? 'অনুসন্ধান' : 'Search' }}</label>
          <input id="as-q" class="form-control" [(ngModel)]="q" name="q" placeholder="Donor / Tracking No / Patient" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label" for="as-status">{{ i18n.locale() === 'bn' ? 'নির্ধারণ অবস্থা' : 'Assignment Status' }}</label>
          <select id="as-status" class="form-control" [(ngModel)]="status" name="status">
            <option value="">All Statuses</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="NOTIFIED">NOTIFIED</option>
            <option value="ACCEPTED">ACCEPTED</option>
            <option value="ON_THE_WAY">ON_THE_WAY</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="DECLINED">DECLINED</option>
            <option value="UNAVAILABLE">UNAVAILABLE</option>
            <option value="REASSIGNED">REASSIGNED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary" style="min-height:48px;">
          {{ i18n.locale() === 'bn' ? 'খুঁজুন' : 'Filter Assignments' }}
        </button>
      </div>
    </form>

    <app-state-feedback
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && items().length === 0"
      emptyMessage="No donor assignments found."
      (retry)="load()"
    />

    @if (items().length > 0) {
      <div class="card">
        <div class="table-responsive">
          <table class="nbb-table">
            <thead>
              <tr>
                <th>{{ i18n.locale() === 'bn' ? 'রক্তদাতা' : 'Donor' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'আবেদন' : 'Application' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'অবস্থা' : 'Status' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'নির্ধারণ সময়' : 'Assigned' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'সাড়ার সময় / কারণ' : 'Responded / Reason' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'ব্যবস্থাপনা' : 'Action' }}</th>
              </tr>
            </thead>
            <tbody>
              @for (a of items(); track a.id) {
                <tr>
                  <td>
                    <div style="display:flex; gap:0.5rem; align-items:center;">
                      @if (a.donor?.photoUrl) {
                        <img [src]="a.donor.photoUrl" [alt]="a.donor.fullName" style="width:36px; height:36px; border-radius:999px; object-fit:cover;" />
                      }
                      <div>
                        <strong>{{ a.donor?.fullName }}</strong>
                        <div style="font-size:0.82rem; color:var(--nbb-muted);">{{ a.donor?.phoneE164 }} · {{ a.donor?.bloodGroup?.code }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <a [routerLink]="['/admin/tracking', a.bloodRequest?.id]" style="font-weight:700;">
                      {{ a.bloodRequest?.requestNumber }}
                    </a>
                    <div style="font-size:0.82rem; color:var(--nbb-muted);">{{ a.bloodRequest?.patientName }} — {{ a.bloodRequest?.hospitalName }}</div>
                  </td>
                  <td>
                    <app-status-badge [status]="a.status" />
                    @if (!a.isActive) {
                      <div><small style="color:var(--nbb-muted);">Inactive</small></div>
                    }
                  </td>
                  <td>{{ a.assignedAt | dhakaDate:'datetime' }}</td>
                  <td>
                    @if (a.respondedAt) {
                      <div>{{ a.respondedAt | dhakaDate:'datetime' }}</div>
                    }
                    <small style="color:var(--nbb-muted);">{{ a.declineReason || a.notes || '—' }}</small>
                  </td>
                  <td>
                    <a [routerLink]="['/admin/tracking', a.bloodRequest?.id]" class="btn btn-outline" style="min-height:36px; padding:0.25rem 0.7rem;">
                      {{ i18n.locale() === 'bn' ? 'খুলুন' : 'Inspect' }}
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination [meta]="meta()" (pageChange)="onPage($event)" />
      </div>
    }
  `,
})
export class AdminDonorAssignmentsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly items = signal<any[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  q = '';
  status = '';
  page = 1;

  ngOnInit(): void {
    this.load();
  }

  search(): void {
    this.page = 1;
    this.load();
  }

  onPage(p: number): void {
    this.page = p;
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api
      .getPaged<any[]>('/admin/donor-assignments', {
        page: this.page,
        limit: 20,
        ...(this.q.trim() ? { search: this.q.trim() } : {}),
        ...(this.status ? { status: this.status } : {}),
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
