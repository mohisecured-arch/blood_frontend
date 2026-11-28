import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  selector: 'app-state-feedback',
  standalone: true,
  template: `
    @if (loading) {
      <div class="card state-box" role="status" aria-live="polite">
        <div class="spinner" aria-hidden="true"></div>
        <p>{{ i18n.t('loading') }}</p>
      </div>
    } @else if (error) {
      <div class="card state-box state-error" role="alert">
        <p>{{ error }}</p>
        @if (showRetry) {
          <button type="button" class="btn btn-outline btn-sm" (click)="retry.emit()">
            {{ i18n.t('retry') }}
          </button>
        }
      </div>
    } @else if (empty) {
      <div class="card state-box">
        <p>{{ emptyMessage }}</p>
      </div>
    }
  `,
  styles: [
    `
      .state-box {
        text-align: center;
        padding: 32px 20px;
        color: var(--nbb-text-muted);
      }
      .state-error {
        border-color: #FECACA;
        background: #FEF2F2;
        color: var(--nbb-danger);
      }
      .spinner {
        width: 36px;
        height: 36px;
        border: 4px solid var(--nbb-primary-soft);
        border-top-color: var(--nbb-primary);
        border-radius: 50%;
        margin: 0 auto 12px;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class StateFeedbackComponent {
  readonly i18n = inject(I18nService);
  @Input() loading = false;
  @Input() error = '';
  @Input() empty = false;
  @Input() emptyMessage = '';
  @Input() showRetry = true;
  @Output() retry = new EventEmitter<void>();
}
