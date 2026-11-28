import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Admin Dashboard' }}</h1>
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (summary(); as s) {
      <div class="grid grid-4 stats-grid">
        <div class="card">
          <span class="form-hint">{{ i18n.locale() === 'bn' ? 'অপেক্ষমাণ রক্তদাতা' : 'Pending Donors' }}</span>
          <div class="kpi primary">{{ s.donors.pending }}</div>
          <a routerLink="/admin/donors/pending" class="btn btn-soft btn-sm">
            {{ i18n.locale() === 'bn' ? 'যাচাই করুন' : 'Review' }}
          </a>
        </div>
        <div class="card">
          <span class="form-hint">{{ i18n.locale() === 'bn' ? 'অনুমোদিত / প্রস্তুত' : 'Approved / Available' }}</span>
          <div class="kpi success">{{ s.donors.approved }} / {{ s.donors.available }}</div>
          <a routerLink="/admin/donors" class="btn btn-outline btn-sm">
            {{ i18n.locale() === 'bn' ? 'তালিকা দেখুন' : 'Manage' }}
          </a>
        </div>
        <div class="card">
          <span class="form-hint">{{ i18n.locale() === 'bn' ? 'অপেক্ষমাণ আবেদন' : 'Pending Requests' }}</span>
          <div class="kpi primary">{{ s.requests.pending }}</div>
          <a routerLink="/admin/requests" class="btn btn-soft btn-sm">
            {{ i18n.locale() === 'bn' ? 'পর্যালোচনা করুন' : 'Review' }}
          </a>
        </div>
        <div class="card">
          <span class="form-hint">{{ i18n.locale() === 'bn' ? 'সক্রিয় প্রকাশিত / মোট রক্তদান' : 'Published / Donations' }}</span>
          <div class="kpi">{{ s.requests.activePublished }} / {{ s.donations.total }}</div>
          <a routerLink="/admin/donations" class="btn btn-outline btn-sm">
            {{ i18n.locale() === 'bn' ? 'রক্তদান লগ' : 'Donations' }}
          </a>
        </div>
      </div>

      <div class="card recent-box">
        <h2 class="section-title">{{ i18n.locale() === 'bn' ? 'সাম্প্রতিক কার্যক্রম' : 'Recent Activity' }}</h2>
        <div class="table-responsive">
          <table class="nbb-table">
            <thead>
              <tr>
                <th>Time (Dhaka)</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Actor</th>
              </tr>
            </thead>
            <tbody>
              @for (log of s.recentAuditLogs; track log.id) {
                <tr>
                  <td>{{ log.createdAt | dhakaDate }}</td>
                  <td><code>{{ log.action }}</code></td>
                  <td>{{ log.entityType }}</td>
                  <td>{{ log.actorUser?.displayName || 'System' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .stats-grid {
        margin-block: 16px 24px;
      }
      .kpi {
        font-size: 1.75rem;
        font-weight: 800;
        color: var(--nbb-navy);
        margin: 6px 0 10px;
      }
      .kpi.primary {
        color: var(--nbb-primary);
      }
      .kpi.success {
        color: var(--nbb-success);
      }
      .recent-box h2 {
        margin-bottom: 14px;
      }
    `,
  ],
})
export class AdminDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly summary = signal<any>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.get('/admin/dashboard').subscribe({
      next: (res) => {
        this.summary.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
