import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { App } from './app';
import { I18nService } from './core/i18n/i18n.service';
import { ApiService } from './core/services/api.service';
import { AuthService } from './core/services/auth.service';
import { AdminLayoutComponent } from './layouts/admin-layout.component';
import { DonorLayoutComponent } from './layouts/donor-layout.component';
import { DonorLoginComponent } from './features/donor/donor-login.component';
import { DonorAvatarComponent } from './shared/components/donor-avatar.component';
import { ConfirmDialogComponent } from './shared/components/confirm-dialog.component';
import { HomeComponent } from './features/public/home.component';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should default I18nService to Bangla and allow switching to English', () => {
    const i18n = TestBed.inject(I18nService);
    expect(i18n.locale()).toBe('bn');
    expect(i18n.t('brandName')).toBe('নুরনগর ব্লাড ব্যাংক');
    i18n.setLocale('en');
    expect(i18n.locale()).toBe('en');
    expect(i18n.t('brandName')).toBe('Nurnagar Blood Bank');
  });
});

describe('UI Components & Production Guardrails', () => {
  it('DonorAvatarComponent renders neutral SVG silhouette when src is null or fails to load', async () => {
    await TestBed.configureTestingModule({
      imports: [DonorAvatarComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(DonorAvatarComponent);
    fixture.componentRef.setInput('name', 'Rahim');
    fixture.componentRef.setInput('src', null);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('svg.nbb-avatar-fallback')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('img.nbb-avatar-img')).toBeNull();

    fixture.componentRef.setInput('src', 'https://example.com/broken.jpg');
    fixture.detectChanges();
    const img: HTMLImageElement | null = fixture.nativeElement.querySelector('img.nbb-avatar-img');
    expect(img).toBeTruthy();
    img?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('svg.nbb-avatar-fallback')).toBeTruthy();
  });

  it('ConfirmDialogComponent emits confirmed when confirm button is clicked', async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    const cmp = fixture.componentInstance;
    cmp.open = true;
    cmp.title = 'Log out';
    cmp.message = 'Are you sure?';
    let confirmed = false;
    cmp.confirmed.subscribe(() => {
      confirmed = true;
    });
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.dlg-actions button');
    expect(buttons.length).toBe(2);
    (buttons[1] as HTMLButtonElement).click();
    expect(confirmed).toBe(true);
  });

  it('HomeComponent removes "All Bangladesh" and Demo labels and places Search Donor button after Upazila', async () => {
    const apiStub = {
      get: (path: string) => {
        if (path === '/public/home') {
          return of({
            statistics: { approvedDonors: 0, availableDonors: 0, completedDonations: 0, urgentActiveRequests: 0 },
            featuredCampaigns: [],
            urgentRequests: [],
            bloodGroups: [],
          });
        }
        return of([]);
      },
      getPaged: () => of({ items: [], meta: {} }),
    };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), { provide: ApiService, useValue: apiStub }],
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const mainText = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(mainText).not.toContain('[Demo]');

    const searchCard = fixture.nativeElement.querySelector('.hero-search-card form.quick-form');
    expect(searchCard).toBeTruthy();
    const searchText = searchCard.textContent || '';
    expect(searchText).not.toContain('All Bangladesh');
    expect(searchText).not.toContain('সমগ্র বাংলাদেশ');

    const children = Array.from(searchCard.children) as HTMLElement[];
    const bgIndex = children.findIndex((el) => el.classList.contains('bg-select-group'));
    const locIndex = children.findIndex((el) => el.classList.contains('hero-loc-wrap'));
    const btnIndex = children.findIndex((el) => el.classList.contains('hero-search-btn'));
    expect(bgIndex).toBeGreaterThanOrEqual(0);
    expect(locIndex).toBeGreaterThan(bgIndex);
    expect(btnIndex).toBeGreaterThan(locIndex);
  });

  it('AdminLayoutComponent toggles mobile drawer, displays user/role, closes on nav click, and confirms logout', async () => {
    let loggedOutRedirect: string | undefined;
    const authStub = {
      user: signal({ id: 'u1', displayName: 'Nurnagar Admin', roles: ['SUPER_ADMIN'] }),
      isSuperAdmin: () => true,
      logout: (redirect: string) => {
        loggedOutRedirect = redirect;
      },
    };

    await TestBed.configureTestingModule({
      imports: [AdminLayoutComponent],
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: AuthService, useValue: authStub },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AdminLayoutComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const menuBtn = el.querySelector('button.menu-btn') as HTMLButtonElement;
    const logoutBtn = el.querySelector('button.logout-btn') as HTMLButtonElement;
    expect(menuBtn).toBeTruthy();
    expect(logoutBtn).toBeTruthy();

    menuBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.sidebarOpen()).toBe(true);
    expect(el.querySelector('.drawer-mobile-head')?.textContent).toContain('Nurnagar Admin');
    expect(el.querySelector('.drawer-mobile-head')?.textContent).toContain('SUPER_ADMIN');

    (el.querySelector('.sidebar-nav a') as HTMLAnchorElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.sidebarOpen()).toBe(false);

    logoutBtn.click();
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeTruthy();
    const dlgBtns = el.querySelectorAll('.dlg-actions button');
    (dlgBtns[1] as HTMLButtonElement).click();
    expect(loggedOutRedirect).toBe('/admin/login');
  });

  it('DonorLayoutComponent toggles mobile drawer, displays user/role, and confirms logout', async () => {
    let loggedOutRedirect: string | undefined;
    const authStub = {
      user: signal({ id: 'u2', displayName: 'Karim Donor', roles: ['DONOR'] }),
      isSuperAdmin: () => false,
      logout: (redirect: string) => {
        loggedOutRedirect = redirect;
      },
    };

    await TestBed.configureTestingModule({
      imports: [DonorLayoutComponent],
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: AuthService, useValue: authStub },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(DonorLayoutComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const menuBtn = el.querySelector('button.menu-btn') as HTMLButtonElement;
    menuBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.drawerOpen()).toBe(true);
    expect(el.querySelector('.mobile-drawer')?.textContent).toContain('Karim Donor');
    expect(el.querySelector('.mobile-drawer')?.textContent).toContain('DONOR');

    (el.querySelector('.drawer-nav a') as HTMLAnchorElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.drawerOpen()).toBe(false);

    (el.querySelector('button.logout-btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    const dlgBtns = el.querySelectorAll('.dlg-actions button');
    (dlgBtns[1] as HTMLButtonElement).click();
    expect(loggedOutRedirect).toBe('/donor/login');
  });

  it('DonorLoginComponent renders email/mobile + password fields without OTP inputs', async () => {
    const authStub = {
      donorLogin: () => of({ accessToken: 't', refreshToken: 'r', expiresIn: '15m', user: {} }),
    };
    await TestBed.configureTestingModule({
      imports: [DonorLoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authStub }],
    }).compileComponents();

    const fixture = TestBed.createComponent(DonorLoginComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('#dl-id')).toBeTruthy();
    expect(el.querySelector('#dl-pass')).toBeTruthy();
    expect(el.querySelector('#dl-code')).toBeNull();
  });
});
