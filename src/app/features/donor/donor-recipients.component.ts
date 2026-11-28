import { Component, inject, OnInit, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';

@Component({
  selector: 'app-donor-recipients',
  standalone: true,
  imports: [StateFeedbackComponent, StatusBadgeComponent, DonorAvatarComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">
      {{ i18n.locale() === 'bn' ? 'যারা আপনার রক্ত গ্রহণ করেছেন' : 'People Who Received Blood From You' }}
    </h1>
    <p class="section-subtitle">
      {{
        i18n.locale() === 'bn'
          ? 'রোগীর গোপনীয়তা নীতিমালা অনুযায়ী কেবল নিশ্চিতকৃত রক্তদানের তালিকা দেখানো হচ্ছে; গ্রহীতার মোবাইল নম্বর ও ব্যক্তিগত ঠিকানা সুরক্ষিত রাখা হয়।'
          : 'Only officially confirmed donations are shown. Recipient phone numbers and private addresses remain strictly protected, and recipient names are shown only with consent.'
      }}
    </p>

    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (data(); as res) {
      <div class="card" style="margin-bottom:1.25rem; display:flex; gap:1rem; align-items:center; flex-wrap:wrap;">
        <app-donor-avatar [src]="res.donor.photoUrl" [name]="res.donor.displayName || res.donor.fullName" [size]="64" />
        <div style="flex:1;">
          <h2 style="margin:0 0 0.25rem;">{{ res.donor.fullName }}</h2>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <span class="pill pill-danger">{{ res.donor.bloodGroup?.code }}</span>
            <app-status-badge [status]="res.donor.availabilityStatus" />
            <span class="pill pill-success">
              {{ i18n.locale() === 'bn' ? 'মোট সফল রক্তদান: ' + res.donor.totalDonationsCount : 'Total Confirmed: ' + res.donor.totalDonationsCount }}
            </span>
          </div>
        </div>
      </div>

      @if (res.receivers?.length === 0) {
        <div class="card" style="color:var(--nbb-muted);">
          {{ i18n.locale() === 'bn' ? 'এখনো কোনো নিশ্চিত রক্তগ্রহীতার রেকর্ড নেই।' : 'No confirmed blood recipients recorded yet.' }}
        </div>
      } @else {
        <div class="card">
          <div class="table-responsive">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>{{ i18n.locale() === 'bn' ? 'তারিখ' : 'Donation Date' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'গ্রহীতার নাম (সম্মতি সাপেক্ষে)' : 'Recipient Name' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'গ্রুপ ও পরিমাণ' : 'Group & Units' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'হাসপাতাল / এলাকা' : 'Hospital / Area' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'ট্র্যাকিং রেফারেন্স' : 'Tracking Ref' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'অবস্থা' : 'Confirmation' }}</th>
                </tr>
              </thead>
              <tbody>
                @for (r of res.receivers; track r.id) {
                  <tr>
                    <td>{{ r.receivedAt | dhakaDate:'date' }}</td>
                    <td><strong>{{ r.recipientDisplayName }}</strong></td>
                    <td>
                      <span class="pill pill-danger">{{ r.bloodGroupCode }}</span>
                      <span style="margin-left:0.35rem;">{{ r.units }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}</span>
                    </td>
                    <td>
                      <div>{{ r.hospitalName || '—' }}</div>
                      <small style="color:var(--nbb-muted);">{{ i18n.locale() === 'bn' ? r.locationLabelBn : r.locationLabelEn }}</small>
                    </td>
                    <td>{{ r.trackingReference || '—' }}</td>
                    <td><span class="pill pill-success">{{ i18n.locale() === 'bn' ? 'সম্পন্ন ও নিশ্চিত' : 'Confirmed' }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    }
  `,
})
export class DonorRecipientsComponent implements OnInit {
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
    this.api.get<any>('/donor/receivers').subscribe({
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
