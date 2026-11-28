import { Component, EventEmitter, HostListener, inject, Input, Output } from '@angular/core';
import { AlertTriangle, LogOut, LucideAngularModule, X } from 'lucide-angular';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (open) {
      <div class="dlg-backdrop" (click)="cancelled.emit()">
        <div
          class="dlg-card"
          role="dialog"
          aria-modal="true"
          [attr.aria-labelledby]="'confirm-dlg-title'"
          (click)="$event.stopPropagation()"
        >
          <div class="dlg-head">
            <div class="dlg-title-row">
              <span class="dlg-icon" [class.dlg-danger]="danger">
                <lucide-icon [img]="danger ? AlertIcon : LogoutIcon" [size]="20" />
              </span>
              <h2 id="confirm-dlg-title" class="dlg-title">{{ title }}</h2>
            </div>
            <button
              type="button"
              class="dlg-close"
              (click)="cancelled.emit()"
              [attr.aria-label]="i18n.locale() === 'bn' ? 'বন্ধ করুন' : 'Close'"
            >
              <lucide-icon [img]="CloseIcon" [size]="18" />
            </button>
          </div>
          <p class="dlg-msg">{{ message }}</p>
          <div class="dlg-actions">
            <button type="button" class="btn btn-outline" (click)="cancelled.emit()">
              {{ cancelLabel || (i18n.locale() === 'bn' ? 'বাতিল' : 'Cancel') }}
            </button>
            <button
              type="button"
              class="btn"
              [class.btn-primary]="danger"
              [class.btn-navy]="!danger"
              (click)="confirmed.emit()"
            >
              {{ confirmLabel || (i18n.locale() === 'bn' ? 'নিশ্চিত করুন' : 'Confirm') }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .dlg-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(2px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 100;
      }
      .dlg-card {
        width: 100%;
        max-width: 400px;
        background: #FFFFFF;
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 20px 44px rgba(15, 23, 42, 0.25);
        border: 1px solid var(--nbb-border);
      }
      .dlg-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .dlg-title-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .dlg-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: #EFF6FF;
        color: #152B50;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .dlg-icon.dlg-danger {
        background: #FCE8EC;
        color: #D71936;
      }
      .dlg-title {
        margin: 0;
        font-size: 1.08rem;
        font-weight: 800;
        color: #152B50;
      }
      .dlg-close {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        border: 1px solid var(--nbb-border);
        background: #FFFFFF;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #475569;
      }
      .dlg-msg {
        margin: 0 0 18px;
        font-size: 0.94rem;
        color: #475569;
        line-height: 1.5;
      }
      .dlg-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        flex-wrap: wrap;
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  readonly i18n = inject(I18nService);
  readonly LogoutIcon = LogOut;
  readonly AlertIcon = AlertTriangle;
  readonly CloseIcon = X;

  @Input() open = false;
  @Input() title = '';
  @Input() message = '';
  @Input() confirmLabel = '';
  @Input() cancelLabel = '';
  @Input() danger = true;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) {
      this.cancelled.emit();
    }
  }
}
