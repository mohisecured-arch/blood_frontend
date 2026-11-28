import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { I18nService } from '../core/i18n/i18n.service';
import { AuthService } from '../core/services/auth.service';
import { BrandLogoComponent } from '../shared/components/brand-logo.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandLogoComponent],
  template: `
    <div class="nbb-shell has-mobile-bottom-nav">
      <!-- Top Location / Quick Utility Bar -->
      <div class="top-bar">
        <div class="container top-bar-inner">
          <span class="top-loc top-loc-full">{{ i18n.t('topLocationBar') }}</span>
          <span class="top-loc top-loc-short">{{ i18n.t('topLocationShort') }}</span>
          <div class="top-actions">
            <a routerLink="/donor/login" class="top-link">
              {{ auth.isDonor() ? i18n.t('navDonorPortal') : i18n.t('navDonorPortal') }}
            </a>
            <button
              type="button"
              class="lang-switch"
              (click)="i18n.toggleLocale()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'"
            >
              {{ i18n.locale() === 'bn' ? 'English' : 'বাংলা' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Sticky Header -->
      <header class="site-header">
        <div class="container header-inner">
          <a routerLink="/" class="logo-link" aria-label="Nurnagar Blood Bank Home">
            <app-brand-logo />
          </a>

          <nav class="desktop-nav" aria-label="Primary navigation">
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">{{ i18n.t('navHome') }}</a>
            <a routerLink="/find-donors" routerLinkActive="active">{{ i18n.t('navFindDonors') }}</a>
            <a routerLink="/blood-requests" routerLinkActive="active">{{ i18n.t('navRequests') }}</a>
            <a routerLink="/track-request" routerLinkActive="active">{{ i18n.t('navTrackRequest') }}</a>
            <a routerLink="/register-donor" routerLinkActive="active">{{ i18n.t('navRegister') }}</a>
            <a routerLink="/campaigns" routerLinkActive="active">{{ i18n.t('navCampaigns') }}</a>
            <a routerLink="/about" routerLinkActive="active">{{ i18n.t('navAbout') }}</a>
          </nav>

          <div class="header-cta">
            <a routerLink="/request-blood" class="btn btn-primary btn-sm header-emergency-btn">
              {{ i18n.t('emergencyRequestBtn') }}
            </a>
            <button
              type="button"
              class="menu-toggle"
              (click)="mobileMenuOpen.set(!mobileMenuOpen())"
              [attr.aria-expanded]="mobileMenuOpen()"
              aria-label="Toggle menu"
            >
              {{ mobileMenuOpen() ? '✕' : '☰' }}
            </button>
          </div>
        </div>

        @if (mobileMenuOpen()) {
          <nav class="mobile-drawer container" aria-label="Mobile menu">
            <a routerLink="/request-blood" class="drawer-urgent" (click)="mobileMenuOpen.set(false)">✚ {{ i18n.t('emergencyRequestBtn') }}</a>
            <a routerLink="/find-donors" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navFindDonors') }}</a>
            <a routerLink="/blood-requests" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navRequests') }}</a>
            <a routerLink="/track-request" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navTrackRequest') }}</a>
            <a routerLink="/register-donor" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navRegister') }}</a>
            <a routerLink="/campaigns" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navCampaigns') }}</a>
            <a routerLink="/blood-donation-guide" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navGuide') }}</a>
            <a routerLink="/about" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navAbout') }}</a>
            <a routerLink="/faq" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navFaq') }}</a>
            <a routerLink="/contact" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navContact') }}</a>
            <a routerLink="/donor/login" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navDonorPortal') }}</a>
            <a routerLink="/admin/login" (click)="mobileMenuOpen.set(false)">{{ i18n.t('navAdmin') }}</a>
          </nav>
        }
      </header>

      <!-- Main Content -->
      <main id="main-content">
        <router-outlet />
      </main>

      <!-- Footer -->
      <footer class="site-footer">
        <div class="container footer-grid">
          <div>
            <app-brand-logo [compact]="false" />
            <p class="footer-desc">{{ i18n.t('footerRights') }}</p>
            <p class="footer-loc">{{ i18n.t('topLocationBar') }}</p>
          </div>
          <div>
            <h3 class="footer-heading">{{ i18n.t('navFindDonors') }}</h3>
            <ul class="footer-links">
              <li><a routerLink="/find-donors">{{ i18n.t('navFindDonors') }}</a></li>
              <li><a routerLink="/register-donor">{{ i18n.t('navRegister') }}</a></li>
              <li><a routerLink="/request-blood">{{ i18n.t('navRequestBlood') }}</a></li>
              <li><a routerLink="/blood-requests">{{ i18n.t('navRequests') }}</a></li>
              <li><a routerLink="/track-request">{{ i18n.t('navTrackRequest') }}</a></li>
            </ul>
          </div>
          <div>
            <h3 class="footer-heading">{{ i18n.t('navAbout') }}</h3>
            <ul class="footer-links">
              <li><a routerLink="/about">{{ i18n.t('navAbout') }}</a></li>
              <li><a routerLink="/blood-donation-guide">{{ i18n.t('navGuide') }}</a></li>
              <li><a routerLink="/campaigns">{{ i18n.t('navCampaigns') }}</a></li>
              <li><a routerLink="/faq">{{ i18n.t('navFaq') }}</a></li>
              <li><a routerLink="/contact">{{ i18n.t('navContact') }}</a></li>
            </ul>
          </div>
          <div>
            <h3 class="footer-heading">{{ i18n.t('navDonorPortal') }}</h3>
            <ul class="footer-links">
              <li><a routerLink="/donor/login">{{ i18n.t('navDonorPortal') }}</a></li>
              <li><a routerLink="/admin/login">{{ i18n.t('navAdmin') }}</a></li>
            </ul>
          </div>
        </div>
        <div class="container footer-bottom">
          <span>© 2026 {{ i18n.t('brandName') }}</span>
          <span>Asia/Dhaka (UTC+6)</span>
        </div>
      </footer>

      <!-- Fixed Mobile Bottom Navigation (48px+ touch targets) -->
      <nav class="mobile-bottom-nav" aria-label="Quick bottom navigation">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
          <span class="nav-ic" aria-hidden="true">⌂</span>
          <span>{{ i18n.t('navHome') }}</span>
        </a>
        <a routerLink="/find-donors" routerLinkActive="active">
          <span class="nav-ic" aria-hidden="true">⌕</span>
          <span>{{ i18n.t('navFindDonors') }}</span>
        </a>
        <a routerLink="/request-blood" routerLinkActive="active" class="urgent-tab">
          <span class="nav-ic" aria-hidden="true">✚</span>
          <span>{{ i18n.t('navRequestBlood') }}</span>
        </a>
        <a routerLink="/register-donor" routerLinkActive="active">
          <span class="nav-ic" aria-hidden="true">✎</span>
          <span>{{ i18n.t('navRegister') }}</span>
        </a>
      </nav>
    </div>
  `,
  styles: [
    `
      .top-bar {
        background: #1A253A;
        color: #FFFFFF;
        font-size: 0.78rem;
        padding-block: 5px;
      }
      @media (min-width: 900px) {
        .top-bar {
          background: linear-gradient(90deg, #1A253A 0%, #1A253A 68%, #E11D38 68%, #E11D38 100%);
        }
      }
      .top-bar-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: nowrap;
      }
      .top-loc {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: #CBD5E1;
      }
      .top-loc-full {
        display: none;
      }
      .top-loc-short {
        display: inline;
      }
      .top-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .top-link {
        color: #E2E8F0;
        font-weight: 600;
        padding: 4px 6px;
        white-space: nowrap;
      }
      .lang-switch {
        min-height: 30px;
        padding: 2px 10px;
        border-radius: 7px;
        border: 1px solid rgba(255, 255, 255, 0.35);
        background: rgba(255, 255, 255, 0.12);
        color: #FFFFFF;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .site-header {
        position: sticky;
        top: 0;
        z-index: 40;
        background: rgba(255, 255, 255, 0.97);
        border-bottom: 1px solid var(--nbb-border);
        backdrop-filter: blur(8px);
      }
      .header-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 60px;
      }
      .logo-link {
        min-width: 0;
      }
      .header-emergency-btn {
        display: none;
      }
      @media (min-width: 640px) {
        .top-bar {
          font-size: 0.85rem;
          padding-block: 6px;
        }
        .top-loc-full {
          display: inline;
        }
        .top-loc-short {
          display: none;
        }
        .header-inner {
          min-height: 68px;
        }
      }
      .desktop-nav {
        display: none;
        align-items: center;
        gap: 18px;
        font-weight: 700;
        color: var(--nbb-navy);
        font-size: 0.95rem;
      }
      .desktop-nav a.active,
      .desktop-nav a:hover {
        color: var(--nbb-primary);
      }
      .header-cta {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .menu-toggle {
        min-width: 48px;
        min-height: 48px;
        border: 1px solid var(--nbb-border);
        background: #FFFFFF;
        border-radius: 10px;
        font-size: 1.25rem;
        cursor: pointer;
      }
      .mobile-drawer {
        display: flex;
        flex-direction: column;
        padding-bottom: 12px;
        border-top: 1px solid var(--nbb-border);
      }
      .mobile-drawer a {
        min-height: 48px;
        display: flex;
        align-items: center;
        font-weight: 700;
        color: var(--nbb-navy);
        border-bottom: 1px solid #F1F5F9;
      }
      .mobile-drawer a.drawer-urgent {
        color: var(--nbb-primary);
      }
      .site-footer {
        background: #0F1E38;
        color: #E2E8F0;
        padding-top: 44px;
        padding-bottom: 24px;
        margin-top: 40px;
      }
      .site-footer :global(.nbb-brand-name) {
        color: #FFFFFF;
      }
      .footer-grid {
        display: grid;
        gap: 24px;
        grid-template-columns: 1fr;
      }
      .footer-desc {
        color: #CBD5E1;
        margin-top: 12px;
        font-size: 0.925rem;
      }
      .footer-loc {
        color: #94A3B8;
        font-size: 0.875rem;
      }
      .footer-heading {
        color: #FFFFFF;
        font-size: 1rem;
        margin: 0 0 10px;
      }
      .footer-links {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      .footer-links a {
        display: inline-flex;
        align-items: center;
        min-height: 40px;
        color: #CBD5E1;
        font-size: 0.925rem;
      }
      .footer-links a:hover {
        color: #FFFFFF;
      }
      .footer-bottom {
        margin-top: 28px;
        padding-top: 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.14);
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        font-size: 0.85rem;
        color: #94A3B8;
      }
      .mobile-bottom-nav {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 50;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        background: #FFFFFF;
        border-top: 1px solid var(--nbb-border);
        box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.08);
        height: var(--nbb-bottom-nav-h);
      }
      .mobile-bottom-nav a {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 48px;
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--nbb-navy);
        gap: 2px;
      }
      .mobile-bottom-nav a.active {
        color: var(--nbb-primary);
      }
      .mobile-bottom-nav a.urgent-tab {
        color: var(--nbb-primary);
      }
      .nav-ic {
        font-size: 1.15rem;
        line-height: 1;
      }
      @media (min-width: 900px) {
        .desktop-nav {
          display: flex;
        }
        .header-emergency-btn {
          display: inline-flex;
        }
        .menu-toggle,
        .mobile-drawer,
        .mobile-bottom-nav {
          display: none;
        }
        .footer-grid {
          grid-template-columns: 2fr 1fr 1fr 1fr;
        }
      }
    `,
  ],
})
export class PublicLayoutComponent {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  readonly mobileMenuOpen = signal(false);
}
