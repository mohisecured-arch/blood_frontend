import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Globe, LogOut, LucideAngularModule, Menu, User, X } from 'lucide-angular';
import { I18nService } from '../core/i18n/i18n.service';
import { AuthService } from '../core/services/auth.service';
import { BrandLogoComponent } from '../shared/components/brand-logo.component';
import { ConfirmDialogComponent } from '../shared/components/confirm-dialog.component';
import { DonorAvatarComponent } from '../shared/components/donor-avatar.component';

@Component({
  selector: 'app-donor-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    BrandLogoComponent,
    ConfirmDialogComponent,
    DonorAvatarComponent,
    LucideAngularModule,
  ],
  template: `
    <div class="portal-shell">
      <header class="portal-header no-print">
        <div class="container portal-header-inner">
          <div class="header-left">
            <a routerLink="/donor/dashboard" class="logo-link" aria-label="Nurnagar Blood Bank Donor Portal">
              <app-brand-logo [compact]="true" />
            </a>
          </div>

          <div class="portal-actions">
            <div class="desktop-user-pill">
              <lucide-icon [img]="UserIcon" [size]="15" />
              <span>{{ auth.user()?.displayName }}</span>
            </div>

            <button
              type="button"
              class="icon-btn lang-btn"
              (click)="i18n.toggleLocale()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'"
            >
              <lucide-icon [img]="GlobeIcon" [size]="16" />
              <span>{{ i18n.locale() === 'bn' ? 'EN' : 'বাং' }}</span>
            </button>

            <button
              type="button"
              class="icon-btn menu-btn"
              (click)="toggleDrawer()"
              [attr.aria-expanded]="drawerOpen()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'মেনু খুলুন' : 'Toggle navigation menu'"
            >
              <lucide-icon [img]="drawerOpen() ? CloseIcon : MenuIcon" [size]="22" />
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

      <!-- Mobile Navigation Drawer -->
      @if (drawerOpen()) {
        <div class="drawer-backdrop no-print" (click)="closeDrawer()"></div>
        <aside class="mobile-drawer no-print" aria-label="Mobile donor navigation">
          <div class="drawer-head">
            <div class="drawer-user">
              <app-donor-avatar
                [src]="auth.user()?.photoUrl"
                [name]="auth.user()?.displayName || 'Donor'"
                [size]="38"
              />
              <div class="drawer-user-meta">
                <div class="drawer-user-name">{{ auth.user()?.displayName || 'Donor' }}</div>
                <span class="drawer-role-pill">{{ auth.user()?.roles?.[0] || 'DONOR' }}</span>
              </div>
            </div>
            <button
              type="button"
              class="icon-btn"
              (click)="closeDrawer()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'মেনু বন্ধ করুন' : 'Close menu'"
            >
              <lucide-icon [img]="CloseIcon" [size]="20" />
            </button>
          </div>

          <nav class="drawer-nav">
            <a routerLink="/donor/dashboard" routerLinkActive="active" (click)="closeDrawer()">
              {{ i18n.locale() === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard' }}
            </a>
            <a routerLink="/donor/assigned-requests" routerLinkActive="active" (click)="closeDrawer()">
              {{ i18n.t('navAssignedRequests') }}
            </a>
            <a routerLink="/donor/profile" routerLinkActive="active" (click)="closeDrawer()">
              {{ i18n.locale() === 'bn' ? 'প্রোফাইল ও পাসওয়ার্ড' : 'Profile & Security' }}
            </a>
            <a routerLink="/donor/availability" routerLinkActive="active" (click)="closeDrawer()">
              {{ i18n.locale() === 'bn' ? 'প্রস্তুতি ও সময়সূচি' : 'Availability & Schedule' }}
            </a>
            <a routerLink="/donor/donation-history" routerLinkActive="active" (click)="closeDrawer()">
              {{ i18n.t('navDonationHistory') }}
            </a>
            <a routerLink="/donor/recipients" routerLinkActive="active" (click)="closeDrawer()">
              {{ i18n.t('navRecipients') }}
            </a>
            <a routerLink="/donor/notifications" routerLinkActive="active" (click)="closeDrawer()">
              {{ i18n.locale() === 'bn' ? 'বিজ্ঞপ্তি' : 'Notifications' }}
            </a>
            <a routerLink="/" class="back-site" (click)="closeDrawer()">
              ← {{ i18n.locale() === 'bn' ? 'মূল ওয়েবসাইট' : 'Public Website' }}
            </a>
          </nav>
        </aside>
      }

      <div class="container portal-body">
        <!-- Desktop Tabs Navigation -->
        <nav class="portal-tabs no-print" aria-label="Donor portal navigation">
          <a routerLink="/donor/dashboard" routerLinkActive="active">
            {{ i18n.locale() === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard' }}
          </a>
          <a routerLink="/donor/assigned-requests" routerLinkActive="active">
            {{ i18n.t('navAssignedRequests') }}
          </a>
          <a routerLink="/donor/profile" routerLinkActive="active">
            {{ i18n.locale() === 'bn' ? 'প্রোফাইল ও পাসওয়ার্ড' : 'Profile & Security' }}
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

      <app-confirm-dialog
        [open]="logoutDialogOpen()"
        [title]="i18n.locale() === 'bn' ? 'লগআউট নিশ্চিত করুন' : 'Confirm Logout'"
        [message]="i18n.locale() === 'bn' ? 'আপনি কি ডোনার পোর্টাল থেকে লগআউট করতে চান?' : 'Are you sure you want to log out of your Donor Portal?'"
        [confirmLabel]="i18n.locale() === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'"
        (confirmed)="confirmLogout()"
        (cancelled)="logoutDialogOpen.set(false)"
      />
    </div>
  `,
  styles: [
    `
      .portal-shell {
        min-height: 100vh;
        background: var(--nbb-surface);
        overflow-x: clip;
      }
      .portal-header {
        position: sticky;
        top: 0;
        z-index: 40;
        background: #FFFFFF;
        border-bottom: 1px solid var(--nbb-border);
      }
      .portal-header-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 58px;
        gap: 8px;
      }
      .header-left {
        display: flex;
        align-items: center;
        gap: 6px;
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
      .portal-actions {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }
      .icon-btn {
        min-width: 36px;
        min-height: 36px;
        border-radius: 9px;
        border: 1px solid var(--nbb-border);
        background: #FFFFFF;
        color: #152B50;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        cursor: pointer;
        padding: 0 7px;
      }
      .lang-btn {
        font-size: 0.72rem;
        font-weight: 700;
        padding: 0 6px;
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
        min-width: 40px;
        min-height: 40px;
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
        .portal-header-inner { min-height: 64px; }
        .desktop-user-pill { display: inline-flex; }
        .logout-text { display: inline; }
        .logout-btn { padding: 0 14px; }
      }
      .drawer-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.45);
        z-index: 55;
      }
      .mobile-drawer {
        position: fixed;
        inset: 0 auto 0 0;
        width: min(290px, 84vw);
        background: #FFFFFF;
        padding: 16px;
        z-index: 60;
        overflow-y: auto;
        box-shadow: var(--nbb-shadow-md);
      }
      .drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 12px;
        margin-bottom: 12px;
        border-bottom: 1px solid var(--nbb-border);
      }
      .drawer-user {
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
      .drawer-nav {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .drawer-nav a {
        min-height: 46px;
        display: flex;
        align-items: center;
        padding: 8px 12px;
        border-radius: 10px;
        font-weight: 700;
        color: #152B50;
      }
      .drawer-nav a.active {
        background: #FCE8EC;
        color: #D71936;
      }
      .drawer-nav a.back-site {
        margin-top: 10px;
        border-top: 1px solid var(--nbb-border);
        padding-top: 14px;
        color: var(--nbb-text-muted);
      }
      .portal-body {
        padding-block: 18px;
      }
      .portal-tabs {
        display: none;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
        margin-bottom: 16px;
      }
      .portal-tabs a {
        min-height: 44px;
        display: inline-flex;
        align-items: center;
        padding: 8px 14px;
        border-radius: 10px;
        background: #FFFFFF;
        border: 1px solid var(--nbb-border);
        font-weight: 700;
        white-space: nowrap;
        color: #152B50;
      }
      .portal-tabs a.active {
        background: #D71936;
        border-color: #D71936;
        color: #FFFFFF;
      }
      @media (min-width: 960px) {
        .menu-btn,
        .drawer-backdrop,
        .mobile-drawer { display: none !important; }
        .portal-tabs { display: flex; }
      }
    `,
  ],
})
export class DonorLayoutComponent {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);

  readonly MenuIcon = Menu;
  readonly CloseIcon = X;
  readonly LogoutIcon = LogOut;
  readonly GlobeIcon = Globe;
  readonly UserIcon = User;

  readonly drawerOpen = signal(false);
  readonly logoutDialogOpen = signal(false);

  toggleDrawer(): void {
    this.drawerOpen.set(!this.drawerOpen());
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  confirmLogout(): void {
    this.logoutDialogOpen.set(false);
    this.auth.logout('/donor/login');
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.drawerOpen()) {
      this.drawerOpen.set(false);
    }
  }
}
