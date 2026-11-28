import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-track-request',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, DhakaDatePipe],
  template: `
    <div class="container" style="padding: 2rem 1rem; max-width: 960px;">
      <h1 class="section-title">
        {{ i18n.locale() === 'bn' ? 'রক্তের আবেদন ট্র্যাক করুন' : 'Track Blood Application' }}
      </h1>
      <p class="section-subtitle">
        {{
          i18n.locale() === 'bn'
            ? 'আবেদনের ট্র্যাকিং নম্বর দিয়ে তাৎক্ষণিক অবস্থা দেখুন। রোগীর বিস্তারিত তথ্য ও রক্তগ্রহণ নিশ্চিত করতে মোবাইল OTP বা গোপন ট্র্যাকিং লিংক ব্যবহার করুন।'
            : 'Check real-time application progress using your Tracking Number. Verify via Mobile OTP or private link to unlock sensitive details and actions.'
        }}
      </p>

      <form class="card" (ngSubmit)="search()" style="margin-bottom: 1.5rem;">
        <div class="grid grid-3" style="align-items: end; gap: 1rem;">
          <div class="form-group" style="margin-bottom: 0; grid-column: span 2;">
            <label class="form-label" for="track-num">
              {{ i18n.locale() === 'bn' ? 'ট্র্যাকিং নম্বর *' : 'Tracking Number *' }}
            </label>
            <input
              id="track-num"
              class="form-control"
              [(ngModel)]="trackingNumberInput"
              name="trackingNumber"
              placeholder="NBB-2026-XXXXXX"
              required
            />
          </div>
          <button type="submit" class="btn btn-primary" style="min-height: 48px;" [disabled]="loading()">
            {{ loading() ? i18n.t('loading') : (i18n.locale() === 'bn' ? 'অবস্থা দেখুন' : 'Track Application') }}
          </button>
        </div>
      </form>

      @if (errorMsg()) {
        <div class="alert alert-danger" style="margin-bottom: 1rem;">{{ errorMsg() }}</div>
      }
      @if (actionMsg()) {
        <div class="alert alert-success" style="margin-bottom: 1rem;">{{ actionMsg() }}</div>
      }

      @if (result(); as res) {
        <div class="card" style="margin-bottom: 1.5rem;">
          <div style="display:flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <div style="font-size: 0.85rem; color: var(--nbb-muted);">
                {{ i18n.locale() === 'bn' ? 'ট্র্যাকিং নম্বর' : 'Tracking Number' }}
              </div>
              <h2 style="margin: 0.2rem 0 0.4rem;">{{ res.trackingNumber }}</h2>
              <div style="display:flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
                <span class="pill pill-danger">{{ res.bloodGroup?.code }}</span>
                <span class="pill pill-neutral">
                  {{ res.unitsNeeded }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }}
                </span>
                <app-status-badge [status]="res.urgencyLevel" />
                <app-status-badge [status]="res.trackingStage" />
                @if (res.isVerified) {
                  <span class="pill pill-success">
                    {{ i18n.locale() === 'bn' ? 'যাচাইকৃত ভিউ' : 'Verified View' }}
                  </span>
                } @else {
                  <span class="pill pill-neutral">
                    {{ i18n.locale() === 'bn' ? 'সাধারণ পাবলিক ভিউ' : 'Public Safe View' }}
                  </span>
                }
              </div>
            </div>

            <div style="display:flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-outline" (click)="copyText(res.trackingNumber)">
                {{ i18n.locale() === 'bn' ? 'নম্বর কপি' : 'Copy Number' }}
              </button>
              <button type="button" class="btn btn-outline" (click)="copyText(res.trackingUrl)">
                {{ i18n.locale() === 'bn' ? 'লিংক কপি' : 'Copy Link' }}
              </button>
              <button type="button" class="btn btn-outline" (click)="shareTracking(res)">
                {{ i18n.locale() === 'bn' ? 'শেয়ার' : 'Share' }}
              </button>
            </div>
          </div>

          @if (res.isExceptional && res.exceptionalStatus) {
            <div class="alert alert-warning" style="margin-top: 1rem;">
              <strong>
                {{ i18n.locale() === 'bn' ? res.exceptionalStatus.titleBn : res.exceptionalStatus.titleEn }}:
              </strong>
              {{ i18n.locale() === 'bn' ? res.exceptionalStatus.descBn : res.exceptionalStatus.descEn }}
              @if (res.rejectionReason) {
                <div style="margin-top: 0.35rem;">
                  <strong>{{ i18n.locale() === 'bn' ? 'কারণ:' : 'Reason:' }}</strong> {{ res.rejectionReason }}
                </div>
              }
            </div>
          }

          <!-- 7-Stage Canonical Timeline -->
          <h3 style="margin-top: 1.5rem; margin-bottom: 1rem;">
            {{ i18n.locale() === 'bn' ? 'আবেদনের অগ্রগতি' : 'Application Progress Timeline' }}
          </h3>
          <div style="display: grid; gap: 0.85rem;">
            @for (step of res.steps; track step.key; let idx = $index) {
              <div
                style="display:flex; gap: 0.85rem; align-items: flex-start; padding: 0.85rem; border-radius: 10px; border: 1px solid var(--nbb-border);"
                [style.background]="step.completed ? '#ECFDF5' : step.active ? '#FEF3C7' : '#FFFFFF'"
                [style.borderColor]="step.completed ? '#10B981' : step.active ? '#F59E0B' : '#E5E7EB'"
              >
                <div
                  style="width: 32px; height: 32px; border-radius: 999px; display:flex; align-items:center; justify-content:center; font-weight:700; flex-shrink:0;"
                  [style.background]="step.completed ? '#059669' : step.active ? '#D97706' : '#E5E7EB'"
                  [style.color]="step.completed || step.active ? '#FFFFFF' : '#374151'"
                >
                  {{ step.completed ? '✓' : idx + 1 }}
                </div>
                <div style="flex:1;">
                  <div style="font-weight: 700;">
                    {{ i18n.locale() === 'bn' ? step.titleBn : step.titleEn }}
                  </div>
                  <div style="font-size: 0.9rem; color: var(--nbb-muted); margin-top: 0.15rem;">
                    {{ i18n.locale() === 'bn' ? step.descBn : step.descEn }}
                  </div>
                  @if (step.timestamp) {
                    <div style="font-size: 0.82rem; color: #065F46; margin-top: 0.25rem;">
                      {{ step.timestamp | dhakaDate:'datetime' }}
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Privacy Gate: OTP Verification if not verified -->
        @if (!res.isVerified) {
          <div class="card" style="margin-bottom: 1.5rem; border-left: 4px solid #B91C1C;">
            <h3 style="margin-top: 0;">
              {{ i18n.locale() === 'bn' ? 'পূর্ণ তথ্য দেখতে মোবাইল যাচাই করুন' : 'Verify Mobile Number to Unlock Full Details' }}
            </h3>
            <p style="color: var(--nbb-muted); margin-top: 0;">
              {{
                i18n.locale() === 'bn'
                  ? 'ব্যক্তিগত গোপনীয়তা রক্ষার্থে রোগীর নাম, ঠিকানা ও রক্তগ্রহণ নিশ্চিতকরণ সাধারণ পাবলিক ভিউতে গোপন রাখা হয়েছে। আবেদনের যোগাযোগ নম্বর (' + res.contactPhoneMasked + ') দিয়ে OTP যাচাই করুন।'
                  : 'For patient privacy, sensitive details and blood receipt confirmation are locked on the public view (' + res.contactPhoneMasked + '). Verify with OTP below.'
              }}
            </p>

            <div class="grid grid-3" style="gap: 0.75rem; align-items: end;">
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label" for="otp-phone">
                  {{ i18n.locale() === 'bn' ? 'আবেদনকারীর মোবাইল নম্বর' : 'Applicant Mobile' }}
                </label>
                <input
                  id="otp-phone"
                  class="form-control"
                  [(ngModel)]="otpPhone"
                  name="otpPhone"
                  placeholder="01XXXXXXXXX"
                />
              </div>
              <button type="button" class="btn btn-outline" style="min-height: 48px;" (click)="requestOtp()" [disabled]="otpBusy()">
                {{ i18n.locale() === 'bn' ? 'OTP কোড পাঠান' : 'Send OTP Code' }}
              </button>

              @if (otpRequested()) {
                <div style="display:flex; gap: 0.5rem;">
                  <input
                    class="form-control"
                    [(ngModel)]="otpCode"
                    name="otpCode"
                    placeholder="6-digit OTP"
                  />
                  <button type="button" class="btn btn-primary" (click)="verifyOtp()" [disabled]="otpBusy()">
                    {{ i18n.locale() === 'bn' ? 'যাচাই' : 'Verify' }}
                  </button>
                </div>
              }
            </div>
            @if (devOtpHint()) {
              <div class="alert alert-info" style="margin-top: 0.75rem;">
                Dev Mock OTP: <strong>{{ devOtpHint() }}</strong>
              </div>
            }
          </div>
        } @else {
          <!-- Unlocked Application & Patient Info + Applicant Actions -->
          <div class="card" style="margin-bottom: 1.5rem;">
            <h3 style="margin-top: 0;">
              {{ i18n.locale() === 'bn' ? 'যাচাইকৃত আবেদনের বিবরণ' : 'Verified Application Details' }}
            </h3>
            <div class="grid grid-2" style="gap: 0.75rem;">
              <div><strong>{{ i18n.locale() === 'bn' ? 'রোগীর নাম:' : 'Patient:' }}</strong> {{ res.patientName }}</div>
              <div><strong>{{ i18n.locale() === 'bn' ? 'হাসপাতাল:' : 'Hospital:' }}</strong> {{ res.hospitalName }}</div>
              <div><strong>{{ i18n.locale() === 'bn' ? 'যোগাযোগকারী:' : 'Contact Person:' }}</strong> {{ res.contactPersonName }} ({{ res.contactPhoneE164 }})</div>
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'অবস্থান:' : 'Location:' }}</strong>
                {{ i18n.locale() === 'bn' ? res.location?.upazila?.nameBn + ', ' + res.location?.district?.nameBn : res.location?.upazila?.nameEn + ', ' + res.location?.district?.nameEn }}
              </div>
            </div>

            @if (res.canConfirmReceipt) {
              <div style="margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--nbb-border);">
                <h4>{{ i18n.locale() === 'bn' ? 'রক্ত গ্রহণ নিশ্চিত করুন' : 'Confirm Blood Received' }}</h4>
                <label style="display:flex; gap:0.5rem; align-items:center; margin-bottom:0.75rem;">
                  <input type="checkbox" [(ngModel)]="consentForDonorName" name="consentForDonorName" />
                  <span>
                    {{
                      i18n.locale() === 'bn'
                        ? 'রক্তদাতার ইতিহাসে রোগীর নাম দেখানোর সম্মতি দিচ্ছি'
                        : 'Allow showing recipient name in the donor’s confirmed donation list'
                    }}
                  </span>
                </label>
                <div style="display:flex; gap: 0.75rem; flex-wrap: wrap;">
                  <button type="button" class="btn btn-primary" (click)="confirmReceipt()" [disabled]="actionBusy()">
                    {{ i18n.locale() === 'bn' ? 'হ্যাঁ, রক্ত গ্রহণ সম্পন্ন হয়েছে' : 'Confirm Blood Received' }}
                  </button>
                  @if (res.canCancel) {
                    <button type="button" class="btn btn-outline" (click)="showCancelBox.set(!showCancelBox())">
                      {{ i18n.locale() === 'bn' ? 'আবেদন বাতিল করুন' : 'Cancel Application' }}
                    </button>
                  }
                </div>
              </div>
            } @else if (res.canCancel) {
              <div style="margin-top: 1rem;">
                <button type="button" class="btn btn-outline" (click)="showCancelBox.set(!showCancelBox())">
                  {{ i18n.locale() === 'bn' ? 'আবেদন বাতিল করুন' : 'Cancel Application' }}
                </button>
              </div>
            }

            @if (showCancelBox()) {
              <div style="margin-top: 1rem; padding: 1rem; background: #FEF2F2; border-radius: 8px;">
                <label class="form-label" for="cancel-reason">
                  {{ i18n.locale() === 'bn' ? 'বাতিলের কারণ *' : 'Cancellation Reason *' }}
                </label>
                <input id="cancel-reason" class="form-control" [(ngModel)]="cancelReason" name="cancelReason" />
                <button type="button" class="btn btn-danger" style="margin-top: 0.5rem;" (click)="cancelRequest()" [disabled]="actionBusy()">
                  {{ i18n.locale() === 'bn' ? 'বাতিল নিশ্চিত করুন' : 'Confirm Cancellation' }}
                </button>
              </div>
            }
          </div>
        }

        <!-- Consented Assigned Donors -->
        @if (res.assignedDonors?.length > 0) {
          <div class="card" style="margin-bottom: 1.5rem;">
            <h3 style="margin-top: 0;">
              {{ i18n.locale() === 'bn' ? 'নির্ধারিত রক্তদাতা' : 'Assigned Donor(s)' }}
            </h3>
            <div class="grid grid-2" style="gap: 1rem;">
              @for (d of res.assignedDonors; track d.id) {
                <div style="display:flex; gap: 0.9rem; align-items: start; padding: 0.75rem; border: 1px solid var(--nbb-border); border-radius: 10px;">
                  <img
                    [src]="d.photoUrl"
                    [alt]="d.displayName"
                    style="width: 56px; height: 56px; border-radius: 999px; object-fit: cover;"
                  />
                  <div style="flex:1;">
                    <div style="display:flex; gap: 0.4rem; flex-wrap: wrap; align-items: center;">
                      <strong>{{ d.displayName }}</strong>
                      <span class="pill pill-danger">{{ d.bloodGroup?.code }}</span>
                      @if (d.assignmentStatus) {
                        <app-status-badge [status]="d.assignmentStatus" />
                      }
                    </div>
                    <div style="font-size: 0.85rem; color: var(--nbb-muted); margin-top: 0.2rem;">
                      {{ i18n.locale() === 'bn' ? d.upazila?.nameBn + ', ' + d.district?.nameBn : d.upazila?.nameEn + ', ' + d.district?.nameEn }}
                    </div>
                    @if (d.telUrl || d.whatsappUrl) {
                      <div style="display:flex; gap: 0.5rem; margin-top: 0.5rem; flex-wrap: wrap;">
                        @if (d.telUrl) {
                          <a class="btn btn-primary" [href]="d.telUrl" style="min-height: 38px; padding: 0.35rem 0.8rem;">
                            {{ i18n.locale() === 'bn' ? 'কল করুন' : 'Call Donor' }}
                          </a>
                        }
                        @if (d.whatsappUrl) {
                          <a class="btn btn-outline" [href]="d.whatsappUrl" target="_blank" rel="noopener" style="min-height: 38px; padding: 0.35rem 0.8rem;">
                            WhatsApp
                          </a>
                        }
                      </div>
                    } @else {
                      <div style="font-size: 0.8rem; color: var(--nbb-muted); margin-top: 0.35rem;">
                        {{ i18n.locale() === 'bn' ? 'সরাসরি নম্বর দেখতে উপরে মোবাইল যাচাই করুন বা রক্তদাতার সম্মতি প্রযোজ্য।' : 'Donor phone hidden per consent until verified.' }}
                      </div>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Audit / Status History & Support -->
        <div class="card">
          <h3 style="margin-top: 0;">
            {{ i18n.locale() === 'bn' ? 'অবস্থার ইতিহাস ও সহায়তা' : 'Status History & Support' }}
          </h3>
          @if (res.statusHistory?.length > 0) {
            <div class="table-responsive" style="margin-bottom: 1rem;">
              <table class="nbb-table">
                <thead>
                  <tr>
                    <th>{{ i18n.locale() === 'bn' ? 'সময়' : 'Timestamp' }}</th>
                    <th>{{ i18n.locale() === 'bn' ? 'ধাপ' : 'Stage' }}</th>
                    <th>{{ i18n.locale() === 'bn' ? 'মাধ্যম' : 'Changed By' }}</th>
                    <th>{{ i18n.locale() === 'bn' ? 'মন্তব্য' : 'Remarks' }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (h of res.statusHistory; track h.id) {
                    <tr>
                      <td>{{ h.createdAt | dhakaDate:'datetime' }}</td>
                      <td><app-status-badge [status]="h.newStage || h.newStatus" /></td>
                      <td>{{ h.changedByLabel || h.changedByType || 'SYSTEM' }}</td>
                      <td>{{ h.reason || '—' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }

          <div style="display:flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--nbb-border);">
            <div>
              <strong>{{ i18n.locale() === 'bn' ? 'সহায়তা প্রয়োজন?' : 'Need Support?' }}</strong>
              <span style="color: var(--nbb-muted); margin-left: 0.4rem;">
                {{ res.support?.organizationNameBn }} — {{ res.support?.hotlinePhone }}
              </span>
            </div>
            <div style="display:flex; gap: 0.5rem;">
              <a class="btn btn-outline" [href]="'tel:' + res.support?.hotlinePhone">
                {{ i18n.locale() === 'bn' ? 'হেল্পলাইন কল' : 'Call Support' }}
              </a>
              <a class="btn btn-outline" routerLink="/contact">
                {{ i18n.locale() === 'bn' ? 'যোগাযোগ পাতা' : 'Contact Page' }}
              </a>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class TrackRequestComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);

  trackingNumberInput = '';
  trackingToken = '';
  otpToken = '';
  otpPhone = '';
  otpCode = '';
  cancelReason = '';
  consentForDonorName = true;

  readonly result = signal<any | null>(null);
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly actionMsg = signal('');
  readonly otpRequested = signal(false);
  readonly otpBusy = signal(false);
  readonly actionBusy = signal(false);
  readonly devOtpHint = signal('');
  readonly showCancelBox = signal(false);

  ngOnInit(): void {
    const paramNo =
      this.route.snapshot.paramMap.get('trackingNumber') ||
      this.route.snapshot.queryParamMap.get('requestNumber') ||
      '';
    const qToken = this.route.snapshot.queryParamMap.get('token') || '';
    this.trackingToken = qToken;
    if (paramNo) {
      this.trackingNumberInput = paramNo;
      this.fetchTracking(paramNo);
    }
  }

  search(): void {
    const num = this.trackingNumberInput.trim().toUpperCase();
    if (!num) return;
    this.otpToken = '';
    this.actionMsg.set('');
    this.router.navigate(['/track', num], {
      queryParams: this.trackingToken ? { token: this.trackingToken } : undefined,
    });
    this.fetchTracking(num);
  }

  private fetchTracking(trackingNumber: string): void {
    this.loading.set(true);
    this.errorMsg.set('');
    this.api
      .get<any>(`/blood-requests/track/${encodeURIComponent(trackingNumber)}`, {
        ...(this.trackingToken ? { token: this.trackingToken } : {}),
        ...(this.otpToken ? { otpToken: this.otpToken } : {}),
      })
      .subscribe({
        next: (data) => {
          this.result.set(data);
          this.loading.set(false);
        },
        error: (err) => {
          this.result.set(null);
          this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
          this.loading.set(false);
        },
      });
  }

  requestOtp(): void {
    const res = this.result();
    if (!res || !this.otpPhone.trim()) return;
    this.otpBusy.set(true);
    this.errorMsg.set('');
    this.api
      .post<any>(`/blood-requests/track/${res.trackingNumber}/request-otp`, {
        phone: this.otpPhone.trim(),
      })
      .subscribe({
        next: (out) => {
          this.otpRequested.set(true);
          this.devOtpHint.set(out?.devOtpPreview || '');
          this.actionMsg.set(
            this.i18n.locale() === 'bn'
              ? 'যাচাইকরণ OTP পাঠানো হয়েছে।'
              : 'Verification OTP sent.',
          );
          this.otpBusy.set(false);
        },
        error: (err) => {
          this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
          this.otpBusy.set(false);
        },
      });
  }

  verifyOtp(): void {
    const res = this.result();
    if (!res || !this.otpCode.trim()) return;
    this.otpBusy.set(true);
    this.errorMsg.set('');
    this.api
      .post<any>(`/blood-requests/track/${res.trackingNumber}/verify-otp`, {
        phone: this.otpPhone.trim(),
        code: this.otpCode.trim(),
      })
      .subscribe({
        next: (out) => {
          this.otpToken = out.otpToken;
          this.otpBusy.set(false);
          this.actionMsg.set(
            this.i18n.locale() === 'bn'
              ? 'সফলভাবে যাচাই সম্পন্ন হয়েছে।'
              : 'Verification succeeded.',
          );
          this.fetchTracking(res.trackingNumber);
        },
        error: (err) => {
          this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
          this.otpBusy.set(false);
        },
      });
  }

  confirmReceipt(): void {
    const res = this.result();
    if (!res) return;
    this.actionBusy.set(true);
    this.errorMsg.set('');
    this.api
      .post(`/blood-requests/track/${res.trackingNumber}/confirm-receipt`, {
        ...(this.trackingToken ? { token: this.trackingToken } : {}),
        ...(this.otpToken ? { otpToken: this.otpToken } : {}),
        recipientConsentForDonor: this.consentForDonorName,
      })
      .subscribe({
        next: () => {
          this.actionBusy.set(false);
          this.actionMsg.set(
            this.i18n.locale() === 'bn'
              ? 'রক্ত গ্রহণ নিশ্চিত হয়েছে! আপনার সুস্থতা কামনা করি।'
              : 'Blood receipt confirmed successfully.',
          );
          this.fetchTracking(res.trackingNumber);
        },
        error: (err) => {
          this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
          this.actionBusy.set(false);
        },
      });
  }

  cancelRequest(): void {
    const res = this.result();
    if (!res || !this.cancelReason.trim()) return;
    this.actionBusy.set(true);
    this.errorMsg.set('');
    this.api
      .post(`/blood-requests/track/${res.trackingNumber}/cancel`, {
        ...(this.trackingToken ? { token: this.trackingToken } : {}),
        ...(this.otpToken ? { otpToken: this.otpToken } : {}),
        reason: this.cancelReason.trim(),
      })
      .subscribe({
        next: () => {
          this.actionBusy.set(false);
          this.showCancelBox.set(false);
          this.actionMsg.set(
            this.i18n.locale() === 'bn'
              ? 'আবেদন বাতিল করা হয়েছে।'
              : 'Application cancelled.',
          );
          this.fetchTracking(res.trackingNumber);
        },
        error: (err) => {
          this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
          this.actionBusy.set(false);
        },
      });
  }

  copyText(val: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      this.actionMsg.set(
        this.i18n.locale() === 'bn' ? `কপি হয়েছে: ${val}` : `Copied: ${val}`,
      );
    }
  }

  shareTracking(res: any): void {
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      (navigator as any).share({
        title: `Nurnagar Blood Bank - ${res.trackingNumber}`,
        text: `Track blood request ${res.trackingNumber}`,
        url: res.trackingUrl,
      }).catch(() => undefined);
    } else {
      this.copyText(res.trackingUrl);
    }
  }
}
