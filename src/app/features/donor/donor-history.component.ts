import { Component, inject, OnInit, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-donor-history',
  standalone: true,
  imports: [StateFeedbackComponent, DhakaDatePipe],
  template: `
    <div class="card">
      <h1 class="section-title">
        {{ i18n.locale() === 'bn' ? 'রক্তদানের ইতিহাস' : 'Donation History' }}
      </h1>

      <app-state-feedback
        [loading]="loading()"
        [error]="error()"
        [empty]="!loading() && !error() && items().length === 0"
        [emptyMessage]="i18n.locale() === 'bn' ? 'এখনও কোনো রক্তদানের তথ্য সংরক্ষিত নেই।' : 'No recorded donations yet.'"
        (retry)="load()"
      />

      @if (items().length > 0) {
        <div class="table-responsive">
          <table class="nbb-table">
            <thead>
              <tr>
                <th>{{ i18n.locale() === 'bn' ? 'তারিখ' : 'Date' }}</th>
                <th>{{ i18n.t('bloodGroup') }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'Units' }}</th>
                <th>{{ i18n.locale() === 'bn' ? 'হাসপাতাল / স্থান' : 'Hospital / Location' }}</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.id) {
                <tr>
                  <td>{{ item.donationDate | dhakaDate:'date' }}</td>
                  <td><span class="pill pill-danger">{{ item.bloodGroup?.code }}</span></td>
                  <td>{{ item.units }}</td>
                  <td>{{ item.hospitalName || i18n.pick(item.locationUpazila?.nameBn, item.locationUpazila?.nameEn) || '—' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class DonorHistoryComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly items = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getPaged<any[]>('/donor/donation-history', { page: 1, limit: 20 }).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
