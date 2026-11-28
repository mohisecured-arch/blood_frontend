import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { BloodGroup } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import {
  LocationCascadeComponent,
  LocationSelection,
} from '../../shared/components/location-cascade.component';
import { PhotoPickerComponent } from '../../shared/components/photo-picker.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';

@Component({
  selector: 'app-admin-donor-detail',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    StatusBadgeComponent,
    StateFeedbackComponent,
    DonorAvatarComponent,
    DhakaDatePipe,
    LocationCascadeComponent,
  ],
  template: `
    <a routerLink="/admin/donors" class="btn btn-outline btn-sm back-btn">← Back to Donors</a>
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
    @if (savedMsg()) {
      <div class="alert alert-success">{{ savedMsg() }}</div>
    }

    @if (donor(); as d) {
      <div class="grid grid-2">
        <div class="card">
          <div class="top-row">
            <app-donor-avatar [src]="d.photoUrl" [name]="d.displayName || d.fullName" [size]="64" />
            <span class="blood-badge">{{ d.bloodGroup?.code }}</span>
            <app-status-badge [status]="d.approvalStatus" />
            <app-status-badge [status]="d.availabilityStatus" />
          </div>
          <h1 class="section-title">{{ d.fullName }}</h1>
          <p><strong>Display:</strong> {{ d.displayName }}</p>
          <p><strong>Phone:</strong> {{ d.phoneE164 }} | <strong>WhatsApp:</strong> {{ d.whatsappE164 || '—' }}</p>
          <p><strong>Location:</strong> {{ d.upazila?.nameEn }}, {{ d.district?.nameEn }}, {{ d.division?.nameEn }}</p>
          <p><strong>Address:</strong> {{ d.addressLine }}</p>
          @if (d.schedule) {
            <p>
              <strong>Schedule:</strong>
              <app-status-badge [status]="d.schedule.effectiveStatus" />
              {{ d.schedule.summaryEn }}
            </p>
          }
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
          <h2>Edit Donor Information</h2>
          @if (d.photoUrl) {
            <div class="form-group" style="padding:10px; border:1px solid var(--nbb-border); border-radius:8px; background:#FEF2F2;">
              <label class="form-label">Photo Moderation (Audited)</label>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <input class="form-control" style="flex:1; min-width:180px;" [(ngModel)]="photoRemoveReason" placeholder="Reason for removing photo..." />
                <button type="button" class="btn btn-outline btn-sm" (click)="removePhotoAudited()">Remove Photo</button>
              </div>
            </div>
          }
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="ed-fn">Full Name</label>
              <input id="ed-fn" class="form-control" [(ngModel)]="editForm.fullName" />
            </div>
            <div class="form-group">
              <label class="form-label" for="ed-dn">Display Name</label>
              <input id="ed-dn" class="form-control" [(ngModel)]="editForm.displayName" />
            </div>
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="ed-ph">Phone</label>
              <input id="ed-ph" class="form-control" [(ngModel)]="editForm.phone" />
            </div>
            <div class="form-group">
              <label class="form-label" for="ed-wa">WhatsApp</label>
              <input id="ed-wa" class="form-control" [(ngModel)]="editForm.whatsappNumber" />
            </div>
          </div>
          <div class="grid grid-3">
            <div class="form-group">
              <label class="form-label" for="ed-bg">Blood Group</label>
              <select id="ed-bg" class="form-control" [(ngModel)]="editForm.bloodGroupId">
                @for (bg of bloodGroups(); track bg.id) {
                  <option [value]="bg.id">{{ bg.code }}</option>
                }
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ed-av">Availability</label>
              <select id="ed-av" class="form-control" [(ngModel)]="editForm.availabilityStatus">
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="UNAVAILABLE">UNAVAILABLE</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ed-ld">Last Donation</label>
              <input id="ed-ld" type="date" class="form-control" [(ngModel)]="editForm.lastDonationDate" />
            </div>
          </div>
          <app-location-cascade
            idPrefix="adm-ed-loc"
            [showUnion]="true"
            [defaultToShyamnagar]="false"
            [initialSelection]="initialLocation"
            (selectionChange)="currentLocation = $event"
          />
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="ed-area">Local Area</label>
              <input id="ed-area" class="form-control" [(ngModel)]="editForm.localArea" />
            </div>
            <div class="form-group">
              <label class="form-label" for="ed-addr">Address</label>
              <input id="ed-addr" class="form-control" [(ngModel)]="editForm.addressLine" />
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" (click)="saveDonorEdit()">Save Donor Changes</button>
        </div>
      </div>

      <div class="card hist-card">
        <h2>Status History</h2>
        @for (h of d.statusHistory; track h.id) {
          <div class="hist-item">
            <div><strong>{{ h.previousApprovalStatus || '—' }} → {{ h.newApprovalStatus || h.newAvailabilityStatus }}</strong></div>
            <div class="form-hint">{{ h.createdAt | dhakaDate }} · {{ h.actorUser?.displayName || 'System' }}</div>
            <div>{{ h.reason }}</div>
          </div>
        }
      </div>
    }
  `,
  styles: [
    `
      .back-btn { margin-bottom: 14px; }
      .top-row { display: flex; gap: 10px; align-items: center; margin-bottom: 12px; }
      .adm-avatar { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; border: 2px solid var(--nbb-border); }
      .btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
      .hist-card { margin-top: 20px; }
      .hist-item { padding-block: 10px; border-bottom: 1px solid var(--nbb-border); }
    `,
  ],
})
export class AdminDonorDetailComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  readonly i18n = inject(I18nService);
  readonly donor = signal<any>(null);
  readonly bloodGroups = signal<BloodGroup[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly savedMsg = signal('');
  reason = '';
  photoRemoveReason = '';

  initialLocation: Partial<LocationSelection> = {};
  currentLocation: LocationSelection = {
    divisionId: '',
    districtId: '',
    upazilaId: '',
    unionId: '',
  };

  editForm = {
    fullName: '',
    displayName: '',
    phone: '',
    whatsappNumber: '',
    bloodGroupId: '',
    availabilityStatus: 'AVAILABLE',
    lastDonationDate: '',
    localArea: '',
    addressLine: '',
  };

  ngOnInit(): void {
    this.api.get<BloodGroup[]>('/blood-groups').subscribe({
      next: (groups) => this.bloodGroups.set(groups),
    });
    this.load();
  }

  load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.loading.set(true);
    this.api.get<any>(`/admin/donors/${id}`).subscribe({
      next: (res) => {
        this.donor.set(res);
        this.initialLocation = {
          divisionId: res.divisionId,
          districtId: res.districtId,
          upazilaId: res.upazilaId,
          unionId: res.unionId ?? '',
        };
        this.currentLocation = {
          divisionId: res.divisionId ?? '',
          districtId: res.districtId ?? '',
          upazilaId: res.upazilaId ?? '',
          unionId: res.unionId ?? '',
        };
        this.editForm = {
          fullName: res.fullName ?? '',
          displayName: res.displayName ?? '',
          phone: res.phoneE164 ?? '',
          whatsappNumber: res.whatsappE164 ?? '',
          bloodGroupId: res.bloodGroupId ?? '',
          availabilityStatus: res.availabilityStatus ?? 'AVAILABLE',
          lastDonationDate: res.lastDonationDate ? String(res.lastDonationDate).slice(0, 10) : '',
          localArea: res.localArea ?? '',
          addressLine: res.addressLine ?? '',
        };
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
    this.savedMsg.set('');
    this.api.post(`/admin/donors/${id}/${action}`, { reason: this.reason }).subscribe({
      next: () => this.load(),
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }

  saveDonorEdit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.error.set('');
    this.savedMsg.set('');
    this.api
      .patch(`/admin/donors/${id}`, {
        ...this.editForm,
        lastDonationDate: this.editForm.lastDonationDate || undefined,
        divisionId: this.currentLocation.divisionId || undefined,
        districtId: this.currentLocation.districtId || undefined,
        upazilaId: this.currentLocation.upazilaId || undefined,
        unionId: this.currentLocation.unionId || undefined,
      })
      .subscribe({
        next: () => {
          this.savedMsg.set('Donor information updated successfully.');
          this.load();
        },
        error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
      });
  }

  removePhotoAudited(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id || !this.photoRemoveReason.trim()) {
      this.error.set('Reason is required to remove donor photo.');
      return;
    }
    this.api.delete(`/admin/donors/${id}/photo`, { reason: this.photoRemoveReason.trim() }).subscribe({
      next: () => {
        this.photoRemoveReason = '';
        this.savedMsg.set('Donor photo removed and audit logged.');
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }

  donorPhoto(d: any): string | null {
    return d?.photoUrl ?? null;
  }
}
