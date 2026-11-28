import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { PaginationMeta } from '../../core/models/api.models';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-donor-history',
  standalone: true,
  imports: [RouterLink, PaginationComponent, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1rem;">
      <div>
        <h1 class="section-title" style="margin:0;">
          {{ i18n.locale() === 'bn' ? 'নিশ্চিত রক্তদানের ইতিহাস' : 'Confirmed Donation History' }}
        </h1>
        <p class="section-subtitle" style="margin:0.25rem 0 0;">
          {{
            i18n.locale() === 'bn'
              ? 'শুধুমাত্র অ্যাডমিন বা আবেদনকারী কর্তৃক আনুষ্ঠানিকভাবে নিশ্চিতকৃত রক্তদানসমূহ এখানে প্রদর্শিত হয়।'
              : 'Only officially verified and confirmed blood donations are displayed here.'
          }}
        </p>
      </div>
      <a routerLink="/donor/recipients" class="btn btn-outline">
        {{ i18n.locale() === 'bn' ? 'রক্তগ্রহীতাদের তালিকা' : 'People Who Received Blood' }}
      </a>
    </div>

    <app-state-feedback
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && items().length === 0"
      [emptyMessage]="i18n.locale() === 'bn' ? 'এখনো কোনো নিশ্চিত রক্তদানের রেকর্ড নেই।' : 'No confirmed donation history yet.'"
      (retry)="load()"
    />

    @if (items().length > 0) {
      <div class="card">
        <div class="table-responsive">
          <table class="nbb-table">
            <thead>
              <tr>
                <th>{{ i18n.locale() === 'bn' ? 'তারিখ' : 'Date' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'গ্রহীতা' : 'Recipient' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'গ্রুপ ও ব্যাগ' : 'Group / Units' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'হাসপাতাল / এলাকা' : 'Hospital / Location' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'রেফারেন্স' : 'Tracking Ref' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'নিশ্চিতকরণ' : 'Confirmation' }}</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.id) {
                <tr>
                  <td>{{ item.donationDate | dhakaDate:'date' }}</td>
                  <td>{{ item.recipientDisplayName }}</td>
                  <td>
                    <span class="pill pill-danger">{{ item.bloodGroupCode }}</span>
                    <span style="margin-left:0.35rem;">{{ item.units }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}</span>
                  </td>
                  <td>
                    <div>{{ item.hospitalName || '—' }}</div>
                    <small style="color:var(--nbb-muted);">{{ i18n.locale() === 'bn' ? item.locationLabelBn : item.locationLabelEn }}</small>
                  </td>
                  <td>{{ item.trackingReference || 'Direct' }}</td>
                  <td>
                    <span class="pill pill-success">
                      {{ i18n.locale() === 'bn' ? 'নিশ্চিতকৃত' : 'Confirmed' }}
                    </span>
                    <div style="font-size:0.78rem; color:var(--nbb-muted);">{{ item.confirmationStatus?.confirmedByRole }}</div>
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
export class DonorHistoryComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly items = signal<any[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  page = 1;

  ngOnInit(): void {
    this.load();
  }

  onPage(p: number): void {
    this.page = p;
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getPaged<any[]>('/donor/donation-history', { page: this.page, limit: 12 }).subscribe({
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
