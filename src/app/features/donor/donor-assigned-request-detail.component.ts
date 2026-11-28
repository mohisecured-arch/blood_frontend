import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-donor-assigned-request-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, StateFeedbackComponent, StatusBadgeComponent, DhakaDatePipe],
  template: `
    <div style="margin-bottom:1rem;">
      <a routerLink="/donor/assigned-requests" class="btn btn-outline">
        ← {{ i18n.locale() === 'bn' ? 'সকল নির্ধারিত অনুরোধ' : 'Back to Assigned Requests' }}
      </a>
    </div>

    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (feedbackMsg()) { <div class="alert alert-success" style="margin-bottom:1rem;">{{ feedbackMsg() }}</div> }
    @if (actionErr()) { <div class="alert alert-danger" style="margin-bottom:1rem;">{{ actionErr() }}</div> }

    @if (req(); as r) {
      <div class="card" style="margin-bottom:1.25rem;">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.75rem;">
          <div>
            <h1 class="section-title" style="margin:0 0 0.35rem;">{{ r.requestNumber }}</h1>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <span class="pill pill-danger">{{ r.bloodGroup?.code }}</span>
              <span class="pill pill-neutral">{{ r.unitsNeeded }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}</span>
              <app-status-badge [status]="r.assignmentStatus || r.trackingStage" />
              <app-status-badge [status]="r.trackingStage" />
            </div>
          </div>
          <div style="font-size:0.9rem; color:var(--nbb-muted);">
            {{ i18n.locale() === 'bn' ? 'প্রয়োজনের সময়:' : 'Needed At:' }} {{ r.requiredAt | dhakaDate:'datetime' }}
          </div>
        </div>

        <div class="grid grid-2" style="margin-top:1rem; gap:0.75rem;">
          <div><strong>{{ i18n.locale() === 'bn' ? 'হাসপাতাল:' : 'Hospital:' }}</strong> {{ r.hospitalName }}</div>
          <div><strong>{{ i18n.locale() === 'bn' ? 'রোগী:' : 'Patient:' }}</strong> {{ r.patientDisplayLabel }}</div>
          <div>
            <strong>{{ i18n.locale() === 'bn' ? 'অবস্থান:' : 'Location:' }}</strong>
            {{ i18n.locale() === 'bn' ? r.upazila?.nameBn + ', ' + r.district?.nameBn : r.upazila?.nameEn + ', ' + r.district?.nameEn }}
          </div>
          @if (r.contactPersonName) {
            <div><strong>{{ i18n.locale() === 'bn' ? 'যোগাযোগকারী:' : 'Contact:' }}</strong> {{ r.contactPersonName }}</div>
          }
        </div>

        @if (r.description) {
          <p style="margin-top:0.75rem; color:var(--nbb-muted);">{{ r.description }}</p>
        }

        @if (r.contactActions) {
          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-top:1rem;">
            <a class="btn btn-primary" [href]="r.contactActions.telUrl">
              {{ i18n.locale() === 'bn' ? 'কল করুন' : 'Call Contact' }} ({{ r.contactActions.phoneNumber }})
            </a>
            <a class="btn btn-outline" [href]="r.contactActions.whatsappUrl" target="_blank" rel="noopener">
              WhatsApp
            </a>
          </div>
        }

        @if (canAct(r)) {
          <div style="margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--nbb-border);">
            <h3>{{ i18n.locale() === 'bn' ? 'আপনার সাড়া দিন' : 'Update Progress' }}</h3>
            <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
              @if (r.assignmentStatus !== 'ACCEPTED' && r.assignmentStatus !== 'ON_THE_WAY') {
                <button type="button" class="btn btn-primary" (click)="respond('ACCEPT')" [disabled]="busy()">
                  {{ i18n.locale() === 'bn' ? 'সম্মতি দিন (Accept)' : 'Accept Request' }}
                </button>
              }
              <button type="button" class="btn btn-primary" style="background:#047857;" (click)="respond('ON_THE_WAY')" [disabled]="busy()">
                {{ i18n.locale() === 'bn' ? 'আমি পথে আছি (On the Way)' : 'I am On the Way' }}
              </button>
              <button type="button" class="btn btn-outline" (click)="mode.set('DECLINE')">
                {{ i18n.locale() === 'bn' ? 'অপারগতা জানান' : 'Decline' }}
              </button>
              <button type="button" class="btn btn-outline" (click)="mode.set('UNAVAILABLE')">
                {{ i18n.locale() === 'bn' ? 'অনুপলব্ধ' : 'Mark Unavailable' }}
              </button>
            </div>

            @if (mode()) {
              <div style="margin-top:0.85rem; padding:0.85rem; background:#FEF2F2; border-radius:8px;">
                <label class="form-label" for="detail-reason">
                  {{ i18n.locale() === 'bn' ? 'বাধ্যতামূলক কারণ *' : 'Mandatory Reason *' }}
                </label>
                <input id="detail-reason" class="form-control" [(ngModel)]="reason" />
                <button type="button" class="btn btn-danger" style="margin-top:0.5rem;" (click)="respond(mode()!)" [disabled]="busy()">
                  {{ i18n.locale() === 'bn' ? 'জমা দিন' : 'Submit Reason' }}
                </button>
              </div>
            }
          </div>
        }
      </div>

      @if (r.statusHistory?.length > 0) {
        <div class="card">
          <h3 style="margin-top:0;">{{ i18n.locale() === 'bn' ? 'আবেদনের টাইমলাইন' : 'Status Timeline' }}</h3>
          <div class="table-responsive">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>{{ i18n.locale() === 'bn' ? 'সময়' : 'Date & Time' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'ধাপ' : 'Stage' }}</th>
                  <th>{{ i18n.locale() === 'bn' ? 'মন্তব্য' : 'Remarks' }}</th>
                </tr>
              </thead>
              <tbody>
                @for (h of r.statusHistory; track h.id) {
                  <tr>
                    <td>{{ h.createdAt | dhakaDate:'datetime' }}</td>
                    <td><app-status-badge [status]="h.newStage || h.newStatus" /></td>
                    <td>{{ h.reason || '—' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    }
  `,
})
export class DonorAssignedRequestDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly req = signal<any | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly busy = signal(false);
  readonly actionErr = signal('');
  readonly feedbackMsg = signal('');
  readonly mode = signal<'DECLINE' | 'UNAVAILABLE' | null>(null);
  reason = '';
  private id = '';

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<any>(`/donor/assigned-requests/${this.id}`).subscribe({
      next: (res) => {
        this.req.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  canAct(r: any): boolean {
    if (!r.isAssignmentActive) return false;
    return !['BLOOD_RECEIVED', 'APPLICATION_REJECTED', 'APPLICATION_CANCELLED', 'APPLICATION_EXPIRED'].includes(r.trackingStage);
  }

  respond(action: 'ACCEPT' | 'DECLINE' | 'ON_THE_WAY' | 'UNAVAILABLE'): void {
    if ((action === 'DECLINE' || action === 'UNAVAILABLE') && !this.reason.trim()) {
      this.actionErr.set(this.i18n.locale() === 'bn' ? 'কারণ উল্লেখ করা আবশ্যক।' : 'Reason is required.');
      return;
    }
    this.busy.set(true);
    this.actionErr.set('');
    this.feedbackMsg.set('');
    this.api
      .patch(`/donor/assigned-requests/${this.id}/respond`, {
        action,
        ...(this.reason.trim() ? { reason: this.reason.trim() } : {}),
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.mode.set(null);
          this.reason = '';
          this.feedbackMsg.set(this.i18n.locale() === 'bn' ? 'সফলভাবে আপডেট হয়েছে।' : 'Updated successfully.');
          this.load();
        },
        error: (err) => {
          this.busy.set(false);
          this.actionErr.set(err?.error?.message || this.i18n.t('errorGeneric'));
        },
      });
  }
}
