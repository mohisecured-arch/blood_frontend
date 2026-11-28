import { Component, inject, OnInit, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [StateFeedbackComponent],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'রিপোর্ট ও পরিসংখ্যান' : 'Reports & Analytics' }}</h1>
    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (donorReport() && requestReport()) {
      <div class="grid grid-2">
        <div class="card">
          <h2>Donors by Blood Group</h2>
          <div class="table-responsive">
            <table class="nbb-table">
              <thead><tr><th>Blood Group</th><th>Count</th></tr></thead>
              <tbody>
                @for (row of donorReport().byBloodGroup; track row.bloodGroup?.id) {
                  <tr>
                    <td><span class="pill pill-danger">{{ row.bloodGroup?.code }}</span></td>
                    <td><strong>{{ row.count }}</strong></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h2>Blood Requests by Status</h2>
          <div class="table-responsive">
            <table class="nbb-table">
              <thead><tr><th>Status</th><th>Count</th></tr></thead>
              <tbody>
                @for (row of requestReport().byStatus; track row.status) {
                  <tr>
                    <td>{{ row.status }}</td>
                    <td><strong>{{ row.count }}</strong></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    }
  `,
})
export class AdminReportsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly donorReport = signal<any>(null);
  readonly requestReport = signal<any>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.get('/admin/reports/donors').subscribe({
      next: (dr) => {
        this.donorReport.set(dr);
        this.api.get('/admin/reports/requests').subscribe({
          next: (rr) => {
            this.requestReport.set(rr);
            this.loading.set(false);
          },
          error: () => {
            this.error.set(this.i18n.t('errorGeneric'));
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
}
