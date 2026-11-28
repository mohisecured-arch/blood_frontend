import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { ApiService } from '../../core/services/api.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-donor-availability',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent],
  template: `
    <div class="card avail-card">
      <h1 class="section-title">
        {{ i18n.locale() === 'bn' ? 'রক্তদানের প্রস্তুতি ব্যবস্থাপনা' : 'Availability Management' }}
      </h1>
      <p>
        {{ i18n.locale() === 'bn' ? 'বর্তমান অবস্থা:' : 'Current status:' }}
        <app-status-badge [status]="currentStatus()" />
      </p>

      @if (saved()) {
        <div class="alert alert-success">
          {{ i18n.locale() === 'bn' ? 'অবস্থা সফলভাবে পরিবর্তিত হয়েছে।' : 'Availability updated.' }}
        </div>
      }
      @if (error()) {
        <div class="alert alert-danger">{{ error() }}</div>
      }

      <div class="form-group">
        <label class="form-label" for="av-reason">
          {{ i18n.locale() === 'bn' ? 'কারণ / নোট (ঐচ্ছিক)' : 'Reason / Note (Optional)' }}
        </label>
        <input id="av-reason" class="form-control" [(ngModel)]="reason" />
      </div>

      <div class="btn-row">
        <button type="button" class="btn btn-success" (click)="setStatus('AVAILABLE')">
          {{ i18n.t('available') }}
        </button>
        <button type="button" class="btn btn-outline" (click)="setStatus('UNAVAILABLE')">
          {{ i18n.t('unavailable') }}
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .avail-card {
        max-width: 560px;
      }
      .btn-row {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }
    `,
  ],
})
export class DonorAvailabilityComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly currentStatus = signal('AVAILABLE');
  readonly saved = signal(false);
  readonly error = signal('');
  reason = '';

  ngOnInit(): void {
    this.api.get<any>('/donor/profile').subscribe({
      next: (p) => this.currentStatus.set(p.availabilityStatus),
    });
  }

  setStatus(availabilityStatus: 'AVAILABLE' | 'UNAVAILABLE'): void {
    this.saved.set(false);
    this.error.set('');
    this.api
      .patch<{ availabilityStatus: string }>('/donor/availability', {
        availabilityStatus,
        reason: this.reason || undefined,
      })
      .subscribe({
        next: (res) => {
          this.currentStatus.set(res.availabilityStatus);
          this.saved.set(true);
        },
        error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
      });
  }
}
