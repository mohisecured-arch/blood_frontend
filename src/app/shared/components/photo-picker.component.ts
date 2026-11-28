import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  selector: 'app-photo-picker',
  standalone: true,
  template: `
    <div class="photo-picker">
      <div class="photo-preview-box">
        @if (value) {
          <img [src]="value" alt="Selected profile photo" class="photo-thumb" />
        } @else {
          <span class="photo-placeholder" aria-hidden="true">📷</span>
        }
      </div>

      <div class="photo-actions">
        <label class="btn btn-outline btn-sm upload-lbl">
          {{
            value
              ? (i18n.locale() === 'bn' ? 'ছবি পরিবর্তন করুন' : 'Change Photo')
              : (i18n.locale() === 'bn' ? 'ছবি আপলোড করুন (ঐচ্ছিক)' : 'Upload Photo (Optional)')
          }}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden-file"
            (change)="onFileSelected($event)"
          />
        </label>
        @if (value) {
          <button type="button" class="btn btn-soft btn-sm" (click)="clear()">
            {{ i18n.locale() === 'bn' ? 'মুছে ফেলুন' : 'Remove' }}
          </button>
        }
        <span class="form-hint">
          {{
            i18n.locale() === 'bn'
              ? 'JPG, PNG বা WebP (স্বয়ংক্রিয়ভাবে রিসাইজ হবে)'
              : 'JPG, PNG, or WebP (auto-compressed)'
          }}
        </span>
      </div>
    </div>
  `,
  styles: [
    `
      .photo-picker {
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
        padding: 12px;
        border: 1.5px dashed #CBD5E1;
        border-radius: 12px;
        background: var(--nbb-surface);
      }
      .photo-preview-box {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        overflow: hidden;
        background: #E2E8F0;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        border: 2px solid #FFFFFF;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
      }
      .photo-thumb {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .photo-placeholder {
        font-size: 1.65rem;
      }
      .photo-actions {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
      }
      .upload-lbl {
        position: relative;
        cursor: pointer;
      }
      .hidden-file {
        display: none;
      }
    `,
  ],
})
export class PhotoPickerComponent {
  readonly i18n = inject(I18nService);
  @Input() value: string | null = null;
  @Output() valueChange = new EventEmitter<string>();

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;

      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          this.value = compressed;
          this.valueChange.emit(compressed);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  clear(): void {
    this.value = '';
    this.valueChange.emit('');
  }
}
