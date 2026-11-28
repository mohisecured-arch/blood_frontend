import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { HomePayload } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import {
  LocationCascadeComponent,
  LocationSelection,
} from '../../shared/components/location-cascade.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    LocationCascadeComponent,
    StatusBadgeComponent,
    StateFeedbackComponent,
    DhakaDatePipe,
  ],
  template: `
    <!-- 1. Hero Banner -->
    <section class="hero-section">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="hero-pill">{{ i18n.t('heroBadge') }}</span>
          <h1 class="hero-title">{{ i18n.t('heroTitle') }}</h1>
          <p class="hero-subtitle">{{ i18n.t('heroSubtitle') }}</p>
          <div class="hero-actions">
            <a routerLink="/find-donors" class="btn btn-primary">
              {{ i18n.t('ctaFindDonor') }}
            </a>
            <a routerLink="/request-blood" class="btn btn-navy">
              {{ i18n.t('ctaRequestBlood') }}
            </a>
          </div>
        </div>

        <div class="hero-visual card">
          <img
            src="/images/hero-donation.jpg"
            width="640"
            height="360"
            alt="স্বেচ্ছাসেবী রক্তদাতা ও স্বাস্থ্যকর্মী"
            class="hero-img"
            loading="eager"
          />
        </div>
      </div>
    </section>

    <!-- 2. Quick Donor Search -->
    <section class="section" aria-labelledby="quick-search-heading">
      <div class="container">
        <div class="card search-card">
          <h2 id="quick-search-heading" class="section-title">
            {{ i18n.t('quickSearchTitle') }}
          </h2>
          <p class="section-subtitle">{{ i18n.t('quickSearchSubtitle') }}</p>

          <form class="quick-form" (ngSubmit)="submitQuickSearch()">
            <div class="form-group">
              <label class="form-label" for="home-bg">{{ i18n.t('bloodGroup') }}</label>
              <select id="home-bg" class="form-control" [(ngModel)]="selectedBloodGroupId" name="bloodGroupId">
                <option value="">{{ i18n.t('selectBloodGroup') }}</option>
                @for (bg of data()?.bloodGroups ?? []; track bg.id) {
                  <option [value]="bg.id">{{ bg.code }} — {{ i18n.pick(bg.nameBn, bg.nameEn) }}</option>
                }
              </select>
            </div>

            <app-location-cascade
              idPrefix="home-loc"
              [allowAllBangladesh]="true"
              [defaultToShyamnagar]="true"
              (selectionChange)="onLocationChange($event)"
            />

            <button type="submit" class="btn btn-primary search-submit">
              {{ i18n.t('searchNow') }}
            </button>
          </form>
        </div>
      </div>
    </section>

    <!-- 3. Real Database Statistics -->
    <section class="section section-muted" aria-labelledby="stats-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 id="stats-heading" class="section-title">
              {{ i18n.locale() === 'bn' ? 'প্ল্যাটফর্মের প্রকৃত পরিসংখ্যান' : 'Live Platform Statistics' }}
            </h2>
            <p class="section-subtitle">
              {{ i18n.locale() === 'bn' ? 'সরাসরি ডাটাবেজ থেকে প্রাপ্ত তথ্য' : 'Computed directly from verified database records' }}
            </p>
          </div>
          @if (data()?.statistics?.isDemoEnvironment) {
            <span class="pill pill-warning">{{ i18n.t('demoDataBadge') }}</span>
          }
        </div>

        @if (loading() || error()) {
          <app-state-feedback [loading]="loading()" [error]="error()" (retry)="loadHome()" />
        } @else if (data(); as home) {
          <div class="grid grid-4">
            <div class="card stat-card">
              <span class="stat-value">{{ home.statistics.approvedDonors }}</span>
              <span class="stat-label">{{ i18n.t('statsApprovedDonors') }}</span>
            </div>
            <div class="card stat-card">
              <span class="stat-value success">{{ home.statistics.availableDonors }}</span>
              <span class="stat-label">{{ i18n.t('statsAvailableDonors') }}</span>
            </div>
            <div class="card stat-card">
              <span class="stat-value">{{ home.statistics.totalDonations }}</span>
              <span class="stat-label">{{ i18n.t('statsTotalDonations') }}</span>
            </div>
            <div class="card stat-card">
              <span class="stat-value primary">{{ home.statistics.activeRequests }}</span>
              <span class="stat-label">{{ i18n.t('statsActiveRequests') }}</span>
            </div>
          </div>
        }
      </div>
    </section>

    <!-- 4. Urgent Blood Requests -->
    <section class="section" aria-labelledby="urgent-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 id="urgent-heading" class="section-title">{{ i18n.t('urgentRequestsTitle') }}</h2>
            <p class="section-subtitle">{{ i18n.t('urgentRequestsSubtitle') }}</p>
          </div>
          <a routerLink="/blood-requests" class="btn btn-outline btn-sm">
            {{ i18n.t('viewAllRequests') }}
          </a>
        </div>

        @if (data()?.urgentRequests?.length) {
          <div class="grid grid-3">
            @for (req of data()!.urgentRequests; track req.id) {
              <article class="card req-card">
                <div class="req-top">
                  <span class="blood-badge">{{ req.bloodGroup.code }}</span>
                  <div class="req-badges">
                    <app-status-badge [status]="req.urgencyLevel" />
                    <span class="req-num">{{ req.requestNumber }}</span>
                  </div>
                </div>
                <h3 class="req-hospital">{{ req.hospitalName }}</h3>
                <p class="req-meta">
                  {{ i18n.pick(req.location.upazila.nameBn, req.location.upazila.nameEn) }},
                  {{ i18n.pick(req.location.district.nameBn, req.location.district.nameEn) }}
                </p>
                <p class="req-meta">
                  {{ i18n.locale() === 'bn' ? 'প্রয়োজন:' : 'Needed:' }}
                  {{ req.unitsNeeded }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }} ·
                  {{ req.requiredAt | dhakaDate }}
                </p>
                <a [routerLink]="['/blood-requests', req.id]" class="btn btn-soft btn-sm req-btn">
                  {{ i18n.locale() === 'bn' ? 'বিস্তারিত ও যোগাযোগ' : 'View & Help' }}
                </a>
              </article>
            }
          </div>
        } @else if (!loading()) {
          <div class="card">
            <p class="section-subtitle">{{ i18n.t('noUrgentRequests') }}</p>
          </div>
        }
      </div>
    </section>

    <!-- 5. About Nurnagar Blood Bank -->
    @if (data()?.content?.about; as about) {
      <section class="section section-muted" aria-labelledby="about-heading">
        <div class="container grid grid-2">
          <div>
            <h2 id="about-heading" class="section-title">
              {{ i18n.pick(about.titleBn, about.titleEn) }}
            </h2>
            <p class="about-body">{{ i18n.pick(about.bodyBn, about.bodyEn) }}</p>
            <a routerLink="/about" class="btn btn-outline btn-sm">
              {{ i18n.t('navAbout') }} →
            </a>
          </div>
          <div class="card section-pink">
            <img
              src="/images/donor-community.jpg"
              width="480"
              height="300"
              alt="নুরনগর ব্লাড ব্যাংক স্বেচ্ছাসেবী রক্তদাতা দল"
              class="section-img"
              loading="lazy"
            />
            <h3 class="section-title">{{ i18n.t('becomeDonorTitle') }}</h3>
            <p class="about-body">{{ i18n.t('becomeDonorBody') }}</p>
            <a routerLink="/register-donor" class="btn btn-primary">
              {{ i18n.t('becomeDonorBtn') }}
            </a>
          </div>
        </div>
      </section>
    }

    <!-- 6. Blood Donation Information -->
    <section class="section" aria-labelledby="guide-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 id="guide-heading" class="section-title">
              {{ i18n.locale() === 'bn' ? 'রক্তদানের প্রাথমিক যোগ্যতা ও তথ্য' : 'Blood Donation Eligibility & Facts' }}
            </h2>
          </div>
          <a routerLink="/blood-donation-guide" class="btn btn-outline btn-sm">
            {{ i18n.t('navGuide') }}
          </a>
        </div>
        <div class="grid grid-4">
          <div class="card info-tile">
            <strong>{{ i18n.locale() === 'bn' ? '১৮ – ৬০ বছর' : '18 – 60 Years' }}</strong>
            <span>{{ i18n.locale() === 'bn' ? 'বয়সসীমা' : 'Eligible Age' }}</span>
          </div>
          <div class="card info-tile">
            <strong>{{ i18n.locale() === 'bn' ? 'ন্যূনতম ৫০ কেজি' : 'Min 50 kg' }}</strong>
            <span>{{ i18n.locale() === 'bn' ? 'শারীরিক ওজন' : 'Body Weight' }}</span>
          </div>
          <div class="card info-tile">
            <strong>{{ i18n.locale() === 'bn' ? 'প্রতি ১২০ দিন' : 'Every 120 Days' }}</strong>
            <span>{{ i18n.locale() === 'bn' ? 'নিরাপদ বিরতি' : 'Donation Interval' }}</span>
          </div>
          <div class="card info-tile">
            <strong>{{ i18n.locale() === 'bn' ? '৩৫০–৪৫০ মি.লি.' : '350–450 ml' }}</strong>
            <span>{{ i18n.locale() === 'bn' ? 'রক্তের পরিমাণ' : 'Single Donation' }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Campaigns -->
    @if (data()?.campaigns?.length) {
      <section class="section section-muted" aria-labelledby="campaigns-heading">
        <div class="container">
          <div class="section-header">
            <h2 id="campaigns-heading" class="section-title">{{ i18n.t('navCampaigns') }}</h2>
            <a routerLink="/campaigns" class="btn btn-outline btn-sm">
              {{ i18n.locale() === 'bn' ? 'সব ক্যাম্পেইন' : 'All Campaigns' }}
            </a>
          </div>
          <div class="grid grid-3">
            @for (camp of data()!.campaigns; track camp.id) {
              <article class="card">
                <img
                  [src]="camp.imageUrl || '/images/campaign-rural-camp.jpg'"
                  width="480"
                  height="270"
                  [alt]="i18n.pick(camp.titleBn, camp.titleEn)"
                  class="camp-img"
                  loading="lazy"
                />
                <span class="pill pill-navy">{{ camp.status }}</span>
                <h3 class="camp-title">{{ i18n.pick(camp.titleBn, camp.titleEn) }}</h3>
                <p class="section-subtitle">{{ i18n.pick(camp.summaryBn, camp.summaryEn) }}</p>
                <p class="camp-meta">
                  📍 {{ i18n.pick(camp.locationTextBn, camp.locationTextEn) }}<br>
                  🗓 {{ camp.startsAt | dhakaDate:'date' }}
                </p>
              </article>
            }
          </div>
        </div>
      </section>
    }

    <!-- 8. FAQ Preview -->
    @if (data()?.faqs?.length) {
      <section class="section" aria-labelledby="faq-heading">
        <div class="container">
          <div class="section-header">
            <h2 id="faq-heading" class="section-title">{{ i18n.t('navFaq') }}</h2>
            <a routerLink="/faq" class="btn btn-outline btn-sm">
              {{ i18n.locale() === 'bn' ? 'সব প্রশ্ন দেখুন' : 'View All FAQs' }}
            </a>
          </div>
          <div class="faq-list">
            @for (faq of data()!.faqs.slice(0, 5); track faq.id; let idx = $index) {
              <div class="card faq-item">
                <button
                  type="button"
                  class="faq-trigger"
                  [attr.aria-expanded]="openFaqIdx() === idx"
                  (click)="openFaqIdx.set(openFaqIdx() === idx ? null : idx)"
                >
                  <span>{{ i18n.pick(faq.questionBn, faq.questionEn) }}</span>
                  <span>{{ openFaqIdx() === idx ? '−' : '+' }}</span>
                </button>
                @if (openFaqIdx() === idx) {
                  <p class="faq-answer">{{ i18n.pick(faq.answerBn, faq.answerEn) }}</p>
                }
              </div>
            }
          </div>
        </div>
      </section>
    }

    <!-- 9. Contact Section -->
    @if (data()?.content?.contact; as contact) {
      <section class="section section-muted" aria-labelledby="contact-heading">
        <div class="container card">
          <h2 id="contact-heading" class="section-title">
            {{ i18n.pick(contact.titleBn, contact.titleEn) }}
          </h2>
          <p class="about-body">{{ i18n.pick(contact.bodyBn, contact.bodyEn) }}</p>
          <p class="section-subtitle">
            📍 {{ i18n.locale() === 'bn' ? contact.metadataJson?.['addressBn'] : contact.metadataJson?.['addressEn'] }}
          </p>
          <div class="hero-actions">
            <a routerLink="/contact" class="btn btn-outline btn-sm">{{ i18n.t('navContact') }}</a>
            <a routerLink="/request-blood" class="btn btn-primary btn-sm">{{ i18n.t('emergencyRequestBtn') }}</a>
          </div>
        </div>
      </section>
    }
  `,
  styles: [
    `
      .hero-section {
        background: linear-gradient(135deg, #FFF5F7 0%, #FFFFFF 60%, #F1F5F9 100%);
        padding-block: 36px;
        border-bottom: 1px solid var(--nbb-border);
      }
      .hero-grid {
        display: grid;
        gap: 24px;
        align-items: center;
      }
      @media (min-width: 900px) {
        .hero-grid {
          grid-template-columns: 1.3fr 0.9fr;
        }
      }
      .hero-pill {
        display: inline-block;
        background: var(--nbb-primary-soft);
        color: var(--nbb-primary-dark);
        padding: 6px 14px;
        border-radius: 999px;
        font-weight: 700;
        font-size: 0.875rem;
        margin-bottom: 12px;
      }
      .hero-title {
        margin: 0 0 12px;
        font-size: clamp(1.75rem, 4.5vw, 2.75rem);
        font-weight: 800;
        color: var(--nbb-navy);
        line-height: 1.2;
      }
      .hero-subtitle {
        margin: 0 0 22px;
        color: var(--nbb-text-muted);
        font-size: 1.05rem;
        max-width: 60ch;
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 12px;
      }
      .hero-visual {
        display: flex;
        justify-content: center;
        padding: 8px;
        overflow: hidden;
      }
      .hero-img {
        width: 100%;
        height: 270px;
        object-fit: cover;
        object-position: center 25%;
        border-radius: 12px;
      }
      .section-img,
      .camp-img {
        width: 100%;
        height: 200px;
        object-fit: cover;
        object-position: center 25%;
        border-radius: 10px;
        margin-bottom: 12px;
      }
      .search-card {
        border-top: 4px solid var(--nbb-primary);
      }
      .quick-form {
        margin-top: 16px;
      }
      .search-submit {
        width: 100%;
        margin-top: 8px;
      }
      @media (min-width: 768px) {
        .search-submit {
          width: auto;
        }
      }
      .stat-card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        text-align: center;
      }
      .stat-value {
        font-size: 2rem;
        font-weight: 800;
        color: var(--nbb-navy);
      }
      .stat-value.success {
        color: var(--nbb-success);
      }
      .stat-value.primary {
        color: var(--nbb-primary);
      }
      .stat-label {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--nbb-text-muted);
      }
      .req-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .req-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .req-badges {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
      }
      .req-num {
        font-size: 0.78rem;
        color: var(--nbb-text-muted);
        font-weight: 700;
      }
      .req-hospital {
        margin: 4px 0 0;
        font-size: 1.05rem;
        color: var(--nbb-navy);
      }
      .req-meta {
        margin: 0;
        font-size: 0.9rem;
        color: var(--nbb-text-muted);
      }
      .req-btn {
        margin-top: auto;
      }
      .about-body {
        color: var(--nbb-text);
        line-height: 1.75;
      }
      .info-tile {
        display: flex;
        flex-direction: column;
        gap: 4px;
        text-align: center;
      }
      .info-tile strong {
        font-size: 1.15rem;
        color: var(--nbb-primary);
      }
      .camp-title {
        margin: 10px 0 6px;
        color: var(--nbb-navy);
      }
      .camp-meta {
        margin: 10px 0 0;
        font-size: 0.875rem;
        color: var(--nbb-text-muted);
      }
      .faq-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .faq-item {
        padding: 12px 16px;
      }
      .faq-trigger {
        width: 100%;
        min-height: 48px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: none;
        border: none;
        text-align: left;
        font-weight: 700;
        color: var(--nbb-navy);
        cursor: pointer;
        padding: 0;
      }
      .faq-answer {
        margin: 8px 0 4px;
        color: var(--nbb-text-muted);
        border-top: 1px solid var(--nbb-border);
        padding-top: 10px;
      }
    `,
  ],
})
export class HomeComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);

  readonly data = signal<HomePayload | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly openFaqIdx = signal<number | null>(0);

  selectedBloodGroupId = '';
  locationSelection: LocationSelection = {
    divisionId: '',
    districtId: '',
    upazilaId: '',
    unionId: '',
  };

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'হোম | শ্যামনগর, সাতক্ষীরা',
      description:
        'এক ফোঁটা রক্ত, বাঁচাতে পারে একটি জীবন। নুরনগর ব্লাড ব্যাংক — শ্যামনগর, সাতক্ষীরা থেকে সমগ্র বাংলাদেশে স্বেচ্ছাসেবী রক্তদাতা সমন্বয়।',
      canonicalPath: '/',
    });
    this.loadHome();
  }

  loadHome(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<HomePayload>('/public/home').subscribe({
      next: (payload) => {
        this.data.set(payload);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  onLocationChange(sel: LocationSelection): void {
    this.locationSelection = sel;
  }

  submitQuickSearch(): void {
    void this.router.navigate(['/find-donors'], {
      queryParams: {
        bloodGroupId: this.selectedBloodGroupId || undefined,
        divisionId: this.locationSelection.divisionId || undefined,
        districtId: this.locationSelection.districtId || undefined,
        upazilaId: this.locationSelection.upazilaId || undefined,
      },
    });
  }
}
