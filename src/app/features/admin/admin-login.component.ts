import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { AuthService } from '../../core/services/auth.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <a routerLink="/" class="auth-brand"><app-brand-logo /></a>
        <h1 class="section-title">
          {{ i18n.locale() === 'bn' ? 'অ্যাডমিন প্যানেল লগইন' : 'Admin Panel Login' }}
        </h1>
        <p class="section-subtitle">
          {{ i18n.locale() === 'bn' ? 'অনুমোদিত প্রশাসক অ্যাকাউন্ট দিয়ে প্রবেশ করুন।' : 'Sign in with your administrator credentials.' }}
        </p>

        @if (errorMsg()) {
          <div class="alert alert-danger" role="alert">{{ errorMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label class="form-label" for="adm-email">Email</label>
            <input id="adm-email" class="form-control" type="email" formControlName="email" />
          </div>
          <div class="form-group">
            <label class="form-label" for="adm-pass">Password</label>
            <input id="adm-pass" class="form-control" type="password" formControlName="password" />
          </div>
          <button type="submit" class="btn btn-navy full-btn" [disabled]="loading()">
            {{ loading() ? i18n.t('loading') : (i18n.locale() === 'bn' ? 'লগইন করুন' : 'Sign In') }}
          </button>
        </form>

        <div class="auth-footer">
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
        max-width: 420px;
      }
      .auth-brand {
        display: inline-block;
        margin-bottom: 16px;
      }
      .full-btn {
        width: 100%;
      }
      .auth-footer {
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid var(--nbb-border);
        font-weight: 700;
      }
    `,
  ],
})
export class AdminLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);

  readonly loading = signal(false);
  readonly errorMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    const { email, password } = this.form.getRawValue();
    this.auth.adminLogin(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/admin/dashboard');
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
