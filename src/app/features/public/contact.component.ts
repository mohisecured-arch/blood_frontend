import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { WebsiteContentItem } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RouterLink, StateFeedbackComponent],
  template: `
    <section class="section">
      <div class="container">
        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
        @if (content(); as c) {
          <div class="card">
            <h1 class="section-title">{{ i18n.pick(c.titleBn, c.titleEn) }}</h1>
            <p class="contact-body">{{ i18n.pick(c.bodyBn, c.bodyEn) }}</p>

            <div class="grid grid-2 info-boxes">
              <div class="card section-pink">
                <h3>{{ i18n.locale() === 'bn' ? 'ঠিকানা' : 'Address' }}</h3>
                <p>{{ i18n.locale() === 'bn' ? c.metadataJson?.['addressBn'] : c.metadataJson?.['addressEn'] }}</p>
              </div>
              <div class="card section-pink">
                <h3>{{ i18n.locale() === 'bn' ? 'সেবার সময়সূচি' : 'Service Hours' }}</h3>
                <p>{{ i18n.locale() === 'bn' ? c.metadataJson?.['officeHoursBn'] : c.metadataJson?.['officeHoursEn'] }}</p>
              </div>
            </div>

            @if (c.metadataJson?.['hotlinePhone'] || c.metadataJson?.['email']) {
              <div class="direct-box">
                @if (c.metadataJson?.['hotlinePhone']) {
                  <a [href]="'tel:' + c.metadataJson?.['hotlinePhone']" class="btn btn-primary">
                    📞 {{ c.metadataJson?.['hotlinePhone'] }}
                  </a>
                }
                @if (c.metadataJson?.['email']) {
                  <a [href]="'mailto:' + c.metadataJson?.['email']" class="btn btn-outline">
                    ✉ {{ c.metadataJson?.['email'] }}
                  </a>
                }
              </div>
            } @else {
              <div class="alert alert-info">
                {{
                  i18n.locale() === 'bn'
                    ? 'জরুরি রক্তের প্রয়োজনে সরাসরি নিচের বাটনের মাধ্যমে আবেদন জমা দিন।'
                    : 'Please submit urgent blood coordination requests using the form below.'
                }}
              </div>
            }

            <a routerLink="/request-blood" class="btn btn-primary">
              {{ i18n.t('emergencyRequestBtn') }}
            </a>
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .contact-body {
        margin-block: 14px;
      }
      .info-boxes {
        margin-bottom: 18px;
      }
      .direct-box {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 16px;
      }
    `,
  ],
})
export class ContactComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);
  readonly content = signal<WebsiteContentItem | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'যোগাযোগ | Contact',
      description: 'নুরনগর ব্লাড ব্যাংক যোগাযোগ ও সমন্বয় কেন্দ্র, শ্যামনগর, সাতক্ষীরা।',
      canonicalPath: '/contact',
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<WebsiteContentItem>('/content/contact').subscribe({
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
