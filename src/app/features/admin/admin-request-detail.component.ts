import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-admin-request-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <a routerLink="/admin/requests" class="btn btn-outline btn-sm back-btn">← Back to Requests</a>
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (req(); as r) {
      <div class="grid grid-2">
        <div class="card">
          <div class="top-row">
            <span class="blood-badge">{{ r.bloodGroup?.code }}</span>
            <app-status-badge [status]="r.status" />
            <app-status-badge [status]="r.urgencyLevel" />
          </div>
          <h1 class="section-title">{{ r.requestNumber }}</h1>
          <p><strong>Patient:</strong> {{ r.patientName }} | <strong>Units:</strong> {{ r.unitsNeeded }}</p>
          <p><strong>Contact:</strong> {{ r.contactPersonName }} ({{ r.contactPhoneE164 }})</p>
          <p><strong>Hospital:</strong> {{ r.hospitalName }}</p>
          <p><strong>Location:</strong> {{ r.upazila?.nameEn }}, {{ r.district?.nameEn }}</p>
          <p><strong>Required:</strong> {{ r.requiredAt | dhakaDate }} | <strong>Expires:</strong> {{ r.expiresAt | dhakaDate }}</p>
          <p><strong>Consents:</strong> Publication={{ r.publicationConsent ? 'YES' : 'NO' }}, Contact={{ r.contactSharingConsent ? 'YES' : 'NO' }}</p>

          @if (r.assignedDonor; as ad) {
            <div class="alert alert-success">
              <strong>Selected Donor ({{ ad.bloodGroup?.code }}):</strong>
              {{ ad.fullName }} · {{ ad.phoneE164 }} · {{ ad.upazila?.nameEn }}, {{ ad.district?.nameEn }}
            </div>
          }

          <div class="donor-picker-box">
            <h3>
              {{
                i18n.locale() === 'bn'
                  ? 'রক্তের গ্রুপ (' + r.bloodGroup?.code + ') অনুযায়ী রক্তদাতা নির্বাচন করুন'
                  : 'Select Matching Donor (Filtered by ' + r.bloodGroup?.code + ')'
              }}
            </h3>
            <div class="picker-filter-row">
              <input
                class="form-control"
                [(ngModel)]="donorSearch"
                placeholder="Search donor name, phone, area..."
                (ngModelChange)="loadMatchingDonors(r.id)"
              />
              <label class="checkbox-row avail-chk">
                <input type="checkbox" [(ngModel)]="onlyAvailable" (ngModelChange)="loadMatchingDonors(r.id)" />
                <span>Available only</span>
              </label>
            </div>

            <div class="form-group">
              <label class="form-label" for="adm-match-donor">
                Matching {{ r.bloodGroup?.code }} Donors ({{ matchingDonors().length }})
              </label>
              <select id="adm-match-donor" class="form-control" [(ngModel)]="selectedDonorId">
                <option value="">— No donor selected —</option>
                @for (d of matchingDonors(); track d.id) {
                  <option [value]="d.id">
                    {{ d.fullName }} ({{ d.bloodGroup?.code }}) — {{ d.phoneE164 }} · {{ d.upazila?.nameEn }}, {{ d.district?.nameEn }} [{{ d.availabilityStatus }}]
                  </option>
                }
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="adm-r-reason">Action Reason / Note</label>
            <input id="adm-r-reason" class="form-control" [(ngModel)]="reason" />
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-outline btn-sm" (click)="transition('verify')">Verify</button>
            <button type="button" class="btn btn-primary btn-sm" (click)="transition('publish')">Verify &amp; Publish</button>
            <button type="button" class="btn btn-success btn-sm" (click)="transition('fulfill')">Mark Fulfilled</button>
            <button type="button" class="btn btn-soft btn-sm" (click)="transition('reject')">Reject</button>
            <button type="button" class="btn btn-outline btn-sm" (click)="transition('cancel')">Cancel</button>
            <button type="button" class="btn btn-outline btn-sm" (click)="transition('expire')">Expire</button>
          </div>
        </div>

        <div class="card">
          <h2>Status History</h2>
          @for (h of r.statusHistory; track h.id) {
            <div class="hist-item">
              <div><strong>{{ h.previousStatus || '—' }} → {{ h.newStatus }}</strong></div>
              <div class="form-hint">{{ h.createdAt | dhakaDate }} · {{ h.actorUser?.displayName || 'System' }}</div>
              <div>{{ h.reason }}</div>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [
    `
      .back-btn { margin-bottom: 14px; }
      .top-row { display: flex; gap: 10px; align-items: center; margin-bottom: 12px; }
      .donor-picker-box {
        background: var(--nbb-surface);
        border: 1px solid var(--nbb-border);
        border-radius: 12px;
        padding: 14px;
        margin-block: 14px;
      }
      .donor-picker-box h3 { margin: 0 0 10px; font-size: 1rem; color: var(--nbb-navy); }
      .picker-filter-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
      .picker-filter-row .form-control { flex: 1; min-width: 180px; }
      .avail-chk { margin: 0; padding: 0; }
      .btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
      .hist-item { padding-block: 10px; border-bottom: 1px solid var(--nbb-border); }
    `,
  ],
})
export class AdminRequestDetailComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  readonly i18n = inject(I18nService);
  readonly req = signal<any>(null);
  readonly matchingDonors = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  reason = '';
  selectedDonorId = '';
  donorSearch = '';
  onlyAvailable = true;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.loading.set(true);
    this.api.get<any>(`/admin/blood-requests/${id}`).subscribe({
      next: (res) => {
        this.req.set(res);
        this.selectedDonorId = res.assignedDonorId ?? '';
        this.loading.set(false);
        this.loadMatchingDonors(id);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  loadMatchingDonors(id: string): void {
    this.api
      .get<any[]>(`/admin/blood-requests/${id}/matching-donors`, {
        search: this.donorSearch || undefined,
        onlyAvailable: this.onlyAvailable ? 'true' : undefined,
      })
      .subscribe({
        next: (list) => this.matchingDonors.set(list),
      });
  }

  transition(action: 'verify' | 'publish' | 'fulfill' | 'reject' | 'cancel' | 'expire'): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.error.set('');
    this.api
      .post(`/admin/blood-requests/${id}/${action}`, {
        reason: this.reason,
        assignedDonorId:
          action === 'verify' || action === 'publish' || action === 'fulfill'
            ? this.selectedDonorId || undefined
            : undefined,
      })
      .subscribe({
        next: () => this.load(),
        error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
      });
  }
}
