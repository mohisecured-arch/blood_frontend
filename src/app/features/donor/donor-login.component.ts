import {
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { AuthService } from '../../core/services/auth.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';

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
              ? 'আপনার নিবন্ধিত ইমেইল বা মোবাইল নম্বর এবং পাসওয়ার্ড দিয়ে ডোনার পোর্টালে প্রবেশ করুন।'
              : 'Sign in to your Donor Portal using your registered email or mobile number and password.'
          }}
        </p>

        @if (errorMsg()) {
          <div class="alert alert-danger" role="alert">{{ errorMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label class="form-label" for="dl-id">
              {{ i18n.locale() === 'bn' ? 'ইমেইল অথবা মোবাইল নম্বর *' : 'Email or Mobile Number *' }}
            </label>
            <input
              id="dl-id"
              class="form-control"
              type="text"
              formControlName="identifier"
              autocomplete="username"
              placeholder="01711000101 / donor@nurnagarbloodbank.org"
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="dl-pass">
              {{ i18n.locale() === 'bn' ? 'পাসওয়ার্ড *' : 'Password *' }}
            </label>
            <input
              id="dl-pass"
              class="form-control"
              type="password"
              formControlName="password"
              autocomplete="current-password"
              placeholder="••••••"
            />
          </div>

          <button type="submit" class="btn btn-primary full-btn" [disabled]="loading()">
            {{
              loading()
                ? i18n.t('loading')
                : i18n.locale() === 'bn'
                  ? 'লগইন করুন'
                  : 'Sign In'
            }}
          </button>
        </form>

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
  readonly errorMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    identifier: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    const { identifier, password } = this.form.getRawValue();
    this.auth.donorLogin(identifier, password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/donor/dashboard');
      },
      error: (err) => {
        const msg = err?.error?.message;
        this.errorMsg.set(
          Array.isArray(msg) ? msg.join(', ') : msg || this.i18n.t('errorGeneric'),
        );
        this.loading.set(false);
      },
    });
  }
}
