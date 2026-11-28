import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { I18nService } from '../core/i18n/i18n.service';
import { AuthService } from '../core/services/auth.service';
import { BrandLogoComponent } from '../shared/components/brand-logo.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandLogoComponent],
  template: `
    <div class="admin-outer">
      <!-- Top Bar matching Homepage -->
      <div class="top-bar">
        <div class="container top-bar-inner">
          <span class="top-loc top-loc-full">{{ i18n.t('topLocationBar') }}</span>
          <span class="top-loc top-loc-short">{{ i18n.t('topLocationShort') }}</span>
          <div class="top-actions">
            <a routerLink="/donor/login" class="top-link">{{ i18n.t('navDonorPortal') }}</a>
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

      <!-- Sticky Header matching Homepage -->
      <header class="site-header">
        <div class="container header-inner">
          <a routerLink="/" class="logo-link" aria-label="Nurnagar Blood Bank Home">
            <app-brand-logo />
          </a>

          <nav class="desktop-nav" aria-label="Primary navigation">
            <a routerLink="/">{{ i18n.t('navHome') }}</a>
            <a routerLink="/find-donors">{{ i18n.t('navFindDonors') }}</a>
            <a routerLink="/blood-requests">{{ i18n.t('navRequests') }}</a>
            <a routerLink="/track">{{ i18n.t('navTrackRequest') }}</a>
            <a routerLink="/register-donor">{{ i18n.t('navRegister') }}</a>
            <a routerLink="/campaigns">{{ i18n.t('navCampaigns') }}</a>
            <a routerLink="/about">{{ i18n.t('navAbout') }}</a>
          </nav>

          <div class="header-cta">
            <span class="user-badge">{{ auth.user()?.displayName }}</span>
            <button type="button" class="btn btn-soft btn-sm" (click)="auth.logout('/admin/login')">
              {{ i18n.locale() === 'bn' ? 'লগআউট' : 'Logout' }}
            </button>
            <button
              type="button"
              class="btn btn-outline btn-sm menu-btn"
              (click)="sidebarOpen.set(!sidebarOpen())"
            >
              ☰ {{ i18n.locale() === 'bn' ? 'অ্যাডমিন মেনু' : 'Menu' }}
            </button>
          </div>
        </div>
      </header>

      <div class="admin-shell">
        <aside class="admin-sidebar" [class.open]="sidebarOpen()">
          <div class="sidebar-top">
            <strong>{{ i18n.locale() === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Portal' }}</strong>
          </div>
          <nav class="sidebar-nav" aria-label="Admin navigation">
            <a routerLink="/admin/dashboard" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard' }}
            </a>
            <a routerLink="/admin/donors/pending" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'অপেক্ষমাণ রক্তদাতা' : 'Pending Donors' }}
            </a>
            <a routerLink="/admin/donors" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'সকল রক্তদাতা' : 'All Donors' }}
            </a>
            <a routerLink="/admin/requests" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'রক্তের আবেদন' : 'Blood Requests' }}
            </a>
            <a routerLink="/admin/tracking" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.t('navTracking') }}
            </a>
            <a routerLink="/admin/donor-assignments" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.t('navAssignments') }}
            </a>
            <a routerLink="/admin/donations" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'রক্তদান ইতিহাস' : 'Donations' }}
            </a>
            <a routerLink="/admin/campaigns" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'ক্যাম্পেইন' : 'Campaigns' }}
            </a>
            <a routerLink="/admin/locations" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'এলাকা ব্যবস্থাপনা' : 'Locations' }}
            </a>
            <a routerLink="/admin/reports" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'রিপোর্ট ও পরিসংখ্যান' : 'Reports' }}
            </a>
            @if (auth.isSuperAdmin()) {
              <a routerLink="/admin/users" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                {{ i18n.locale() === 'bn' ? 'অ্যাডমিন ব্যবহারকারী' : 'Admin Users' }}
              </a>
            }
            <a routerLink="/admin/settings" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'সেটিংস ও কন্টেন্ট' : 'Settings & CMS' }}
            </a>
            <a routerLink="/admin/audit-logs" routerLinkActive="active" (click)="sidebarOpen.set(false)">
              {{ i18n.locale() === 'bn' ? 'অডিট লগ' : 'Audit Logs' }}
            </a>
            <a routerLink="/" class="back-site">
              ← {{ i18n.locale() === 'bn' ? 'মূল ওয়েবসাইট' : 'Public Site' }}
            </a>
          </nav>
        </aside>

        <div class="admin-main">
          <main class="admin-content">
            <router-outlet />
          </main>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .admin-outer {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        background: var(--nbb-surface);
      }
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
      .top-loc-full { display: none; }
      .top-loc-short { display: inline; }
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
      .logo-link { min-width: 0; }
      @media (min-width: 640px) {
        .top-bar { font-size: 0.85rem; padding-block: 6px; }
        .top-loc-full { display: inline; }
        .top-loc-short { display: none; }
        .header-inner { min-height: 68px; }
      }
      .desktop-nav {
        display: none;
        align-items: center;
        gap: 16px;
        font-weight: 700;
        color: var(--nbb-navy);
        font-size: 0.92rem;
      }
      .desktop-nav a:hover { color: var(--nbb-primary); }
      .header-cta {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .user-badge {
        font-weight: 700;
        color: var(--nbb-navy);
        font-size: 0.88rem;
        display: none;
      }
      @media (min-width: 640px) {
        .user-badge { display: inline; }
      }
      .admin-shell {
        display: flex;
        flex: 1;
        min-height: 0;
      }
      .admin-sidebar {
        width: 260px;
        background: #FFFFFF;
        border-right: 1px solid var(--nbb-border);
        padding: 16px;
        flex-shrink: 0;
        display: none;
      }
      .admin-sidebar.open {
        display: block;
        position: fixed;
        inset: 0 auto 0 0;
        z-index: 60;
        overflow-y: auto;
        box-shadow: var(--nbb-shadow-md);
      }
      .sidebar-top {
        padding-bottom: 12px;
        border-bottom: 1px solid var(--nbb-border);
        margin-bottom: 12px;
        color: var(--nbb-navy);
      }
      .sidebar-nav {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .sidebar-nav a {
        min-height: 44px;
        display: flex;
        align-items: center;
        padding: 8px 12px;
        border-radius: 10px;
        font-weight: 700;
        color: var(--nbb-navy);
        font-size: 0.925rem;
      }
      .sidebar-nav a.active {
        background: var(--nbb-primary-soft);
        color: var(--nbb-primary);
      }
      .sidebar-nav a.back-site {
        margin-top: 12px;
        border-top: 1px solid var(--nbb-border);
        padding-top: 14px;
        color: var(--nbb-text-muted);
      }
      .admin-main {
        flex: 1;
        min-width: 0;
      }
      .admin-content {
        padding: 20px;
      }
      @media (min-width: 960px) {
        .desktop-nav { display: flex; }
        .admin-sidebar {
          display: block;
          position: sticky;
          top: 68px;
          height: calc(100vh - 68px);
          overflow-y: auto;
        }
        .menu-btn { display: none; }
      }
    `,
  ],
})
export class AdminLayoutComponent {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  readonly sidebarOpen = signal(false);
}
