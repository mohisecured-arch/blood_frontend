import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { I18nService } from './core/i18n/i18n.service';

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
