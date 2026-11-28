import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, of, tap } from 'rxjs';
import { AuthResponse, AuthSessionUser, RoleName } from '../models/api.models';
import { ApiService } from './api.service';

const TOKEN_STORAGE_KEY = 'nbb_auth_session';

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user: AuthSessionUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly sessionSignal = signal<StoredSession | null>(null);

  readonly user = computed(() => this.sessionSignal()?.user ?? null);
  readonly accessToken = computed(() => this.sessionSignal()?.accessToken ?? null);
  readonly isAuthenticated = computed(() => Boolean(this.sessionSignal()?.accessToken));
  readonly isDonor = computed(() =>
    Boolean(this.sessionSignal()?.user.roles.includes('DONOR')),
  );
  readonly isAdmin = computed(() => {
    const roles = this.sessionSignal()?.user.roles ?? [];
    return roles.includes('ADMIN') || roles.includes('SUPER_ADMIN');
  });
  readonly isSuperAdmin = computed(() =>
    Boolean(this.sessionSignal()?.user.roles.includes('SUPER_ADMIN')),
  );

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const raw = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as StoredSession;
          if (parsed?.accessToken && parsed?.user) {
            this.sessionSignal.set(parsed);
          }
        } catch {
          sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      }
    }
  }

  private persistSession(res: AuthResponse): void {
    const next: StoredSession = {
      accessToken: res.accessToken,
      refreshToken: res.refreshToken,
      user: res.user,
    };
    this.sessionSignal.set(next);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(next));
    }
  }

  clearSession(): void {
    this.sessionSignal.set(null);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }

  updateSessionUser(patch: Partial<AuthSessionUser>): void {
    const cur = this.sessionSignal();
    if (!cur) return;
    const next: StoredSession = {
      ...cur,
      user: { ...cur.user, ...patch },
    };
    this.sessionSignal.set(next);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(next));
    }
  }

  hasAnyRole(roles: RoleName[]): boolean {
    const userRoles = this.sessionSignal()?.user.roles ?? [];
    return roles.some((r) => userRoles.includes(r));
  }

  requestOtp(
    phone: string,
    purpose: 'DONOR_LOGIN' | 'ACCOUNT_RECOVERY' = 'DONOR_LOGIN',
  ) {
    return this.api.post<{
      sent: boolean;
      expiresInSeconds: number;
      message: string;
      devOtpPreview?: string;
    }>('/auth/otp/request', { phone, purpose });
  }

  verifyOtp(
    phone: string,
    code: string,
    purpose: 'DONOR_LOGIN' | 'ACCOUNT_RECOVERY' = 'DONOR_LOGIN',
  ): Observable<AuthResponse> {
    return this.api
      .post<AuthResponse>('/auth/otp/verify', { phone, code, purpose })
      .pipe(tap((res) => this.persistSession(res)));
  }

  adminLogin(email: string, password: string): Observable<AuthResponse> {
    return this.api
      .post<AuthResponse>('/auth/admin/login', { email, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  donorLogin(identifier: string, password: string): Observable<AuthResponse> {
    return this.api
      .post<AuthResponse>('/auth/donor/login', { identifier, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ): Observable<{ changed: boolean; message: string }> {
    return this.api.post<{ changed: boolean; message: string }>(
      '/auth/change-password',
      { currentPassword, newPassword, confirmPassword },
    );
  }

  refresh(): Observable<AuthResponse | null> {
    const refreshToken = this.sessionSignal()?.refreshToken;
    return this.api
      .post<AuthResponse>('/auth/refresh', refreshToken ? { refreshToken } : {})
      .pipe(
        tap((res) => this.persistSession(res)),
        catchError(() => {
          this.clearSession();
          return of(null);
        }),
      );
  }

  logout(redirectTo = '/'): void {
    const refreshToken = this.sessionSignal()?.refreshToken;
    this.api
      .post('/auth/logout', refreshToken ? { refreshToken } : {})
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.clearSession();
        void this.router.navigateByUrl(redirectTo);
      });
  }
}
