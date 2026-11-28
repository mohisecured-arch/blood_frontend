import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { PublicBloodRequest } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-blood-request-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <section class="section">
      <div class="container">
        <a routerLink="/blood-requests" class="btn btn-outline btn-sm back-btn">
          ← {{ i18n.t('navRequests') }}
        </a>

        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

        @if (request(); as req) {
          <div class="card">
            <div class="header-row">
              <span class="blood-badge">{{ req.bloodGroup.code }}</span>
              <div>
                <h1 class="section-title">{{ req.hospitalName }}</h1>
                <p class="section-subtitle">{{ req.requestNumber }}</p>
              </div>
              <app-status-badge [status]="req.urgencyLevel" />
            </div>

            <div class="info-grid">
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'রোগী:' : 'Patient:' }}</strong>
                <p>{{ req.patientName }}</p>
              </div>
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'যোগাযোগকারী:' : 'Contact Person:' }}</strong>
                <p>{{ req.contactPersonName }}</p>
              </div>
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'প্রয়োজনীয় পরিমাণ:' : 'Units Needed:' }}</strong>
                <p>{{ req.unitsNeeded }}</p>
              </div>
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'প্রয়োজনের সময়:' : 'Required At:' }}</strong>
                <p>{{ req.requiredAt | dhakaDate }}</p>
              </div>
              <div>
                <strong>{{ i18n.locale() === 'bn' ? 'অবস্থান:' : 'Location:' }}</strong>
                <p>
                  {{ i18n.pick(req.location.upazila.nameBn, req.location.upazila.nameEn) }},
                  {{ i18n.pick(req.location.district.nameBn, req.location.district.nameEn) }}
                </p>
              </div>
            </div>

            @if (req.description) {
              <p class="desc-text">{{ req.description }}</p>
            }

            <div class="contact-box">
              @if (req.contactActions.telUrl || req.contactActions.whatsappUrl) {
                <div class="contact-actions">
                  @if (req.contactActions.telUrl) {
                    <a [href]="req.contactActions.telUrl" class="btn btn-primary">
                      📞 {{ i18n.locale() === 'bn' ? 'যোগাযোগকারীকে কল করুন' : 'Call Contact Person' }}
                      ({{ req.contactActions.phoneNumber }})
                    </a>
                  }
                  @if (req.contactActions.whatsappUrl) {
                    <a
                      [href]="req.contactActions.whatsappUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn btn-success"
                    >
                      💬 {{ i18n.t('whatsappContact') }}
                    </a>
                  }
                </div>
                @if (req.contactActions.whatsappUrl) {
                  <p class="form-hint">{{ i18n.t('whatsappDisclaimer') }}</p>
                }
              } @else {
                <div class="alert alert-info">
                  {{
                    i18n.locale() === 'bn'
                      ? 'এই আবেদনে সরাসরি ফোন নম্বর প্রকাশের সম্মতি দেওয়া হয়নি।'
                      : 'Direct phone contact sharing was not enabled for this request.'
                  }}
                </div>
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
      .header-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 14px;
        margin-bottom: 18px;
      }
      .info-grid {
        display: grid;
        gap: 14px;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        padding-block: 16px;
        border-top: 1px solid var(--nbb-border);
        border-bottom: 1px solid var(--nbb-border);
      }
      .desc-text {
        margin-top: 14px;
      }
      .contact-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 16px;
      }
    `,
  ],
})
export class BloodRequestDetailComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  readonly i18n = inject(I18nService);

  readonly request = signal<PublicBloodRequest | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.loading.set(true);
    this.error.set('');
    this.api.get<PublicBloodRequest>(`/blood-requests/${id}`).subscribe({
      next: (res) => {
        this.request.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }
}
