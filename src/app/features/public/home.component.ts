import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, Search } from 'lucide-angular';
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
    LucideAngularModule,
    LocationCascadeComponent,
    StatusBadgeComponent,
    StateFeedbackComponent,
    DhakaDatePipe,
  ],
  template: `
    <!-- 1. Full-Bleed Hero Banner with Inline Search (matching UI reference) -->
    <section class="hero-section">
      <div class="container hero-center">
        <span class="hero-pill">{{ i18n.t('heroBadge') }}</span>
        <h1 class="hero-title">{{ i18n.t('heroTitle') }}</h1>
        <p class="hero-subtitle">{{ i18n.t('heroSubtitle') }}</p>

        <!-- Floating Search Card (Mobile order: 1. Blood Group, 2. Division, 3. District, 4. Upazila, 5. Search Donor button) -->
        <div class="card hero-search-card">
          <form class="quick-form" (ngSubmit)="submitQuickSearch()">
            <div class="form-group bg-select-group">
              <label class="form-label" for="home-bg">{{ i18n.t('bloodGroup') }}</label>
              <select id="home-bg" class="form-control" [(ngModel)]="selectedBloodGroupId" name="bloodGroupId">
                <option value="">{{ i18n.t('selectBloodGroup') }}</option>
                @for (bg of data()?.bloodGroups ?? []; track bg.id) {
                  <option [value]="bg.id">{{ bg.code }} — {{ i18n.pick(bg.nameBn, bg.nameEn) }}</option>
                }
              </select>
            </div>

            <div class="hero-loc-wrap">
              <app-location-cascade
                idPrefix="home-loc"
                [defaultToShyamnagar]="true"
                (selectionChange)="onLocationChange($event)"
              />
            </div>

            <button type="submit" class="btn btn-primary hero-search-btn">
              <lucide-icon [img]="SearchIcon" [size]="18" />
              <span>{{ i18n.t('searchNow') }}</span>
            </button>
          </form>
        </div>
      </div>
    </section>

    <!-- 2. Split Dual Action Banner (Register / Request Blood) -->
    <section class="split-cta-section" aria-label="Primary actions">
      <div class="container">
        <div class="split-cta-grid">
          <a routerLink="/register-donor" class="split-card split-red">
            <div>
              <h2 class="split-title">{{ i18n.t('becomeDonorTitle') }}</h2>
              <p class="split-desc">
                {{
                  i18n.locale() === 'bn'
                    ? 'স্বেচ্ছাসেবী রক্তদাতা হিসেবে নাম যুক্ত করুন — আপনার একটি সিদ্ধান্ত বাঁচাবে প্রাণ।'
                    : 'Join verified volunteers in Shyamnagar & across Bangladesh to save lives safely.'
                }}
              </p>
            </div>
            <span class="split-arrow" aria-hidden="true">→</span>
          </a>

          <a routerLink="/request-blood" class="split-card split-navy">
            <div>
              <h2 class="split-title">{{ i18n.t('ctaRequestBlood') }}</h2>
              <p class="split-desc">
                {{
                  i18n.locale() === 'bn'
                    ? 'রোগীর জন্য জরুরি রক্ত প্রয়োজন হলে যাচাইকৃত আবেদন প্রকাশ ও দাতা খুঁজুন।'
                    : 'Submit an emergency patient blood request for admin verification & matching.'
                }}
              </p>
            </div>
            <span class="split-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 3. Available Blood Donors — 8 Dark Navy Cards (from real DB counts) -->
    <section class="section" aria-labelledby="bg-grid-heading">
      <div class="container">
        <div class="section-center-head">
          <h2 id="bg-grid-heading" class="section-title">
            {{ i18n.locale() === 'bn' ? 'প্রস্তুত রক্তদাতার তালিকা' : 'Available Blood Donors' }}
          </h2>
          <p class="section-subtitle">
            {{
              i18n.locale() === 'bn'
                ? 'গ্রুপ অনুযায়ী বর্তমানে প্রস্তুত রক্তদাতা খুঁজতে নিচের কার্ডে ক্লিক করুন'
                : 'Select a blood group below to view verified available donors'
            }}
          </p>
        </div>

        @if (loading() || error()) {
          <app-state-feedback [loading]="loading()" [error]="error()" (retry)="loadHome()" />
        } @else if (data(); as home) {
          <div class="grid grid-4 bg-navy-grid">
            @for (bg of home.bloodGroups; track bg.id) {
              <a
                [routerLink]="['/find-donors']"
                [queryParams]="{ bloodGroupId: bg.id }"
                class="bg-navy-card"
              >
                <div class="bg-navy-code">
                  <span class="drop-ic" aria-hidden="true">🩸</span>
                  <span>{{ bg.code }}</span>
                </div>
                <span class="bg-navy-count">
                  ({{ home.statistics.bloodGroupCounts?.[bg.id] ?? 0 }})
                </span>
                <span class="bg-watermark" aria-hidden="true">🩸</span>
              </a>
            }
          </div>
        }
      </div>
    </section>

    <!-- 4. Urgent Blood Requests -->
    <section class="section section-muted" aria-labelledby="urgent-heading">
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
                  📍 {{ i18n.pick(req.location.upazila.nameBn, req.location.upazila.nameEn) }},
                  {{ i18n.pick(req.location.district.nameBn, req.location.district.nameEn) }}
                </p>
                <p class="req-meta">
                  🩸 {{ i18n.locale() === 'bn' ? 'প্রয়োজন:' : 'Needed:' }}
                  {{ req.unitsNeeded }} {{ i18n.locale() === 'bn' ? 'ব্যাগ' : 'unit(s)' }} ·
                  {{ req.requiredAt | dhakaDate }}
                </p>
                @if (req.contactActions.phoneNumber) {
                  <p class="req-meta">
                    📞 <a [href]="req.contactActions.telUrl">{{ req.contactActions.phoneNumber }}</a>
                  </p>
                }
                <a [routerLink]="['/blood-requests', req.id]" class="btn btn-primary btn-sm req-btn">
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

    <!-- 5. About Section (Blush Pink + Photo Left + 3 Feature Pillars Right) -->
    @if (data()?.content?.about; as about) {
      <section class="section about-pink-section" aria-labelledby="about-heading">
        <div class="container about-split-grid">
          <div class="about-photo-wrap">
            <picture>
              <source srcset="/images/donor-community.webp" type="image/webp" />
              <img
                src="/images/donor-community.jpg"
                width="640"
                height="420"
                alt="নুরনগর ব্লাড ব্যাংক স্বেচ্ছাসেবী রক্তদাতা ও স্বাস্থ্যকর্মী"
                class="about-photo"
                loading="lazy"
              />
            </picture>
          </div>
          <div class="about-copy-wrap">
            <h2 id="about-heading" class="section-title">
              {{ i18n.pick(about.titleBn, about.titleEn) }}
            </h2>
            <p class="about-body">{{ i18n.pick(about.bodyBn, about.bodyEn) }}</p>

            <div class="pillar-list">
              <div class="pillar-row">
                <span class="pillar-ic" aria-hidden="true">🛡</span>
                <div>
                  <strong>{{ i18n.locale() === 'bn' ? 'যাচাইকৃত ও নিরাপদ ডেটা' : 'Verified & Privacy-Protected' }}</strong>
                  <span>{{ i18n.locale() === 'bn' ? 'অ্যাডমিন যাচাই ও সম্মতি ছাড়া নম্বর প্রকাশ নয়' : 'Admin verification & strict phone consent control' }}</span>
                </div>
              </div>
              <div class="pillar-row">
                <span class="pillar-ic" aria-hidden="true">❤</span>
                <div>
                  <strong>{{ i18n.locale() === 'bn' ? 'সবার জন্য সম্পূর্ণ বিনামূল্যে' : 'Always Free & Voluntary' }}</strong>
                  <span>{{ i18n.locale() === 'bn' ? 'সম্পূর্ণ অলাভজনক ও মানবিক রক্তদাতা নেটওয়ার্ক' : '100% non-profit humanitarian coordination' }}</span>
                </div>
              </div>
              <div class="pillar-row">
                <span class="pillar-ic" aria-hidden="true">📍</span>
                <div>
                  <strong>{{ i18n.locale() === 'bn' ? 'শ্যামনগর থেকে সমগ্র বাংলাদেশ' : 'District & Upazila Coverage' }}</strong>
                  <span>{{ i18n.locale() === 'bn' ? '৬৪ জেলা ও সকল উপজেলায় দ্রুত দাতা অনুসন্ধান' : 'Filter across all 64 districts & upazilas' }}</span>
                </div>
              </div>
            </div>

            <div class="hero-actions">
              <a routerLink="/about" class="btn btn-navy btn-sm">
                {{ i18n.t('navAbout') }} →
              </a>
              <a routerLink="/register-donor" class="btn btn-primary btn-sm">
                {{ i18n.t('becomeDonorBtn') }}
              </a>
            </div>
          </div>
        </div>
      </section>
    }

    <!-- 6. Live Impact Statistics Banner over Photo Backdrop -->
    @if (data(); as home) {
      <section class="stats-banner" aria-labelledby="stats-heading">
        <div class="container">
          <div class="stats-banner-head">
            <h2 id="stats-heading" class="stats-banner-title">
              {{ i18n.locale() === 'bn' ? 'নিরাপদ রক্তদান সেবায় আমাদের অগ্রগতি' : 'Committed to Safer, Faster Voluntary Blood Service' }}
            </h2>
          </div>
          <div class="grid grid-4 stats-banner-grid">
            <div class="impact-stat">
              <span class="impact-ic" aria-hidden="true">🩸</span>
              <span class="impact-val">{{ home.statistics.approvedDonors }}</span>
              <span class="impact-lbl">{{ i18n.t('statsApprovedDonors') }}</span>
            </div>
            <div class="impact-stat">
              <span class="impact-ic" aria-hidden="true">✓</span>
              <span class="impact-val">{{ home.statistics.availableDonors }}</span>
              <span class="impact-lbl">{{ i18n.t('statsAvailableDonors') }}</span>
            </div>
            <div class="impact-stat">
              <span class="impact-ic" aria-hidden="true">🏥</span>
              <span class="impact-val">{{ home.statistics.totalDonations }}</span>
              <span class="impact-lbl">{{ i18n.t('statsTotalDonations') }}</span>
            </div>
            <div class="impact-stat">
              <span class="impact-ic" aria-hidden="true">📍</span>
              <span class="impact-val">{{ home.statistics.coveredUpazilas }}</span>
              <span class="impact-lbl">{{ i18n.t('statsCoveredUpazilas') }}</span>
            </div>
          </div>
        </div>
      </section>
    }

    <!-- 7. Blood Donation Information -->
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

    <!-- 8. Campaigns & Gallery Highlights -->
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
                  [src]="camp.imageUrl || '/images/campaign-rural-camp.webp'"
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

    <!-- 9. FAQ Preview -->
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
        background-color: #0F172E;
        background-image:
          linear-gradient(rgba(15, 23, 46, 0.78), rgba(15, 23, 46, 0.84)),
          url('/images/hero-donation.webp');
        background-position: center;
        background-size: cover;
        background-repeat: no-repeat;
        color: #FFFFFF;
        padding-top: 48px;
        padding-bottom: 64px;
      }
      .hero-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .hero-pill {
        display: inline-block;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.28);
        color: #FFFFFF;
        padding: 6px 14px;
        border-radius: 999px;
        font-weight: 700;
        font-size: 0.85rem;
        margin-bottom: 14px;
      }
      .hero-title {
        margin: 0 0 12px;
        font-size: clamp(1.65rem, 4vw, 2.75rem);
        font-weight: 800;
        color: #FFFFFF;
        line-height: 1.25;
        max-width: 22ch;
      }
      .hero-subtitle {
        margin: 0 0 26px;
        color: #E2E8F0;
        font-size: 1rem;
        max-width: 58ch;
      }
      .hero-search-card {
        width: 100%;
        max-width: 960px;
        text-align: left;
        color: var(--nbb-text);
        border-radius: 16px;
        box-shadow: 0 18px 40px rgba(8, 15, 36, 0.35);
      }
      .quick-form {
        display: grid;
        grid-template-columns: 1fr;
        gap: 14px;
      }
      .bg-select-group {
        margin-bottom: 0;
      }
      .hero-loc-wrap {
        min-width: 0;
      }
      .hero-search-btn {
        width: 100%;
        min-height: 48px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        white-space: nowrap;
        margin-top: 2px;
      }
      @media (min-width: 768px) {
        .quick-form {
          grid-template-columns: 1fr auto;
          grid-template-areas:
            'bg btn'
            'loc loc';
          align-items: end;
          gap: 14px;
        }
        .bg-select-group {
          grid-area: bg;
        }
        .hero-loc-wrap {
          grid-area: loc;
        }
        .hero-search-btn {
          grid-area: btn;
          width: auto;
          min-width: 190px;
          margin-top: 0;
        }
      }
      .split-cta-section {
        margin-top: -30px;
        position: relative;
        z-index: 5;
      }
      .split-cta-grid {
        display: grid;
        grid-template-columns: 1fr;
        border-radius: 14px;
        overflow: hidden;
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
      }
      @media (min-width: 768px) {
        .split-cta-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
      .split-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 24px 26px;
        color: #FFFFFF;
        transition: filter 0.15s ease;
      }
      .split-card:hover {
        filter: brightness(1.06);
      }
      .split-red {
        background: #E11D38;
      }
      .split-navy {
        background: #233349;
      }
      .split-title {
        margin: 0 0 6px;
        font-size: 1.25rem;
        font-weight: 800;
        color: #FFFFFF;
      }
      .split-desc {
        margin: 0;
        font-size: 0.9rem;
        color: rgba(255, 255, 255, 0.9);
      }
      .split-arrow {
        font-size: 1.5rem;
        font-weight: 800;
        flex-shrink: 0;
      }
      .section-center-head {
        text-align: center;
        margin-bottom: 24px;
      }
      .demo-center-pill {
        margin-top: 10px;
      }
      .bg-navy-card {
        position: relative;
        overflow: hidden;
        background: #101533;
        color: #FFFFFF;
        border-radius: 12px;
        padding: 22px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        text-align: center;
        box-shadow: 0 6px 16px rgba(16, 21, 51, 0.16);
        transition: transform 0.15s ease, background-color 0.15s ease;
      }
      .bg-navy-card:hover {
        transform: translateY(-2px);
        background: #19224D;
      }
      .bg-navy-code {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 1.35rem;
        font-weight: 800;
        color: #FF4D67;
      }
      .bg-navy-count {
        font-size: 0.95rem;
        font-weight: 700;
        color: #E2E8F0;
      }
      .bg-watermark {
        position: absolute;
        right: -4px;
        bottom: -8px;
        font-size: 2.2rem;
        opacity: 0.12;
        pointer-events: none;
      }
      .about-pink-section {
        background: #FFF5F7;
      }
      .about-split-grid {
        display: grid;
        gap: 28px;
        align-items: center;
      }
      @media (min-width: 900px) {
        .about-split-grid {
          grid-template-columns: 1fr 1.15fr;
        }
      }
      .about-photo {
        width: 100%;
        height: 300px;
        object-fit: cover;
        object-position: center 25%;
        border-radius: 14px;
        box-shadow: var(--nbb-shadow-md);
      }
      .pillar-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin: 18px 0 22px;
      }
      .pillar-row {
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }
      .pillar-row div {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .pillar-row strong {
        color: var(--nbb-navy);
        font-size: 0.98rem;
      }
      .pillar-row span {
        color: var(--nbb-text-muted);
        font-size: 0.875rem;
      }
      .pillar-ic {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        background: #FFE2E8;
        color: #E11D38;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 1.15rem;
        flex-shrink: 0;
      }
      .stats-banner {
        background-color: #BE122E;
        background-image:
          linear-gradient(rgba(190, 18, 46, 0.90), rgba(145, 12, 36, 0.92)),
          url('/images/campaign-rural-camp.webp');
        background-position: center;
        background-size: cover;
        background-repeat: no-repeat;
        color: #FFFFFF;
        padding-block: 48px;
      }
      .stats-banner-head {
        text-align: center;
        margin-bottom: 26px;
      }
      .stats-banner-title {
        margin: 0;
        color: #FFFFFF;
        font-size: clamp(1.3rem, 3vw, 1.85rem);
        font-weight: 800;
      }
      .impact-stat {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 4px;
        padding: 14px;
        background: rgba(255, 255, 255, 0.10);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 12px;
      }
      .impact-ic {
        font-size: 1.4rem;
      }
      .impact-val {
        font-size: 2rem;
        font-weight: 800;
        color: #FFFFFF;
      }
      .impact-lbl {
        font-size: 0.9rem;
        color: #FDE8EC;
        font-weight: 600;
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 12px;
      }
      .camp-img {
        width: 100%;
        height: 200px;
        object-fit: cover;
        object-position: center 25%;
        border-radius: 10px;
        margin-bottom: 12px;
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
  readonly SearchIcon = Search;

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
