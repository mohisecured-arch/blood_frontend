import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { WebsiteContentItem } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, StateFeedbackComponent],
  template: `
    <section class="section">
      <div class="container">
        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
        @if (content(); as c) {
          <div class="card">
            <picture>
              <source srcset="/images/donor-community.webp" type="image/webp" />
              <img
                src="/images/donor-community.jpg"
                width="800"
                height="500"
                alt="নুরনগর ব্লাড ব্যাংক কমিউনিটি"
                class="page-banner"
                loading="lazy"
              />
            </picture>
            <h1 class="section-title">{{ i18n.pick(c.titleBn, c.titleEn) }}</h1>
            <p class="body-copy">{{ i18n.pick(c.bodyBn, c.bodyEn) }}</p>
            <div class="cta-row">
              <a routerLink="/find-donors" class="btn btn-primary">{{ i18n.t('ctaFindDonor') }}</a>
              <a routerLink="/register-donor" class="btn btn-outline">{{ i18n.t('navRegister') }}</a>
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .page-banner {
        width: 100%;
        max-height: 300px;
        object-fit: cover;
        border-radius: 12px;
        margin-bottom: 18px;
      }
      .body-copy {
        line-height: 1.85;
        font-size: 1.05rem;
        margin-block: 16px;
      }
      .cta-row {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
    `,
  ],
})
export class AboutComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);
  readonly content = signal<WebsiteContentItem | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'আমাদের সম্পর্কে | About Us',
      description: 'নুরনগর ব্লাড ব্যাংক — শ্যামনগর, সাতক্ষীরা, বাংলাদেশ।',
      canonicalPath: '/about',
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<WebsiteContentItem>('/content/about').subscribe({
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
