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
  selector: 'app-admin-tracking',
  standalone: true,
  imports: [FormsModule, RouterLink, PaginationComponent, StateFeedbackComponent, StatusBadgeComponent, DhakaDatePipe],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1rem;">
      <h1 class="section-title" style="margin:0;">
        {{ i18n.locale() === 'bn' ? 'আবেদন ট্র্যাকিং ড্যাশবোর্ড' : 'Application Tracking Overview' }}
      </h1>
      <a routerLink="/admin/donor-assignments" class="btn btn-outline">
        {{ i18n.locale() === 'bn' ? 'দাতা নির্ধারণ তালিকা' : 'Donor Assignments Log' }}
      </a>
    </div>

    @if (summary(); as s) {
      <div class="grid grid-3" style="margin-bottom:1.25rem;">
        <div class="card stat-card">
          <div class="stat-value">{{ s.pendingAdminAction }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'অ্যাডমিন অনুমোদন অপেক্ষমাণ' : 'Pending Admin Action' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ s.awaitingDonorResponse }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'রক্তদাতার উত্তরের অপেক্ষায়' : 'Awaiting Donor Response' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ s.acceptedOrOngoing }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'গৃহীত ও চলমান রক্তদান' : 'Accepted / On the Way' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ s.withoutDonorCount }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'দাতা নির্ধারিত হয়নি' : 'Without Assigned Donor' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ s.completedCount }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'রক্ত গ্রহণ সম্পন্ন' : 'Completed (Blood Received)' }}</div>
        </div>
      </div>
    }

    <form class="card" (ngSubmit)="search()" style="margin-bottom:1.25rem;">
      <div class="grid grid-3" style="gap:0.75rem; align-items:end;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label" for="tr-q">{{ i18n.locale() === 'bn' ? 'অনুসন্ধান' : 'Search' }}</label>
          <input id="tr-q" class="form-control" [(ngModel)]="q" name="q" placeholder="NBB-2026-... / Patient / Hospital" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label" for="tr-stage">{{ i18n.locale() === 'bn' ? 'ট্র্যাকিং ধাপ' : 'Tracking Stage' }}</label>
          <select id="tr-stage" class="form-control" [(ngModel)]="trackingStage" name="trackingStage">
            <option value="">All Stages</option>
            <option value="APPLICATION_SUBMITTED">APPLICATION_SUBMITTED</option>
            <option value="APPROVED_BY_ADMIN">APPROVED_BY_ADMIN</option>
            <option value="DONOR_ASSIGNED">DONOR_ASSIGNED</option>
            <option value="DONOR_NOTIFIED">DONOR_NOTIFIED</option>
            <option value="DONOR_ACCEPTED">DONOR_ACCEPTED</option>
            <option value="DONOR_ON_THE_WAY">DONOR_ON_THE_WAY</option>
            <option value="BLOOD_RECEIVED">BLOOD_RECEIVED</option>
            <option value="DONOR_DECLINED">DONOR_DECLINED</option>
            <option value="DONOR_UNAVAILABLE">DONOR_UNAVAILABLE</option>
            <option value="DONOR_REASSIGNED">DONOR_REASSIGNED</option>
            <option value="APPLICATION_REJECTED">APPLICATION_REJECTED</option>
            <option value="APPLICATION_CANCELLED">APPLICATION_CANCELLED</option>
            <option value="APPLICATION_EXPIRED">APPLICATION_EXPIRED</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary" style="min-height:48px;">
          {{ i18n.locale() === 'bn' ? 'ফিল্টার করুন' : 'Filter Tracking' }}
        </button>
      </div>
    </form>

    <app-state-feedback
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && items().length === 0"
      emptyMessage="No tracked applications match this filter."
      (retry)="load()"
    />

    @if (items().length > 0) {
      <div class="card">
        <div class="table-responsive">
          <table class="nbb-table">
            <thead>
              <tr>
                <th>{{ i18n.locale() === 'bn' ? 'ট্র্যাকিং নম্বর' : 'Tracking No' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'রোগী ও হাসপাতাল' : 'Patient & Hospital' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'গ্রুপ' : 'Group' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'নির্ধারিত দাতা' : 'Active Donor(s)' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'ধাপ' : 'Tracking Stage' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'আপডেট' : 'Updated' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'ব্যবস্থাপনা' : 'Action' }}</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.id) {
                <tr>
                  <td><strong>{{ item.requestNumber }}</strong></td>
                  <td>
                    <div>{{ item.patientName }}</div>
                    <small style="color:var(--nbb-muted);">{{ item.hospitalName }} ({{ item.upazila?.nameEn }})</small>
                  </td>
                  <td><span class="pill pill-danger">{{ item.bloodGroup?.code }}</span></td>
                  <td>
                    @if (item.assignments?.length > 0) {
                      @for (a of item.assignments; track a.id) {
                        <div style="font-size:0.85rem;">{{ a.donor?.fullName }} ({{ a.donor?.phoneE164 }})</div>
                      }
                    } @else if (item.assignedDonor) {
                      <div style="font-size:0.85rem;">{{ item.assignedDonor.fullName }}</div>
                    } @else {
                      <span style="color:var(--nbb-muted); font-size:0.85rem;">—</span>
                    }
                  </td>
                  <td><app-status-badge [status]="item.trackingStage" /></td>
                  <td>{{ item.updatedAt | dhakaDate:'datetime' }}</td>
                  <td>
                    <a [routerLink]="['/admin/tracking', item.id]" class="btn btn-outline" style="min-height:36px; padding:0.25rem 0.7rem;">
                      {{ i18n.locale() === 'bn' ? 'বিস্তারিত' : 'Manage' }}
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
export class AdminTrackingComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly items = signal<any[]>([]);
  readonly summary = signal<any | null>(null);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  q = '';
  trackingStage = '';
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
      .get<any>('/admin/tracking', {
        page: this.page,
        limit: 20,
        ...(this.q.trim() ? { search: this.q.trim() } : {}),
        ...(this.trackingStage ? { trackingStage: this.trackingStage } : {}),
      })
      .subscribe({
        next: (res) => {
          this.summary.set(res.summary);
          this.items.set(res.items || []);
          this.meta.set(res.meta || null);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(this.i18n.t('errorGeneric'));
          this.loading.set(false);
        },
      });
  }
}
