import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [FormsModule, StateFeedbackComponent, DonorAvatarComponent],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'সিস্টেম সেটিংস ও কন্টেন্ট' : 'System Settings & CMS' }}</h1>
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (savedMsg()) {
      <div class="alert alert-success">{{ savedMsg() }}</div>
    }

    <div class="grid grid-2 top-cards">
      <!-- Admin Notification Email -->
      <div class="card">
        <h2>
          {{ i18n.locale() === 'bn' ? 'রক্তের আবেদনের ইমেইল বিজ্ঞপ্তি সেটিংস' : 'Blood Request Email Alert Settings' }}
        </h2>
        <p class="form-hint">
          {{
            i18n.locale() === 'bn'
              ? 'নতুন রক্তের আবেদন জমা হলে নিচের ইমেইলে তাৎক্ষণিক নোটিফিকেশন পাঠানো হবে।'
              : 'Whenever a new urgent blood request is submitted, an email notification is sent to this address.'
          }}
        </p>
        <div class="form-group">
          <label class="form-label" for="adm-notif-email">
            {{ i18n.locale() === 'bn' ? 'অ্যাডমিন ইমেইল (একাধিক হলে কমা দিয়ে লিখুন)' : 'Admin Notification Email(s)' }}
          </label>
          <input
            id="adm-notif-email"
            type="email"
            class="form-control"
            [(ngModel)]="notifEmail"
            placeholder="admin@example.com"
          />
        </div>
        <label class="checkbox-row">
          <input type="checkbox" [(ngModel)]="notifEnabled" />
          <span>{{ i18n.locale() === 'bn' ? 'নতুন আবেদনে ইমেইল বিজ্ঞপ্তি সক্রিয় রাখুন' : 'Enable email alerts on new blood requests' }}</span>
        </label>
        <button type="button" class="btn btn-primary btn-sm" (click)="saveNotificationEmail()">
          {{ i18n.locale() === 'bn' ? 'বিজ্ঞপ্তি ইমেইল সংরক্ষণ করুন' : 'Save Notification Email' }}
        </button>
      </div>

      <!-- My Admin Profile -->
      <div class="card">
        <h2>{{ i18n.locale() === 'bn' ? 'আমার অ্যাডমিন প্রোফাইল সম্পাদনা' : 'My Admin Profile' }}</h2>
        <div class="form-group">
          <label class="form-label" for="adm-me-photo">{{ i18n.locale() === 'bn' ? 'প্রোফাইল ছবি URL (ঐচ্ছিক)' : 'Profile Photo URL (Optional)' }}</label>
          <div style="display:flex;align-items:center;gap:12px;">
            <app-donor-avatar [src]="myProfile.photoUrl" [name]="myProfile.displayName || 'Admin'" [size]="52" />
            <input id="adm-me-photo" type="url" class="form-control" [(ngModel)]="myProfile.photoUrl" placeholder="https://..." />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="adm-me-name">Display Name</label>
            <input id="adm-me-name" class="form-control" [(ngModel)]="myProfile.displayName" />
          </div>
          <div class="form-group">
            <label class="form-label" for="adm-me-email">Email</label>
            <input id="adm-me-email" type="email" class="form-control" [(ngModel)]="myProfile.email" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="adm-me-phone">Phone (Optional)</label>
            <input id="adm-me-phone" class="form-control" [(ngModel)]="myProfile.phone" placeholder="017XXXXXXXX" />
          </div>
          <div class="form-group">
            <label class="form-label" for="adm-me-pass">New Password (Optional)</label>
            <input id="adm-me-pass" type="password" class="form-control" [(ngModel)]="myProfile.password" placeholder="Min 10 chars to change" />
          </div>
        </div>
        <button type="button" class="btn btn-navy btn-sm" (click)="saveMyProfile()">
          {{ i18n.locale() === 'bn' ? 'অ্যাডমিন তথ্য সংরক্ষণ করুন' : 'Update My Admin Info' }}
        </button>
      </div>
    </div>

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
      .top-cards { margin-bottom: 20px; }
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

  notifEmail = '';
  notifEnabled = true;

  myProfile = {
    displayName: '',
    email: '',
    phone: '',
    photoUrl: '',
    password: '',
  };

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

    this.api.get<any[]>('/admin/settings').subscribe({
      next: (settings) => {
        const s = settings.find((x) => x.key === 'admin_notification_email');
        if (s?.valueJson) {
          this.notifEmail = s.valueJson.email ?? '';
          this.notifEnabled = s.valueJson.enabled !== false;
        }
      },
    });

    this.api.get<any>('/admin/profile').subscribe({
      next: (p) => {
        this.myProfile = {
          displayName: p.displayName ?? '',
          email: p.email ?? '',
          phone: p.phoneE164 ?? '',
          photoUrl: p.photoUrl ?? '',
          password: '',
        };
      },
    });
  }

  saveNotificationEmail(): void {
    this.savedMsg.set('');
    this.error.set('');
    this.api
      .put('/admin/settings/admin_notification_email', {
        valueJson: {
          email: this.notifEmail.trim(),
          enabled: this.notifEnabled,
        },
      })
      .subscribe({
        next: () => this.savedMsg.set('Admin blood request notification email updated.'),
        error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
      });
  }

  saveMyProfile(): void {
    this.savedMsg.set('');
    this.error.set('');
    this.api
      .put<any>('/admin/profile', {
        displayName: this.myProfile.displayName,
        email: this.myProfile.email,
        phone: this.myProfile.phone,
        photoUrl: this.myProfile.photoUrl,
        password: this.myProfile.password || undefined,
      })
      .subscribe({
        next: (updated) => {
          this.myProfile.password = '';
          this.savedMsg.set('Admin profile information updated.');
          if (updated?.displayName) {
            this.auth.updateSessionUser({
              displayName: updated.displayName,
              email: updated.email,
              photoUrl: updated.photoUrl,
            });
          }
        },
        error: (err) => this.error.set(err?.error?.message || this.i18n.t('errorGeneric')),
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
