import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-donor-dashboard',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (profile(); as p) {
      <div class="grid grid-3">
        <div class="card">
          <div class="top-row">
            <span class="blood-badge">{{ p.bloodGroup.code }}</span>
            <app-status-badge [status]="p.approvalStatus" />
          </div>
          <h2>{{ p.fullName }}</h2>
          <p class="section-subtitle">{{ p.phoneE164 }}</p>
        </div>

        <div class="card">
          <h3>{{ i18n.locale() === 'bn' ? 'বর্তমান প্রস্তুতি' : 'Availability' }}</h3>
          <app-status-badge [status]="p.availabilityStatus" />
          <p class="section-subtitle">
            {{
              p.eligibility?.isEligibleByDate
                ? i18n.t('eligibleNow')
                : i18n.t('cooldownPeriod')
            }}
          </p>
          <a routerLink="/donor/availability" class="btn btn-outline btn-sm">
            {{ i18n.locale() === 'bn' ? 'অবস্থা পরিবর্তন করুন' : 'Change Availability' }}
          </a>
        </div>

        <div class="card">
          <h3>{{ i18n.locale() === 'bn' ? 'মোট রক্তদান' : 'Total Donations' }}</h3>
          <p class="big-count">{{ p.totalDonationsCount }}</p>
          <p class="section-subtitle">
            {{ i18n.locale() === 'bn' ? 'সর্বশেষ:' : 'Last:' }}
            {{ p.lastDonationDate | dhakaDate:'date' }}
          </p>
        </div>
      </div>

      @if (p.approvalStatus === 'PENDING') {
        <div class="alert alert-info spacer">
          {{
            i18n.locale() === 'bn'
              ? 'আপনার প্রোফাইল অ্যাডমিন যাচাইয়ের অপেক্ষায় রয়েছে। যাচাই সম্পন্ন হলে জনসাধারণের অনুসন্ধানে প্রদর্শিত হবে।'
              : 'Your profile is pending admin verification before appearing in public search.'
          }}
        </div>
      }
    }
  `,
  styles: [
    `
      .top-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }
      .big-count {
        font-size: 2rem;
        font-weight: 800;
        color: var(--nbb-primary);
        margin: 6px 0;
      }
      .spacer {
        margin-top: 16px;
      }
    `,
  ],
})
export class DonorDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly profile = signal<any>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get('/donor/profile').subscribe({
      next: (res) => {
        this.profile.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
