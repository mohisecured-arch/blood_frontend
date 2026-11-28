import { Component, inject, Input } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  template: `
    <div class="nbb-brand" [class.compact]="compact">
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        class="nbb-brand-icon"
      >
        <rect width="64" height="64" rx="16" fill="#D71936" />
        <path
          d="M32 10C32 10 16 27.2 16 38.5C16 47.6127 23.1634 55 32 55C40.8366 55 48 47.6127 48 38.5C48 27.2 32 10 32 10Z"
          fill="#FFFFFF"
        />
        <path
          d="M32 27V43M24 35H40"
          stroke="#D71936"
          stroke-width="4.5"
          stroke-linecap="round"
        />
      </svg>
      <div class="nbb-brand-text">
        <span class="nbb-brand-name">{{ i18n.t('brandName') }}</span>
        @if (!compact) {
          <span class="nbb-brand-tag">{{ i18n.t('brandTagline') }}</span>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .nbb-brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
      }
      .nbb-brand-icon {
        flex-shrink: 0;
      }
      .nbb-brand-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
      }
      .nbb-brand-name {
        font-weight: 800;
        font-size: 1.05rem;
        color: var(--nbb-navy);
      }
      .nbb-brand-tag {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--nbb-primary);
      }
    `,
  ],
})
export class BrandLogoComponent {
  readonly i18n = inject(I18nService);
  @Input() compact = false;
}
