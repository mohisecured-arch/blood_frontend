import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import {
  BloodGroup,
  PaginationMeta,
  PublicBloodRequest,
} from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-blood-requests-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    StatusBadgeComponent,
    StateFeedbackComponent,
    DhakaDatePipe,
  ],
  template: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">{{ i18n.t('urgentRequestsTitle') }}</h1>
            <p class="section-subtitle">{{ i18n.t('urgentRequestsSubtitle') }}</p>
          </div>
          <div class="head-btns">
            <a routerLink="/track-request" class="btn btn-outline btn-sm">
              📍 {{ i18n.t('navTrackRequest') }}
            </a>
            <a routerLink="/request-blood" class="btn btn-primary btn-sm">
              {{ i18n.t('ctaRequestBlood') }}
            </a>
          </div>
        </div>

        <div class="card filter-row">
          <div class="form-group">
            <label class="form-label" for="req-bg-filter">{{ i18n.t('bloodGroup') }}</label>
            <select id="req-bg-filter" class="form-control" [(ngModel)]="bloodGroupId" (ngModelChange)="load(1)">
              <option value="">{{ i18n.t('selectBloodGroup') }}</option>
              @for (bg of bloodGroups(); track bg.id) {
                <option [value]="bg.id">{{ bg.code }}</option>
              }
            </select>
          </div>
        </div>

        <app-state-feedback
          [loading]="loading()"
          [error]="error()"
          [empty]="!loading() && !error() && requests().length === 0"
          [emptyMessage]="i18n.t('noUrgentRequests')"
          (retry)="load(meta()?.page ?? 1)"
        />

        @if (requests().length > 0) {
          <div class="grid grid-3">
            @for (req of requests(); track req.id) {
              <article class="card req-card">
                <div class="req-top">
                  <span class="blood-badge">{{ req.bloodGroup.code }}</span>
                  <app-status-badge [status]="req.urgencyLevel" />
                </div>
                <p class="req-num">{{ req.requestNumber }}</p>
                <h3>{{ req.hospitalName }}</h3>
                <p class="section-subtitle">
                  {{ i18n.pick(req.location.upazila.nameBn, req.location.upazila.nameEn) }},
                  {{ i18n.pick(req.location.district.nameBn, req.location.district.nameEn) }}
                </p>
                <p>
                  {{ i18n.locale() === 'bn' ? 'প্রয়োজন:' : 'Needed:' }} {{ req.unitsNeeded }} ·
                  {{ req.requiredAt | dhakaDate }}
                </p>
                @if (req.contactActions.phoneNumber) {
                  <p class="req-phone">
                    📞 <a [href]="req.contactActions.telUrl">{{ req.contactActions.phoneNumber }}</a>
                    · {{ req.contactPersonName }}
                  </p>
                }
                <a [routerLink]="['/blood-requests', req.id]" class="btn btn-navy btn-sm">
                  {{ i18n.locale() === 'bn' ? 'বিস্তারিত দেখুন' : 'View Details' }}
                </a>
              </article>
            }
          </div>

          @if (meta(); as m) {
            <div class="pagination-bar">
              <button type="button" class="btn btn-outline btn-sm" [disabled]="!m.hasPrev" (click)="load(m.page - 1)">
                {{ i18n.t('prevPage') }}
              </button>
              <span>{{ m.page }} / {{ m.totalPages }}</span>
              <button type="button" class="btn btn-outline btn-sm" [disabled]="!m.hasNext" (click)="load(m.page + 1)">
                {{ i18n.t('nextPage') }}
              </button>
            </div>
          }
        }
      </div>
    </section>
  `,
  styles: [
    `
      .head-btns {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .filter-row {
        margin-bottom: 20px;
        max-width: 340px;
      }
      .req-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .req-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .req-num {
        margin: 0;
        font-size: 0.85rem;
        font-weight: 700;
        color: var(--nbb-text-muted);
      }
      .req-card h3 {
        margin: 0;
        color: var(--nbb-navy);
      }
      .pagination-bar {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
        margin-top: 24px;
      }
    `,
  ],
})
export class BloodRequestsListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);

  readonly bloodGroups = signal<BloodGroup[]>([]);
  readonly requests = signal<PublicBloodRequest[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  bloodGroupId = '';

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'জরুরি রক্তের আবেদন | Urgent Blood Requests',
      description: 'যাচাইকৃত ও চলমান জরুরি রক্তের আবেদনসমূহ দেখুন।',
      canonicalPath: '/blood-requests',
    });
    this.api.get<BloodGroup[]>('/blood-groups').subscribe({
      next: (groups) => this.bloodGroups.set(groups),
    });
    this.load(1);
  }

  load(page: number): void {
    this.loading.set(true);
    this.error.set('');
    this.api
      .getPaged<PublicBloodRequest[]>('/blood-requests/urgent', {
        bloodGroupId: this.bloodGroupId || undefined,
        page,
        limit: 12,
      })
      .subscribe({
        next: (res) => {
          this.requests.set(res.items);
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
