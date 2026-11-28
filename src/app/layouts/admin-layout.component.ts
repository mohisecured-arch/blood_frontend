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
    <div class="admin-shell">
      <aside class="admin-sidebar" [class.open]="sidebarOpen()">
        <div class="sidebar-top">
          <a routerLink="/admin/dashboard" (click)="sidebarOpen.set(false)">
            <app-brand-logo [compact]="true" />
          </a>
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
        <header class="admin-topbar">
          <button
            type="button"
            class="btn btn-outline btn-sm menu-btn"
            (click)="sidebarOpen.set(!sidebarOpen())"
          >
            ☰ {{ i18n.locale() === 'bn' ? 'মেনু' : 'Menu' }}
          </button>
          <div class="topbar-right">
            <span class="user-badge">{{ auth.user()?.displayName }}</span>
            <button type="button" class="btn btn-outline btn-sm" (click)="i18n.toggleLocale()">
              {{ i18n.locale() === 'bn' ? 'English' : 'বাংলা' }}
            </button>
            <button type="button" class="btn btn-soft btn-sm" (click)="auth.logout('/admin/login')">
              {{ i18n.locale() === 'bn' ? 'লগআউট' : 'Logout' }}
            </button>
          </div>
        </header>
        <main class="admin-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      .admin-shell {
        display: flex;
        min-height: 100vh;
        background: var(--nbb-surface);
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
        padding-bottom: 16px;
        border-bottom: 1px solid var(--nbb-border);
        margin-bottom: 12px;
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
        display: flex;
        flex-direction: column;
      }
      .admin-topbar {
        background: #FFFFFF;
        border-bottom: 1px solid var(--nbb-border);
        padding: 10px 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .topbar-right {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
      }
      .user-badge {
        font-weight: 700;
        color: var(--nbb-navy);
        font-size: 0.9rem;
      }
      .admin-content {
        padding: 20px;
      }
      @media (min-width: 960px) {
        .admin-sidebar {
          display: block;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
        }
        .menu-btn {
          display: none;
        }
      }
    `,
  ],
})
export class AdminLayoutComponent {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  readonly sidebarOpen = signal(false);
}
