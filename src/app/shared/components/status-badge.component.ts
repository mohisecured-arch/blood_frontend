import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';

const BADGE_MAP: Record<
  string,
  { bn: string; en: string; cls: string }
> = {
  // Donor / Generic Availability & Approval
  AVAILABLE: { bn: 'প্রস্তুত', en: 'Available', cls: 'pill-success' },
  UNAVAILABLE: { bn: 'অপ্রস্তুত', en: 'Unavailable', cls: 'pill-warning' },
  PENDING: { bn: 'অপেক্ষমাণ', en: 'Pending', cls: 'pill-warning' },
  APPROVED: { bn: 'অনুমোদিত', en: 'Approved', cls: 'pill-success' },
  VERIFIED: { bn: 'যাচাইকৃত', en: 'Verified', cls: 'pill-info' },
  PUBLISHED: { bn: 'প্রকাশিত', en: 'Published', cls: 'pill-info' },
  DONOR_CONTACTED: { bn: 'রক্তদাতা যুক্ত', en: 'Donor Assigned', cls: 'pill-info' },
  FULFILLED: { bn: 'সম্পন্ন', en: 'Fulfilled', cls: 'pill-success' },
  REJECTED: { bn: 'প্রত্যাখ্যাত', en: 'Rejected', cls: 'pill-danger' },
  SUSPENDED: { bn: 'স্থগিত', en: 'Suspended', cls: 'pill-danger' },
  CANCELLED: { bn: 'বাতিল', en: 'Cancelled', cls: 'pill-neutral' },
  EXPIRED: { bn: 'মেয়াদোত্তীর্ণ', en: 'Expired', cls: 'pill-neutral' },

  // Blood Request Tracking Stages (Canonical + Exceptional)
  APPLICATION_SUBMITTED: { bn: 'আবেদন জমা হয়েছে', en: 'Submitted', cls: 'pill-info' },
  APPROVED_BY_ADMIN: { bn: 'অ্যাডমিন অনুমোদিত', en: 'Admin Approved', cls: 'pill-info' },
  DONOR_ASSIGNED: { bn: 'রক্তদাতা নির্ধারিত', en: 'Donor Assigned', cls: 'pill-info' },
  DONOR_NOTIFIED: { bn: 'রক্তদাতা অবহিত', en: 'Donor Notified', cls: 'pill-warning' },
  DONOR_ACCEPTED: { bn: 'রক্তদাতা সম্মত', en: 'Donor Accepted', cls: 'pill-success' },
  DONOR_ON_THE_WAY: { bn: 'রওনা দিয়েছেন', en: 'On the Way', cls: 'pill-success' },
  BLOOD_RECEIVED: { bn: 'রক্ত গ্রহণ সম্পন্ন', en: 'Blood Received', cls: 'pill-success' },
  APPLICATION_REJECTED: { bn: 'আবেদন প্রত্যাখ্যাত', en: 'Rejected', cls: 'pill-danger' },
  DONOR_DECLINED: { bn: 'রক্তদাতা অপারগ', en: 'Donor Declined', cls: 'pill-warning' },
  DONOR_UNAVAILABLE: { bn: 'রক্তদাতা অনুপলব্ধ', en: 'Donor Unavailable', cls: 'pill-warning' },
  DONOR_REASSIGNED: { bn: 'রক্তদাতা পরিবর্তিত', en: 'Reassigned', cls: 'pill-info' },
  APPLICATION_CANCELLED: { bn: 'আবেদন বাতিল', en: 'Cancelled', cls: 'pill-neutral' },
  APPLICATION_EXPIRED: { bn: 'মেয়াদোত্তীর্ণ', en: 'Expired', cls: 'pill-neutral' },

  // DonorAssignmentStatus
  ASSIGNED: { bn: 'নির্ধারিত', en: 'Assigned', cls: 'pill-info' },
  NOTIFIED: { bn: 'অবহিত', en: 'Notified', cls: 'pill-warning' },
  ACCEPTED: { bn: 'গৃহীত', en: 'Accepted', cls: 'pill-success' },
  DECLINED: { bn: 'অপারগ', en: 'Declined', cls: 'pill-danger' },
  ON_THE_WAY: { bn: 'পথে আছেন', en: 'On the Way', cls: 'pill-success' },
  REASSIGNED: { bn: 'পুনঃনির্ধারিত', en: 'Reassigned', cls: 'pill-info' },
  COMPLETED: { bn: 'সম্পন্ন', en: 'Completed', cls: 'pill-success' },

  // Urgency
  CRITICAL: { bn: 'অতি জরুরি', en: 'Critical', cls: 'pill-danger' },
  URGENT: { bn: 'জরুরি', en: 'Urgent', cls: 'pill-warning' },
  STANDARD: { bn: 'সাধারণ', en: 'Standard', cls: 'pill-neutral' },
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="pill" [class]="entry().cls">
      {{ i18n.locale() === 'bn' ? entry().bn : entry().en }}
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  readonly i18n = inject(I18nService);

  entry() {
    return (
      BADGE_MAP[this.status()] ?? {
        bn: this.status(),
        en: this.status(),
        cls: 'pill-neutral',
      }
    );
  }
}
