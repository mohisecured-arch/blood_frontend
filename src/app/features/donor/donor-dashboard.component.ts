import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';

@Component({
  selector: 'app-donor-dashboard',
  standalone: true,
  imports: [RouterLink, StateFeedbackComponent, StatusBadgeComponent, DonorAvatarComponent, DhakaDatePipe],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1rem;">
      <h1 class="section-title" style="margin:0;">
        {{ i18n.locale() === 'bn' ? 'রক্তদাতা ড্যাশবোর্ড' : 'Donor Dashboard' }}
      </h1>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <a routerLink="/donor/assigned-requests" class="btn btn-primary">
          {{ i18n.locale() === 'bn' ? 'নির্ধারিত অনুরোধ' : 'Assigned Requests' }}
        </a>
        <a routerLink="/donor/availability" class="btn btn-outline">
          {{ i18n.locale() === 'bn' ? 'সময়সূচী ও প্রাপ্যতা' : 'Availability & Schedule' }}
        </a>
      </div>
    </div>

    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (data(); as d) {
      <!-- Donor Summary Card -->
      <div class="card" style="margin-bottom: 1.25rem; display:flex; gap:1rem; align-items:center; flex-wrap:wrap;">
        <app-donor-avatar [src]="d.donor.photoUrl" [name]="d.donor.displayName || d.donor.fullName" [size]="72" />
        <div style="flex:1;">
          <h2 style="margin:0 0 0.3rem;">{{ d.donor.fullName }}</h2>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
            <span class="pill pill-danger">{{ d.donor.bloodGroup?.code }}</span>
            <app-status-badge [status]="d.donor.availabilityStatus" />
            <span class="pill" [class.pill-success]="d.donor.eligibility?.isEligible" [class.pill-warning]="!d.donor.eligibility?.isEligible">
              {{
                d.donor.eligibility?.isEligible
                  ? (i18n.locale() === 'bn' ? 'রক্তদানের উপযুক্ত' : 'Eligible to Donate')
                  : (i18n.locale() === 'bn' ? 'বিরতি চলছে (' + d.donor.eligibility?.daysRemaining + ' দিন)' : 'Cooldown (' + d.donor.eligibility?.daysRemaining + 'd left)')
              }}
            </span>
          </div>
          @if (d.donor.schedule) {
            <div style="font-size:0.88rem; color:var(--nbb-muted); margin-top:0.35rem;">
              {{ i18n.locale() === 'bn' ? d.donor.schedule.summaryBn : d.donor.schedule.summaryEn }}
            </div>
          }
        </div>
      </div>

      <!-- 7 Real KPI Cards -->
      <div class="grid grid-3" style="margin-bottom: 1.5rem;">
        <div class="card stat-card">
          <div class="stat-value">{{ d.kpis.totalSuccessfulDonations }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'সফল রক্তদান' : 'Successful Donations' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ d.kpis.totalRequestsReceived }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'প্রাপ্ত মোট অনুরোধ' : 'Requests Received' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ d.kpis.acceptedAssignments }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'গৃহীত অনুরোধ' : 'Accepted Assignments' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ d.kpis.declinedAssignments }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'অপারগ/অনুপলব্ধ' : 'Declined / Unavailable' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value">{{ d.kpis.pendingResponses }}</div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'উত্তরের অপেক্ষায়' : 'Pending Responses' }}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value" style="font-size: 1.15rem;">
            {{ d.kpis.lastDonationDate ? (d.kpis.lastDonationDate | dhakaDate:'date') : '—' }}
          </div>
          <div class="stat-label">{{ i18n.locale() === 'bn' ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last Donation Date' }}</div>
        </div>
      </div>

      <!-- Recent Assigned Requests & Confirmed Donations -->
      <div class="grid grid-2">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
            <h3 style="margin:0;">{{ i18n.locale() === 'bn' ? 'সাম্প্রতিক নির্ধারিত অনুরোধ' : 'Recent Assignments' }}</h3>
            <a routerLink="/donor/assigned-requests" class="btn btn-outline" style="min-height:36px; padding:0.25rem 0.7rem;">
              {{ i18n.locale() === 'bn' ? 'সব দেখুন' : 'View All' }}
            </a>
          </div>
          @if (d.recentAssignments?.length === 0) {
            <p style="color:var(--nbb-muted);">
              {{ i18n.locale() === 'bn' ? 'কোনো নির্ধারিত রক্তের অনুরোধ নেই।' : 'No assigned requests yet.' }}
            </p>
          } @else {
            @for (req of d.recentAssignments; track req.id) {
              <div style="padding:0.7rem 0; border-bottom:1px solid var(--nbb-border); display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                <div>
                  <a [routerLink]="['/donor/assigned-requests', req.assignmentId || req.id]" style="font-weight:700;">
                    {{ req.requestNumber }} — {{ req.hospitalName }}
                  </a>
                  <div style="font-size:0.85rem; color:var(--nbb-muted);">
                    {{ req.bloodGroup?.code }} · {{ req.unitsNeeded }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}
                  </div>
                </div>
                <app-status-badge [status]="req.assignmentStatus || req.trackingStage" />
              </div>
            }
          }
        </div>

        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
            <h3 style="margin:0;">{{ i18n.locale() === 'bn' ? 'নিশ্চিত রক্তদানের ইতিহাস' : 'Recent Confirmed Donations' }}</h3>
            <a routerLink="/donor/recipients" class="btn btn-outline" style="min-height:36px; padding:0.25rem 0.7rem;">
              {{ i18n.locale() === 'bn' ? 'গ্রহীতা তালিকা' : 'Recipients' }}
            </a>
          </div>
          @if (d.recentDonations?.length === 0) {
            <p style="color:var(--nbb-muted);">
              {{ i18n.locale() === 'bn' ? 'এখনো কোনো নিশ্চিত রক্তদানের তথ্য নেই।' : 'No confirmed donations recorded yet.' }}
            </p>
          } @else {
            @for (don of d.recentDonations; track don.id) {
              <div style="padding:0.7rem 0; border-bottom:1px solid var(--nbb-border); display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                <div>
                  <strong>{{ don.recipientDisplayName }}</strong>
                  <div style="font-size:0.85rem; color:var(--nbb-muted);">
                    {{ don.hospitalName || don.locationLabelBn }} · {{ don.donationDate | dhakaDate:'date' }}
                  </div>
                </div>
                <span class="pill pill-success">{{ don.units }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}</span>
              </div>
            }
          }
        </div>
      </div>
    }
  `,
})
export class DonorDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly data = signal<any | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<any>('/donor/dashboard').subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
