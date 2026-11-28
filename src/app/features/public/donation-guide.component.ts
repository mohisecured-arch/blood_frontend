import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { WebsiteContentItem } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-donation-guide',
  standalone: true,
  imports: [RouterLink, StateFeedbackComponent],
  template: `
    <section class="section">
      <div class="container">
        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
        @if (content(); as c) {
          <div class="card">
            <picture>
              <source srcset="/images/guide-safe-blood.webp" type="image/webp" />
              <img
                src="/images/guide-safe-blood.jpg"
                width="800"
                height="450"
                alt="নিরাপদ রক্তদান নির্দেশিকা"
                class="guide-banner"
                loading="lazy"
              />
            </picture>
            <h1 class="section-title">{{ i18n.pick(c.titleBn, c.titleEn) }}</h1>
            <p class="guide-body">{{ i18n.pick(c.bodyBn, c.bodyEn) }}</p>
            <div class="grid grid-4 guide-cards">
              <div class="card section-pink">
                <strong>{{ i18n.locale() === 'bn' ? '১৮ – ৬০ বছর' : '18 – 60 Years' }}</strong>
                <p>{{ i18n.locale() === 'bn' ? 'রক্তদাতার বয়স' : 'Donor Age' }}</p>
              </div>
              <div class="card section-pink">
                <strong>{{ i18n.locale() === 'bn' ? '৫০+ কেজি' : '50+ kg' }}</strong>
                <p>{{ i18n.locale() === 'bn' ? 'ন্যূনতম ওজন' : 'Min Weight' }}</p>
              </div>
              <div class="card section-pink">
                <strong>{{ i18n.locale() === 'bn' ? '১২০ দিন' : '120 Days' }}</strong>
                <p>{{ i18n.locale() === 'bn' ? 'রক্তদানের বিরতি' : 'Cooldown' }}</p>
              </div>
              <div class="card section-pink">
                <strong>{{ i18n.locale() === 'bn' ? '১৫-২০ মিনিট' : '15-20 mins' }}</strong>
                <p>{{ i18n.locale() === 'bn' ? 'রক্তদান পরবর্তী বিশ্রাম' : 'Post-donation Rest' }}</p>
              </div>
            </div>
            <a routerLink="/register-donor" class="btn btn-primary">{{ i18n.t('becomeDonorBtn') }}</a>
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .guide-banner {
        width: 100%;
        max-height: 300px;
        object-fit: cover;
        border-radius: 12px;
        margin-bottom: 18px;
      }
      .guide-body {
        line-height: 1.85;
        margin-block: 16px;
      }
      .guide-cards {
        margin-bottom: 20px;
      }
    `,
  ],
})
export class DonationGuideComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);
  readonly content = signal<WebsiteContentItem | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'রক্তদান নির্দেশিকা | Blood Donation Guide',
      description: 'রক্তদানের যোগ্যতা, প্রস্তুতি ও নিরাপত্তা নির্দেশিকা।',
      canonicalPath: '/blood-donation-guide',
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<WebsiteContentItem>('/content/guide').subscribe({
      next: (res) => {
        this.content.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
