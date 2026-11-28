import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { BloodGroup } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import {
  LocationCascadeComponent,
  LocationSelection,
} from '../../shared/components/location-cascade.component';
import { PhotoPickerComponent } from '../../shared/components/photo-picker.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-donor-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    StateFeedbackComponent,
    PhotoPickerComponent,
    LocationCascadeComponent,
  ],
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
            <label class="form-label">
              {{ i18n.locale() === 'bn' ? 'প্রোফাইল ছবি (ঐচ্ছিক)' : 'Profile Photo (Optional)' }}
            </label>
            <app-photo-picker
              [value]="photoUrl"
              [displayName]="profileForm.controls.displayName.value || profileForm.controls.fullName.value"
              [uploading]="uploadingPhoto()"
              (fileSelected)="uploadPhoto($event)"
              (removeRequested)="removePhoto()"
            />
          </div>

          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="dp-name">{{ i18n.locale() === 'bn' ? 'পূর্ণ নাম' : 'Full Name' }}</label>
              <input id="dp-name" class="form-control" formControlName="fullName" />
            </div>
            <div class="form-group">
              <label class="form-label" for="dp-disp">{{ i18n.locale() === 'bn' ? 'প্রদর্শিত নাম' : 'Display Name' }}</label>
              <input id="dp-disp" class="form-control" formControlName="displayName" />
            </div>
          </div>

          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="dp-bg">{{ i18n.t('bloodGroup') }}</label>
              <select id="dp-bg" class="form-control" formControlName="bloodGroupId">
                @for (bg of bloodGroups(); track bg.id) {
                  <option [value]="bg.id">{{ bg.code }} — {{ i18n.pick(bg.nameBn, bg.nameEn) }}</option>
                }
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="dp-gender">{{ i18n.locale() === 'bn' ? 'লিঙ্গ' : 'Gender' }}</label>
              <select id="dp-gender" class="form-control" formControlName="gender">
                <option value="">{{ i18n.locale() === 'bn' ? 'নির্বাচন করুন' : 'Select' }}</option>
                <option value="MALE">{{ i18n.locale() === 'bn' ? 'পুরুষ' : 'Male' }}</option>
                <option value="FEMALE">{{ i18n.locale() === 'bn' ? 'নারী' : 'Female' }}</option>
                <option value="OTHER">{{ i18n.locale() === 'bn' ? 'অন্যান্য' : 'Other' }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="dp-wa">WhatsApp</label>
              <input id="dp-wa" class="form-control" formControlName="whatsappNumber" />
            </div>
            <div class="form-group">
              <label class="form-label" for="dp-last-don">{{ i18n.locale() === 'bn' ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last Donation Date' }}</label>
              <input id="dp-last-don" class="form-control" type="date" formControlName="lastDonationDate" />
            </div>
          </div>

          <app-location-cascade
            idPrefix="dp-loc"
            [showUnion]="true"
            [defaultToShyamnagar]="false"
            [initialSelection]="initialLocation"
            (selectionChange)="onLocationChange($event)"
          />

          <div class="form-group">
            <label class="form-label" for="dp-area">{{ i18n.locale() === 'bn' ? 'স্থানীয় এলাকা / গ্রাম' : 'Local Area / Village' }}</label>
            <input id="dp-area" class="form-control" formControlName="localArea" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dp-addr">{{ i18n.locale() === 'bn' ? 'ঠিকানা' : 'Address' }}</label>
            <input id="dp-addr" class="form-control" formControlName="addressLine" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dp-note">{{ i18n.locale() === 'bn' ? 'সংশোধন নোট (যদি থাকে)' : 'Correction Request Note' }}</label>
            <input id="dp-note" class="form-control" formControlName="correctionNote" />
          </div>
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            {{ saving() ? i18n.t('loading') : (i18n.locale() === 'bn' ? 'তথ্য সংরক্ষণ করুন' : 'Save Profile') }}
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
          <h2 class="section-title">
            {{ i18n.locale() === 'bn' ? 'পাসওয়ার্ড পরিবর্তন' : 'Change Password' }}
          </h2>
          @if (passwordSaved()) {
            <div class="alert alert-success">
              {{ i18n.locale() === 'bn' ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।' : 'Password changed successfully.' }}
            </div>
          }
          @if (passwordError()) {
            <div class="alert alert-danger" role="alert">{{ passwordError() }}</div>
          }
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
            <div class="form-group">
              <label class="form-label" for="dp-cur-pass">
                {{ i18n.locale() === 'bn' ? 'বর্তমান পাসওয়ার্ড *' : 'Current Password *' }}
              </label>
              <input
                id="dp-cur-pass"
                class="form-control"
                type="password"
                formControlName="currentPassword"
                autocomplete="current-password"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="dp-new-pass">
                {{ i18n.locale() === 'bn' ? 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *' : 'New Password (min 6 chars) *' }}
              </label>
              <input
                id="dp-new-pass"
                class="form-control"
                type="password"
                formControlName="newPassword"
                autocomplete="new-password"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="dp-conf-pass">
                {{ i18n.locale() === 'bn' ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm New Password *' }}
              </label>
              <input
                id="dp-conf-pass"
                class="form-control"
                type="password"
                formControlName="confirmPassword"
                autocomplete="new-password"
              />
            </div>
            <button type="submit" class="btn btn-primary" [disabled]="changingPassword()">
              {{
                changingPassword()
                  ? i18n.t('loading')
                  : i18n.locale() === 'bn'
                    ? 'পাসওয়ার্ড পরিবর্তন করুন'
                    : 'Update Password'
              }}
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
  readonly saving = signal(false);
  readonly uploadingPhoto = signal(false);
  readonly error = signal('');
  readonly profileSaved = signal(false);
  readonly consentSaved = signal(false);
  readonly changingPassword = signal(false);
  readonly passwordSaved = signal(false);
  readonly passwordError = signal('');
  readonly bloodGroups = signal<BloodGroup[]>([]);

  photoUrl = '';
  initialLocation: Partial<LocationSelection> = {};
  currentLocation: LocationSelection = {
    divisionId: '',
    districtId: '',
    upazilaId: '',
    unionId: '',
  };

  readonly profileForm = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    displayName: ['', Validators.required],
    bloodGroupId: [''],
    gender: [''],
    whatsappNumber: [''],
    lastDonationDate: [''],
    localArea: [''],
    addressLine: ['', Validators.required],
    correctionNote: [''],
  });

  readonly consentForm = this.fb.nonNullable.group({
    sharePhonePublicly: [false],
    shareWhatsappPublicly: [false],
    allowEmergencyNotifications: [true],
  });

  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
  });

  ngOnInit(): void {
    this.api.get<BloodGroup[]>('/blood-groups').subscribe({
      next: (groups) => this.bloodGroups.set(groups),
    });
    this.load();
  }

  onLocationChange(sel: LocationSelection): void {
    this.currentLocation = sel;
  }

  load(): void {
    this.loading.set(true);
    this.api.get<any>('/donor/profile').subscribe({
      next: (p) => {
        this.photoUrl = p.photoUrl ?? '';
        this.initialLocation = {
          divisionId: p.divisionId,
          districtId: p.districtId,
          upazilaId: p.upazilaId,
          unionId: p.unionId ?? '',
        };
        this.currentLocation = {
          divisionId: p.divisionId ?? '',
          districtId: p.districtId ?? '',
          upazilaId: p.upazilaId ?? '',
          unionId: p.unionId ?? '',
        };
        this.profileForm.patchValue({
          fullName: p.fullName,
          displayName: p.displayName,
          bloodGroupId: p.bloodGroupId,
          gender: p.gender ?? '',
          whatsappNumber: p.whatsappE164 ?? '',
          lastDonationDate: p.lastDonationDate ? String(p.lastDonationDate).slice(0, 10) : '',
          localArea: p.localArea ?? '',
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

  uploadPhoto(file: File): void {
    this.uploadingPhoto.set(true);
    this.error.set('');
    this.api.uploadFile<{ photoUrl: string }>('/donor/profile/photo', file, 'file').subscribe({
      next: (res) => {
        this.photoUrl = res.photoUrl ?? '';
        this.auth.updateSessionUser({ photoUrl: res.photoUrl ?? null });
        this.uploadingPhoto.set(false);
        this.profileSaved.set(true);
      },
      error: (err) => {
        this.error.set(err?.error?.message || this.i18n.t('errorGeneric'));
        this.uploadingPhoto.set(false);
      },
    });
  }

  removePhoto(): void {
    this.uploadingPhoto.set(true);
    this.error.set('');
    this.api.delete('/donor/profile/photo').subscribe({
      next: () => {
        this.photoUrl = '';
        this.auth.updateSessionUser({ photoUrl: null });
        this.uploadingPhoto.set(false);
        this.profileSaved.set(true);
      },
      error: (err) => {
        this.error.set(err?.error?.message || this.i18n.t('errorGeneric'));
        this.uploadingPhoto.set(false);
      },
    });
  }

  saveProfile(): void {
    this.profileSaved.set(false);
    this.saving.set(true);
    const v = this.profileForm.getRawValue();
    this.api
      .put('/donor/profile', {
        fullName: v.fullName,
        displayName: v.displayName,
        bloodGroupId: v.bloodGroupId || undefined,
        gender: v.gender || undefined,
        whatsappNumber: v.whatsappNumber,
        lastDonationDate: v.lastDonationDate || undefined,
        divisionId: this.currentLocation.divisionId || undefined,
        districtId: this.currentLocation.districtId || undefined,
        upazilaId: this.currentLocation.upazilaId || undefined,
        unionId: this.currentLocation.unionId || undefined,
        localArea: v.localArea,
        addressLine: v.addressLine,
        correctionNote: v.correctionNote,
      })
      .subscribe({
        next: () => {
          this.profileSaved.set(true);
          this.saving.set(false);
        },
        error: (err) => {
          this.error.set(err?.error?.message || this.i18n.t('errorGeneric'));
          this.saving.set(false);
        },
      });
  }

  saveConsents(): void {
    this.consentSaved.set(false);
    this.api.put('/donor/consents', this.consentForm.getRawValue()).subscribe({
      next: () => this.consentSaved.set(true),
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }

  changePassword(): void {
    this.passwordForm.markAllAsTouched();
    this.passwordSaved.set(false);
    this.passwordError.set('');
    if (this.passwordForm.invalid) {
      this.passwordError.set(
        this.i18n.locale() === 'bn'
          ? 'বর্তমান ও নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) সঠিকভাবে পূরণ করুন।'
          : 'Please complete all password fields (minimum 6 characters).',
      );
      return;
    }

    const { currentPassword, newPassword, confirmPassword } =
      this.passwordForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.passwordError.set(
        this.i18n.locale() === 'bn'
          ? 'নতুন পাসওয়ার্ড ও নিশ্চিত পাসওয়ার্ড মিলছে না।'
          : 'New password and confirmation do not match.',
      );
      return;
    }

    this.changingPassword.set(true);
    this.auth
      .changePassword(currentPassword, newPassword, confirmPassword)
      .subscribe({
        next: () => {
          this.changingPassword.set(false);
          this.passwordSaved.set(true);
          this.passwordForm.reset();
        },
        error: (err) => {
          const msg = err?.error?.message;
          this.passwordError.set(
            Array.isArray(msg) ? msg.join(', ') : msg || this.i18n.t('errorGeneric'),
          );
          this.changingPassword.set(false);
        },
      });
  }

  requestDeletion(): void {
    this.api.post('/donor/deletion-request', {}).subscribe({
      next: () => this.auth.logout('/'),
      error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }
}
