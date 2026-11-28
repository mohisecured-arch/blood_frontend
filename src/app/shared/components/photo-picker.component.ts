import { Component, EventEmitter, inject, Input, OnDestroy, Output, signal } from '@angular/core';
import { LucideAngularModule, Trash2, Upload } from 'lucide-angular';
import { I18nService } from '../../core/i18n/i18n.service';
import { DonorAvatarComponent } from './donor-avatar.component';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

@Component({
  selector: 'app-photo-picker',
  standalone: true,
  imports: [DonorAvatarComponent, LucideAngularModule],
  template: `
    <div class="photo-picker">
      <app-donor-avatar
        [src]="previewUrl() || value"
        [name]="displayName || 'Donor'"
        [size]="72"
      />

      <div class="photo-actions">
        <div class="btn-group">
          <label class="btn btn-outline btn-sm upload-lbl">
            <lucide-icon [img]="UploadIcon" [size]="16" />
            <span>
              {{
                uploading
                  ? (i18n.locale() === 'bn' ? 'আপলোড হচ্ছে...' : 'Uploading...')
                  : previewUrl() || value
                    ? (i18n.locale() === 'bn' ? 'ছবি পরিবর্তন করুন' : 'Change Photo')
                    : (i18n.locale() === 'bn' ? 'ছবি নির্বাচন করুন' : 'Choose Photo')
              }}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              class="hidden-file"
              [disabled]="uploading"
              (change)="onFileSelected($event)"
            />
          </label>

          @if (previewUrl() || value) {
            <button
              type="button"
              class="btn btn-soft btn-sm"
              [disabled]="uploading"
              (click)="clear()"
            >
              <lucide-icon [img]="TrashIcon" [size]="15" />
              <span>{{ i18n.locale() === 'bn' ? 'মুছে ফেলুন' : 'Remove' }}</span>
            </button>
          }
        </div>

        <span class="form-hint">
          {{
            i18n.locale() === 'bn'
              ? 'JPG, JPEG, PNG বা WebP (সর্বোচ্চ ২ মেগাবাইট)'
              : 'JPG, JPEG, PNG, or WebP (max 2 MB)'
          }}
        </span>

        @if (errorMsg()) {
          <span class="form-error" role="alert">{{ errorMsg() }}</span>
        }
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
      .photo-actions {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        flex: 1;
        min-width: 180px;
      }
      .btn-group {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }
      .upload-lbl {
        position: relative;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .hidden-file {
        display: none;
      }
    `,
  ],
})
export class PhotoPickerComponent implements OnDestroy {
  readonly i18n = inject(I18nService);
  readonly UploadIcon = Upload;
  readonly TrashIcon = Trash2;

  @Input() value: string | null = null;
  @Input() displayName = '';
  @Input() uploading = false;

  @Output() fileSelected = new EventEmitter<File>();
  @Output() removeRequested = new EventEmitter<void>();

  readonly previewUrl = signal<string | null>(null);
  readonly errorMsg = signal('');
  private objectUrlToRevoke: string | null = null;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    this.errorMsg.set('');
    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      this.errorMsg.set(
        this.i18n.locale() === 'bn'
          ? 'শুধুমাত্র JPG, JPEG, PNG বা WebP ছবি আপলোড করা যাবে।'
          : 'Only JPG, JPEG, PNG, or WebP files are allowed.',
      );
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      this.errorMsg.set(
        this.i18n.locale() === 'bn'
          ? 'ছবির আকার ২ মেগাবাইটের বেশি হতে পারবে না।'
          : 'Image size must be 2 MB or less.',
      );
      return;
    }

    this.revokeObjectUrl();
    const preview = URL.createObjectURL(file);
    this.objectUrlToRevoke = preview;
    this.previewUrl.set(preview);
    this.fileSelected.emit(file);
  }

  clear(): void {
    this.errorMsg.set('');
    this.revokeObjectUrl();
    this.previewUrl.set(null);
    this.value = null;
    this.removeRequested.emit();
  }

  private revokeObjectUrl(): void {
    if (this.objectUrlToRevoke) {
      URL.revokeObjectURL(this.objectUrlToRevoke);
      this.objectUrlToRevoke = null;
    }
  }

  ngOnDestroy(): void {
    this.revokeObjectUrl();
  }
}
