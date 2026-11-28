import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-donations',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'রক্তদান ইতিহাস ও সংশোধন ব্যবস্থাপনা' : 'Donation History & Correction Management' }}</h1>

    <div class="grid grid-2">
      <form class="card" [formGroup]="form" (ngSubmit)="record()">
        <h2>{{ i18n.locale() === 'bn' ? 'নতুন রক্তদান যুক্ত করুন' : 'Record New Donation' }}</h2>
        @if (saved()) { <div class="alert alert-success">Donation recorded successfully.</div> }
        @if (errorMsg()) { <div class="alert alert-danger">{{ errorMsg() }}</div> }

        <div class="form-group">
          <label class="form-label" for="don-donor">Donor *</label>
          <select id="don-donor" class="form-control" formControlName="donorId">
            <option value="">Select approved donor...</option>
            @for (d of donors(); track d.id) {
              <option [value]="d.id">{{ d.fullName }} ({{ d.bloodGroup?.code }}) — {{ d.phoneE164 }}</option>
            }
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="don-req">Linked Blood Request (Optional)</label>
          <select id="don-req" class="form-control" formControlName="bloodRequestId">
            <option value="">None</option>
            @for (r of requests(); track r.id) {
              <option [value]="r.id">{{ r.requestNumber }} — {{ r.hospitalName }}</option>
            }
          </select>
        </div>

        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="don-date">Donation Date *</label>
            <input id="don-date" class="form-control" type="date" formControlName="donationDate" />
          </div>
          <div class="form-group">
            <label class="form-label" for="don-units">Units *</label>
            <input id="don-units" class="form-control" type="number" min="1" max="10" formControlName="units" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="don-hosp">Hospital Name</label>
          <input id="don-hosp" class="form-control" formControlName="hospitalName" />
        </div>

        <label class="checkbox-row">
          <input type="checkbox" formControlName="markRequestFulfilled" />
          <span>Mark linked blood request as FULFILLED</span>
        </label>

        <button type="submit" class="btn btn-primary" style="margin-top:0.5rem;">Record Donation</button>
      </form>

      <div class="card">
        <h2>{{ i18n.locale() === 'bn' ? 'সাম্প্রতিক রক্তদান' : 'Recent Confirmed Donations' }}</h2>
        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
        @if (donations().length > 0) {
          <div class="table-responsive">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Donor</th>
                  <th>Group / Units</th>
                  <th>Tracking / Confirmation</th>
                  <th>Edit</th>
                </tr>
              </thead>
              <tbody>
                @for (item of donations(); track item.id) {
                  <tr>
                    <td>{{ item.donationDate | dhakaDate:'date' }}</td>
                    <td>
                      <div>{{ item.donor?.fullName }}</div>
                      <small style="color:var(--nbb-muted);">{{ item.hospitalName || 'Direct' }}</small>
                    </td>
                    <td><span class="pill pill-danger">{{ item.bloodGroup?.code }}</span> {{ item.units }}</td>
                    <td style="font-size:0.82rem;">
                      <div>{{ item.bloodRequest?.requestNumber || 'Direct' }}</div>
                      <small style="color:var(--nbb-muted);">{{ item.verified ? 'Verified' : 'Unverified' }} · {{ item.recipientConsentGranted ? 'Consent: Yes' : 'Consent: Masked' }}</small>
                    </td>
                    <td>
                      <button type="button" class="btn btn-outline" style="min-height:34px; padding:0.2rem 0.6rem;" (click)="startCorrect(item)">
                        Correct
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>

    @if (editingItem(); as ed) {
      <div class="card" style="margin-top:1.25rem; border-left:4px solid #D97706;">
        <h3 style="margin-top:0;">Correct Donation Record ({{ ed.donor?.fullName }})</h3>
        <div class="grid grid-3" style="gap:0.75rem;">
          <div class="form-group">
            <label class="form-label">Units</label>
            <input type="number" min="1" max="10" class="form-control" [(ngModel)]="editUnits" name="editUnits" />
          </div>
          <div class="form-group">
            <label class="form-label">Hospital Name</label>
            <input class="form-control" [(ngModel)]="editHospital" name="editHospital" />
          </div>
          <div class="form-group">
            <label class="form-label">Mandatory Correction Reason *</label>
            <input class="form-control" [(ngModel)]="editReason" name="editReason" placeholder="Explain why this record is corrected..." />
          </div>
        </div>
        <div style="display:flex; gap:1rem; flex-wrap:wrap; margin-bottom:0.85rem;">
          <label><input type="checkbox" [(ngModel)]="editVerified" name="editVerified" /> Verified Donation</label>
          <label><input type="checkbox" [(ngModel)]="editConsent" name="editConsent" /> Show Recipient Name to Donor</label>
        </div>
        <div style="display:flex; gap:0.5rem;">
          <button type="button" class="btn btn-primary" (click)="saveCorrection()">Save Correction</button>
          <button type="button" class="btn btn-outline" (click)="editingItem.set(null)">Cancel</button>
        </div>
      </div>
    }
  `,
})
export class AdminDonationsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly donations = signal<any[]>([]);
  readonly donors = signal<any[]>([]);
  readonly requests = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly errorMsg = signal('');
  readonly saved = signal(false);
  readonly editingItem = signal<any | null>(null);

  editUnits = 1;
  editHospital = '';
  editVerified = true;
  editConsent = true;
  editReason = '';

  readonly form = this.fb.nonNullable.group({
    donorId: ['', Validators.required],
    bloodRequestId: [''],
    donationDate: ['', Validators.required],
    units: [1, [Validators.required, Validators.min(1)]],
    hospitalName: [''],
    markRequestFulfilled: [false],
  });

  ngOnInit(): void {
    this.load();
    this.api.getPaged<any[]>('/admin/donors', { approvalStatus: 'APPROVED', limit: 50 }).subscribe({
      next: (res) => this.donors.set(res.items),
    });
    this.api.getPaged<any[]>('/admin/blood-requests', { limit: 50 }).subscribe({
      next: (res) => this.requests.set(res.items),
    });
  }

  load(): void {
    this.loading.set(true);
    this.api.getPaged<any[]>('/admin/donations', { page: 1, limit: 25 }).subscribe({
      next: (res) => {
        this.donations.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  record(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saved.set(false);
    this.errorMsg.set('');
    const v = this.form.getRawValue();
    this.api
      .post('/admin/donations', {
        donorId: v.donorId,
        bloodRequestId: v.bloodRequestId || undefined,
        donationDate: new Date(v.donationDate).toISOString(),
        units: Number(v.units),
        hospitalName: v.hospitalName || undefined,
        markRequestFulfilled: v.markRequestFulfilled,
      })
      .subscribe({
        next: () => {
          this.saved.set(true);
          this.form.reset({ units: 1, markRequestFulfilled: false });
          this.load();
        },
        error: (err) => this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric')),
      });
  }

  startCorrect(item: any): void {
    this.editingItem.set(item);
    this.editUnits = item.units;
    this.editHospital = item.hospitalName || '';
    this.editVerified = item.verified !== false;
    this.editConsent = item.recipientConsentGranted !== false;
    this.editReason = '';
  }

  saveCorrection(): void {
    const item = this.editingItem();
    if (!item || !this.editReason.trim()) {
      this.errorMsg.set('Correction reason is required.');
      return;
    }
    this.api
      .patch(`/admin/donations/${item.id}`, {
        units: Number(this.editUnits),
        hospitalName: this.editHospital,
        verified: this.editVerified,
        recipientConsentGranted: this.editConsent,
        correctionReason: this.editReason.trim(),
      })
      .subscribe({
        next: () => {
          this.editingItem.set(null);
          this.saved.set(true);
          this.load();
        },
        error: (err) => this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric')),
      });
  }
}
