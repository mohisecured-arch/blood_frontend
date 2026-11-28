import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-donor-profile',
  standalone: true,
  imports: [ReactiveFormsModule, StateFeedbackComponent],
  template: `
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (!loading() && !error()) {
      <div class="grid grid-2">
        <form class="card" [formGroup]="profileForm" (ngSubmit)="saveProfile()">
          <h1 class="section-title">
            {{ i18n.locale() === 'bn' ? 'প্রোফাইল সম্পাদনা' : 'Edit Profile' }}
          </h1>
          @if (profileSaved()) {
            <div class="alert alert-success">
              {{ i18n.locale() === 'bn' ? 'প্রোফাইল সংরক্ষিত হয়েছে।' : 'Profile updated.' }}
            </div>
          }
          <div class="form-group">
            <label class="form-label" for="dp-name">{{ i18n.locale() === 'bn' ? 'পূর্ণ নাম' : 'Full Name' }}</label>
            <input id="dp-name" class="form-control" formControlName="fullName" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dp-disp">{{ i18n.locale() === 'bn' ? 'প্রদর্শিত নাম' : 'Display Name' }}</label>
            <input id="dp-disp" class="form-control" formControlName="displayName" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dp-wa">WhatsApp</label>
            <input id="dp-wa" class="form-control" formControlName="whatsappNumber" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dp-addr">{{ i18n.locale() === 'bn' ? 'ঠিকানা' : 'Address' }}</label>
            <input id="dp-addr" class="form-control" formControlName="addressLine" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dp-note">{{ i18n.locale() === 'bn' ? 'সংশোধন নোট (যদি থাকে)' : 'Correction Request Note' }}</label>
            <input id="dp-note" class="form-control" formControlName="correctionNote" />
          </div>
          <button type="submit" class="btn btn-primary">
            {{ i18n.locale() === 'bn' ? 'তথ্য সংরক্ষণ করুন' : 'Save Profile' }}
          </button>
        </form>

        <div class="card">
          <h2 class="section-title">
            {{ i18n.locale() === 'bn' ? 'সম্মতি ও গোপনীয়তা ব্যবস্থাপনা' : 'Consent & Privacy' }}
          </h2>
          @if (consentSaved()) {
            <div class="alert alert-success">
              {{ i18n.locale() === 'bn' ? 'সম্মতি হালনাগাদ হয়েছে।' : 'Consent settings updated.' }}
            </div>
          }
          <form [formGroup]="consentForm" (ngSubmit)="saveConsents()">
            <label class="checkbox-row">
              <input type="checkbox" formControlName="sharePhonePublicly" />
              <span>{{ i18n.locale() === 'bn' ? 'ফোন কল অপশন দেখানোর সম্মতি' : 'Allow direct phone call display' }}</span>
            </label>
            <label class="checkbox-row">
              <input type="checkbox" formControlName="shareWhatsappPublicly" />
              <span>{{ i18n.locale() === 'bn' ? 'WhatsApp লিংক দেখানোর সম্মতি' : 'Allow WhatsApp link display' }}</span>
            </label>
            <label class="checkbox-row">
              <input type="checkbox" formControlName="allowEmergencyNotifications" />
              <span>{{ i18n.locale() === 'bn' ? 'জরুরি রক্তের বিজ্ঞপ্তি গ্রহণ' : 'Receive emergency notifications' }}</span>
            </label>
            <button type="submit" class="btn btn-navy">
              {{ i18n.locale() === 'bn' ? 'সম্মতি সংরক্ষণ' : 'Update Consent' }}
            </button>
          </form>

          <hr class="divider" />
          <button type="button" class="btn btn-outline btn-sm danger-btn" (click)="requestDeletion()">
            {{ i18n.locale() === 'bn' ? 'সকল সম্মতি প্রত্যাহার ও প্রোফাইল নিষ্ক্রিয় করুন' : 'Withdraw All Consent & Deactivate Profile' }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .divider {
        margin-block: 20px;
        border: 0;
        border-top: 1px solid var(--nbb-border);
      }
      .danger-btn {
        border-color: var(--nbb-danger);
        color: var(--nbb-danger);
      }
    `,
  ],
})
export class DonorProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);

  readonly loading = signal(true);
  readonly error = signal('');
  readonly profileSaved = signal(false);
  readonly consentSaved = signal(false);

  readonly profileForm = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    displayName: ['', Validators.required],
    whatsappNumber: [''],
    addressLine: ['', Validators.required],
    correctionNote: [''],
  });

  readonly consentForm = this.fb.nonNullable.group({
    sharePhonePublicly: [false],
    shareWhatsappPublicly: [false],
    allowEmergencyNotifications: [true],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.get<any>('/donor/profile').subscribe({
      next: (p) => {
        this.profileForm.patchValue({
          fullName: p.fullName,
          displayName: p.displayName,
          whatsappNumber: p.whatsappE164 ?? '',
          addressLine: p.addressLine,
          correctionNote: p.pendingCorrectionNote ?? '',
        });
        if (p.currentConsent) {
          this.consentForm.patchValue({
            sharePhonePublicly: p.currentConsent.sharePhonePublicly,
            shareWhatsappPublicly: p.currentConsent.shareWhatsappPublicly,
            allowEmergencyNotifications: p.currentConsent.allowEmergencyNotifications,
          });
        }
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  saveProfile(): void {
    this.profileSaved.set(false);
    this.api.put('/donor/profile', this.profileForm.getRawValue()).subscribe({
      next: () => this.profileSaved.set(true),
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }

  saveConsents(): void {
    this.consentSaved.set(false);
    this.api.put('/donor/consents', this.consentForm.getRawValue()).subscribe({
      next: () => this.consentSaved.set(true),
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }

  requestDeletion(): void {
    this.api.post('/donor/deletion-request', {}).subscribe({
      next: () => this.auth.logout('/'),
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }
}
