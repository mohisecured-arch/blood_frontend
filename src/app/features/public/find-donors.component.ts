import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import {
  BloodGroup,
  PaginationMeta,
  PublicDonorSummary,
} from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import {
  LocationCascadeComponent,
  LocationSelection,
} from '../../shared/components/location-cascade.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { resolveDonorPhoto } from '../../shared/utils/donor-photo.util';

@Component({
  selector: 'app-find-donors',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    LocationCascadeComponent,
    StatusBadgeComponent,
    StateFeedbackComponent,
    DhakaDatePipe,
  ],
  template: `
    <section class="section">
      <div class="container">
        <h1 class="section-title">{{ i18n.t('navFindDonors') }}</h1>
        <p class="section-subtitle">
          {{
            i18n.locale() === 'bn'
              ? 'শুধুমাত্র অ্যাডমিন অনুমোদিত ও প্রস্তুত রক্তদাতাদের তালিকা দেখানো হয়। গোপনীয়তার স্বার্থে এখানে ফোন নম্বর প্রকাশ করা হয় না।'
              : 'Showing verified, active blood donors. Phone numbers are never exposed in public search results.'
          }}
        </p>

        <div class="card filter-box">
          <div class="grid grid-3">
            <div class="form-group">
              <label class="form-label" for="fd-bg">{{ i18n.t('bloodGroup') }}</label>
              <select id="fd-bg" class="form-control" [(ngModel)]="bloodGroupId" (ngModelChange)="search(1)">
                <option value="">{{ i18n.t('selectBloodGroup') }}</option>
                @for (bg of bloodGroups(); track bg.id) {
                  <option [value]="bg.id">{{ bg.code }} — {{ i18n.pick(bg.nameBn, bg.nameEn) }}</option>
                }
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="fd-avail">
                {{ i18n.locale() === 'bn' ? 'প্রস্তুতি অবস্থা' : 'Availability' }}
              </label>
              <select id="fd-avail" class="form-control" [(ngModel)]="availabilityStatus" (ngModelChange)="search(1)">
                <option value="AVAILABLE">{{ i18n.t('available') }}</option>
                <option value="UNAVAILABLE">{{ i18n.t('unavailable') }}</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="fd-date">
                {{ i18n.locale() === 'bn' ? 'রক্ত প্রয়োজনের তারিখ (ঐচ্ছিক)' : 'Needed Date (Optional)' }}
              </label>
              <input id="fd-date" type="date" class="form-control" [(ngModel)]="neededDate" (ngModelChange)="search(1)" />
            </div>
          </div>

          <label class="checkbox-row date-filter-chk">
            <input type="checkbox" [(ngModel)]="onlyAvailableOnDate" (ngModelChange)="search(1)" />
            <span>
              {{
                i18n.locale() === 'bn'
                  ? 'শুধুমাত্র নির্বাচিত তারিখে (বা আজ) প্রস্তুত রক্তদাতাদের দেখান'
                  : 'Only show donors available on the selected date (or today)'
              }}
            </span>
          </label>

          <app-location-cascade
            #locCascade
            idPrefix="fd-loc"
            [allowAllBangladesh]="true"
            [defaultToShyamnagar]="!hasInitialLocationQuery"
            [initialSelection]="initialLocation"
            (selectionChange)="onLocationChange($event)"
          />

          <button type="button" class="btn btn-primary" (click)="search(1)">
            {{ i18n.t('searchNow') }}
          </button>
        </div>

        <div class="results-area">
          <app-state-feedback
            [loading]="loading()"
            [error]="error()"
            [empty]="!loading() && !error() && donors().length === 0"
            [emptyMessage]="
              i18n.locale() === 'bn'
                ? 'এই এলাকায় নির্বাচিত রক্তের গ্রুপের কোনো প্রস্তুত রক্তদাতা পাওয়া যায়নি। অন্য এলাকা বা সমগ্র বাংলাদেশ নির্বাচন করে দেখুন।'
                : 'No matching available donors found in this area. Try expanding to District, Division, or All Bangladesh.'
            "
            (retry)="search(meta()?.page ?? 1)"
          />

          @if (!loading() && !error() && donors().length === 0 && (currentLocation.upazilaId || currentLocation.districtId || currentLocation.divisionId)) {
            <div class="empty-expand">
              <button type="button" class="btn btn-navy btn-sm" (click)="locCascade.selectAllBangladesh()">
                {{ i18n.locale() === 'bn' ? 'সমগ্র বাংলাদেশে খুঁজুন' : 'Search Across All Bangladesh' }}
              </button>
            </div>
          }

          @if (donors().length > 0) {
            <div class="grid grid-3">
              @for (donor of donors(); track donor.id) {
                <article class="card donor-card">
                  <div class="donor-top">
                    <div class="donor-identity">
                      <img [src]="donorPhoto(donor)" [alt]="donor.displayName" class="donor-avatar" />
                      <span class="blood-badge">{{ donor.bloodGroup.code }}</span>
                    </div>
                    <app-status-badge [status]="donor.schedule?.effectiveStatus || donor.availabilityStatus" />
                  </div>
                  <h2 class="donor-name">{{ donor.displayName }}</h2>
                  <p class="donor-loc">
                    📍 {{ i18n.pick(donor.location.upazila.nameBn, donor.location.upazila.nameEn) }},
                    {{ i18n.pick(donor.location.district.nameBn, donor.location.district.nameEn) }}
                    @if (donor.location.localArea) {
                      <span>({{ donor.location.localArea }})</span>
                    }
                  </p>
                  @if (donor.schedule) {
                    <p class="donor-schedule">
                      🗓 {{ i18n.pick(donor.schedule.summaryBn, donor.schedule.summaryEn) }}
                    </p>
                  }
                  <div class="donor-meta">
                    <span class="pill" [class.pill-success]="donor.eligibility.isEligibleByDate" [class.pill-warning]="!donor.eligibility.isEligibleByDate">
                      {{ donor.eligibility.isEligibleByDate ? i18n.t('eligibleNow') : i18n.t('cooldownPeriod') }}
                    </span>
                    @if (donor.lastDonationDate) {
                      <span class="last-don">
                        {{ i18n.locale() === 'bn' ? 'সর্বশেষ রক্তদান:' : 'Last donated:' }}
                        {{ donor.lastDonationDate | dhakaDate:'date' }}
                      </span>
                    }
                  </div>
                  <a [routerLink]="['/donor', donor.id]" class="btn btn-navy btn-sm donor-btn">
                    {{ i18n.locale() === 'bn' ? 'প্রোফাইল ও যোগাযোগ' : 'View Profile & Contact' }}
                  </a>
                </article>
              }
            </div>

            @if (meta(); as m) {
              <div class="pagination-bar">
                <button type="button" class="btn btn-outline btn-sm" [disabled]="!m.hasPrev" (click)="search(m.page - 1)">
                  {{ i18n.t('prevPage') }}
                </button>
                <span>{{ m.page }} / {{ m.totalPages }} ({{ m.total }})</span>
                <button type="button" class="btn btn-outline btn-sm" [disabled]="!m.hasNext" (click)="search(m.page + 1)">
                  {{ i18n.t('nextPage') }}
                </button>
              </div>
            }
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .filter-box {
        margin-top: 16px;
        margin-bottom: 24px;
      }
      .donor-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .donor-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .donor-identity {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .donor-avatar {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid var(--nbb-border);
      }
      .donor-name {
        margin: 4px 0 0;
        font-size: 1.125rem;
        color: var(--nbb-navy);
      }
      .donor-loc {
        margin: 0;
        color: var(--nbb-text-muted);
        font-size: 0.925rem;
      }
      .donor-schedule {
        margin: 0;
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--nbb-navy);
      }
      .date-filter-chk {
        margin-bottom: 12px;
      }
      .donor-meta {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
      }
      .last-don {
        font-size: 0.85rem;
        color: var(--nbb-text-muted);
      }
      .donor-btn {
        margin-top: auto;
      }
      .empty-expand {
        display: flex;
        justify-content: center;
        margin-top: 12px;
      }
      .pagination-bar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        margin-top: 24px;
      }
    `,
  ],
})
export class FindDonorsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);

  readonly bloodGroups = signal<BloodGroup[]>([]);
  readonly donors = signal<PublicDonorSummary[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  @ViewChild('locCascade') locCascade!: LocationCascadeComponent;

  bloodGroupId = '';
  availabilityStatus = 'AVAILABLE';
  neededDate = '';
  onlyAvailableOnDate = false;
  hasInitialLocationQuery = false;
  initialLocation: Partial<LocationSelection> = {};
  currentLocation: LocationSelection = {
    divisionId: '',
    districtId: '',
    upazilaId: '',
    unionId: '',
  };

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'রক্তদাতা খুঁজুন | Find Blood Donors',
      description:
        'শ্যামনগর, সাতক্ষীরা এবং বাংলাদেশের সকল জেলা-উপজেলায় যাচাইকৃত ও সক্রিয় রক্তদাতা অনুসন্ধান করুন।',
      canonicalPath: '/find-donors',
    });

    const qp = this.route.snapshot.queryParamMap;
    this.bloodGroupId = qp.get('bloodGroupId') ?? '';
    const div = qp.get('divisionId') ?? '';
    const dist = qp.get('districtId') ?? '';
    const upz = qp.get('upazilaId') ?? '';
    if (div || dist || upz) {
      this.hasInitialLocationQuery = true;
      this.initialLocation = { divisionId: div, districtId: dist, upazilaId: upz };
      this.currentLocation = {
        divisionId: div,
        districtId: dist,
        upazilaId: upz,
        unionId: '',
      };
    }

    this.api.get<BloodGroup[]>('/blood-groups').subscribe({
      next: (groups) => this.bloodGroups.set(groups),
    });

    this.search(1);
  }

  onLocationChange(sel: LocationSelection): void {
    this.currentLocation = sel;
    this.search(1);
  }

  donorPhoto(donor: PublicDonorSummary): string {
    return resolveDonorPhoto(donor);
  }

  search(page: number): void {
    this.loading.set(true);
    this.error.set('');
    this.api
      .getPaged<PublicDonorSummary[]>('/donors/search', {
        bloodGroupId: this.bloodGroupId || undefined,
        divisionId: this.currentLocation.divisionId || undefined,
        districtId: this.currentLocation.districtId || undefined,
        upazilaId: this.currentLocation.upazilaId || undefined,
        availabilityStatus: this.availabilityStatus,
        neededDate: this.neededDate || undefined,
        onlyAvailableOnDate: this.onlyAvailableOnDate ? 'true' : undefined,
        page,
        limit: 12,
      })
      .subscribe({
        next: (res) => {
          this.donors.set(res.items);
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
