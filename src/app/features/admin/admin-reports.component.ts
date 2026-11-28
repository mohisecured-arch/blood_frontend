import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { PaginationMeta } from '../../core/models/api.models';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

type ReportTab =
  | 'donors'
  | 'receivers'
  | 'donations'
  | 'operations'
  | 'supply-demand'
  | 'eligibility-forecast';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [FormsModule, PaginationComponent, StateFeedbackComponent, StatusBadgeComponent, DhakaDatePipe],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1rem;">
      <div>
        <h1 class="section-title" style="margin:0;">
          {{ i18n.locale() === 'bn' ? 'অ্যাডমিন রিপোর্ট ও এক্সপোর্ট সেন্টার' : 'Admin Reports & Analytics Center' }}
        </h1>
        <p class="section-subtitle" style="margin:0.25rem 0 0;">
          {{ i18n.locale() === 'bn' ? 'প্রকৃত ডাটাবেস রেকর্ড অনুযায়ী ফিল্টারযোগ্য রিপোর্ট, Excel (.xlsx), CSV এবং প্রিন্টযোগ্য PDF' : 'Real database reports with server-side filtering, pagination, Excel (.xlsx), CSV, and printable PDF output' }}
        </p>
      </div>

      <div class="no-print" style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" (click)="exportFile('xlsx')" [disabled]="exportBusy()">
          {{ exportBusy() ? 'Exporting...' : 'Download Excel (.xlsx)' }}
        </button>
        <button type="button" class="btn btn-outline" (click)="exportFile('csv')" [disabled]="exportBusy()">
          Download CSV
        </button>
        <button type="button" class="btn btn-outline" (click)="printReport()">
          Print / Save PDF
        </button>
      </div>
    </div>

    <!-- Category Tabs -->
    <div class="no-print" style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;">
      <button type="button" class="btn" [class.btn-primary]="tab() === 'donors'" [class.btn-outline]="tab() !== 'donors'" (click)="switchTab('donors')">
        {{ i18n.locale() === 'bn' ? 'রক্তদাতা রিপোর্ট' : 'Donor Reports' }}
      </button>
      <button type="button" class="btn" [class.btn-primary]="tab() === 'receivers'" [class.btn-outline]="tab() !== 'receivers'" (click)="switchTab('receivers')">
        {{ i18n.locale() === 'bn' ? 'আবেদন / গ্রহীতা' : 'Receivers / Applications' }}
      </button>
      <button type="button" class="btn" [class.btn-primary]="tab() === 'donations'" [class.btn-outline]="tab() !== 'donations'" (click)="switchTab('donations')">
        {{ i18n.locale() === 'bn' ? 'রক্তদান রিপোর্ট' : 'Donation Analytics' }}
      </button>
      <button type="button" class="btn" [class.btn-primary]="tab() === 'operations'" [class.btn-outline]="tab() !== 'operations'" (click)="switchTab('operations')">
        {{ i18n.locale() === 'bn' ? 'অপারেশনাল ও অডিট' : 'Operations & Audit' }}
      </button>
      <button type="button" class="btn" [class.btn-primary]="tab() === 'supply-demand'" [class.btn-outline]="tab() !== 'supply-demand'" (click)="switchTab('supply-demand')">
        {{ i18n.locale() === 'bn' ? 'সরবরাহ ও চাহিদা' : 'Supply vs Demand' }}
      </button>
      <button type="button" class="btn" [class.btn-primary]="tab() === 'eligibility-forecast'" [class.btn-outline]="tab() !== 'eligibility-forecast'" (click)="switchTab('eligibility-forecast')">
        {{ i18n.locale() === 'bn' ? 'যোগ্যতা পূর্বাভাস' : 'Eligibility Forecast' }}
      </button>
    </div>

    <!-- Reusable Server-Side Filter Bar -->
    <form class="card no-print" (ngSubmit)="applyFilters()" style="margin-bottom:1.25rem;">
      <div class="grid grid-4" style="gap:0.65rem; align-items:end;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Search</label>
          <input class="form-control" [(ngModel)]="filters.search" name="search" placeholder="Name / Phone / Tracking No" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Blood Group</label>
          <select class="form-control" [(ngModel)]="filters.bloodGroupId" name="bloodGroupId">
            <option value="">All Groups</option>
            @for (bg of bloodGroups(); track bg.id) {
              <option [value]="bg.id">{{ bg.code }}</option>
            }
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Division</label>
          <select class="form-control" [(ngModel)]="filters.divisionId" name="divisionId" (ngModelChange)="onDivisionChange($event)">
            <option value="">All Divisions</option>
            @for (div of divisions(); track div.id) {
              <option [value]="div.id">{{ div.nameEn }}</option>
            }
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">District</label>
          <select class="form-control" [(ngModel)]="filters.districtId" name="districtId" (ngModelChange)="onDistrictChange($event)">
            <option value="">All Districts</option>
            @for (d of districts(); track d.id) {
              <option [value]="d.id">{{ d.nameEn }}</option>
            }
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Upazila</label>
          <select class="form-control" [(ngModel)]="filters.upazilaId" name="upazilaId">
            <option value="">All Upazilas</option>
            @for (u of upazilas(); track u.id) {
              <option [value]="u.id">{{ u.nameEn }}</option>
            }
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">From Date</label>
          <input type="date" class="form-control" [(ngModel)]="filters.from" name="from" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">To Date</label>
          <input type="date" class="form-control" [(ngModel)]="filters.to" name="to" />
        </div>

        @if (tab() === 'donors') {
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Approval Status</label>
            <select class="form-control" [(ngModel)]="filters.approvalStatus" name="approvalStatus">
              <option value="">All</option>
              <option value="APPROVED">APPROVED</option>
              <option value="PENDING">PENDING</option>
              <option value="REJECTED">REJECTED</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Availability</label>
            <select class="form-control" [(ngModel)]="filters.availabilityStatus" name="availabilityStatus">
              <option value="">All</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="UNAVAILABLE">UNAVAILABLE</option>
            </select>
          </div>
        }

        @if (tab() === 'receivers' || tab() === 'operations') {
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Application Status</label>
            <select class="form-control" [(ngModel)]="filters.status" name="status">
              <option value="">All</option>
              <option value="PENDING">PENDING</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DONOR_CONTACTED">DONOR_CONTACTED</option>
              <option value="FULFILLED">FULFILLED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="EXPIRED">EXPIRED</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Urgency</label>
            <select class="form-control" [(ngModel)]="filters.urgencyLevel" name="urgencyLevel">
              <option value="">All</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="URGENT">URGENT</option>
              <option value="STANDARD">STANDARD</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Hospital</label>
            <input class="form-control" [(ngModel)]="filters.hospital" name="hospital" placeholder="Hospital filter..." />
          </div>
        }

        @if (tab() === 'operations') {
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Grouping Period</label>
            <select class="form-control" [(ngModel)]="filters.period" name="period">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        }

        <div style="display:flex; gap:0.5rem;">
          <button type="submit" class="btn btn-primary" style="min-height:44px;">Apply</button>
          <button type="button" class="btn btn-outline" style="min-height:44px;" (click)="resetFilters()">Reset</button>
        </div>
      </div>
    </form>

    <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />

    @if (data(); as d) {
      <!-- DONOR REPORTS -->
      @if (tab() === 'donors') {
        @if (d.summary; as s) {
          <div class="grid grid-4" style="margin-bottom:1.25rem;">
            <div class="card stat-card"><div class="stat-value">{{ s.total }}</div><div class="stat-label">Total Donors</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.approved }}</div><div class="stat-label">Approved</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.pending }}</div><div class="stat-label">Pending</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.available }}</div><div class="stat-label">Available</div></div>
          </div>
        }
        <div class="card">
          <div class="table-responsive">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>Name / Phone</th>
                  <th>Group</th>
                  <th>Location</th>
                  <th>Approval</th>
                  <th>Effective Status / Schedule</th>
                  <th>Donations</th>
                </tr>
              </thead>
              <tbody>
                @for (row of d.items; track row.id) {
                  <tr>
                    <td><strong>{{ row.fullName }}</strong><div style="font-size:0.82rem;">{{ row.phone }}</div></td>
                    <td><span class="pill pill-danger">{{ row.bloodGroupCode }}</span></td>
                    <td>{{ row.upazila }}, {{ row.district }}</td>
                    <td><app-status-badge [status]="row.approvalStatus" /></td>
                    <td><app-status-badge [status]="row.effectiveStatus" /> <small>{{ row.scheduleSummaryEn }}</small></td>
                    <td>{{ row.totalDonationsCount }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <app-pagination [meta]="d.meta || null" (pageChange)="onPage($event)" />
        </div>
      }

      <!-- RECEIVERS REPORT -->
      @if (tab() === 'receivers') {
        @if (d.summary; as s) {
          <div class="grid grid-4" style="margin-bottom:1.25rem;">
            <div class="card stat-card"><div class="stat-value">{{ s.total }}</div><div class="stat-label">Total Requests</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.fulfilled }}</div><div class="stat-label">Completed</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.pending }}</div><div class="stat-label">Pending Admin</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.withoutAssignedDonor }}</div><div class="stat-label">Without Donor</div></div>
          </div>
        }
        <div class="card">
          <div class="table-responsive">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>Tracking No</th>
                  <th>Patient & Contact</th>
                  <th>Group / Units</th>
                  <th>Hospital / Area</th>
                  <th>Stage</th>
                  <th>Assigned Donor</th>
                </tr>
              </thead>
              <tbody>
                @for (row of d.items; track row.id) {
                  <tr>
                    <td><strong>{{ row.trackingNumber }}</strong></td>
                    <td>{{ row.patientName }}<div style="font-size:0.82rem;">{{ row.contactPhone }}</div></td>
                    <td><span class="pill pill-danger">{{ row.bloodGroupCode }}</span> {{ row.unitsNeeded }}</td>
                    <td>{{ row.hospitalName }}<div style="font-size:0.82rem;">{{ row.location }}</div></td>
                    <td><app-status-badge [status]="row.trackingStage" /></td>
                    <td>{{ row.assignedDonorName || '—' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <app-pagination [meta]="d.meta || null" (pageChange)="onPage($event)" />
        </div>
      }

      <!-- DONATION ANALYTICS -->
      @if (tab() === 'donations') {
        @if (d.summary; as s) {
          <div class="grid grid-4" style="margin-bottom:1.25rem;">
            <div class="card stat-card"><div class="stat-value">{{ s.totalCompletedDonations }}</div><div class="stat-label">Completed Donations</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.totalUnits }}</div><div class="stat-label">Total Units Donated</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.avgHoursSubmissionToAssignment ?? '—' }}h</div><div class="stat-label">Avg Submit → Assign</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.avgHoursAssignmentToReceived ?? '—' }}h</div><div class="stat-label">Avg Assign → Received</div></div>
          </div>
        }
        <div class="card">
          <div class="table-responsive">
            <table class="nbb-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Donor</th>
                  <th>Group / Units</th>
                  <th>Patient / Tracking Ref</th>
                  <th>Hospital / Location</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                @for (row of d.items; track row.id) {
                  <tr>
                    <td>{{ row.donationDate | dhakaDate:'date' }}</td>
                    <td><strong>{{ row.donorName }}</strong><div><small>{{ row.donorPhone }}</small></div></td>
                    <td><span class="pill pill-danger">{{ row.bloodGroupCode }}</span> {{ row.units }}</td>
                    <td>{{ row.patientName }}<div><small>{{ row.requestNumber || 'Direct' }}</small></div></td>
                    <td>{{ row.hospitalName || '—' }}<div><small>{{ row.location }}</small></div></td>
                    <td>{{ row.confirmationMethod }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <app-pagination [meta]="d.meta || null" (pageChange)="onPage($event)" />
        </div>
      }

      <!-- OPERATIONS REPORT -->
      @if (tab() === 'operations') {
        @if (d.summary; as s) {
          <div class="grid grid-4" style="margin-bottom:1.25rem;">
            <div class="card stat-card"><div class="stat-value">{{ s.approvalRate }}%</div><div class="stat-label">Approval Rate</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.rejectionRate }}%</div><div class="stat-label">Rejection Rate</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.withoutAssignedDonor }}</div><div class="stat-label">Unassigned Requests</div></div>
            <div class="card stat-card"><div class="stat-value">{{ s.avgDonorResponseHours ?? '—' }}h</div><div class="stat-label">Avg Donor Response</div></div>
          </div>
        }
        <div class="card" style="margin-bottom:1.25rem;">
          <h3 style="margin-top:0;">Period Breakdown ({{ d.period }})</h3>
          <div class="table-responsive">
            <table class="nbb-table">
              <thead><tr><th>Period</th><th>Total</th><th>Approved/Active</th><th>Fulfilled</th><th>Rejected</th><th>Cancelled</th><th>Expired</th></tr></thead>
              <tbody>
                @for (p of d.periodBreakdown; track p.periodKey) {
                  <tr>
                    <td><strong>{{ p.periodKey }}</strong></td>
                    <td>{{ p.totalRequests }}</td>
                    <td>{{ p.approvedOrActive }}</td>
                    <td>{{ p.fulfilled }}</td>
                    <td>{{ p.rejected }}</td>
                    <td>{{ p.cancelled }}</td>
                    <td>{{ p.expired }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="card">
            <h3 style="margin-top:0;">Notification Delivery Summary</h3>
            @for (n of d.notificationSummary; track n.channel + n.status) {
              <div style="display:flex; justify-content:space-between; padding:0.35rem 0; border-bottom:1px solid var(--nbb-border);">
                <span>{{ n.channel }} · <app-status-badge [status]="n.status" /></span>
                <strong>{{ n.count }}</strong>
              </div>
            }
          </div>
          <div class="card">
            <h3 style="margin-top:0;">Recent Admin Activity</h3>
            @for (a of d.recentAdminActivity; track a.id) {
              <div style="padding:0.35rem 0; border-bottom:1px solid var(--nbb-border); font-size:0.86rem;">
                <strong>{{ a.action }}</strong> — {{ a.actorName }}
                <div style="color:var(--nbb-muted);">{{ a.createdAt | dhakaDate:'datetime' }}</div>
              </div>
            }
          </div>
        </div>
      }

      <!-- SUPPLY VS DEMAND -->
      @if (tab() === 'supply-demand') {
        <div class="card">
          <div class="table-responsive">
            <table class="nbb-table">
              <thead><tr><th>Blood Group</th><th>Approved Donors</th><th>Available Today</th><th>Eligible Now</th><th>Active Requests</th><th>Fulfillment Rate</th><th>Shortage Risk</th></tr></thead>
              <tbody>
                @for (row of d.items; track row.bloodGroupId) {
                  <tr>
                    <td><span class="pill pill-danger">{{ row.bloodGroupCode }}</span></td>
                    <td>{{ row.approvedDonors }}</td>
                    <td>{{ row.availableToday }}</td>
                    <td>{{ row.eligibleNow }}</td>
                    <td>{{ row.activeRequests }}</td>
                    <td>{{ row.fulfillmentRate }}%</td>
                    <td><strong>{{ row.shortageRisk }}</strong></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- ELIGIBILITY FORECAST -->
      @if (tab() === 'eligibility-forecast') {
        <div class="grid grid-3" style="margin-bottom:1.25rem;">
          <div class="card stat-card"><div class="stat-value">{{ d.eligibleNowCount }}</div><div class="stat-label">Eligible Now</div></div>
          <div class="card stat-card"><div class="stat-value">{{ d.upcoming30DaysCount }}</div><div class="stat-label">Within 30 Days</div></div>
          <div class="card stat-card"><div class="stat-value">{{ d.inCooldownCount }}</div><div class="stat-label">In Cooldown</div></div>
        </div>
        <div class="card">
          <div class="table-responsive">
            <table class="nbb-table">
              <thead><tr><th>Donor</th><th>Phone</th><th>Group</th><th>Location</th><th>Last Donation</th><th>Days Remaining</th><th>State</th></tr></thead>
              <tbody>
                @for (row of d.items; track row.id) {
                  <tr>
                    <td>{{ row.fullName }}</td>
                    <td>{{ row.phone }}</td>
                    <td><span class="pill pill-danger">{{ row.bloodGroupCode }}</span></td>
                    <td>{{ row.location }}</td>
                    <td>{{ row.lastDonationDate ? (row.lastDonationDate | dhakaDate:'date') : 'Never' }}</td>
                    <td>{{ row.daysRemaining }}d</td>
                    <td>{{ row.eligibilityState }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    }
  `,
})
export class AdminReportsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  readonly i18n = inject(I18nService);

  readonly tab = signal<ReportTab>('donors');
  readonly data = signal<any | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly exportBusy = signal(false);

  readonly bloodGroups = signal<any[]>([]);
  readonly divisions = signal<any[]>([]);
  readonly districts = signal<any[]>([]);
  readonly upazilas = signal<any[]>([]);

  filters = {
    search: '',
    bloodGroupId: '',
    divisionId: '',
    districtId: '',
    upazilaId: '',
    approvalStatus: '',
    availabilityStatus: '',
    status: '',
    urgencyLevel: '',
    hospital: '',
    period: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    from: '',
    to: '',
    page: 1,
    limit: 25,
  };

  ngOnInit(): void {
    const routeTab = this.route.snapshot.data['reportTab'] as ReportTab | undefined;
    if (routeTab) {
      this.tab.set(routeTab);
    }
    this.api.get<any[]>('/blood-groups').subscribe({
      next: (rows) => this.bloodGroups.set(rows || []),
    });
    this.api.get<any[]>('/locations/divisions').subscribe({
      next: (rows) => this.divisions.set(rows || []),
    });
    this.load();
  }

  onDivisionChange(divisionId: string): void {
    this.filters.districtId = '';
    this.filters.upazilaId = '';
    this.districts.set([]);
    this.upazilas.set([]);
    if (!divisionId) return;
    this.api.get<any[]>('/locations/districts', { divisionId }).subscribe({
      next: (rows) => this.districts.set(rows || []),
    });
  }

  onDistrictChange(districtId: string): void {
    this.filters.upazilaId = '';
    this.upazilas.set([]);
    if (!districtId) return;
    this.api.get<any[]>('/locations/upazilas', { districtId }).subscribe({
      next: (rows) => this.upazilas.set(rows || []),
    });
  }

  switchTab(t: ReportTab): void {
    this.tab.set(t);
    this.filters.page = 1;
    this.load();
  }

  applyFilters(): void {
    this.filters.page = 1;
    this.load();
  }

  resetFilters(): void {
    this.filters = {
      search: '',
      bloodGroupId: '',
      divisionId: '',
      districtId: '',
      upazilaId: '',
      approvalStatus: '',
      availabilityStatus: '',
      status: '',
      urgencyLevel: '',
      hospital: '',
      period: 'monthly',
      from: '',
      to: '',
      page: 1,
      limit: 25,
    };
    this.load();
  }

  onPage(page: number): void {
    this.filters.page = page;
    this.load();
  }

  private cleanQueryParams(): Record<string, string | number> {
    const out: Record<string, string | number> = {};
    for (const [k, v] of Object.entries(this.filters)) {
      if (v !== '' && v !== undefined && v !== null) {
        out[k] = v;
      }
    }
    return out;
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    const endpointMap: Record<ReportTab, string> = {
      donors: '/admin/reports/donors-detailed',
      receivers: '/admin/reports/receivers',
      donations: '/admin/reports/donations',
      operations: '/admin/reports/operations',
      'supply-demand': '/admin/reports/supply-demand',
      'eligibility-forecast': '/admin/reports/eligibility-forecast',
    };
    this.api.get<any>(endpointMap[this.tab()], this.cleanQueryParams()).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  exportFile(format: 'csv' | 'xlsx'): void {
    const exportType = this.tab() === 'donors' ? 'donors-detailed' : this.tab();
    const params = new URLSearchParams({
      type: exportType,
      format,
    });
    for (const [k, v] of Object.entries(this.cleanQueryParams())) {
      if (k !== 'page' && k !== 'limit') {
        params.set(k, String(v));
      }
    }
    this.exportBusy.set(true);
    const token = this.auth.accessToken();
    fetch(`/api/v1/admin/reports/export?${params.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Export failed');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nbb-${exportType}-${new Date().toISOString().slice(0, 10)}.${format}`;
        a.click();
        URL.revokeObjectURL(url);
        this.exportBusy.set(false);
      })
      .catch(() => {
        this.error.set('Failed to download report.');
        this.exportBusy.set(false);
      });
  }

  printReport(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}
