import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-donor-assigned-requests',
  standalone: true,
  imports: [FormsModule, RouterLink, StateFeedbackComponent, StatusBadgeComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">
      {{ i18n.locale() === 'bn' ? 'আমার নির্ধারিত রক্তের অনুরোধ' : 'My Assigned Blood Requests' }}
    </h1>
    <p class="section-subtitle">
      {{
        i18n.locale() === 'bn'
          ? 'অ্যাডমিন আপনাকে যে রক্তের আবেদনে নির্ধারণ করেছেন তা এখান থেকে গ্রহণ বা অপারগতা (কারণসহ) জানান এবং পথে রওনা হলে আপডেট দিন। রক্ত গ্রহণ নিশ্চিত করবেন কেবল আবেদনকারী বা অ্যাডমিন।'
          : 'Accept or decline (with mandatory reason) requests assigned to you, and update when you are on the way. Final blood receipt confirmation is performed by the applicant or admin.'
      }}
    </p>

    @if (feedbackMsg()) {
      <div class="alert alert-success" style="margin-bottom:1rem;">{{ feedbackMsg() }}</div>
    }
    @if (actionErr()) {
      <div class="alert alert-danger" style="margin-bottom:1rem;">{{ actionErr() }}</div>
    }

    <app-state-feedback
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && items().length === 0"
      [emptyMessage]="i18n.locale() === 'bn' ? 'এই মুহূর্তে কোনো নির্ধারিত অনুরোধ নেই।' : 'No blood requests assigned to you right now.'"
      (retry)="load()"
    />

    <div style="display:grid; gap:1rem;">
      @for (req of items(); track req.assignmentId || req.id) {
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:start; flex-wrap:wrap; gap:0.75rem;">
            <div>
              <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
                <strong>{{ req.requestNumber }}</strong>
                <span class="pill pill-danger">{{ req.bloodGroup?.code }}</span>
                <span class="pill pill-neutral">{{ req.unitsNeeded }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}</span>
                <app-status-badge [status]="req.assignmentStatus || req.trackingStage" />
                <app-status-badge [status]="req.trackingStage" />
              </div>
              <h3 style="margin:0.4rem 0 0.25rem;">{{ req.hospitalName }}</h3>
              <div style="font-size:0.9rem; color:var(--nbb-muted);">
                {{ i18n.locale() === 'bn' ? 'রোগী:' : 'Patient:' }} {{ req.patientDisplayLabel }} ·
                {{ i18n.locale() === 'bn' ? req.upazila?.nameBn + ', ' + req.district?.nameBn : req.upazila?.nameEn + ', ' + req.district?.nameEn }} ·
                {{ req.requiredAt | dhakaDate:'datetime' }}
              </div>
            </div>

            <a [routerLink]="['/donor/assigned-requests', req.assignmentId || req.id]" class="btn btn-outline">
              {{ i18n.locale() === 'bn' ? 'বিস্তারিত দেখুন' : 'View Details' }}
            </a>
          </div>

          @if (req.contactActions) {
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.75rem;">
              <a class="btn btn-outline" [href]="req.contactActions.telUrl" style="min-height:40px;">
                {{ i18n.locale() === 'bn' ? 'কল: ' : 'Call: ' }}{{ req.contactActions.phoneNumber }}
              </a>
              <a class="btn btn-outline" [href]="req.contactActions.whatsappUrl" target="_blank" rel="noopener" style="min-height:40px;">
                WhatsApp
              </a>
            </div>
          }

          @if (canAct(req)) {
            <div style="margin-top:1rem; padding-top:0.85rem; border-top:1px solid var(--nbb-border);">
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                @if (req.assignmentStatus !== 'ACCEPTED' && req.assignmentStatus !== 'ON_THE_WAY') {
                  <button type="button" class="btn btn-primary" (click)="respond(req, 'ACCEPT')" [disabled]="busyId() === (req.assignmentId || req.id)">
                    {{ i18n.locale() === 'bn' ? 'অনুরোধ গ্রহণ করুন' : 'Accept Assignment' }}
                  </button>
                }
                <button type="button" class="btn btn-primary" style="background:#047857;" (click)="respond(req, 'ON_THE_WAY')" [disabled]="busyId() === (req.assignmentId || req.id)">
                  {{ i18n.locale() === 'bn' ? 'রওনা দিয়েছি' : 'On the Way' }}
                </button>
                <button type="button" class="btn btn-outline" (click)="toggleDecline(req.assignmentId || req.id, 'DECLINE')">
                  {{ i18n.locale() === 'bn' ? 'অপারগতা জানান' : 'Decline' }}
                </button>
                <button type="button" class="btn btn-outline" (click)="toggleDecline(req.assignmentId || req.id, 'UNAVAILABLE')">
                  {{ i18n.locale() === 'bn' ? 'অনুপলব্ধ' : 'Unavailable' }}
                </button>
              </div>

              @if (reasonTargetId() === (req.assignmentId || req.id)) {
                <div style="background:#FEF2F2; padding:0.75rem; border-radius:8px; margin-top:0.5rem;">
                  <label class="form-label">
                    {{ i18n.locale() === 'bn' ? 'বাধ্যতামূলক কারণ উল্লেখ করুন *' : 'Mandatory Reason *' }}
                  </label>
                  <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                    <input
                      class="form-control"
                      style="flex:1; min-width:220px;"
                      [(ngModel)]="reasonText"
                      [placeholder]="i18n.locale() === 'bn' ? 'যেমন: বর্তমানে এলাকায় নেই / সম্প্রতি রক্ত দিয়েছি' : 'e.g. Traveling or recently donated'"
                    />
                    <button type="button" class="btn btn-danger" (click)="submitDecline(req)">
                      {{ i18n.locale() === 'bn' ? 'নিশ্চিত করুন' : 'Submit' }}
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DonorAssignedRequestsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly items = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly actionErr = signal('');
  readonly feedbackMsg = signal('');
  readonly busyId = signal('');
  readonly reasonTargetId = signal('');
  pendingAction: 'DECLINE' | 'UNAVAILABLE' = 'DECLINE';
  reasonText = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<any[]>('/donor/assigned-requests').subscribe({
      next: (res) => {
        this.items.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  canAct(req: any): boolean {
    if (!req.isAssignmentActive) return false;
    return ![
      'BLOOD_RECEIVED',
      'APPLICATION_REJECTED',
      'APPLICATION_CANCELLED',
      'APPLICATION_EXPIRED',
    ].includes(req.trackingStage) && !['DECLINED', 'UNAVAILABLE', 'COMPLETED', 'CANCELLED', 'REASSIGNED'].includes(req.assignmentStatus);
  }

  toggleDecline(id: string, action: 'DECLINE' | 'UNAVAILABLE'): void {
    this.pendingAction = action;
    this.reasonTargetId.set(this.reasonTargetId() === id ? '' : id);
    this.reasonText = '';
  }

  submitDecline(req: any): void {
    if (!this.reasonText.trim()) {
      this.actionErr.set(
        this.i18n.locale() === 'bn' ? 'কারণ লেখা আবশ্যক।' : 'Please enter a reason.',
      );
      return;
    }
    this.respond(req, this.pendingAction, this.reasonText.trim());
  }

  respond(req: any, action: 'ACCEPT' | 'DECLINE' | 'ON_THE_WAY' | 'UNAVAILABLE', reason?: string): void {
    const id = req.assignmentId || req.id;
    this.busyId.set(id);
    this.actionErr.set('');
    this.feedbackMsg.set('');
    this.api
      .patch(`/donor/assigned-requests/${id}/respond`, {
        action,
        ...(reason ? { reason } : {}),
      })
      .subscribe({
        next: () => {
          this.busyId.set('');
          this.reasonTargetId.set('');
          this.feedbackMsg.set(
            this.i18n.locale() === 'bn' ? 'অবস্থা সফলভাবে আপডেট হয়েছে।' : 'Status updated successfully.',
          );
          this.load();
        },
        error: (err) => {
          this.busyId.set('');
          this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
        },
      });
  }
}
