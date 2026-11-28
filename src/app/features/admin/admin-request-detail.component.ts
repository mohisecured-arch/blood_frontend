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
  imports: [FormsModule, RouterLink, StateFeedbackComponent, StatusBadgeComponent, DhakaDatePipe],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:1rem;">
      <a routerLink="/admin/tracking" class="btn btn-outline">
        ← {{ i18n.locale() === 'bn' ? 'ট্র্যাকিং তালিকায় ফিরুন' : 'Back to Tracking Overview' }}
      </a>
      <a routerLink="/admin/requests" class="btn btn-outline">
        {{ i18n.locale() === 'bn' ? 'আবেদন তালিকা' : 'All Blood Requests' }}
      </a>
    </div>

    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (feedbackMsg()) { <div class="alert alert-success" style="margin-bottom:1rem;">{{ feedbackMsg() }}</div> }
    @if (actionErr()) { <div class="alert alert-danger" style="margin-bottom:1rem;">{{ actionErr() }}</div> }

    @if (req(); as r) {
      <!-- Core Application Card -->
      <div class="card" style="margin-bottom:1.25rem;">
        <div style="display:flex; justify-content:space-between; align-items:start; flex-wrap:wrap; gap:1rem;">
          <div>
            <h1 class="section-title" style="margin:0 0 0.35rem;">{{ r.requestNumber }}</h1>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
              <span class="pill pill-danger">{{ r.bloodGroup?.code }}</span>
              <span class="pill pill-neutral">{{ r.unitsNeeded }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}</span>
              <app-status-badge [status]="r.urgencyLevel" />
              <app-status-badge [status]="r.status" />
              <app-status-badge [status]="r.trackingStage" />
            </div>
          </div>

          @if (r.tracking?.trackingUrl) {
            <a [href]="r.tracking.trackingUrl" target="_blank" rel="noopener" class="btn btn-outline">
              {{ i18n.locale() === 'bn' ? 'পাবলিক ট্র্যাকিং পাতা' : 'Open Public Track Page' }}
            </a>
          }
        </div>

        <div class="grid grid-3" style="margin-top:1rem; gap:0.75rem;">
          <div><strong>{{ i18n.locale() === 'bn' ? 'রোগী:' : 'Patient:' }}</strong> {{ r.patientName }}</div>
          <div><strong>{{ i18n.locale() === 'bn' ? 'যোগাযোগকারী:' : 'Contact:' }}</strong> {{ r.contactPersonName }} ({{ r.contactPhoneE164 }})</div>
          <div><strong>{{ i18n.locale() === 'bn' ? 'হাসপাতাল:' : 'Hospital:' }}</strong> {{ r.hospitalName }}</div>
          <div>
            <strong>{{ i18n.locale() === 'bn' ? 'অবস্থান:' : 'Location:' }}</strong>
            {{ r.union?.nameEn ? r.union.nameEn + ', ' : '' }}{{ r.upazila?.nameEn }}, {{ r.district?.nameEn }}
          </div>
          <div><strong>{{ i18n.locale() === 'bn' ? 'প্রয়োজন:' : 'Required At:' }}</strong> {{ r.requiredAt | dhakaDate:'datetime' }}</div>
          <div><strong>{{ i18n.locale() === 'bn' ? 'মেয়াদ:' : 'Expires At:' }}</strong> {{ r.expiresAt | dhakaDate:'datetime' }}</div>
        </div>

        @if (r.description || r.rejectionReason) {
          <div style="margin-top:0.75rem; font-size:0.9rem; color:var(--nbb-muted);">
            @if (r.description) { <div><strong>Notes:</strong> {{ r.description }}</div> }
            @if (r.rejectionReason) { <div style="color:#B91C1C;"><strong>Rejection / Cancel Reason:</strong> {{ r.rejectionReason }}</div> }
          </div>
        }

        <!-- Primary Admin Decision Actions -->
        <div style="margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--nbb-border); display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" (click)="transition('verify')" [disabled]="busy()">
            {{ i18n.locale() === 'bn' ? 'যাচাই ও অনুমোদন (Approve)' : 'Verify & Approve' }}
          </button>
          <button type="button" class="btn btn-primary" style="background:#0369A1;" (click)="transition('publish')" [disabled]="busy() || !r.publicationConsent">
            {{ i18n.locale() === 'bn' ? 'অনুমোদন ও প্রকাশ' : 'Approve & Publish' }}
          </button>
          <button type="button" class="btn btn-outline" (click)="showDecisionMode.set('reject')">
            {{ i18n.locale() === 'bn' ? 'প্রত্যাখ্যান (Reject)' : 'Reject' }}
          </button>
          <button type="button" class="btn btn-outline" (click)="showDecisionMode.set('cancel')">
            {{ i18n.locale() === 'bn' ? 'বাতিল (Cancel)' : 'Cancel' }}
          </button>
        </div>

        @if (showDecisionMode()) {
          <div style="margin-top:0.85rem; padding:0.85rem; background:#FEF2F2; border-radius:8px;">
            <label class="form-label">
              {{ i18n.locale() === 'bn' ? 'বাধ্যতামূলক কারণ *' : 'Mandatory Reason *' }}
            </label>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <input class="form-control" style="flex:1; min-width:220px;" [(ngModel)]="decisionReason" placeholder="Enter reason..." />
              <button type="button" class="btn btn-danger" (click)="submitDecision()" [disabled]="busy()">
                {{ i18n.locale() === 'bn' ? 'নিশ্চিত করুন' : 'Confirm' }}
              </button>
            </div>
          </div>
        }
      </div>

      <!-- Current Donor Assignments + Replace / Remove Controls -->
      <div class="card" style="margin-bottom:1.25rem;">
        <h2 style="margin-top:0;">
          {{ i18n.locale() === 'bn' ? 'রক্তদাতা নির্ধারণ ও বর্তমান অবস্থা' : 'Assigned Donors & Assignment History' }}
        </h2>

        @if (r.assignments?.length > 0) {
          <div class="table-responsive" style="margin-bottom:1rem;">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>{{ i18n.locale() === 'bn' ? 'রক্তদাতা' : 'Donor' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'অবস্থা' : 'Status' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'সময়সূচী' : 'Timestamps' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'কারণ / নোট' : 'Remarks' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'ব্যবস্থাপনা' : 'Manage' }}</th>
                </tr>
              </thead>
              <tbody>
                @for (a of r.assignments; track a.id) {
                  <tr>
                    <td>
                      <strong>{{ a.donor?.fullName }}</strong>
                      <div style="font-size:0.82rem; color:var(--nbb-muted);">{{ a.donor?.phoneE164 }} · {{ a.donor?.upazila?.nameEn }}</div>
                    </td>
                    <td>
                      <app-status-badge [status]="a.status" />
                      @if (!a.isActive) { <div><small style="color:var(--nbb-muted);">Inactive</small></div> }
                    </td>
                    <td style="font-size:0.82rem;">
                      <div>Assigned: {{ a.assignedAt | dhakaDate:'datetime' }}</div>
                      @if (a.respondedAt) { <div>Responded: {{ a.respondedAt | dhakaDate:'datetime' }}</div> }
                      @if (a.onTheWayAt) { <div>On way: {{ a.onTheWayAt | dhakaDate:'datetime' }}</div> }
                    </td>
                    <td style="font-size:0.85rem;">{{ a.declineReason || a.notes || '—' }}</td>
                    <td>
                      @if (a.isActive && r.status !== 'FULFILLED') {
                        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                          <button type="button" class="btn btn-outline" style="min-height:34px; padding:0.2rem 0.55rem;" (click)="openAssignAction(a.id, 'REPLACE')">
                            Replace
                          </button>
                          <button type="button" class="btn btn-outline" style="min-height:34px; padding:0.2rem 0.55rem;" (click)="openAssignAction(a.id, 'MARK_UNAVAILABLE')">
                            Unavailable
                          </button>
                          <button type="button" class="btn btn-outline" style="min-height:34px; padding:0.2rem 0.55rem;" (click)="openAssignAction(a.id, 'REMOVE')">
                            Remove
                          </button>
                        </div>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p style="color:var(--nbb-muted);">No donors assigned yet.</p>
        }

        @if (activeAssignEditId()) {
          <div style="padding:0.9rem; background:#FFFBEB; border:1px solid #F59E0B; border-radius:8px; margin-bottom:1rem;">
            <h4 style="margin-top:0;">{{ activeAssignAction() }} Assignment</h4>
            @if (activeAssignAction() === 'REPLACE') {
              <div class="form-group">
                <label class="form-label">Select Replacement Matching Donor *</label>
                <select class="form-control" [(ngModel)]="replacementDonorId" name="replacementDonorId">
                  <option value="">Choose nearest donor...</option>
                  @for (d of matchingDonors(); track d.id) {
                    <option [value]="d.id">{{ d.fullName }} ({{ d.matchTier }}) — {{ d.phoneE164 }}</option>
                  }
                </select>
              </div>
            }
            <div class="form-group">
              <label class="form-label">Reason (Required) *</label>
              <input class="form-control" [(ngModel)]="assignActionReason" name="assignActionReason" />
            </div>
            <div style="display:flex; gap:0.5rem;">
              <button type="button" class="btn btn-primary" (click)="submitAssignAction()" [disabled]="busy()">Apply</button>
              <button type="button" class="btn btn-outline" (click)="activeAssignEditId.set('')">Cancel</button>
            </div>
          </div>
        }

        <!-- Nearest Matching Donors Selector (Multi-Donor Assign) -->
        <h3>{{ i18n.locale() === 'bn' ? 'একই রক্তের গ্রুপ ও নিকটবর্তী দাতা নির্বাচন করুন' : 'Match & Assign Nearest Donors' }}</h3>
        <div class="grid grid-3" style="gap:0.65rem; margin-bottom:0.85rem; align-items:end;">
          <input class="form-control" [(ngModel)]="donorSearch" name="donorSearch" placeholder="Search donor name/phone/area" />
          <select class="form-control" [(ngModel)]="areaScope" name="areaScope">
            <option value="">All Nearest (Sorted)</option>
            <option value="upazila">Same Upazila</option>
            <option value="district">Same District</option>
            <option value="division">Same Division</option>
          </select>
          <button type="button" class="btn btn-outline" (click)="loadMatchingDonors()">
            {{ i18n.locale() === 'bn' ? 'দাতা খুঁজুন' : 'Search Matching Donors' }}
          </button>
        </div>

        @if (matchingDonors().length > 0) {
          <div style="display:grid; gap:0.5rem; max-height:320px; overflow-y:auto; margin-bottom:0.85rem;">
            @for (d of matchingDonors(); track d.id) {
              <label style="display:flex; gap:0.75rem; align-items:center; padding:0.65rem; border:1px solid var(--nbb-border); border-radius:8px; cursor:pointer;">
                <input
                  type="checkbox"
                  [checked]="selectedDonorIds().includes(d.id)"
                  (change)="toggleDonor(d.id)"
                />
                <img [src]="d.photoUrl" [alt]="d.displayName" style="width:40px; height:40px; border-radius:999px; object-fit:cover;" />
                <div style="flex:1;">
                  <strong>{{ d.fullName }}</strong>
                  <span class="pill pill-info" style="margin-left:0.4rem;">{{ d.matchTier }}</span>
                  @if (d.schedule?.isAvailableOnDate) {
                    <span class="pill pill-success" style="margin-left:0.35rem;">Available</span>
                  }
                  <div style="font-size:0.82rem; color:var(--nbb-muted);">
                    {{ d.phoneE164 }} · {{ d.upazila?.nameEn }}, {{ d.district?.nameEn }} · {{ d.schedule?.summaryEn }}
                  </div>
                </div>
              </label>
            }
          </div>

          <div style="display:flex; gap:0.65rem; align-items:center; flex-wrap:wrap;">
            <input class="form-control" style="max-width:340px;" [(ngModel)]="assignReason" name="assignReason" placeholder="Optional assignment note" />
            <label style="display:flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" [(ngModel)]="publishOnAssign" name="publishOnAssign" />
              <span>Publish if pending</span>
            </label>
            <button type="button" class="btn btn-primary" (click)="assignSelectedDonors()" [disabled]="busy() || selectedDonorIds().length === 0">
              {{ i18n.locale() === 'bn' ? 'নির্বাচিত দাতাদের নির্ধারণ করুন (' + selectedDonorIds().length + ')' : 'Assign Selected Donor(s) (' + selectedDonorIds().length + ')' }}
            </button>
          </div>
        }
      </div>

      <!-- Admin Confirm Blood Receipt + Manual Stage Override -->
      <div class="grid grid-2" style="margin-bottom:1.25rem;">
        <div class="card">
          <h3 style="margin-top:0;">{{ i18n.locale() === 'bn' ? 'রক্ত গ্রহণ নিশ্চিত করুন (BLOOD_RECEIVED)' : 'Confirm Blood Receipt' }}</h3>
          <div class="form-group">
            <label class="form-label">Donor *</label>
            <select class="form-control" [(ngModel)]="confirmDonorId" name="confirmDonorId">
              <option value="">Select donor...</option>
              @for (a of r.assignments; track a.id) {
                <option [value]="a.donor?.id">{{ a.donor?.fullName }} ({{ a.status }})</option>
              }
              @if (r.assignedDonor && (!r.assignments || r.assignments.length === 0)) {
                <option [value]="r.assignedDonor.id">{{ r.assignedDonor.fullName }}</option>
              }
            </select>
          </div>
          <div class="grid grid-2" style="gap:0.5rem;">
            <div class="form-group">
              <label class="form-label">Units Donated</label>
              <input type="number" min="1" max="10" class="form-control" [(ngModel)]="confirmUnits" name="confirmUnits" />
            </div>
            <div class="form-group">
              <label class="form-label">Notes</label>
              <input class="form-control" [(ngModel)]="confirmNotes" name="confirmNotes" />
            </div>
          </div>
          <label style="display:flex; gap:0.45rem; align-items:center; margin-bottom:0.75rem;">
            <input type="checkbox" [(ngModel)]="confirmConsent" name="confirmConsent" />
            <span>Recipient consents to show name to donor</span>
          </label>
          <button type="button" class="btn btn-primary" (click)="confirmBloodReceipt()" [disabled]="busy() || r.trackingStage === 'BLOOD_RECEIVED'">
            {{ r.trackingStage === 'BLOOD_RECEIVED' ? 'Already Confirmed' : 'Confirm Blood Receipt & Record Donation' }}
          </button>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">{{ i18n.locale() === 'bn' ? 'ম্যানুয়াল ধাপ হালনাগাদ' : 'Manual Tracking Stage Update' }}</h3>
          <div class="form-group">
            <label class="form-label">Stage</label>
            <select class="form-control" [(ngModel)]="manualStage" name="manualStage">
              <option value="APPROVED_BY_ADMIN">APPROVED_BY_ADMIN</option>
              <option value="DONOR_ASSIGNED">DONOR_ASSIGNED</option>
              <option value="DONOR_NOTIFIED">DONOR_NOTIFIED</option>
              <option value="DONOR_ACCEPTED">DONOR_ACCEPTED</option>
              <option value="DONOR_ON_THE_WAY">DONOR_ON_THE_WAY</option>
              <option value="BLOOD_RECEIVED">BLOOD_RECEIVED</option>
              <option value="DONOR_REASSIGNED">DONOR_REASSIGNED</option>
              <option value="DONOR_UNAVAILABLE">DONOR_UNAVAILABLE</option>
              <option value="APPLICATION_REJECTED">APPLICATION_REJECTED</option>
              <option value="APPLICATION_CANCELLED">APPLICATION_CANCELLED</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Remarks / Reason (Required for exceptional stages)</label>
            <input class="form-control" [(ngModel)]="manualReason" name="manualReason" />
          </div>
          <button type="button" class="btn btn-outline" (click)="updateManualStage()" [disabled]="busy()">
            Update Stage
          </button>
        </div>
      </div>

      <!-- Immutable Status History -->
      <div class="card">
        <h3 style="margin-top:0;">{{ i18n.locale() === 'bn' ? 'সম্পূর্ণ অবস্থার ইতিহাস' : 'Complete Status & Tracking Timeline' }}</h3>
        <div class="table-responsive">
          <table class="nbb-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor / Type</th>
                <th>Previous -> New Stage</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              @for (h of r.statusHistory; track h.id) {
                <tr>
                  <td>{{ h.createdAt | dhakaDate:'datetime' }}</td>
                  <td>{{ h.actorUser?.displayName || h.changedByType || 'SYSTEM' }}</td>
                  <td>
                    <small>{{ h.previousStage || h.previousStatus || 'START' }}</small> →
                    <app-status-badge [status]="h.newStage || h.newStatus" />
                  </td>
                  <td>{{ h.reason || '—' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
})
export class AdminRequestDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly req = signal<any | null>(null);
  readonly matchingDonors = signal<any[]>([]);
  readonly selectedDonorIds = signal<string[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly busy = signal(false);
  readonly actionErr = signal('');
  readonly feedbackMsg = signal('');
  readonly showDecisionMode = signal<'reject' | 'cancel' | null>(null);
  readonly activeAssignEditId = signal('');
  readonly activeAssignAction = signal<'REPLACE' | 'REMOVE' | 'MARK_UNAVAILABLE'>('REPLACE');

  donorSearch = '';
  areaScope = '';
  assignReason = '';
  publishOnAssign = true;
  decisionReason = '';
  replacementDonorId = '';
  assignActionReason = '';
  confirmDonorId = '';
  confirmUnits = 1;
  confirmNotes = '';
  confirmConsent = true;
  manualStage = 'APPROVED_BY_ADMIN';
  manualReason = '';
  private id = '';

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    this.load();
    this.loadMatchingDonors();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<any>(`/admin/tracking/${this.id}`).subscribe({
      next: (res) => {
        this.req.set(res);
        this.confirmUnits = res.unitsNeeded || 1;
        this.confirmDonorId =
          res.assignments?.find((a: any) => a.isActive)?.donor?.id ||
          res.assignedDonor?.id ||
          '';
        this.manualStage = res.trackingStage || 'APPROVED_BY_ADMIN';
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  loadMatchingDonors(): void {
    this.api
      .get<any[]>(`/admin/blood-requests/${this.id}/matching-donors`, {
        ...(this.donorSearch.trim() ? { search: this.donorSearch.trim() } : {}),
        ...(this.areaScope ? { areaScope: this.areaScope } : {}),
      })
      .subscribe({
        next: (rows) => this.matchingDonors.set(rows || []),
      });
  }

  toggleDonor(donorId: string): void {
    const cur = this.selectedDonorIds();
    this.selectedDonorIds.set(
      cur.includes(donorId) ? cur.filter((id) => id !== donorId) : [...cur, donorId],
    );
  }

  assignSelectedDonors(): void {
    if (this.selectedDonorIds().length === 0) return;
    this.busy.set(true);
    this.actionErr.set('');
    this.feedbackMsg.set('');
    this.api
      .post(`/admin/blood-requests/${this.id}/assignments`, {
        donorIds: this.selectedDonorIds(),
        ...(this.assignReason.trim() ? { reason: this.assignReason.trim() } : {}),
        publishIfPending: this.publishOnAssign,
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.selectedDonorIds.set([]);
          this.feedbackMsg.set('Donor(s) assigned and notified.');
          this.load();
        },
        error: (err) => {
          this.busy.set(false);
          this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
        },
      });
  }

  openAssignAction(assignId: string, action: 'REPLACE' | 'REMOVE' | 'MARK_UNAVAILABLE'): void {
    this.activeAssignEditId.set(assignId);
    this.activeAssignAction.set(action);
    this.assignActionReason = '';
    this.replacementDonorId = '';
  }

  submitAssignAction(): void {
    if (!this.assignActionReason.trim()) {
      this.actionErr.set('Reason is required.');
      return;
    }
    this.busy.set(true);
    this.actionErr.set('');
    this.api
      .patch(
        `/admin/blood-requests/${this.id}/assignments/${this.activeAssignEditId()}`,
        {
          action: this.activeAssignAction(),
          ...(this.replacementDonorId ? { replacementDonorId: this.replacementDonorId } : {}),
          reason: this.assignActionReason.trim(),
        },
      )
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.activeAssignEditId.set('');
          this.feedbackMsg.set('Assignment updated.');
          this.load();
        },
        error: (err) => {
          this.busy.set(false);
          this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
        },
      });
  }

  transition(action: 'verify' | 'publish'): void {
    this.busy.set(true);
    this.actionErr.set('');
    this.api.post(`/admin/blood-requests/${this.id}/${action}`, {}).subscribe({
      next: () => {
        this.busy.set(false);
        this.feedbackMsg.set(`Request ${action} completed.`);
        this.load();
      },
      error: (err) => {
        this.busy.set(false);
        this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
      },
    });
  }

  submitDecision(): void {
    const mode = this.showDecisionMode();
    if (!mode || !this.decisionReason.trim()) return;
    this.busy.set(true);
    this.actionErr.set('');
    this.api
      .post(`/admin/blood-requests/${this.id}/${mode}`, {
        reason: this.decisionReason.trim(),
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.showDecisionMode.set(null);
          this.decisionReason = '';
          this.feedbackMsg.set(`Request ${mode}ed.`);
          this.load();
        },
        error: (err) => {
          this.busy.set(false);
          this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
        },
      });
  }

  confirmBloodReceipt(): void {
    if (!this.confirmDonorId) {
      this.actionErr.set('Please select a donor.');
      return;
    }
    this.busy.set(true);
    this.actionErr.set('');
    this.api
      .post(`/admin/blood-requests/${this.id}/confirm-receipt`, {
        donorId: this.confirmDonorId,
        units: Number(this.confirmUnits) || 1,
        recipientConsentGranted: this.confirmConsent,
        ...(this.confirmNotes.trim() ? { notes: this.confirmNotes.trim() } : {}),
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.feedbackMsg.set('Blood receipt confirmed and donation recorded.');
          this.load();
        },
        error: (err) => {
          this.busy.set(false);
          this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
        },
      });
  }

  updateManualStage(): void {
    this.busy.set(true);
    this.actionErr.set('');
    this.api
      .patch(`/admin/blood-requests/${this.id}/tracking-stage`, {
        trackingStage: this.manualStage,
        ...(this.manualReason.trim() ? { reason: this.manualReason.trim() } : {}),
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.feedbackMsg.set('Tracking stage updated.');
          this.load();
        },
        error: (err) => {
          this.busy.set(false);
          this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
        },
      });
  }
}
