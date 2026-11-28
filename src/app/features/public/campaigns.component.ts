import { Component, inject, OnInit, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { CampaignItem, PaginationMeta } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-campaigns',
  standalone: true,
  imports: [StateFeedbackComponent, DhakaDatePipe],
  template: `
    <section class="section">
      <div class="container">
        <h1 class="section-title">{{ i18n.t('navCampaigns') }}</h1>
        <p class="section-subtitle">
          {{
            i18n.locale() === 'bn'
              ? 'স্বেচ্ছায় রক্তদান ক্যাম্প, সচেতনতা কার্যক্রম ও মানবিক উদ্যোগসমূহ'
              : 'Voluntary blood donation drives and community awareness campaigns'
          }}
        </p>

        <app-state-feedback
          [loading]="loading()"
          [error]="error()"
          [empty]="!loading() && !error() && campaigns().length === 0"
          [emptyMessage]="
            i18n.locale() === 'bn'
              ? 'বর্তমানে কোনো প্রকাশিত ক্যাম্পেইন নেই।'
              : 'No published campaigns at the moment.'
          "
          (retry)="load(1)"
        />

        @if (campaigns().length > 0) {
          <div class="grid grid-2 camp-grid">
            @for (c of campaigns(); track c.id) {
              <article class="card">
                <img
                  [src]="c.imageUrl || '/images/campaign-rural-camp.webp'"
                  width="640"
                  height="360"
                  [alt]="i18n.pick(c.titleBn, c.titleEn)"
                  class="camp-banner"
                  loading="lazy"
                />
                <span class="pill pill-navy">{{ c.status }}</span>
                <h2 class="camp-h">{{ i18n.pick(c.titleBn, c.titleEn) }}</h2>
                <p>{{ i18n.pick(c.descriptionBn, c.descriptionEn) }}</p>
                <p class="section-subtitle">
                  📍 {{ i18n.pick(c.locationTextBn, c.locationTextEn) }}<br>
                  🗓 {{ c.startsAt | dhakaDate }} – {{ c.endsAt | dhakaDate }}
                </p>
              </article>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .camp-grid {
        margin-top: 20px;
      }
      .camp-banner {
        width: 100%;
        height: 200px;
        object-fit: cover;
        border-radius: 10px;
        margin-bottom: 12px;
      }
      .camp-h {
        margin: 10px 0 8px;
        color: var(--nbb-navy);
      }
    `,
  ],
})
export class CampaignsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);
  readonly campaigns = signal<CampaignItem[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'ক্যাম্পেইন | Campaigns',
      description: 'নুরনগর ব্লাড ব্যাংকের রক্তদান ক্যাম্পেইন ও সচেতনতা কার্যক্রম।',
      canonicalPath: '/campaigns',
    });
    this.load(1);
  }

  load(page: number): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getPaged<CampaignItem[]>('/content/campaigns', { page, limit: 12 }).subscribe({
      next: (res) => {
        this.campaigns.set(res.items);
        this.meta.set(res.meta);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
