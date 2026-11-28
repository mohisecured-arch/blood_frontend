import { Routes } from '@angular/router';
import {
  adminAuthGuard,
  donorAuthGuard,
  superAdminGuard,
} from './core/guards/auth.guards';
import { AdminLayoutComponent } from './layouts/admin-layout.component';
import { DonorLayoutComponent } from './layouts/donor-layout.component';
import { PublicLayoutComponent } from './layouts/public-layout.component';

export const routes: Routes = [
  // Specific portal routes MUST precede public wildcard/param routes like `donor/:id`
  {
    path: 'donor/login',
    loadComponent: () =>
      import('./features/donor/donor-login.component').then(
        (m) => m.DonorLoginComponent,
      ),
  },
  {
    path: 'donor',
    component: DonorLayoutComponent,
    canActivate: [donorAuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/donor/donor-dashboard.component').then(
            (m) => m.DonorDashboardComponent,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/donor/donor-profile.component').then(
            (m) => m.DonorProfileComponent,
          ),
      },
      {
        path: 'availability',
        loadComponent: () =>
          import('./features/donor/donor-availability.component').then(
            (m) => m.DonorAvailabilityComponent,
          ),
      },
      {
        path: 'assigned-requests',
        loadComponent: () =>
          import('./features/donor/donor-assigned-requests.component').then(
            (m) => m.DonorAssignedRequestsComponent,
          ),
      },
      {
        path: 'assigned-requests/:id',
        loadComponent: () =>
          import('./features/donor/donor-assigned-request-detail.component').then(
            (m) => m.DonorAssignedRequestDetailComponent,
          ),
      },
      {
        path: 'donation-history',
        loadComponent: () =>
          import('./features/donor/donor-history.component').then(
            (m) => m.DonorHistoryComponent,
          ),
      },
      {
        path: 'recipients',
        loadComponent: () =>
          import('./features/donor/donor-recipients.component').then(
            (m) => m.DonorRecipientsComponent,
          ),
      },
      {
        path: 'history',
        redirectTo: 'donation-history',
        pathMatch: 'full',
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/donor/donor-notifications.component').then(
            (m) => m.DonorNotificationsComponent,
          ),
      },
    ],
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./features/admin/admin-login.component').then(
        (m) => m.AdminLoginComponent,
      ),
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminAuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'donors',
        loadComponent: () =>
          import('./features/admin/admin-donors.component').then(
            (m) => m.AdminDonorsComponent,
          ),
      },
      {
        path: 'donors/pending',
        loadComponent: () =>
          import('./features/admin/admin-pending-donors.component').then(
            (m) => m.AdminPendingDonorsComponent,
          ),
      },
      {
        path: 'donors/:id',
        loadComponent: () =>
          import('./features/admin/admin-donor-detail.component').then(
            (m) => m.AdminDonorDetailComponent,
          ),
      },
      {
        path: 'requests',
        loadComponent: () =>
          import('./features/admin/admin-requests.component').then(
            (m) => m.AdminRequestsComponent,
          ),
      },
      {
        path: 'requests/:id',
        loadComponent: () =>
          import('./features/admin/admin-request-detail.component').then(
            (m) => m.AdminRequestDetailComponent,
          ),
      },
      {
        path: 'donations',
        loadComponent: () =>
          import('./features/admin/admin-donations.component').then(
            (m) => m.AdminDonationsComponent,
          ),
      },
      {
        path: 'campaigns',
        loadComponent: () =>
          import('./features/admin/admin-campaigns.component').then(
            (m) => m.AdminCampaignsComponent,
          ),
      },
      {
        path: 'locations',
        loadComponent: () =>
          import('./features/admin/admin-locations.component').then(
            (m) => m.AdminLocationsComponent,
          ),
      },
      {
        path: 'users',
        canActivate: [superAdminGuard],
        loadComponent: () =>
          import('./features/admin/admin-users.component').then(
            (m) => m.AdminUsersComponent,
          ),
      },
      {
        path: 'tracking',
        loadComponent: () =>
          import('./features/admin/admin-tracking.component').then(
            (m) => m.AdminTrackingComponent,
          ),
      },
      {
        path: 'tracking/:id',
        loadComponent: () =>
          import('./features/admin/admin-request-detail.component').then(
            (m) => m.AdminRequestDetailComponent,
          ),
      },
      {
        path: 'donor-assignments',
        loadComponent: () =>
          import('./features/admin/admin-donor-assignments.component').then(
            (m) => m.AdminDonorAssignmentsComponent,
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/admin/admin-reports.component').then(
            (m) => m.AdminReportsComponent,
          ),
      },
      {
        path: 'reports/donors',
        data: { reportTab: 'donors' },
        loadComponent: () =>
          import('./features/admin/admin-reports.component').then(
            (m) => m.AdminReportsComponent,
          ),
      },
      {
        path: 'reports/receivers',
        data: { reportTab: 'receivers' },
        loadComponent: () =>
          import('./features/admin/admin-reports.component').then(
            (m) => m.AdminReportsComponent,
          ),
      },
      {
        path: 'reports/donations',
        data: { reportTab: 'donations' },
        loadComponent: () =>
          import('./features/admin/admin-reports.component').then(
            (m) => m.AdminReportsComponent,
          ),
      },
      {
        path: 'reports/operations',
        data: { reportTab: 'operations' },
        loadComponent: () =>
          import('./features/admin/admin-reports.component').then(
            (m) => m.AdminReportsComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/admin/admin-settings.component').then(
            (m) => m.AdminSettingsComponent,
          ),
      },
      {
        path: 'audit-logs',
        loadComponent: () =>
          import('./features/admin/admin-audit-logs.component').then(
            (m) => m.AdminAuditLogsComponent,
          ),
      },
    ],
  },
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/public/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'find-donors',
        loadComponent: () =>
          import('./features/public/find-donors.component').then(
            (m) => m.FindDonorsComponent,
          ),
      },
      {
        path: 'donor/:id',
        loadComponent: () =>
          import('./features/public/donor-detail.component').then(
            (m) => m.DonorDetailComponent,
          ),
      },
      {
        path: 'register-donor',
        loadComponent: () =>
          import('./features/public/register-donor.component').then(
            (m) => m.RegisterDonorComponent,
          ),
      },
      {
        path: 'request-blood',
        loadComponent: () =>
          import('./features/public/request-blood.component').then(
            (m) => m.RequestBloodComponent,
          ),
      },
      {
        path: 'blood-requests',
        loadComponent: () =>
          import('./features/public/blood-requests-list.component').then(
            (m) => m.BloodRequestsListComponent,
          ),
      },
      {
        path: 'blood-requests/:id',
        loadComponent: () =>
          import('./features/public/blood-request-detail.component').then(
            (m) => m.BloodRequestDetailComponent,
          ),
      },
      {
        path: 'track',
        loadComponent: () =>
          import('./features/public/track-request.component').then(
            (m) => m.TrackRequestComponent,
          ),
      },
      {
        path: 'track/:trackingNumber',
        loadComponent: () =>
          import('./features/public/track-request.component').then(
            (m) => m.TrackRequestComponent,
          ),
      },
      {
        path: 'track-request',
        loadComponent: () =>
          import('./features/public/track-request.component').then(
            (m) => m.TrackRequestComponent,
          ),
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./features/public/about.component').then((m) => m.AboutComponent),
      },
      {
        path: 'campaigns',
        loadComponent: () =>
          import('./features/public/campaigns.component').then(
            (m) => m.CampaignsComponent,
          ),
      },
      {
        path: 'blood-donation-guide',
        loadComponent: () =>
          import('./features/public/donation-guide.component').then(
            (m) => m.DonationGuideComponent,
          ),
      },
      {
        path: 'faq',
        loadComponent: () =>
          import('./features/public/faq.component').then((m) => m.FaqComponent),
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./features/public/contact.component').then(
            (m) => m.ContactComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
