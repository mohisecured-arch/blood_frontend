import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';

@Component({
  selector: 'app-admin-pending-donors',
  standalone: true,
  imports: [RouterLink, StateFeedbackComponent, DonorAvatarComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">
      {{ i18n.locale() === 'bn' ? 'অপেক্ষমাণ রক্তদাতা অনুমোদন' : 'Pending Donor Approvals' }}
    </h1>

    <app-state-feedback
      [loading]="loading()"
      [error]="error()"
      [empty]="!loading() && !error() && items().length === 0"
      emptyMessage="No pending donor applications right now."
      (retry)="load()"
    />

    @if (items().length > 0) {
      <div class="table-responsive">
        <table class="nbb-table">
          <thead>
            <tr>
              <th>Submitted</th>
              <th>Name</th>
              <th>Group</th>
              <th>Location</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (d of items(); track d.id) {
              <tr>
                <td>{{ d.createdAt | dhakaDate }}</td>
                <td>
                  <div class="donor-cell">
                    <app-donor-avatar [src]="d.photoUrl" [name]="d.displayName || d.fullName" [size]="36" />
                    <strong>{{ d.fullName }}</strong>
                  </div>
                </td>
                <td><span class="pill pill-danger">{{ d.bloodGroup?.code }}</span></td>
                <td>{{ d.upazila?.nameEn }}, {{ d.district?.nameEn }}</td>
                <td>{{ d.phoneE164 }}</td>
                <td class="act-cell">
                  <button type="button" class="btn btn-success btn-sm" (click)="approve(d.id)">Approve</button>
                  <a [routerLink]="['/admin/donors', d.id]" class="btn btn-outline btn-sm">Inspect</a>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [
    `
      .act-cell {
        display: flex;
        gap: 8px;
      }
      .donor-cell {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .tbl-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid var(--nbb-border);
        flex-shrink: 0;
      }
    `,
  ],
})
export class AdminPendingDonorsComponent implements OnInit {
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
    this.api.getPaged<any[]>('/admin/donors/pending', { page: 1, limit: 30 }).subscribe({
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

  approve(id: string): void {
    this.api.post(`/admin/donors/${id}/approve`, { reason: 'Verified by admin' }).subscribe({
      next: () => this.load(),
    });
  }

  donorPhoto(d: any): string | null {
    return d?.photoUrl ?? null;
  }
}
