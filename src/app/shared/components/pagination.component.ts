import { Component, inject, input, output } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { PaginationMeta } from '../../core/models/api.models';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    @if (meta(); as m) {
      @if (m.totalPages > 1) {
        <div
          class="no-print"
          style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-top:1rem; padding-top:0.75rem; border-top:1px solid var(--nbb-border);"
        >
          <span style="font-size:0.88rem; color:var(--nbb-muted);">
            {{ i18n.locale() === 'bn' ? 'পৃষ্ঠা ' + m.page + ' / ' + m.totalPages + ' (মোট ' + m.total + ')' : 'Page ' + m.page + ' of ' + m.totalPages + ' (' + m.total + ' total)' }}
          </span>
          <div style="display:flex; gap:0.5rem;">
            <button
              type="button"
              class="btn btn-outline"
              style="min-height:38px; padding:0.3rem 0.75rem;"
              [disabled]="m.page <= 1"
              (click)="pageChange.emit(m.page - 1)"
            >
              {{ i18n.t('prevPage') }}
            </button>
            <button
              type="button"
              class="btn btn-outline"
              style="min-height:38px; padding:0.3rem 0.75rem;"
              [disabled]="m.page >= m.totalPages"
              (click)="pageChange.emit(m.page + 1)"
            >
              {{ i18n.t('nextPage') }}
            </button>
          </div>
        </div>
      }
    }
  `,
})
export class PaginationComponent {
  readonly meta = input<PaginationMeta | null>(null);
  readonly pageChange = output<number>();
  readonly i18n = inject(I18nService);
}
