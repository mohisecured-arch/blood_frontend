import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { BloodGroup } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import {
  LocationCascadeComponent,
  LocationSelection,
} from '../../shared/components/location-cascade.component';

const BD_PHONE_PATTERN = /^(\+?880|0)1[3-9]\d{8}$/;

@Component({
  selector: 'app-register-donor',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LocationCascadeComponent],
  template: `
    <section class="section">
      <div class="container form-container">
        <h1 class="section-title">{{ i18n.t('navRegister') }}</h1>
        <p class="section-subtitle">
          {{
            i18n.locale() === 'bn'
              ? 'স্বেচ্ছায় রক্তদাতা হিসেবে নিবন্ধন করুন। অ্যাডমিন যাচাইয়ের পর আপনার প্রোফাইল জনসাধারণের অনুসন্ধানে যুক্ত হবে।'
              : 'Register as a voluntary blood donor. Profiles appear publicly only after admin approval.'
          }}
        </p>

        @if (successResult()) {
          <div class="card alert alert-success" role="status">
            <h2>{{ i18n.locale() === 'bn' ? 'নিবন্ধন সফলভাবে জমা হয়েছে!' : 'Registration Submitted!' }}</h2>
            <p>
              {{
                i18n.locale() === 'bn'
                  ? 'আপনার তথ্য অ্যাডমিন যাচাইয়ের জন্য অপেক্ষমাণ (PENDING) অবস্থায় রয়েছে। আপনার মোবাইল নম্বর বা ইমেইল ও পাসওয়ার্ড দিয়ে ডোনার পোর্টালে লগইন করতে পারবেন।'
                  : 'Your profile is currently PENDING admin verification. Sign in to the Donor Portal anytime using your mobile number or email and password.'
              }}
            </p>
            <div class="form-actions">
              <a routerLink="/donor/login" class="btn btn-primary">{{ i18n.t('navDonorPortal') }}</a>
              <a routerLink="/" class="btn btn-outline">{{ i18n.t('navHome') }}</a>
            </div>
          </div>
        } @else {
          <form class="card" [formGroup]="form" (ngSubmit)="submit()">
            @if (errorMsg()) {
              <div class="alert alert-danger" role="alert">{{ errorMsg() }}</div>
            }

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="reg-fullname">
                  {{ i18n.locale() === 'bn' ? 'পূর্ণ নাম *' : 'Full Name *' }}
                </label>
                <input id="reg-fullname" class="form-control" formControlName="fullName" />
                @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
                  <span class="form-error">{{ i18n.locale() === 'bn' ? 'সঠিক নাম লিখুন' : 'Full name is required' }}</span>
                }
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-display">
                  {{ i18n.locale() === 'bn' ? 'প্রদর্শিত নাম (ঐচ্ছিক)' : 'Public Display Name (Optional)' }}
                </label>
                <input id="reg-display" class="form-control" formControlName="displayName" />
              </div>
            </div>

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="reg-phone">
                  {{ i18n.locale() === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *' }}
                </label>
                <input id="reg-phone" class="form-control" type="tel" formControlName="phone" placeholder="017XXXXXXXX" />
                @if (form.controls.phone.touched && form.controls.phone.invalid) {
                  <span class="form-error">{{ i18n.locale() === 'bn' ? 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)' : 'Enter a valid Bangladesh mobile number' }}</span>
                }
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-wa">
                  {{ i18n.locale() === 'bn' ? 'পৃথক WhatsApp নম্বর (ঐচ্ছিক)' : 'Separate WhatsApp Number (Optional)' }}
                </label>
                <input id="reg-wa" class="form-control" type="tel" formControlName="whatsappNumber" placeholder="017XXXXXXXX" />
              </div>
            </div>

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="reg-email">
                  {{ i18n.locale() === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email Address (Optional)' }}
                </label>
                <input id="reg-email" class="form-control" type="email" formControlName="email" placeholder="donor@example.com" />
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-pass">
                  {{ i18n.locale() === 'bn' ? 'লগইন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *' : 'Portal Password (min 6 chars) *' }}
                </label>
                <input id="reg-pass" class="form-control" type="password" formControlName="password" autocomplete="new-password" />
              </div>
            </div>

            <div class="grid grid-3">
              <div class="form-group">
                <label class="form-label" for="reg-bg">{{ i18n.t('bloodGroup') }} *</label>
                <select id="reg-bg" class="form-control" formControlName="bloodGroupId">
                  <option value="">{{ i18n.locale() === 'bn' ? 'নির্বাচন করুন' : 'Select' }}</option>
                  @for (bg of bloodGroups(); track bg.id) {
                    <option [value]="bg.id">{{ bg.code }} — {{ i18n.pick(bg.nameBn, bg.nameEn) }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-dob">
                  {{ i18n.locale() === 'bn' ? 'জন্ম তারিখ *' : 'Date of Birth *' }}
                </label>
                <input id="reg-dob" class="form-control" type="date" formControlName="dateOfBirth" />
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-gender">
                  {{ i18n.locale() === 'bn' ? 'লিঙ্গ (ঐচ্ছিক)' : 'Gender (Optional)' }}
                </label>
                <select id="reg-gender" class="form-control" formControlName="gender">
                  <option value="">{{ i18n.locale() === 'bn' ? 'নির্বাচন করুন' : 'Select' }}</option>
                  <option value="MALE">{{ i18n.locale() === 'bn' ? 'পুরুষ' : 'Male' }}</option>
                  <option value="FEMALE">{{ i18n.locale() === 'bn' ? 'নারী' : 'Female' }}</option>
                  <option value="OTHER">{{ i18n.locale() === 'bn' ? 'অন্যান্য' : 'Other' }}</option>
                </select>
              </div>
            </div>

            <app-location-cascade
              idPrefix="reg-loc"
              [showUnion]="true"
              [required]="true"
              [defaultToShyamnagar]="true"
              (selectionChange)="onLocationChange($event)"
            />

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="reg-area">
                  {{ i18n.locale() === 'bn' ? 'স্থানীয় এলাকা / গ্রাম (ঐচ্ছিক)' : 'Local Area / Village (Optional)' }}
                </label>
                <input id="reg-area" class="form-control" formControlName="localArea" />
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-last-don">
                  {{ i18n.locale() === 'bn' ? 'সর্বশেষ রক্তদানের তারিখ (ঐচ্ছিক)' : 'Last Donation Date (Optional)' }}
                </label>
                <input id="reg-last-don" class="form-control" type="date" formControlName="lastDonationDate" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="reg-addr">
                {{ i18n.locale() === 'bn' ? 'বিস্তারিত ঠিকানা *' : 'Address *' }}
              </label>
              <input id="reg-addr" class="form-control" formControlName="addressLine" />
            </div>

            <div class="alert alert-info" style="margin-bottom: 16px;">
              {{
                i18n.locale() === 'bn'
                  ? 'নিবন্ধন সম্পন্ন হলে ডোনার পোর্টালে লগইন করে প্রোফাইল ছবি আপলোড বা পরিবর্তন করতে পারবেন।'
                  : 'After registering, you can securely upload your profile photo inside the Donor Portal.'
              }}
            </div>

            <div class="consent-panel">
              <h3>{{ i18n.locale() === 'bn' ? 'গোপনীয়তা ও যোগাযোগ সম্মতি' : 'Privacy & Contact Consent' }}</h3>
              <label class="checkbox-row">
                <input type="checkbox" formControlName="sharePhonePublicly" />
                <span>
                  {{
                    i18n.locale() === 'bn'
                      ? 'অনুমোদনের পর জরুরি রোগীর প্রয়োজনে আমার মোবাইল নম্বরে সরাসরি কল করার অপশন দেখাতে সম্মতি দিচ্ছি।'
                      : 'I consent to showing a direct Call action on my approved public profile.'
                  }}
                </span>
              </label>
              <label class="checkbox-row">
                <input type="checkbox" formControlName="shareWhatsappPublicly" />
                <span>
                  {{
                    i18n.locale() === 'bn'
                      ? 'আমার WhatsApp যোগাযোগ লিংক দেখাতে সম্মতি দিচ্ছি।'
                      : 'I consent to showing a WhatsApp click-to-chat link on my approved public profile.'
                  }}
                </span>
              </label>
              <label class="checkbox-row">
                <input type="checkbox" formControlName="allowEmergencyNotifications" />
                <span>
                  {{
                    i18n.locale() === 'bn'
                      ? 'আমার এলাকার জরুরি রক্তের প্রয়োজনে বিজ্ঞপ্তি পেতে আগ্রহী।'
                      : 'Receive notifications when urgent blood requests match my blood group and area.'
                  }}
                </span>
              </label>
              <label class="checkbox-row">
                <input type="checkbox" formControlName="acceptedTerms" />
                <span>
                  {{
                    i18n.locale() === 'bn'
                      ? 'আমি স্বেচ্ছায় ও বিনামূল্যে রক্তদানের নীতিমালা ও গোপনীয়তা শর্তাবলি মেনে নিচ্ছি। *'
                      : 'I accept the voluntary blood donation terms and privacy policy. *'
                  }}
                </span>
              </label>
            </div>

            <button type="submit" class="btn btn-primary" [disabled]="submitting()">
              {{
                submitting()
                  ? i18n.t('loading')
                  : i18n.locale() === 'bn'
                    ? 'নিবন্ধন জমা দিন'
                    : 'Submit Registration'
              }}
            </button>
          </form>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .form-container {
        max-width: 820px;
      }
      .consent-panel {
        background: var(--nbb-surface);
        padding: 16px;
        border-radius: 12px;
        border: 1px solid var(--nbb-border);
        margin-bottom: 18px;
      }
      .consent-panel h3 {
        margin: 0 0 8px;
        font-size: 1rem;
        color: var(--nbb-navy);
      }
      .form-actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
    `,
  ],
})
export class RegisterDonorComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);

  readonly bloodGroups = signal<BloodGroup[]>([]);
  readonly submitting = signal(false);
  readonly errorMsg = signal('');
  readonly successResult = signal<{ id: string } | null>(null);

  location: LocationSelection = {
    divisionId: '',
    districtId: '',
    upazilaId: '',
    unionId: '',
  };

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    displayName: [''],
    phone: ['', [Validators.required, Validators.pattern(BD_PHONE_PATTERN)]],
    whatsappNumber: [''],
    email: ['', [Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    bloodGroupId: ['', [Validators.required]],
    dateOfBirth: ['', [Validators.required]],
    gender: [''],
    localArea: [''],
    addressLine: ['', [Validators.required, Validators.minLength(3)]],
    lastDonationDate: [''],
    sharePhonePublicly: [false],
    shareWhatsappPublicly: [false],
    allowEmergencyNotifications: [true],
    acceptedTerms: [false, [Validators.requiredTrue]],
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'রক্তদাতা নিবন্ধন | Register as Donor',
      description: 'নুরনগর ব্লাড ব্যাংকে স্বেচ্ছাসেবী রক্তদাতা হিসেবে নিবন্ধন করুন।',
      canonicalPath: '/register-donor',
    });
    this.api.get<BloodGroup[]>('/blood-groups').subscribe({
      next: (groups) => this.bloodGroups.set(groups),
    });
  }

  onLocationChange(sel: LocationSelection): void {
    this.location = sel;
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (
      this.form.invalid ||
      !this.location.divisionId ||
      !this.location.districtId ||
      !this.location.upazilaId
    ) {
      this.errorMsg.set(
        this.i18n.locale() === 'bn'
          ? 'অনুগ্রহ করে সকল আবশ্যক তথ্য ও এলাকা নির্বাচন করুন।'
          : 'Please complete all required fields and location selections.',
      );
      return;
    }

    this.submitting.set(true);
    this.errorMsg.set('');
    const v = this.form.getRawValue();

    this.api
      .post<{ id: string }>('/donors/register', {
        fullName: v.fullName,
        displayName: v.displayName || undefined,
        phone: v.phone,
        whatsappNumber: v.whatsappNumber || undefined,
        email: v.email || undefined,
        password: v.password,
        bloodGroupId: v.bloodGroupId,
        dateOfBirth: v.dateOfBirth,
        gender: v.gender || undefined,
        divisionId: this.location.divisionId,
        districtId: this.location.districtId,
        upazilaId: this.location.upazilaId,
        unionId: this.location.unionId || undefined,
        localArea: v.localArea || undefined,
        addressLine: v.addressLine,
        lastDonationDate: v.lastDonationDate || undefined,
        sharePhonePublicly: v.sharePhonePublicly,
        shareWhatsappPublicly: v.shareWhatsappPublicly,
        allowEmergencyNotifications: v.allowEmergencyNotifications,
        acceptedTerms: v.acceptedTerms,
      })
      .subscribe({
        next: (res) => {
          this.successResult.set(res);
          this.submitting.set(false);
        },
        error: (err) => {
          const msg = err?.error?.message;
          this.errorMsg.set(
            Array.isArray(msg) ? msg.join(', ') : msg || this.i18n.t('errorGeneric'),
          );
          this.submitting.set(false);
        },
      });
  }
}
