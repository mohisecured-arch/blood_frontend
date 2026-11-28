export type LocaleCode = 'bn' | 'en';
export type RoleName = 'SUPER_ADMIN' | 'ADMIN' | 'DONOR';
export type DonorApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type DonorAvailabilityStatus = 'AVAILABLE' | 'UNAVAILABLE';
export type BloodRequestStatus =
  | 'PENDING'
  | 'VERIFIED'
  | 'PUBLISHED'
  | 'DONOR_CONTACTED'
  | 'FULFILLED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REJECTED';
export type BloodRequestTrackingStage =
  | 'SUBMITTED'
  | 'ADMIN_APPROVED'
  | 'DONOR_ASSIGNED'
  | 'DONOR_NOTIFIED'
  | 'DONOR_ACCEPTED'
  | 'DONOR_ON_THE_WAY'
  | 'BLOOD_RECEIVED'
  | 'DONOR_DECLINED'
  | 'CANCELLED'
  | 'REJECTED';
export type UrgencyLevel = 'CRITICAL' | 'URGENT' | 'STANDARD';

export interface DonorSchedule {
  availabilityMode: 'ALWAYS' | 'WEEKDAYS' | 'DATES';
  availableWeekdays: string[];
  availableDates: string[];
  availableFromDate: string | null;
  availableToDate: string | null;
  availabilityNote: string | null;
  isAvailableOnDate: boolean;
  effectiveStatus: 'AVAILABLE_TODAY' | 'SCHEDULED' | 'UNAVAILABLE';
  summaryBn: string;
  summaryEn: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  correlationId?: string;
  timestamp: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface BloodGroup {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
  rhFactor?: string;
  sortOrder?: number;
}

export interface LocationItem {
  id: string;
  parentId?: string | null;
  type?: string;
  code?: string;
  slug?: string;
  nameEn: string;
  nameBn: string;
  isDefaultSearch?: boolean;
}

export interface DefaultLocationResponse {
  division: LocationItem | null;
  district: LocationItem | null;
  upazila: LocationItem | null;
}

export interface PublicStatistics {
  approvedDonors: number;
  availableDonors: number;
  totalDonations: number;
  activeRequests: number;
  fulfilledRequests: number;
  coveredDistricts: number;
  coveredUpazilas: number;
  bloodGroupCounts?: Record<string, number>;
  isDemoEnvironment: boolean;
  computedAt: string;
}

export interface PublicDonorSummary {
  id: string;
  displayName: string;
  photoUrl?: string | null;
  bloodGroup: BloodGroup;
  availabilityStatus: DonorAvailabilityStatus;
  schedule?: DonorSchedule;
  lastDonationDate: string | null;
  totalDonationsCount: number;
  eligibility: {
    isEligibleByDate: boolean;
    nextEligibleDate: string | null;
  };
  location: {
    division: LocationItem;
    district: LocationItem;
    upazila: LocationItem;
    union: LocationItem | null;
    localArea: string | null;
  };
  contactPermissions: {
    allowCall: boolean;
    allowWhatsApp: boolean;
  };
}

export interface PublicDonorDetail extends PublicDonorSummary {
  contactActions: {
    phoneNumber: string | null;
    telUrl: string | null;
    whatsappUrl: string | null;
    prefilledMessageBn: string | null;
  };
}

export interface PublicBloodRequest {
  id: string;
  requestNumber: string;
  patientName: string;
  contactPersonName: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  hospitalName: string;
  addressDetails: string | null;
  location: {
    division: LocationItem;
    district: LocationItem;
    upazila: LocationItem;
    union: LocationItem | null;
  };
  requiredAt: string;
  expiresAt: string;
  urgencyLevel: UrgencyLevel;
  description: string | null;
  status: BloodRequestStatus;
  publishedAt: string | null;
  contactPermissions: {
    allowContact: boolean;
  };
  contactActions: {
    phoneNumber: string | null;
    telUrl: string | null;
    whatsappUrl: string | null;
    prefilledMessageBn: string | null;
  };
}

export interface CampaignItem {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  descriptionBn: string;
  descriptionEn: string;
  locationTextBn: string;
  locationTextEn: string;
  startsAt: string;
  endsAt: string;
  status: string;
  isPublished: boolean;
  imageUrl: string | null;
  upazila?: LocationItem | null;
}

export interface FaqItem {
  id: string;
  questionBn: string;
  questionEn: string;
  answerBn: string;
  answerEn: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface WebsiteContentItem {
  id: string;
  key: string;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  metadataJson?: Record<string, any> | null;
  isPublished: boolean;
}

export interface AuthSessionUser {
  id: string;
  displayName: string;
  email: string | null;
  phoneE164?: string | null;
  photoUrl?: string | null;
  preferredLocale: string;
  roles: RoleName[];
  donorId?: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  user: AuthSessionUser;
}

export interface HomePayload {
  statistics: PublicStatistics;
  bloodGroups: BloodGroup[];
  defaultLocation: DefaultLocationResponse;
  urgentRequests: PublicBloodRequest[];
  campaigns: CampaignItem[];
  faqs: FaqItem[];
  content: {
    about: WebsiteContentItem | null;
    guide: WebsiteContentItem | null;
    contact: WebsiteContentItem | null;
  };
  settings: Record<string, any>;
}
