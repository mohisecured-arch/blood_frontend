import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { AuthService } from '../../core/services/auth.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';

const BD_PHONE_PATTERN = /^(\+?880|0)1[3-9]\d{8}$/;

@Component({
  selector: 'app-donor-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <a routerLink="/" class="auth-brand"><app-brand-logo /></a>
        <h1 class="section-title">
          {{ i18n.locale() === 'bn' ? 'রক্তদাতা পোর্টাল লগইন' : 'Donor Portal Login' }}
        </h1>
        <p class="section-subtitle">
          {{
            i18n.locale() === 'bn'
              ? 'নিবন্ধিত মোবাইল নম্বরে OTP কোডের মাধ্যমে নিরাপদভাবে লগইন বা অ্যাকাউন্ট পুনরুদ্ধার করুন।'
              : 'Sign in or recover your account securely using a one-time mobile verification code.'
          }}
        </p>

        @if (errorMsg()) {
          <div class="alert alert-danger" role="alert">{{ errorMsg() }}</div>
        }
        @if (infoMsg()) {
          <div class="alert alert-info" role="status">{{ infoMsg() }}</div>
        }
        @if (devOtpHint()) {
          <div class="alert alert-success">
            DEV MOCK OTP: <strong>{{ devOtpHint() }}</strong>
          </div>
        }

        @if (!otpRequested()) {
          <form [formGroup]="requestForm" (ngSubmit)="sendOtp()">
            <div class="form-group">
              <label class="form-label" for="dl-phone">
                {{ i18n.locale() === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *' }}
              </label>
              <input id="dl-phone" class="form-control" type="tel" formControlName="phone" placeholder="017XXXXXXXX" />
            </div>

            <div class="form-group">
              <label class="form-label" for="dl-purpose">
                {{ i18n.locale() === 'bn' ? 'উদ্দেশ্য' : 'Purpose' }}
              </label>
              <select id="dl-purpose" class="form-control" formControlName="purpose">
                <option value="DONOR_LOGIN">{{ i18n.locale() === 'bn' ? 'ডোনার লগইন' : 'Donor Login' }}</option>
                <option value="ACCOUNT_RECOVERY">{{ i18n.locale() === 'bn' ? 'পাসওয়ার্ডবিহীন অ্যাকাউন্ট পুনরুদ্ধার' : 'Passwordless Account Recovery' }}</option>
              </select>
            </div>

            <button type="submit" class="btn btn-primary full-btn" [disabled]="loading()">
              {{ loading() ? i18n.t('loading') : (i18n.locale() === 'bn' ? 'OTP কোড পাঠান' : 'Send OTP Code') }}
            </button>
          </form>
        } @else {
          <form [formGroup]="verifyForm" (ngSubmit)="verifyOtp()">
            <div class="form-group">
              <label class="form-label" for="dl-code">
                {{ i18n.locale() === 'bn' ? '৬ সংখ্যার OTP কোড *' : '6-Digit OTP Code *' }}
              </label>
              <input id="dl-code" class="form-control" inputmode="numeric" maxlength="6" formControlName="code" placeholder="123456" />
            </div>
            <div class="btn-stack">
              <button type="submit" class="btn btn-primary full-btn" [disabled]="loading()">
                {{ loading() ? i18n.t('loading') : (i18n.locale() === 'bn' ? 'যাচাই করে প্রবেশ করুন' : 'Verify & Sign In') }}
              </button>
              <button type="button" class="btn btn-outline full-btn" (click)="otpRequested.set(false)">
                {{ i18n.locale() === 'bn' ? 'অন্য নম্বর ব্যবহার করুন' : 'Use Different Number' }}
              </button>
            </div>
          </form>
        }

        <div class="auth-footer">
          <a routerLink="/register-donor">{{ i18n.t('navRegister') }}</a>
          <a routerLink="/">{{ i18n.t('navHome') }}</a>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: var(--nbb-surface);
      }
      .auth-card {
        width: 100%;
        max-width: 440px;
      }
      .auth-brand {
        display: inline-block;
        margin-bottom: 16px;
      }
      .full-btn {
        width: 100%;
      }
      .btn-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .auth-footer {
        display: flex;
        justify-content: space-between;
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid var(--nbb-border);
        font-weight: 700;
        color: var(--nbb-navy);
      }
    `,
  ],
})
export class DonorLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);

  readonly loading = signal(false);
  readonly otpRequested = signal(false);
  readonly errorMsg = signal('');
  readonly infoMsg = signal('');
  readonly devOtpHint = signal('');

  readonly requestForm = this.fb.nonNullable.group({
    phone: ['', [Validators.required, Validators.pattern(BD_PHONE_PATTERN)]],
    purpose: ['DONOR_LOGIN' as 'DONOR_LOGIN' | 'ACCOUNT_RECOVERY'],
  });

  readonly verifyForm = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  sendOtp(): void {
    this.requestForm.markAllAsTouched();
    if (this.requestForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    this.infoMsg.set('');
    this.devOtpHint.set('');

    const { phone, purpose } = this.requestForm.getRawValue();
    this.auth.requestOtp(phone, purpose).subscribe({
      next: (res) => {
        this.otpRequested.set(true);
        this.infoMsg.set(res.message);
        if (res.devOtpPreview) {
          this.devOtpHint.set(res.devOtpPreview);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  verifyOtp(): void {
    this.verifyForm.markAllAsTouched();
    if (this.verifyForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    const { phone, purpose } = this.requestForm.getRawValue();
    const { code } = this.verifyForm.getRawValue();

    this.auth.verifyOtp(phone, code, purpose).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/donor/dashboard');
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
