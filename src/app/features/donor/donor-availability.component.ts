import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { DonorSchedule } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

const WEEKDAYS = [
  { code: 'SAT', bn: 'শনি', en: 'Sat' },
  { code: 'SUN', bn: 'রবি', en: 'Sun' },
  { code: 'MON', bn: 'সোম', en: 'Mon' },
  { code: 'TUE', bn: 'মঙ্গল', en: 'Tue' },
  { code: 'WED', bn: 'বুধ', en: 'Wed' },
  { code: 'THU', bn: 'বৃহঃ', en: 'Thu' },
  { code: 'FRI', bn: 'শুক্র', en: 'Fri' },
] as const;

@Component({
  selector: 'app-donor-availability',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent],
  template: `
    <div class="card avail-card">
      <div class="head-row">
        <div>
          <h1 class="section-title">
            {{ i18n.locale() === 'bn' ? 'রক্তদানের প্রস্তুতি ও সময়সূচি' : 'Availability & Schedule' }}
          </h1>
          <p class="section-subtitle">
            {{
              i18n.locale() === 'bn'
                ? 'আপনি কোন কোন সপ্তাহের দিন বা নির্দিষ্ট তারিখে রক্তদানে প্রস্তুত তা নির্ধারণ করুন — রক্তদাতা অনুসন্ধানকারী ও অ্যাডমিন আপনার বর্তমান অবস্থা দেখতে পাবেন।'
                : 'Set your available weekdays or specific dates so patients and admins see accurate live availability.'
            }}
          </p>
        </div>
        <div class="status-pill-wrap">
          <app-status-badge [status]="schedule()?.effectiveStatus || currentStatus()" />
        </div>
      </div>

      @if (schedule(); as sc) {
        <div class="schedule-banner">
          <strong>{{ i18n.locale() === 'bn' ? 'বর্তমান সময়সূচি:' : 'Active Schedule:' }}</strong>
          <span>{{ i18n.pick(sc.summaryBn, sc.summaryEn) }}</span>
        </div>
      }

      @if (saved()) {
        <div class="alert alert-success">
          {{ i18n.locale() === 'bn' ? 'প্রস্তুতি ও সময়সূচি সফলভাবে সংরক্ষিত হয়েছে।' : 'Availability & schedule updated.' }}
        </div>
      }
      @if (error()) {
        <div class="alert alert-danger">{{ error() }}</div>
      }

      <div class="form-group">
        <label class="form-label" for="av-status">
          {{ i18n.locale() === 'bn' ? 'মূল প্রস্তুতি অবস্থা' : 'Overall Availability Status' }}
        </label>
        <select id="av-status" class="form-control" [(ngModel)]="availabilityStatus">
          <option value="AVAILABLE">{{ i18n.t('available') }}</option>
          <option value="UNAVAILABLE">{{ i18n.t('unavailable') }}</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label" for="av-mode">
          {{ i18n.locale() === 'bn' ? 'সময়সূচির ধরন' : 'Schedule Mode' }}
        </label>
        <select id="av-mode" class="form-control" [(ngModel)]="availabilityMode">
          <option value="ALWAYS">
            {{ i18n.locale() === 'bn' ? 'সর্বদা প্রস্তুত (যেকোনো দিন)' : 'Always Available (Any Day)' }}
          </option>
          <option value="WEEKDAYS">
            {{ i18n.locale() === 'bn' ? 'সপ্তাহের নির্দিষ্ট দিন (Weekdays)' : 'Specific Weekdays' }}
          </option>
          <option value="DATES">
            {{ i18n.locale() === 'bn' ? 'নির্দিষ্ট তারিখ বা সময়সীমা' : 'Specific Dates / Date Range' }}
          </option>
        </select>
      </div>

      @if (availabilityMode === 'WEEKDAYS') {
        <div class="form-group">
          <span class="form-label">
            {{ i18n.locale() === 'bn' ? 'সপ্তাহের প্রস্তুত দিন নির্বাচন করুন' : 'Select Available Weekdays' }}
          </span>
          <div class="weekday-grid">
            @for (day of weekdays; track day.code) {
              <button
                type="button"
                class="day-chip"
                [class.selected]="selectedWeekdays.includes(day.code)"
                (click)="toggleWeekday(day.code)"
              >
                {{ i18n.locale() === 'bn' ? day.bn : day.en }}
              </button>
            }
          </div>
        </div>
      }

      @if (availabilityMode === 'DATES') {
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="av-from">
              {{ i18n.locale() === 'bn' ? 'শুরুর তারিখ (ঐচ্ছিক)' : 'Available From Date (Optional)' }}
            </label>
            <input id="av-from" type="date" class="form-control" [(ngModel)]="availableFromDate" />
          </div>
          <div class="form-group">
            <label class="form-label" for="av-to">
              {{ i18n.locale() === 'bn' ? 'শেষের তারিখ (ঐচ্ছিক)' : 'Available To Date (Optional)' }}
            </label>
            <input id="av-to" type="date" class="form-control" [(ngModel)]="availableToDate" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="av-add-date">
            {{ i18n.locale() === 'bn' ? 'নির্দিষ্ট তারিখ যোগ করুন' : 'Add Specific Available Date' }}
          </label>
          <div class="date-add-row">
            <input id="av-add-date" type="date" class="form-control" [(ngModel)]="pendingDate" />
            <button type="button" class="btn btn-outline btn-sm" (click)="addDate()">
              + {{ i18n.locale() === 'bn' ? 'যোগ করুন' : 'Add Date' }}
            </button>
          </div>
          @if (selectedDates.length > 0) {
            <div class="date-chips">
              @for (dt of selectedDates; track dt) {
                <span class="date-chip">
                  {{ dt }}
                  <button type="button" class="chip-rm" (click)="removeDate(dt)" aria-label="Remove date">×</button>
                </span>
              }
            </div>
          }
        </div>
      }

      <div class="form-group">
        <label class="form-label" for="av-note">
          {{ i18n.locale() === 'bn' ? 'সময়সূচি নোট (যেমন: বিকাল ৪টার পর)' : 'Schedule Note (e.g., Available after 4 PM)' }}
        </label>
        <input id="av-note" class="form-control" [(ngModel)]="availabilityNote" />
      </div>

      <div class="form-group">
        <label class="form-label" for="av-reason">
          {{ i18n.locale() === 'bn' ? 'পরিবর্তনের কারণ (ঐচ্ছিক)' : 'Change Reason (Optional)' }}
        </label>
        <input id="av-reason" class="form-control" [(ngModel)]="reason" />
      </div>

      <div class="btn-row">
        <button type="button" class="btn btn-primary" [disabled]="saving()" (click)="save()">
          {{ saving() ? i18n.t('loading') : (i18n.locale() === 'bn' ? 'প্রস্তুতি ও সময়সূচি সংরক্ষণ করুন' : 'Save Availability & Schedule') }}
        </button>
        <button type="button" class="btn btn-outline" [disabled]="saving()" (click)="quickToggle('UNAVAILABLE')">
          {{ i18n.t('unavailable') }}
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .avail-card { max-width: 680px; }
      .head-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
      .schedule-banner {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        padding: 10px 14px;
        border-radius: 10px;
        background: var(--nbb-surface);
        border: 1px solid var(--nbb-border);
        margin-bottom: 16px;
        font-size: 0.92rem;
      }
      .weekday-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
      .day-chip {
        min-height: 44px;
        padding: 6px 14px;
        border-radius: 10px;
        border: 1px solid var(--nbb-border);
        background: #FFFFFF;
        font-weight: 700;
        color: var(--nbb-navy);
        cursor: pointer;
      }
      .day-chip.selected {
        background: var(--nbb-primary);
        border-color: var(--nbb-primary);
        color: #FFFFFF;
      }
      .date-add-row { display: flex; gap: 8px; align-items: center; }
      .date-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
      .date-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: var(--nbb-surface);
        border: 1px solid var(--nbb-border);
        font-size: 0.85rem;
        font-weight: 700;
      }
      .chip-rm {
        background: none;
        border: none;
        color: var(--nbb-danger);
        font-size: 1rem;
        cursor: pointer;
        padding: 0 2px;
      }
      .btn-row { display: flex; gap: 12px; flex-wrap: wrap; }
    `,
  ],
})
export class DonorAvailabilityComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly weekdays = WEEKDAYS;

  readonly currentStatus = signal('AVAILABLE');
  readonly schedule = signal<DonorSchedule | null>(null);
  readonly saved = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');

  availabilityStatus: 'AVAILABLE' | 'UNAVAILABLE' = 'AVAILABLE';
  availabilityMode: 'ALWAYS' | 'WEEKDAYS' | 'DATES' = 'ALWAYS';
  selectedWeekdays: string[] = [];
  selectedDates: string[] = [];
  availableFromDate = '';
  availableToDate = '';
  availabilityNote = '';
  pendingDate = '';
  reason = '';

  ngOnInit(): void {
    this.api.get<any>('/donor/profile').subscribe({
      next: (p) => {
        this.currentStatus.set(p.availabilityStatus);
        this.availabilityStatus = p.availabilityStatus;
        if (p.schedule) {
          this.schedule.set(p.schedule);
          this.availabilityMode = p.schedule.availabilityMode || 'ALWAYS';
          this.selectedWeekdays = [...(p.schedule.availableWeekdays || [])];
          this.selectedDates = [...(p.schedule.availableDates || [])];
          this.availableFromDate = p.schedule.availableFromDate || '';
          this.availableToDate = p.schedule.availableToDate || '';
          this.availabilityNote = p.schedule.availabilityNote || '';
        }
      },
    });
  }

  toggleWeekday(code: string): void {
    if (this.selectedWeekdays.includes(code)) {
      this.selectedWeekdays = this.selectedWeekdays.filter((w) => w !== code);
    } else {
      this.selectedWeekdays = [...this.selectedWeekdays, code];
    }
  }

  addDate(): void {
    if (!this.pendingDate) return;
    if (!this.selectedDates.includes(this.pendingDate)) {
      this.selectedDates = [...this.selectedDates, this.pendingDate].sort();
    }
    this.pendingDate = '';
  }

  removeDate(dt: string): void {
    this.selectedDates = this.selectedDates.filter((d) => d !== dt);
  }

  quickToggle(status: 'AVAILABLE' | 'UNAVAILABLE'): void {
    this.availabilityStatus = status;
    this.save();
  }

  save(): void {
    this.saved.set(false);
    this.error.set('');
    this.saving.set(true);
    this.api
      .patch<{ availabilityStatus: string; schedule: DonorSchedule }>('/donor/availability', {
        availabilityStatus: this.availabilityStatus,
        availabilityMode: this.availabilityMode,
        availableWeekdays: this.availabilityMode === 'WEEKDAYS' ? this.selectedWeekdays : [],
        availableDates: this.availabilityMode === 'DATES' ? this.selectedDates : [],
        availableFromDate: this.availabilityMode === 'DATES' ? this.availableFromDate : '',
        availableToDate: this.availabilityMode === 'DATES' ? this.availableToDate : '',
        availabilityNote: this.availabilityNote,
        reason: this.reason || undefined,
      })
      .subscribe({
        next: (res) => {
          this.currentStatus.set(res.availabilityStatus);
          this.schedule.set(res.schedule);
          this.saved.set(true);
          this.saving.set(false);
        },
        error: (err) => {
          this.error.set(err?.error?.message || this.i18n.t('errorGeneric'));
          this.saving.set(false);
        },
      });
  }
}
