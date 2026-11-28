import { Component, inject, Input } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="pill" [class]="cssClass">{{ label }}</span>`,
})
export class StatusBadgeComponent {
  private readonly i18n = inject(I18nService);
  @Input() status = '';

  get cssClass(): string {
    switch (this.status) {
      case 'APPROVED':
      case 'AVAILABLE':
      case 'PUBLISHED':
      case 'FULFILLED':
      case 'VERIFIED':
        return 'pill-success';
      case 'CRITICAL':
      case 'REJECTED':
      case 'SUSPENDED':
      case 'EXPIRED':
      case 'CANCELLED':
        return 'pill-danger';
      case 'URGENT':
      case 'PENDING':
      case 'DONOR_CONTACTED':
        return 'pill-warning';
      default:
        return 'pill-navy';
    }
  }

  get label(): string {
    const bn = this.i18n.locale() === 'bn';
    const labels: Record<string, [string, string]> = {
      AVAILABLE: ['রক্তদানে প্রস্তুত', 'Available'],
      UNAVAILABLE: ['অপ্রস্তুত', 'Unavailable'],
      APPROVED: ['অনুমোদিত', 'Approved'],
      PENDING: ['অপেক্ষমাণ', 'Pending'],
      REJECTED: ['প্রত্যাখ্যাত', 'Rejected'],
      SUSPENDED: ['স্থগিত', 'Suspended'],
      VERIFIED: ['যাচাইকৃত', 'Verified'],
      PUBLISHED: ['প্রকাশিত', 'Published'],
      DONOR_CONTACTED: ['যোগাযোগ চলছে', 'Donor Contacted'],
      FULFILLED: ['সম্পন্ন', 'Fulfilled'],
      CANCELLED: ['বাতিল', 'Cancelled'],
      EXPIRED: ['মেয়াদোত্তীর্ণ', 'Expired'],
      CRITICAL: ['অতি জরুরি', 'Critical'],
      URGENT: ['জরুরি', 'Urgent'],
      STANDARD: ['সাধারণ', 'Standard'],
    };
    const match = labels[this.status];
    return match ? (bn ? match[0] : match[1]) : this.status;
  }
}
