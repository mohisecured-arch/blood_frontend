import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { I18nService } from '../core/i18n/i18n.service';
import { AuthService } from '../core/services/auth.service';
import { BrandLogoComponent } from '../shared/components/brand-logo.component';

@Component({
  selector: 'app-donor-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandLogoComponent],
  template: `
    <div class="portal-shell">
      <header class="portal-header">
        <div class="container portal-header-inner">
          <a routerLink="/">
            <app-brand-logo [compact]="true" />
          </a>
          <div class="portal-actions">
            <button type="button" class="btn btn-outline btn-sm" (click)="i18n.toggleLocale()">
              {{ i18n.locale() === 'bn' ? 'English' : 'বাংলা' }}
            </button>
            <button type="button" class="btn btn-soft btn-sm" (click)="auth.logout('/donor/login')">
              {{ i18n.locale() === 'bn' ? 'লগআউট' : 'Logout' }}
            </button>
          </div>
        </div>
      </header>

      <div class="container portal-body">
        <nav class="portal-tabs" aria-label="Donor portal navigation">
          <a routerLink="/donor/dashboard" routerLinkActive="active">
            {{ i18n.locale() === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard' }}
          </a>
          <a routerLink="/donor/assigned-requests" routerLinkActive="active">
            {{ i18n.t('navAssignedRequests') }}
          </a>
          <a routerLink="/donor/profile" routerLinkActive="active">
            {{ i18n.locale() === 'bn' ? 'প্রোফাইল ও সম্মতি' : 'Profile & Consent' }}
          </a>
          <a routerLink="/donor/availability" routerLinkActive="active">
            {{ i18n.locale() === 'bn' ? 'প্রস্তুতি ও সময়সূচি' : 'Availability & Schedule' }}
          </a>
          <a routerLink="/donor/donation-history" routerLinkActive="active">
            {{ i18n.t('navDonationHistory') }}
          </a>
          <a routerLink="/donor/recipients" routerLinkActive="active">
            {{ i18n.t('navRecipients') }}
          </a>
          <a routerLink="/donor/notifications" routerLinkActive="active">
            {{ i18n.locale() === 'bn' ? 'বিজ্ঞপ্তি' : 'Notifications' }}
          </a>
        </nav>

        <main class="portal-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      .portal-shell {
        min-height: 100vh;
        background: var(--nbb-surface);
      }
      .portal-header {
        background: #FFFFFF;
        border-bottom: 1px solid var(--nbb-border);
      }
      .portal-header-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 64px;
        gap: 12px;
      }
      .portal-actions {
        display: flex;
        gap: 8px;
      }
      .portal-body {
        padding-block: 20px;
      }
      .portal-tabs {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
        margin-bottom: 16px;
      }
      .portal-tabs a {
        min-height: 48px;
        display: inline-flex;
        align-items: center;
        padding: 8px 16px;
        border-radius: 10px;
        background: #FFFFFF;
        border: 1px solid var(--nbb-border);
        font-weight: 700;
        white-space: nowrap;
        color: var(--nbb-navy);
      }
      .portal-tabs a.active {
        background: var(--nbb-primary);
        border-color: var(--nbb-primary);
        color: #FFFFFF;
      }
    `,
  ],
})
export class DonorLayoutComponent {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
}
