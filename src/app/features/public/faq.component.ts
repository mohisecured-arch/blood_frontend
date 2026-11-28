import { Component, inject, OnInit, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { FaqItem } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [StateFeedbackComponent],
  template: `
    <section class="section">
      <div class="container">
        <h1 class="section-title">{{ i18n.t('navFaq') }}</h1>
        <app-state-feedback
          [loading]="loading()"
          [error]="error()"
          [empty]="!loading() && !error() && faqs().length === 0"
          [emptyMessage]="i18n.locale() === 'bn' ? 'কোনো প্রশ্ন পাওয়া যায়নি।' : 'No FAQs found.'"
          (retry)="load()"
        />
        <div class="faq-stack">
          @for (f of faqs(); track f.id) {
            <article class="card">
              <h2 class="faq-q">{{ i18n.pick(f.questionBn, f.questionEn) }}</h2>
              <p class="faq-a">{{ i18n.pick(f.answerBn, f.answerEn) }}</p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .faq-stack {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 20px;
      }
      .faq-q {
        margin: 0 0 8px;
        font-size: 1.075rem;
        color: var(--nbb-navy);
      }
      .faq-a {
        margin: 0;
        color: var(--nbb-text-muted);
      }
    `,
  ],
})
export class FaqComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);
  readonly faqs = signal<FaqItem[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'সচরাচর জিজ্ঞাসা | FAQ',
      description: 'রক্তদান এবং নুরনগর ব্লাড ব্যাংক সম্পর্কিত সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর।',
      canonicalPath: '/faq',
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<FaqItem[]>('/content/faqs').subscribe({
      next: (res) => {
        this.faqs.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
