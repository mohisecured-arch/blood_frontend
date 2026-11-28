import { Component, inject, OnInit, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-donor-notifications',
  standalone: true,
  imports: [StateFeedbackComponent, DhakaDatePipe],
  template: `
    <div class="card">
      <h1 class="section-title">
        {{ i18n.locale() === 'bn' ? 'বিজ্ঞপ্তিসমূহ' : 'Notifications' }}
      </h1>

      <app-state-feedback
        [loading]="loading()"
        [error]="error()"
        [empty]="!loading() && !error() && items().length === 0"
        [emptyMessage]="i18n.locale() === 'bn' ? 'কোনো বিজ্ঞপ্তি নেই।' : 'No notifications yet.'"
        (retry)="load()"
      />

      <div class="notif-list">
        @for (n of items(); track n.id) {
          <article class="card notif-item" [class.unread]="!n.readAt">
            <div class="notif-top">
              <strong>{{ i18n.pick(n.titleBn, n.titleEn) }}</strong>
              <span class="form-hint">{{ n.createdAt | dhakaDate }}</span>
            </div>
            <p>{{ i18n.pick(n.messageBn, n.messageEn) }}</p>
            @if (!n.readAt) {
              <button type="button" class="btn btn-outline btn-sm" (click)="markRead(n.id)">
                {{ i18n.locale() === 'bn' ? 'পঠিত হিসেবে চিহ্নিত করুন' : 'Mark as Read' }}
              </button>
            }
          </article>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .notif-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 14px;
      }
      .notif-item.unread {
        border-left: 4px solid var(--nbb-primary);
      }
      .notif-top {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
    `,
  ],
})
export class DonorNotificationsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly items = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getPaged<any[]>('/donor/notifications', { page: 1, limit: 20 }).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  markRead(id: string): void {
    this.api.patch(`/donor/notifications/${id}/read`, {}).subscribe({
      next: () => this.load(),
    });
  }
}
