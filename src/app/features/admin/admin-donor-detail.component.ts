import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-admin-donor-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <a routerLink="/admin/donors" class="btn btn-outline btn-sm back-btn">← Back to Donors</a>
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (donor(); as d) {
      <div class="grid grid-2">
        <div class="card">
          <div class="top-row">
            <span class="blood-badge">{{ d.bloodGroup?.code }}</span>
            <app-status-badge [status]="d.approvalStatus" />
            <app-status-badge [status]="d.availabilityStatus" />
          </div>
          <h1 class="section-title">{{ d.fullName }}</h1>
          <p><strong>Display:</strong> {{ d.displayName }}</p>
          <p><strong>Phone:</strong> {{ d.phoneE164 }} | <strong>WhatsApp:</strong> {{ d.whatsappE164 || '—' }}</p>
          <p><strong>Location:</strong> {{ d.upazila?.nameEn }}, {{ d.district?.nameEn }}, {{ d.division?.nameEn }}</p>
          <p><strong>Address:</strong> {{ d.addressLine }}</p>
          <p><strong>Consent (Current):</strong>
            Phone: {{ d.consents?.[0]?.sharePhonePublicly ? 'YES' : 'NO' }} |
            WhatsApp: {{ d.consents?.[0]?.shareWhatsappPublicly ? 'YES' : 'NO' }}
          </p>

          <hr />
          <div class="form-group">
            <label class="form-label" for="adm-d-reason">Decision Reason / Note</label>
            <input id="adm-d-reason" class="form-control" [(ngModel)]="reason" placeholder="Reason for approval / rejection / suspension" />
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-success btn-sm" (click)="decide('approve')">Approve</button>
            <button type="button" class="btn btn-outline btn-sm" (click)="decide('reject')">Reject</button>
            <button type="button" class="btn btn-soft btn-sm" (click)="decide('suspend')">Suspend</button>
          </div>
        </div>

        <div class="card">
          <h2>Status History</h2>
          @for (h of d.statusHistory; track h.id) {
            <div class="hist-item">
              <div><strong>{{ h.previousApprovalStatus || '—' }} → {{ h.newApprovalStatus || h.newAvailabilityStatus }}</strong></div>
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
      .btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
      .hist-item { padding-block: 10px; border-bottom: 1px solid var(--nbb-border); }
    `,
  ],
})
export class AdminDonorDetailComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  readonly i18n = inject(I18nService);
  readonly donor = signal<any>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  reason = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.loading.set(true);
    this.api.get(`/admin/donors/${id}`).subscribe({
      next: (res) => {
        this.donor.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  decide(action: 'approve' | 'reject' | 'suspend'): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.post(`/admin/donors/${id}/${action}`, { reason: this.reason }).subscribe({
      next: () => this.load(),
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }
}
