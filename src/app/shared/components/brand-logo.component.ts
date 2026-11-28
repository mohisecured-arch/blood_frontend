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
        <rect width="64" height="64" rx="16" fill="#E11D38" />
        <path
          d="M32 10C32 10 16 27.2 16 38.5C16 47.6127 23.1634 55 32 55C40.8366 55 48 47.6127 48 38.5C48 27.2 32 10 32 10Z"
          fill="#FFFFFF"
        />
        <path
          d="M32 27V43M24 35H40"
          stroke="#E11D38"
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
        gap: 9px;
        min-width: 0;
      }
      .nbb-brand-icon {
        flex-shrink: 0;
        width: 30px;
        height: 30px;
      }
      .nbb-brand-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
        min-width: 0;
        overflow: hidden;
      }
      .nbb-brand-name {
        font-weight: 800;
        font-size: clamp(0.84rem, 3.6vw, 1.06rem);
        color: var(--nbb-navy);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .nbb-brand-tag {
        display: none;
        font-size: 0.74rem;
        font-weight: 600;
        color: var(--nbb-primary);
        white-space: nowrap;
      }
      @media (min-width: 420px) {
        .nbb-brand-icon {
          width: 34px;
          height: 34px;
        }
      }
      @media (min-width: 520px) {
        .nbb-brand-icon {
          width: 40px;
          height: 40px;
        }
        .nbb-brand-tag {
          display: block;
        }
      }
    `,
  ],
})
export class BrandLogoComponent {
  readonly i18n = inject(I18nService);
  @Input() compact = false;
}
