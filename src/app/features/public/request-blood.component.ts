import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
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
  selector: 'app-request-blood',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LocationCascadeComponent],
  template: `
    <section class="section">
      <div class="container form-container">
        <h1 class="section-title">{{ i18n.t('navRequestBlood') }}</h1>
        <p class="section-subtitle">
          {{
            i18n.locale() === 'bn'
              ? 'রোগীর সঠিক তথ্য দিয়ে আবেদন করুন। অ্যাডমিন যাচাইয়ের পর সম্মতি থাকলে আবেদনটি ওয়েবসাইটে প্রকাশিত হবে।'
              : 'Submit patient details. New requests remain pending until verified by our admin team.'
          }}
        </p>

        @if (createdRequest(); as created) {
          <div class="card alert alert-success" role="status">
            <h2>{{ i18n.locale() === 'bn' ? 'রক্তের আবেদন গৃহীত হয়েছে' : 'Blood Request Submitted' }}</h2>
            <p>
              <strong>{{ i18n.locale() === 'bn' ? 'ট্র্যাকিং নম্বর:' : 'Tracking Number:' }}</strong>
              <span class="req-code">{{ created.trackingNumber || created.requestNumber }}</span>
            </p>
            @if (created.trackingUrl) {
              <p style="word-break: break-all;">
                <strong>{{ i18n.locale() === 'bn' ? 'ট্র্যাকিং লিংক:' : 'Tracking URL:' }}</strong>
                {{ created.trackingUrl }}
              </p>
            }
            @if (created.trackingAccessUrl) {
              <p style="word-break: break-all;">
                <strong>{{ i18n.locale() === 'bn' ? 'পূর্ণ তথ্যের গোপন লিংক:' : 'Private Access URL:' }}</strong>
                {{ created.trackingAccessUrl }}
              </p>
            }
            <p>
              {{
                i18n.locale() === 'bn'
                  ? 'আপনার আবেদনটি বর্তমানে যাচাইয়ের অপেক্ষায় (PENDING) রয়েছে। নিচের বাটন থেকে ট্র্যাকিং নম্বর বা লিংক কপি ও শেয়ার করুন।'
                  : 'Your request is currently PENDING verification. Save, copy, or share your tracking number and link below.'
              }}
            </p>
            @if (copiedNote()) {
              <div class="alert alert-info" style="margin-bottom: 0.75rem;">{{ copiedNote() }}</div>
            }
            <div class="actions-row">
              <button
                type="button"
                class="btn btn-outline"
                (click)="copyText(created.trackingNumber || created.requestNumber)"
              >
                {{ i18n.locale() === 'bn' ? 'ট্র্যাকিং নম্বর কপি' : 'Copy Tracking Number' }}
              </button>
              <button
                type="button"
                class="btn btn-outline"
                (click)="copyText(created.trackingAccessUrl || created.trackingUrl || created.requestNumber)"
              >
                {{ i18n.locale() === 'bn' ? 'ট্র্যাকিং লিংক কপি' : 'Copy Tracking Link' }}
              </button>
              <button type="button" class="btn btn-outline" (click)="shareTracking(created)">
                {{ i18n.locale() === 'bn' ? 'শেয়ার করুন' : 'Share' }}
              </button>
              <a
                [routerLink]="['/track', created.trackingNumber || created.requestNumber]"
                [queryParams]="created.trackingToken ? { token: created.trackingToken } : undefined"
                class="btn btn-primary"
              >
                {{ i18n.locale() === 'bn' ? 'আবেদন ট্র্যাক করুন' : 'Track Your Request' }}
              </a>
              <a routerLink="/find-donors" class="btn btn-navy">{{ i18n.t('ctaFindDonor') }}</a>
            </div>
          </div>
        } @else {
          <form class="card" [formGroup]="form" (ngSubmit)="submit()">
            @if (errorMsg()) {
              <div class="alert alert-danger" role="alert">{{ errorMsg() }}</div>
            }

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="rb-patient">
                  {{ i18n.locale() === 'bn' ? 'রোগীর নাম *' : 'Patient Name *' }}
                </label>
                <input id="rb-patient" class="form-control" formControlName="patientName" />
              </div>

              <div class="form-group">
                <label class="form-label" for="rb-contact">
                  {{ i18n.locale() === 'bn' ? 'যোগাযোগকারীর নাম *' : 'Contact Person Name *' }}
                </label>
                <input id="rb-contact" class="form-control" formControlName="contactPersonName" />
              </div>
            </div>

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="rb-phone">
                  {{ i18n.locale() === 'bn' ? 'রোগী / যোগাযোগের মোবাইল নম্বর *' : 'Patient / Contact Mobile Number *' }}
                </label>
                <input id="rb-phone" class="form-control" type="tel" formControlName="contactPhone" placeholder="017XXXXXXXX" />
                @if (form.controls.contactPhone.touched && form.controls.contactPhone.invalid) {
                  <span class="form-error">
                    {{
                      i18n.locale() === 'bn'
                        ? 'সঠিক বাংলাদেশি মোবাইল নম্বর দেওয়া বাধ্যতামূলক (যেমন: 017XXXXXXXX)'
                        : 'A valid mandatory Bangladesh mobile number is required'
                    }}
                  </span>
                }
                <span class="form-hint">
                  {{
                    i18n.locale() === 'bn'
                      ? 'জরুরি রক্তদাতাদের দ্রুত যোগাযোগের জন্য এই নম্বরটি প্রকাশিত আবেদনে সবার জন্য দৃশ্যমান থাকবে।'
                      : 'This mandatory contact number will be visible publicly so donors can reach out immediately.'
                  }}
                </span>
              </div>

              <div class="form-group">
                <label class="form-label" for="rb-wa">
                  {{ i18n.locale() === 'bn' ? 'WhatsApp নম্বর (ঐচ্ছিক)' : 'WhatsApp Number (Optional)' }}
                </label>
                <input id="rb-wa" class="form-control" type="tel" formControlName="contactWhatsapp" placeholder="017XXXXXXXX" />
              </div>
            </div>

            <div class="grid grid-3">
              <div class="form-group">
                <label class="form-label" for="rb-bg">{{ i18n.t('bloodGroup') }} *</label>
                <select id="rb-bg" class="form-control" formControlName="bloodGroupId">
                  <option value="">{{ i18n.locale() === 'bn' ? 'নির্বাচন করুন' : 'Select' }}</option>
                  @for (bg of bloodGroups(); track bg.id) {
                    <option [value]="bg.id">{{ bg.code }} — {{ i18n.pick(bg.nameBn, bg.nameEn) }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="rb-units">
                  {{ i18n.locale() === 'bn' ? 'প্রয়োজনীয় ব্যাগ সংখ্যা *' : 'Units Needed *' }}
                </label>
                <input id="rb-units" class="form-control" type="number" min="1" max="20" formControlName="unitsNeeded" />
              </div>

              <div class="form-group">
                <label class="form-label" for="rb-urgency">
                  {{ i18n.locale() === 'bn' ? 'জরুরি মাত্রা *' : 'Urgency Level *' }}
                </label>
                <select id="rb-urgency" class="form-control" formControlName="urgencyLevel">
                  <option value="CRITICAL">{{ i18n.locale() === 'bn' ? 'অতি জরুরি (এখনই)' : 'Critical (Immediate)' }}</option>
                  <option value="URGENT">{{ i18n.locale() === 'bn' ? 'জরুরি' : 'Urgent' }}</option>
                  <option value="STANDARD">{{ i18n.locale() === 'bn' ? 'সাধারণ' : 'Standard' }}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="rb-hospital">
                  {{ i18n.locale() === 'bn' ? 'হাসপাতালের নাম *' : 'Hospital Name *' }}
                </label>
                <input id="rb-hospital" class="form-control" formControlName="hospitalName" />
              </div>

              <div class="form-group">
                <label class="form-label" for="rb-reqat">
                  {{ i18n.locale() === 'bn' ? 'রক্ত প্রয়োজনের তারিখ ও সময় *' : 'Required Date & Time *' }}
                </label>
                <input id="rb-reqat" class="form-control" type="datetime-local" formControlName="requiredAt" />
              </div>
            </div>

            <app-location-cascade
              idPrefix="rb-loc"
              [showUnion]="true"
              [required]="true"
              [defaultToShyamnagar]="true"
              (selectionChange)="location = $event"
            />

            <div class="form-group">
              <label class="form-label" for="rb-desc">
                {{ i18n.locale() === 'bn' ? 'রোগীর অবস্থা / অতিরিক্ত তথ্য (ঐচ্ছিক)' : 'Condition / Notes (Optional)' }}
              </label>
              <textarea id="rb-desc" class="form-control" formControlName="description"></textarea>
            </div>

            <div class="consent-panel">
              <label class="checkbox-row">
                <input type="checkbox" formControlName="publicationConsent" />
                <span>
                  {{
                    i18n.locale() === 'bn'
                      ? 'যাচাইয়ের পর রক্তের আবেদন ও যোগাযোগ নম্বর জনসাধারণের জন্য প্রকাশ করতে সম্মতি দিচ্ছি।'
                      : 'I consent to publishing this verified blood request and contact number publicly.'
                  }}
                </span>
              </label>
            </div>

            <button type="submit" class="btn btn-primary" [disabled]="submitting()">
              {{
                submitting()
                  ? i18n.t('loading')
                  : i18n.locale() === 'bn'
                    ? 'রক্তের আবেদন জমা দিন'
                    : 'Submit Blood Request'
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
      .req-code {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 8px;
        background: #FFFFFF;
        border: 1px solid #BBF7D0;
        font-family: monospace;
        font-size: 1.05rem;
      }
      .consent-panel {
        background: var(--nbb-surface);
        padding: 14px;
        border-radius: 12px;
        border: 1px solid var(--nbb-border);
        margin-bottom: 16px;
      }
      .actions-row {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
    `,
  ],
})
export class RequestBloodComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);

  readonly bloodGroups = signal<BloodGroup[]>([]);
  readonly submitting = signal(false);
  readonly errorMsg = signal('');
  readonly copiedNote = signal('');
  readonly createdRequest = signal<{
    id: string;
    requestNumber: string;
    trackingNumber?: string;
    trackingToken?: string;
    trackingUrl?: string;
    trackingAccessUrl?: string;
  } | null>(null);

  location: LocationSelection = {
    divisionId: '',
    districtId: '',
    upazilaId: '',
    unionId: '',
  };

  readonly form = this.fb.nonNullable.group({
    patientName: ['', [Validators.required, Validators.minLength(2)]],
    contactPersonName: ['', [Validators.required, Validators.minLength(2)]],
    contactPhone: ['', [Validators.required, Validators.pattern(BD_PHONE_PATTERN)]],
    contactWhatsapp: [''],
    bloodGroupId: ['', [Validators.required]],
    unitsNeeded: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    hospitalName: ['', [Validators.required, Validators.minLength(2)]],
    requiredAt: ['', [Validators.required]],
    urgencyLevel: ['URGENT', [Validators.required]],
    description: [''],
    publicationConsent: [true],
    contactSharingConsent: [true],
  });

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'রক্তের আবেদন | Request Blood',
      description: 'নুরনগর ব্লাড ব্যাংকের মাধ্যমে জরুরি রক্তের আবেদন জমা দিন।',
      canonicalPath: '/request-blood',
    });
    this.api.get<BloodGroup[]>('/blood-groups').subscribe({
      next: (groups) => this.bloodGroups.set(groups),
    });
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
          : 'Please fill out all required fields and location.',
      );
      return;
    }

    this.submitting.set(true);
    this.errorMsg.set('');
    const v = this.form.getRawValue();

    this.api
      .post<{ id: string; requestNumber: string }>('/blood-requests', {
        patientName: v.patientName,
        contactPersonName: v.contactPersonName,
        contactPhone: v.contactPhone,
        contactWhatsapp: v.contactWhatsapp || undefined,
        bloodGroupId: v.bloodGroupId,
        unitsNeeded: Number(v.unitsNeeded),
        hospitalName: v.hospitalName,
        divisionId: this.location.divisionId,
        districtId: this.location.districtId,
        upazilaId: this.location.upazilaId,
        unionId: this.location.unionId || undefined,
        requiredAt: new Date(v.requiredAt).toISOString(),
        urgencyLevel: v.urgencyLevel,
        description: v.description || undefined,
        publicationConsent: v.publicationConsent,
        contactSharingConsent: v.contactSharingConsent,
      })
      .subscribe({
        next: (res) => {
          this.createdRequest.set(res);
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

  copyText(val: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      this.copiedNote.set(
        this.i18n.locale() === 'bn' ? `কপি হয়েছে: ${val}` : `Copied: ${val}`,
      );
    }
  }

  shareTracking(created: {
    requestNumber: string;
    trackingNumber?: string;
    trackingUrl?: string;
  }): void {
    const trackingNo = created.trackingNumber || created.requestNumber;
    const url = created.trackingUrl || trackingNo;
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      (navigator as any)
        .share({
          title: `Nurnagar Blood Bank - ${trackingNo}`,
          text: `Track blood application ${trackingNo}`,
          url,
        })
        .catch(() => undefined);
    } else {
      this.copyText(url);
    }
  }
}
