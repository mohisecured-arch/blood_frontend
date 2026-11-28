import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [FormsModule, StateFeedbackComponent],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'সিস্টেম সেটিংস ও কন্টেন্ট' : 'System Settings & CMS' }}</h1>
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (savedMsg()) {
      <div class="alert alert-success">{{ savedMsg() }}</div>
    }

    <div class="grid grid-2">
      <div class="card">
        <h2>Website Content (CMS)</h2>
        @for (c of contents(); track c.key) {
          <div class="cms-block">
            <h3>{{ c.key }}</h3>
            <div class="form-group">
              <label class="form-label">Title (Bangla)</label>
              <input class="form-control" [(ngModel)]="c.titleBn" />
            </div>
            <div class="form-group">
              <label class="form-label">Title (English)</label>
              <input class="form-control" [(ngModel)]="c.titleEn" />
            </div>
            <div class="form-group">
              <label class="form-label">Body (Bangla)</label>
              <textarea class="form-control" [(ngModel)]="c.bodyBn"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Body (English)</label>
              <textarea class="form-control" [(ngModel)]="c.bodyEn"></textarea>
            </div>
            <button type="button" class="btn btn-primary btn-sm" (click)="saveContent(c)">
              Save {{ c.key }}
            </button>
          </div>
        }
      </div>

      <div class="card">
        <h2>FAQ Management</h2>
        <div class="cms-block">
          <div class="form-group">
            <label class="form-label">New Question (Bangla)</label>
            <input class="form-control" [(ngModel)]="newFaq.questionBn" />
          </div>
          <div class="form-group">
            <label class="form-label">New Question (English)</label>
            <input class="form-control" [(ngModel)]="newFaq.questionEn" />
          </div>
          <div class="form-group">
            <label class="form-label">Answer (Bangla)</label>
            <textarea class="form-control" [(ngModel)]="newFaq.answerBn"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Answer (English)</label>
            <textarea class="form-control" [(ngModel)]="newFaq.answerEn"></textarea>
          </div>
          <button type="button" class="btn btn-navy btn-sm" (click)="addFaq()">Add FAQ</button>
        </div>

        @for (f of faqs(); track f.id) {
          <div class="faq-row">
            <div><strong>{{ f.questionBn }}</strong></div>
            <button type="button" class="btn btn-outline btn-sm" (click)="deleteFaq(f.id)">Delete</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .cms-block { padding-bottom: 18px; margin-bottom: 18px; border-bottom: 1px solid var(--nbb-border); }
      .faq-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-block: 8px; border-bottom: 1px solid var(--nbb-border); }
    `,
  ],
})
export class AdminSettingsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);

  readonly contents = signal<any[]>([]);
  readonly faqs = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly savedMsg = signal('');

  newFaq = {
    questionBn: '',
    questionEn: '',
    answerBn: '',
    answerEn: '',
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.get<any[]>('/admin/contents').subscribe({
      next: (c) => {
        this.contents.set(c);
        this.api.get<any[]>('/admin/faqs').subscribe({
          next: (f) => {
            this.faqs.set(f);
            this.loading.set(false);
          },
        });
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  saveContent(c: any): void {
    this.savedMsg.set('');
    this.api
      .put(`/admin/contents/${c.key}`, {
        titleBn: c.titleBn,
        titleEn: c.titleEn,
        bodyBn: c.bodyBn,
        bodyEn: c.bodyEn,
        isPublished: c.isPublished,
      })
      .subscribe({
        next: () => this.savedMsg.set(`Updated content '${c.key}'.`),
      });
  }

  addFaq(): void {
    if (!this.newFaq.questionBn || !this.newFaq.answerBn) return;
    this.api.post('/admin/faqs', this.newFaq).subscribe({
      next: () => {
        this.newFaq = { questionBn: '', questionEn: '', answerBn: '', answerEn: '' };
        this.load();
      },
    });
  }

  deleteFaq(id: string): void {
    this.api.delete(`/admin/faqs/${id}`).subscribe({
      next: () => this.load(),
    });
  }
}
