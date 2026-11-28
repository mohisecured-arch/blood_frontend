import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { PaginationMeta } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-locations',
  standalone: true,
  imports: [FormsModule, StateFeedbackComponent],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'প্রশাসনিক এলাকা ব্যবস্থাপনা' : 'Location Management' }}</h1>

    <div class="card filter-bar">
      <input class="form-control" [(ngModel)]="search" placeholder="Search division, district, upazila, union..." />
      <select class="form-control" [(ngModel)]="type">
        <option value="">All Levels</option>
        <option value="DIVISION">DIVISION</option>
        <option value="DISTRICT">DISTRICT</option>
        <option value="UPAZILA">UPAZILA</option>
        <option value="UNION">UNION</option>
      </select>
      <button type="button" class="btn btn-navy" (click)="load(1)">Search</button>
    </div>

    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load(1)" />

    @if (items().length > 0) {
      <div class="table-responsive">
        <table class="nbb-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Level</th>
              <th>Bangla Name</th>
              <th>English Name</th>
              <th>Parent</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            @for (l of items(); track l.id) {
              <tr>
                <td><code>{{ l.code }}</code></td>
                <td>{{ l.type }}</td>
                <td>{{ l.nameBn }}</td>
                <td>{{ l.nameEn }}</td>
                <td>{{ l.parent?.nameEn || '—' }}</td>
                <td>
                  <span class="pill" [class.pill-success]="l.isActive" [class.pill-danger]="!l.isActive">
                    {{ l.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (meta(); as m) {
        <div class="pager">
          <button class="btn btn-outline btn-sm" [disabled]="!m.hasPrev" (click)="load(m.page - 1)">Prev</button>
          <span>{{ m.page }} / {{ m.totalPages }} ({{ m.total }})</span>
          <button class="btn btn-outline btn-sm" [disabled]="!m.hasNext" (click)="load(m.page + 1)">Next</button>
        </div>
      }
    }
  `,
  styles: [
    `
      .filter-bar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
      .filter-bar .form-control { flex: 1 1 200px; }
      .pager { display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 16px; }
    `,
  ],
})
export class AdminLocationsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly items = signal<any[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  search = '';
  type = '';

  ngOnInit(): void {
    this.load(1);
  }

  load(page: number): void {
    this.loading.set(true);
    this.api
      .getPaged<any[]>('/admin/locations', {
        search: this.search || undefined,
        type: this.type || undefined,
        page,
        limit: 20,
      })
      .subscribe({
        next: (res) => {
          this.items.set(res.items);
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
