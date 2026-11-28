import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Globe, LogOut, LucideAngularModule, Menu, ShieldCheck, X } from 'lucide-angular';
import { I18nService } from '../core/i18n/i18n.service';
import { AuthService } from '../core/services/auth.service';
import { BrandLogoComponent } from '../shared/components/brand-logo.component';
import { ConfirmDialogComponent } from '../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    BrandLogoComponent,
    ConfirmDialogComponent,
    LucideAngularModule,
  ],
  template: `
    <div class="admin-outer">
      <!-- Slim Top Info Bar (matches Homepage visual style on Desktop) -->
      <div class="top-bar no-print">
        <div class="container top-bar-inner">
          <span class="top-loc">
            <span class="top-loc-full">📍 {{ i18n.t('topLocationBar') }}</span>
            <span class="top-loc-short">📍 {{ i18n.t('topLocationShort') }}</span>
          </span>
          <div class="top-actions">
            <button
              type="button"
              class="lang-switch"
              (click)="i18n.toggleLocale()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'"
            >
              <lucide-icon [img]="GlobeIcon" [size]="13" />
              <span>{{ i18n.locale() === 'bn' ? 'EN' : 'বাং' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Compact Responsive Authenticated Header -->
      <header class="site-header no-print">
        <div class="container header-inner">
          <div class="header-left">
            <a routerLink="/admin/dashboard" class="logo-link" aria-label="Nurnagar Blood Bank Admin">
              <app-brand-logo [compact]="true" />
            </a>
          </div>

          <nav class="desktop-nav" aria-label="Public quick links">
            <a routerLink="/">{{ i18n.t('navHome') }}</a>
            <a routerLink="/find-donors">{{ i18n.t('navFindDonors') }}</a>
            <a routerLink="/blood-requests">{{ i18n.t('navRequests') }}</a>
            <a routerLink="/track">{{ i18n.t('navTrackRequest') }}</a>
          </nav>

          <div class="header-cta">
            <div class="desktop-user-pill">
              <lucide-icon [img]="ShieldIcon" [size]="16" />
              <span>{{ auth.user()?.displayName }}</span>
            </div>
            <button
              type="button"
              class="icon-btn menu-btn"
              (click)="toggleSidebar()"
              [attr.aria-expanded]="sidebarOpen()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'মেনু খুলুন' : 'Toggle navigation menu'"
            >
              <lucide-icon [img]="sidebarOpen() ? CloseIcon : MenuIcon" [size]="22" />
            </button>
            <button
              type="button"
              class="logout-btn"
              (click)="logoutDialogOpen.set(true)"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'লগআউট' : 'Logout'"
            >
              <lucide-icon [img]="LogoutIcon" [size]="19" />
              <span class="logout-text">{{ i18n.locale() === 'bn' ? 'লগআউট' : 'Logout' }}</span>
            </button>
          </div>
        </div>
      </header>

      <div class="admin-shell">
        @if (sidebarOpen()) {
          <div class="drawer-backdrop no-print" (click)="closeSidebar()"></div>
        }

        <aside class="admin-sidebar no-print" [class.open]="sidebarOpen()">
          <div class="drawer-mobile-head">
            <div class="drawer-user-info">
              <div class="drawer-avatar">
                <lucide-icon [img]="ShieldIcon" [size]="18" />
              </div>
              <div class="drawer-user-meta">
                <div class="drawer-user-name">{{ auth.user()?.displayName || 'Admin' }}</div>
                <span class="drawer-role-pill">{{ auth.user()?.roles?.[0] || 'ADMIN' }}</span>
              </div>
            </div>
            <button
              type="button"
              class="icon-btn"
              (click)="closeSidebar()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'মেনু বন্ধ করুন' : 'Close menu'"
            >
              <lucide-icon [img]="CloseIcon" [size]="20" />
            </button>
          </div>

          <div class="sidebar-top">
            <strong>{{ i18n.locale() === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Portal' }}</strong>
          </div>

          <nav class="sidebar-nav" aria-label="Admin navigation">
            <a routerLink="/admin/dashboard" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard' }}
            </a>
            <a routerLink="/admin/donors/pending" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'অপেক্ষমাণ রক্তদাতা' : 'Pending Donors' }}
            </a>
            <a routerLink="/admin/donors" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'সকল রক্তদাতা' : 'All Donors' }}
            </a>
            <a routerLink="/admin/requests" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'রক্তের আবেদন' : 'Blood Requests' }}
            </a>
            <a routerLink="/admin/tracking" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.t('navTracking') }}
            </a>
            <a routerLink="/admin/donor-assignments" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.t('navAssignments') }}
            </a>
            <a routerLink="/admin/donations" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'রক্তদান ইতিহাস' : 'Donations' }}
            </a>
            <a routerLink="/admin/campaigns" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'ক্যাম্পেইন' : 'Campaigns' }}
            </a>
            <a routerLink="/admin/locations" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'এলাকা ব্যবস্থাপনা' : 'Locations' }}
            </a>
            <a routerLink="/admin/reports" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.t('navReports') }}
            </a>
            @if (auth.isSuperAdmin()) {
              <a routerLink="/admin/users" routerLinkActive="active" (click)="closeSidebar()">
                {{ i18n.locale() === 'bn' ? 'অ্যাডমিন ব্যবহারকারী' : 'Admin Users' }}
              </a>
            }
            <a routerLink="/admin/settings" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'সেটিংস ও কন্টেন্ট' : 'Settings & CMS' }}
            </a>
            <a routerLink="/admin/audit-logs" routerLinkActive="active" (click)="closeSidebar()">
              {{ i18n.locale() === 'bn' ? 'অডিট লগ' : 'Audit Logs' }}
            </a>
            <a routerLink="/" class="back-site" (click)="closeSidebar()">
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

      <app-confirm-dialog
        [open]="logoutDialogOpen()"
        [title]="i18n.locale() === 'bn' ? 'লগআউট নিশ্চিত করুন' : 'Confirm Logout'"
        [message]="i18n.locale() === 'bn' ? 'আপনি কি অ্যাডমিন পোর্টাল থেকে লগআউট করতে চান?' : 'Are you sure you want to log out of the Admin Portal?'"
        [confirmLabel]="i18n.locale() === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'"
        (confirmed)="confirmLogout()"
        (cancelled)="logoutDialogOpen.set(false)"
      />
    </div>
  `,
  styles: [
    `
      .admin-outer {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        background: var(--nbb-surface);
        overflow-x: clip;
      }
      .top-bar {
        background: #152B50;
        color: #FFFFFF;
        font-size: 0.78rem;
        padding-block: 5px;
      }
      @media (min-width: 960px) {
        .top-bar {
          background: linear-gradient(90deg, #152B50 0%, #152B50 68%, #D71936 68%, #D71936 100%);
          font-size: 0.85rem;
          padding-block: 6px;
        }
      }
      .top-bar-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .top-loc {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: #E2E8F0;
      }
      .top-loc-full { display: none; }
      .top-loc-short { display: inline; }
      @media (min-width: 640px) {
        .top-loc-full { display: inline; }
        .top-loc-short { display: none; }
      }
      .lang-switch {
        min-height: 28px;
        padding: 2px 10px;
        border-radius: 7px;
        border: 1px solid rgba(255, 255, 255, 0.35);
        background: rgba(255, 255, 255, 0.14);
        color: #FFFFFF;
        font-size: 0.76rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
      }
      .site-header {
        position: sticky;
        top: 0;
        z-index: 40;
        background: rgba(255, 255, 255, 0.98);
        border-bottom: 1px solid var(--nbb-border);
        backdrop-filter: blur(8px);
      }
      .header-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-height: 58px;
      }
      .header-left {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
        min-width: 0;
        overflow: hidden;
      }
      .logo-link {
        display: flex;
        align-items: center;
        min-width: 0;
        max-width: 100%;
      }
      .icon-btn {
        min-width: 38px;
        min-height: 38px;
        border-radius: 10px;
        border: 1px solid var(--nbb-border);
        background: #FFFFFF;
        color: #152B50;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
      }
      .desktop-nav {
        display: none;
        align-items: center;
        gap: 16px;
        font-weight: 700;
        color: #152B50;
        font-size: 0.92rem;
      }
      .desktop-nav a:hover { color: #D71936; }
      .header-cta {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .desktop-user-pill {
        display: none;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 999px;
        background: #F1F5F9;
        color: #152B50;
        font-size: 0.85rem;
        font-weight: 700;
      }
      .logout-btn {
        min-width: 42px;
        min-height: 42px;
        padding: 0 10px;
        border-radius: 10px;
        border: 1px solid #FECACA;
        background: #FCE8EC;
        color: #D71936;
        font-weight: 700;
        font-size: 0.86rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        cursor: pointer;
      }
      .logout-text { display: none; }
      @media (min-width: 640px) {
        .header-inner { min-height: 66px; }
        .desktop-user-pill { display: inline-flex; }
        .logout-text { display: inline; }
        .logout-btn { padding: 0 14px; }
      }
      .admin-shell {
        display: flex;
        flex: 1;
        min-height: 0;
      }
      .drawer-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.45);
        z-index: 55;
      }
      .admin-sidebar {
        width: min(290px, 84vw);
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
      .drawer-mobile-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 12px;
        margin-bottom: 12px;
        border-bottom: 1px solid var(--nbb-border);
      }
      .drawer-user-info {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .drawer-avatar {
        width: 38px;
        height: 38px;
        border-radius: 999px;
        background: #FCE8EC;
        color: #D71936;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .drawer-user-meta {
        min-width: 0;
      }
      .drawer-user-name {
        font-weight: 800;
        color: #152B50;
        font-size: 0.92rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .drawer-role-pill {
        display: inline-block;
        font-size: 0.7rem;
        font-weight: 800;
        background: #152B50;
        color: #FFFFFF;
        padding: 1px 7px;
        border-radius: 999px;
      }
      .sidebar-top {
        display: none;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--nbb-border);
        margin-bottom: 12px;
        color: #152B50;
      }
      .sidebar-nav {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .sidebar-nav a {
        min-height: 46px;
        display: flex;
        align-items: center;
        padding: 8px 12px;
        border-radius: 10px;
        font-weight: 700;
        color: #152B50;
        font-size: 0.92rem;
      }
      .sidebar-nav a.active {
        background: #FCE8EC;
        color: #D71936;
      }
      .sidebar-nav a.back-site {
        margin-top: 10px;
        border-top: 1px solid var(--nbb-border);
        padding-top: 14px;
        color: var(--nbb-text-muted);
      }
      .admin-main {
        flex: 1;
        min-width: 0;
      }
      .admin-content {
        padding: 16px;
      }
      @media (min-width: 960px) {
        .admin-content { padding: 22px; }
        .desktop-nav { display: flex; }
        .menu-btn,
        .drawer-mobile-head,
        .drawer-backdrop { display: none !important; }
        .sidebar-top { display: block; }
        .admin-sidebar {
          display: block;
          width: 256px;
          position: sticky;
          top: 66px;
          height: calc(100vh - 66px);
          overflow-y: auto;
        }
      }
    `,
  ],
})
export class AdminLayoutComponent {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);

  readonly MenuIcon = Menu;
  readonly CloseIcon = X;
  readonly LogoutIcon = LogOut;
  readonly GlobeIcon = Globe;
  readonly ShieldIcon = ShieldCheck;

  readonly sidebarOpen = signal(false);
  readonly logoutDialogOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarOpen.set(!this.sidebarOpen());
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  confirmLogout(): void {
    this.logoutDialogOpen.set(false);
    this.auth.logout('/admin/login');
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.sidebarOpen()) {
      this.sidebarOpen.set(false);
    }
  }
}
