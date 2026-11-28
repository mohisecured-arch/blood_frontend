import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { PublicDonorDetail } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { resolveDonorPhoto } from '../../shared/utils/donor-photo.util';

@Component({
  selector: 'app-donor-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <section class="section">
      <div class="container">
        <a routerLink="/find-donors" class="btn btn-outline btn-sm back-btn">
          ← {{ i18n.t('navFindDonors') }}
        </a>

        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

        @if (donor(); as d) {
          <div class="card detail-card">
            <div class="detail-header">
              <img [src]="donorPhoto(d)" [alt]="d.displayName" class="detail-avatar" />
              <span class="blood-badge">{{ d.bloodGroup.code }}</span>
              <div>
                <h1 class="section-title">{{ d.displayName }}</h1>
                <p class="section-subtitle">
                  {{ i18n.pick(d.bloodGroup.nameBn, d.bloodGroup.nameEn) }}
                </p>
              </div>
              <app-status-badge [status]="d.schedule?.effectiveStatus || d.availabilityStatus" />
            </div>

            <div class="detail-grid">
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'অবস্থান:' : 'Location:' }}</strong>
                <p>
                  @if (d.location.localArea) { {{ d.location.localArea }}, }
                  @if (d.location.union) { {{ i18n.pick(d.location.union.nameBn, d.location.union.nameEn) }}, }
                  {{ i18n.pick(d.location.upazila.nameBn, d.location.upazila.nameEn) }},
                  {{ i18n.pick(d.location.district.nameBn, d.location.district.nameEn) }},
                  {{ i18n.pick(d.location.division.nameBn, d.location.division.nameEn) }}
                </p>
              </div>
              @if (d.schedule) {
                <div>
                  <strong>{{ i18n.locale() === 'bn' ? 'প্রাপ্যতার সময়সূচি:' : 'Availability Schedule:' }}</strong>
                  <p>{{ i18n.pick(d.schedule.summaryBn, d.schedule.summaryEn) }}</p>
                </div>
              }
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'সর্বশেষ রক্তদান:' : 'Last Donation:' }}</strong>
                <p>{{ d.lastDonationDate | dhakaDate:'date' }}</p>
              </div>
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'মোট রক্তদান:' : 'Total Donations:' }}</strong>
                <p>{{ d.totalDonationsCount }}</p>
              </div>
            </div>

            <div class="contact-box">
              <h2>{{ i18n.locale() === 'bn' ? 'যোগাযোগের মাধ্যম' : 'Contact Options' }}</h2>
              @if (d.contactActions.telUrl || d.contactActions.whatsappUrl) {
                <div class="contact-actions">
                  @if (d.contactActions.telUrl) {
                    <a [href]="d.contactActions.telUrl" class="btn btn-primary">
                      📞 {{ i18n.t('callDonor') }} ({{ d.contactActions.phoneNumber }})
                    </a>
                  }
                  @if (d.contactActions.whatsappUrl) {
                    <a
                      [href]="d.contactActions.whatsappUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn btn-success"
                    >
                      💬 {{ i18n.t('whatsappContact') }}
                    </a>
                  }
                </div>
                @if (d.contactActions.whatsappUrl) {
                  <p class="form-hint">{{ i18n.t('whatsappDisclaimer') }}</p>
                }
              } @else {
                <div class="alert alert-info">
                  {{ i18n.t('consentRestrictedNotice') }}
                </div>
                <a routerLink="/request-blood" class="btn btn-primary btn-sm">
                  {{ i18n.t('ctaRequestBlood') }}
                </a>
              }
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .back-btn {
        margin-bottom: 16px;
      }
      .detail-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 14px;
        margin-bottom: 20px;
      }
      .detail-avatar {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid var(--nbb-border);
      }
      .detail-grid {
        display: grid;
        gap: 16px;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        padding-block: 16px;
        border-top: 1px solid var(--nbb-border);
        border-bottom: 1px solid var(--nbb-border);
      }
      .contact-box {
        margin-top: 20px;
      }
      .contact-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-block: 12px;
      }
    `,
  ],
})
export class DonorDetailComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);

  readonly donor = signal<PublicDonorDetail | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  donorPhoto(d: PublicDonorDetail): string {
    return resolveDonorPhoto(d);
  }

  load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.loading.set(true);
    this.error.set('');
    this.api.get<PublicDonorDetail>(`/donors/${id}`).subscribe({
      next: (res) => {
        this.donor.set(res);
        this.seo.updatePageMeta({
          title: `${res.displayName} (${res.bloodGroup.code})`,
          description: `রক্তদাতা ${res.displayName} — রক্তের গ্রুপ ${res.bloodGroup.code}`,
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
