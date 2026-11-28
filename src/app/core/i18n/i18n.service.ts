import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { LocaleCode } from '../models/api.models';
import { TRANSLATIONS } from './translations';

const STORAGE_KEY = 'nbb_locale';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  readonly locale = signal<LocaleCode>('bn');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'bn') {
        this.locale.set(saved);
      }
      this.document.documentElement.lang = this.locale();
    }
  }

  setLocale(next: LocaleCode): void {
    this.locale.set(next);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(STORAGE_KEY, next);
      this.document.documentElement.lang = next;
    }
  }

  toggleLocale(): void {
    this.setLocale(this.locale() === 'bn' ? 'en' : 'bn');
  }

  t(key: string): string {
    const loc = this.locale();
    return TRANSLATIONS[loc][key] ?? TRANSLATIONS['bn'][key] ?? key;
  }

  pick(bnText?: string | null, enText?: string | null): string {
    if (this.locale() === 'en') {
      return enText || bnText || '';
    }
    return bnText || enText || '';
  }
}
