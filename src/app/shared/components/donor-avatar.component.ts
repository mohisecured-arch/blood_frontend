import { Component, computed, effect, input, signal } from '@angular/core';

@Component({
  selector: 'app-donor-avatar',
  standalone: true,
  template: `
    <span
      class="nbb-avatar-wrap"
      [style.width.px]="size()"
      [style.height.px]="size()"
      role="img"
      [attr.aria-label]="name() || 'Donor'"
    >
      @if (safeSrc() && !imgFailed()) {
        <img
          [src]="safeSrc()!"
          [alt]="name() || 'Donor portrait'"
          loading="lazy"
          (error)="imgFailed.set(true)"
          class="nbb-avatar-img"
        />
      } @else {
        <svg
          class="nbb-avatar-fallback"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <rect width="64" height="64" rx="32" fill="#FCE8EC" />
          <circle cx="32" cy="24" r="11" fill="#152B50" fill-opacity="0.82" />
          <path
            d="M14 54c2.8-9.8 10.1-15 18-15s15.2 5.2 18 15"
            fill="#152B50"
            fill-opacity="0.82"
          />
        </svg>
        @if (initials()) {
          <span class="nbb-avatar-initials" aria-hidden="true">{{ initials() }}</span>
        }
      }
    </span>
  `,
  styles: [
    `
      .nbb-avatar-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 999px;
        overflow: hidden;
        background: #FCE8EC;
        border: 2px solid #FFFFFF;
        box-shadow: 0 2px 6px rgba(21, 43, 80, 0.12);
        flex-shrink: 0;
        user-select: none;
      }
      .nbb-avatar-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .nbb-avatar-fallback {
        width: 100%;
        height: 100%;
        display: block;
      }
      .nbb-avatar-initials {
        position: absolute;
        bottom: 2px;
        right: 2px;
        font-size: 9px;
        font-weight: 800;
        color: #FFFFFF;
        background: #D71936;
        border-radius: 999px;
        padding: 1px 4px;
        line-height: 1.2;
      }
    `,
  ],
})
export class DonorAvatarComponent {
  readonly src = input<string | null | undefined>(null);
  readonly name = input<string>('Donor');
  readonly size = input<number>(48);
  readonly showInitialsBadge = input<boolean>(false);

  readonly imgFailed = signal(false);

  readonly safeSrc = computed(() => {
    const raw = this.src()?.trim();
    if (!raw || raw.startsWith('data:image/')) return null;
    if (
      raw.startsWith('/api/v1/media/') ||
      raw.startsWith('blob:') ||
      /^https?:\/\//i.test(raw)
    ) {
      return raw;
    }
    return null;
  });

  readonly initials = computed(() => {
    if (!this.showInitialsBadge()) return '';
    const words = (this.name() || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 0) return '';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  });

  constructor() {
    effect(() => {
      this.src();
      this.imgFailed.set(false);
    });
  }
}
