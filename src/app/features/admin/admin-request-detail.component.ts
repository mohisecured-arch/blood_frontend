import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ChevronDown, LucideAngularModule, Search, UserCheck } from 'lucide-angular';
import { I18nService } from '../../core/i18n/i18n.service';
import { PaginationMeta } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-admin-request-detail',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    LucideAngularModule,
    DonorAvatarComponent,
    PaginationComponent,
    StateFeedbackComponent,
    StatusBadgeComponent,
    DhakaDatePipe,
  ],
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
            @if (r.rejectionReason) { <div style="color:#D71936;"><strong>Rejection / Cancel Reason:</strong> {{ r.rejectionReason }}</div> }
          </div>
        }

        <!-- Primary Admin Decision Actions -->
        <div style="margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--nbb-border); display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" (click)="transition('verify')" [disabled]="busy()">
            {{ i18n.locale() === 'bn' ? 'যাচাই ও অনুমোদন (Approve)' : 'Verify & Approve' }}
          </button>
          <button type="button" class="btn btn-navy" (click)="transition('publish')" [disabled]="busy() || !r.publicationConsent">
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
              <input class="form-control" style="flex:1; min-width:200px;" [(ngModel)]="decisionReason" placeholder="Enter reason..." />
              <button type="button" class="btn btn-danger" (click)="submitDecision()" [disabled]="busy()">
                {{ i18n.locale() === 'bn' ? 'নিশ্চিত করুন' : 'Confirm' }}
              </button>
            </div>
          </div>
        }
      </div>

      <!-- Assigned Donors & Complete Assignment History -->
      <div class="card" style="margin-bottom:1.25rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.85rem;">
          <h2 style="margin:0;">
            {{ i18n.locale() === 'bn' ? 'রক্তদাতা নির্ধারণ ও পূর্ববর্তী ইতিহাস' : 'Assigned Donors & Assignment History' }}
          </h2>
          <span class="pill pill-danger">
            {{ i18n.locale() === 'bn' ? 'প্রয়োজনীয় গ্রুপ:' : 'Required Blood Group:' }} {{ r.bloodGroup?.code }}
          </span>
        </div>

        @if (r.assignments?.length > 0) {
          <div class="table-responsive" style="margin-bottom:1.25rem;">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>{{ i18n.locale() === 'bn' ? 'রক্তদাতা' : 'Donor' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'অবস্থা' : 'Status' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'নির্ধারণকারী ও সময়' : 'Assigned By & Time' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'কারণ / নোট' : 'Remarks' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'ব্যবস্থাপনা' : 'Manage' }}</th>
                </tr>
              </thead>
              <tbody>
                @for (a of r.assignments; track a.id) {
                  <tr>
                    <td>
                      <div style="display:flex; align-items:center; gap:0.6rem;">
                        <app-donor-avatar [src]="a.donor?.photoUrl" [name]="a.donor?.fullName || ''" [size]="40" />
                        <div>
                          <div style="display:flex; gap:0.4rem; align-items:center; flex-wrap:wrap;">
                            <strong>{{ a.donor?.fullName }}</strong>
                            <span class="pill pill-danger">{{ a.donor?.bloodGroup?.code || r.bloodGroup?.code }}</span>
                          </div>
                          <div style="font-size:0.82rem; color:var(--nbb-muted);">
                            {{ a.donor?.phoneE164 }} · {{ a.donor?.upazila?.nameEn }}, {{ a.donor?.district?.nameEn }}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <app-status-badge [status]="a.status" />
                      <div style="margin-top:4px;">
                        @if (a.isActive) {
                          <span class="pill pill-success">{{ i18n.locale() === 'bn' ? 'সক্রিয়' : 'Current Active' }}</span>
                        } @else {
                          <span class="pill pill-neutral">{{ i18n.locale() === 'bn' ? 'ইতিহাস' : 'Historical' }}</span>
                        }
                      </div>
                    </td>
                    <td style="font-size:0.82rem;">
                      <div><strong>{{ a.assignedBy?.displayName || 'Admin' }}</strong></div>
                      <div>{{ a.assignedAt | dhakaDate:'datetime' }}</div>
                      @if (a.respondedAt) { <div>Responded: {{ a.respondedAt | dhakaDate:'datetime' }}</div> }
                      @if (a.onTheWayAt) { <div>On way: {{ a.onTheWayAt | dhakaDate:'datetime' }}</div> }
                    </td>
                    <td style="font-size:0.85rem;">{{ a.declineReason || a.notes || '—' }}</td>
                    <td>
                      @if (a.isActive && r.status !== 'FULFILLED' && r.status !== 'CANCELLED' && r.status !== 'REJECTED') {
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
                      } @else {
                        <span style="color:var(--nbb-muted); font-size:0.8rem;">—</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <div class="alert alert-info" style="margin-bottom:1.25rem;">
            {{ i18n.locale() === 'bn' ? 'এখনো কোনো রক্তদাতা নির্ধারিত হয়নি।' : 'No donor assignments recorded yet.' }}
          </div>
        }

        @if (activeAssignEditId()) {
          <div style="padding:0.9rem; background:#FFFBEB; border:1px solid #F59E0B; border-radius:10px; margin-bottom:1.25rem;">
            <h4 style="margin-top:0;">{{ activeAssignAction() }} Assignment</h4>
            @if (activeAssignAction() === 'REPLACE') {
              <div class="form-group">
                <label class="form-label">Select Eligible Replacement Donor ({{ r.bloodGroup?.code }}) *</label>
                <select class="form-control" [(ngModel)]="replacementDonorId" name="replacementDonorId">
                  <option value="">Choose eligible available donor...</option>
                  @for (d of eligibleDonors(); track d.id) {
                    <option [value]="d.id">{{ d.fullName }} ({{ d.bloodGroup?.code }}) — {{ d.upazila?.nameEn }}, {{ d.district?.nameEn }} · {{ d.phoneE164 }}</option>
                  }
                </select>
              </div>
            }
            <div class="form-group">
              <label class="form-label">Reason (Required) *</label>
              <input class="form-control" [(ngModel)]="assignActionReason" name="assignActionReason" />
            </div>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" (click)="submitAssignAction()" [disabled]="busy()">Apply</button>
              <button type="button" class="btn btn-outline" (click)="activeAssignEditId.set('')">Cancel</button>
            </div>
          </div>
        }

        <!-- Eligible Same-Blood-Group Donor Searchable Dropdown -->
        @if (r.status === 'FULFILLED' || r.status === 'CANCELLED' || r.status === 'REJECTED' || r.status === 'EXPIRED') {
          <div class="alert alert-info">
            {{
              i18n.locale() === 'bn'
                ? 'এই আবেদনটি চূড়ান্ত/বন্ধ অবস্থায় রয়েছে, তাই নতুন রক্তদাতা নির্ধারণ বন্ধ আছে।'
                : 'This application is closed (' + r.status + '), so new donor assignments are disabled.'
            }}
          </div>
        } @else {
          <div class="assign-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
            <h3 style="margin:0; display:flex; align-items:center; gap:6px;">
              <lucide-icon [img]="UserCheckIcon" [size]="18" />
              <span>
                {{
                  i18n.locale() === 'bn'
                    ? 'যোগ্য রক্তদাতা নির্বাচন করুন (' + (r.bloodGroup?.code || '') + ')'
                    : 'Assign Eligible Donors (' + (r.bloodGroup?.code || '') + ')'
                }}
              </span>
            </h3>
            <span class="pill pill-info">
              {{ i18n.locale() === 'bn' ? 'মোট যোগ্য দাতা: ' : 'Eligible Available: ' }}{{ eligibleCount() }}
            </span>
          </div>

          @if (r.status === 'PENDING') {
            <div class="alert alert-warning" style="margin-bottom:0.85rem; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
              <span>
                {{
                  i18n.locale() === 'bn'
                    ? 'প্রথমে আবেদনটি অনুমোদন করুন, তারপর যোগ্য রক্তদাতা নির্ধারণ করুন।'
                    : 'Approve the application first, or tick publish/approve below to assign eligible donors.'
                }}
              </span>
              <button type="button" class="btn btn-primary btn-sm" (click)="transition('verify')" [disabled]="busy()">
                {{ i18n.locale() === 'bn' ? 'এখনই অনুমোদন করুন' : 'Approve Request Now' }}
              </button>
            </div>
          }

          <!-- Searchable Dropdown Controls -->
          <div class="eligible-search-bar">
            <div class="search-input-wrap">
              <lucide-icon [img]="SearchIcon" [size]="16" />
              <input
                class="form-control"
                [(ngModel)]="donorSearch"
                name="donorSearch"
                (ngModelChange)="onDonorSearchChange($event)"
                [placeholder]="i18n.locale() === 'bn' ? 'যোগ্য রক্তদাতার নাম বা এলাকা খুঁজুন...' : 'Search eligible donor by name, phone, or area...'"
              />
            </div>

            <select class="form-control" [(ngModel)]="areaScope" name="areaScope" (ngModelChange)="loadEligibleDonors(1)">
              <option value="">{{ i18n.locale() === 'bn' ? 'নিকটবর্তী (সকল)' : 'All Nearest (Sorted)' }}</option>
              <option value="upazila">{{ i18n.locale() === 'bn' ? 'একই উপজেলা' : 'Same Upazila' }}</option>
              <option value="district">{{ i18n.locale() === 'bn' ? 'একই জেলা' : 'Same District' }}</option>
              <option value="division">{{ i18n.locale() === 'bn' ? 'একই বিভাগ' : 'Same Division' }}</option>
            </select>

            <button
              type="button"
              class="btn btn-outline"
              (click)="dropdownOpen.set(!dropdownOpen())"
              [attr.aria-expanded]="dropdownOpen()"
            >
              <span>{{ dropdownOpen() ? (i18n.locale() === 'bn' ? 'তালিকা লুকান' : 'Hide List') : (i18n.locale() === 'bn' ? 'দাতা তালিকা খুলুন' : 'Open Donor Dropdown') }}</span>
              <lucide-icon [img]="ChevronDownIcon" [size]="16" />
            </button>
          </div>

          @if (dropdownOpen()) {
            <div class="eligible-dropdown-box">
              @if (loadingEligible()) {
                <div style="padding:1rem; color:var(--nbb-muted);">{{ i18n.t('loading') }}</div>
              } @else if (eligibleDonors().length === 0) {
                <div style="padding:1rem; color:var(--nbb-muted);">
                  {{ i18n.locale() === 'bn' ? 'এই শর্তে কোনো যোগ্য ও প্রস্তুত রক্তদাতা পাওয়া যায়নি।' : 'No eligible donors found for this blood group and filter.' }}
                </div>
              } @else {
                @for (d of eligibleDonors(); track d.id) {
                  <label class="eligible-option" [class.selected]="selectedDonorIds().includes(d.id)">
                    <input
                      type="checkbox"
                      [checked]="selectedDonorIds().includes(d.id)"
                      (change)="toggleDonor(d.id)"
                    />
                    <app-donor-avatar [src]="d.photoUrl" [name]="d.fullName" [size]="40" />
                    <div style="flex:1; min-width:0;">
                      <div style="display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
                        <strong>{{ d.fullName }}</strong>
                        <span class="pill pill-danger">{{ d.bloodGroup?.code }}</span>
                        <span class="pill pill-success">{{ i18n.locale() === 'bn' ? 'প্রস্তুত' : 'Available' }}</span>
                        <span class="pill pill-info">{{ d.matchTier }}</span>
                      </div>
                      <div style="font-size:0.82rem; color:var(--nbb-muted);">
                        {{ d.upazila?.nameEn }}, {{ d.district?.nameEn }}
                        @if (d.localArea) { ({{ d.localArea }}) } ·
                        {{ d.phoneE164 }} · {{ d.schedule?.summaryEn }}
                      </div>
                    </div>
                  </label>
                }
                <div style="padding:0.5rem 0.75rem;">
                  <app-pagination [meta]="eligibleMeta()" (pageChange)="loadEligibleDonors($event)" />
                </div>
              }
            </div>
          }

          <div style="display:flex; gap:0.65rem; align-items:center; flex-wrap:wrap; margin-top:0.85rem;">
            <input
              class="form-control"
              style="flex:1; min-width:210px;"
              [(ngModel)]="assignReason"
              name="assignReason"
              [placeholder]="i18n.locale() === 'bn' ? 'নির্ধারণের মন্তব্য (ঐচ্ছিক)' : 'Optional assignment remarks'"
            />
            <label style="display:flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" [(ngModel)]="publishOnAssign" name="publishOnAssign" />
              <span>{{ i18n.locale() === 'bn' ? 'প্রকাশ করুন' : 'Publish if pending' }}</span>
            </label>
            <button
              type="button"
              class="btn btn-primary"
              (click)="assignSelectedDonors()"
              [disabled]="busy() || selectedDonorIds().length === 0"
            >
              {{
                i18n.locale() === 'bn'
                  ? 'নির্বাচিত দাতা নির্ধারণ নিশ্চিত করুন (' + selectedDonorIds().length + ')'
                  : 'Confirm Donor Assignment (' + selectedDonorIds().length + ')'
              }}
            </button>
          </div>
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
                <th>Previous → New Stage</th>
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
  styles: [
    `
      .assign-panel {
        padding: 16px;
        border: 1px solid var(--nbb-border);
        border-radius: 12px;
        background: var(--nbb-surface);
      }
      .eligible-search-bar {
        display: grid;
        grid-template-columns: 1fr;
        gap: 8px;
        margin-bottom: 10px;
      }
      @media (min-width: 768px) {
        .eligible-search-bar {
          grid-template-columns: 1.4fr 1fr auto;
        }
      }
      .search-input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .search-input-wrap lucide-icon {
        position: absolute;
        left: 12px;
        color: var(--nbb-text-muted);
        pointer-events: none;
      }
      .search-input-wrap .form-control {
        padding-left: 36px;
      }
      .eligible-dropdown-box {
        background: #FFFFFF;
        border: 1px solid var(--nbb-border);
        border-radius: 10px;
        max-height: 360px;
        overflow-y: auto;
        box-shadow: var(--nbb-shadow-sm);
      }
      .eligible-option {
        display: flex;
        gap: 10px;
        align-items: center;
        padding: 10px 12px;
        border-bottom: 1px solid var(--nbb-border);
        cursor: pointer;
      }
      .eligible-option.selected {
        background: #FCE8EC;
      }
      .eligible-option:last-child {
        border-bottom: none;
      }
    `,
  ],
})
export class AdminRequestDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly SearchIcon = Search;
  readonly ChevronDownIcon = ChevronDown;
  readonly UserCheckIcon = UserCheck;

  readonly req = signal<any | null>(null);
  readonly eligibleDonors = signal<any[]>([]);
  readonly eligibleMeta = signal<PaginationMeta | null>(null);
  readonly eligibleCount = signal(0);
  readonly selectedDonorIds = signal<string[]>([]);
  readonly dropdownOpen = signal(true);
  readonly loadingEligible = signal(false);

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
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    this.load();
    this.loadEligibleDonors(1);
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

  onDonorSearchChange(_val: string): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadEligibleDonors(1), 250);
  }

  loadEligibleDonors(page = 1): void {
    this.loadingEligible.set(true);
    this.api
      .get<{ eligibleCount: number; items: any[]; meta: PaginationMeta }>(
        `/admin/blood-requests/${this.id}/eligible-donors`,
        {
          page,
          limit: 12,
          ...(this.donorSearch.trim() ? { search: this.donorSearch.trim() } : {}),
          ...(this.areaScope ? { areaScope: this.areaScope } : {}),
        },
      )
      .subscribe({
        next: (res) => {
          this.eligibleDonors.set(res.items || []);
          this.eligibleMeta.set(res.meta || null);
          this.eligibleCount.set(res.eligibleCount ?? 0);
          this.loadingEligible.set(false);
        },
        error: () => {
          this.eligibleDonors.set([]);
          this.loadingEligible.set(false);
        },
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
          this.assignReason = '';
          this.feedbackMsg.set('Eligible donor(s) assigned and notified.');
          this.load();
          this.loadEligibleDonors(1);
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
    this.loadEligibleDonors(1);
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
          this.loadEligibleDonors(1);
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
        this.loadEligibleDonors(1);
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
