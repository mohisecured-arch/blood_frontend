import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [ReactiveFormsModule, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'অ্যাডমিন ব্যবহারকারী ব্যবস্থাপনা' : 'Admin User Management' }}</h1>

    <div class="grid grid-2">
      <form class="card" [formGroup]="form" (ngSubmit)="createUser()">
        <h2>Create Admin Account</h2>
        @if (saved()) { <div class="alert alert-success">Admin account created.</div> }
        @if (errorMsg()) { <div class="alert alert-danger">{{ errorMsg() }}</div> }

        <div class="form-group">
          <label class="form-label" for="au-name">Display Name *</label>
          <input id="au-name" class="form-control" formControlName="displayName" />
        </div>
        <div class="form-group">
          <label class="form-label" for="au-email">Email *</label>
          <input id="au-email" class="form-control" type="email" formControlName="email" />
        </div>
        <div class="form-group">
          <label class="form-label" for="au-pass">Password (min 10 chars) *</label>
          <input id="au-pass" class="form-control" type="password" formControlName="password" />
        </div>
        <div class="form-group">
          <label class="form-label" for="au-role">Role *</label>
          <select id="au-role" class="form-control" formControlName="role">
            <option value="ADMIN">ADMIN</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          </select>
        </div>
        <button type="submit" class="btn btn-navy">Create Admin</button>
      </form>

      <div class="card">
        <h2>Admin Accounts</h2>
        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
        @for (u of users(); track u.id) {
          <div class="user-row">
            <div>
              <strong>{{ u.displayName }}</strong> ({{ u.roles?.join(', ') }})
              <div class="form-hint">{{ u.email }} · Last login: {{ u.lastLoginAt | dhakaDate }}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" (click)="toggleActive(u)">
              {{ u.isActive ? 'Deactivate' : 'Activate' }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .user-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        padding-block: 10px;
        border-bottom: 1px solid var(--nbb-border);
      }
    `,
  ],
})
export class AdminUsersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly users = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly errorMsg = signal('');
  readonly saved = signal(false);

  readonly form = this.fb.nonNullable.group({
    displayName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(10)]],
    role: ['ADMIN', Validators.required],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getPaged<any[]>('/admin/users', { page: 1, limit: 30 }).subscribe({
      next: (res) => {
        this.users.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  createUser(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saved.set(false);
    this.errorMsg.set('');
    this.api.post('/admin/users', this.form.getRawValue()).subscribe({
      next: () => {
        this.saved.set(true);
        this.form.reset({ role: 'ADMIN' });
        this.load();
      },
      error: (err) => this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric')),
    });
  }

  toggleActive(u: any): void {
    this.api.patch(`/admin/users/${u.id}/status`, { isActive: !u.isActive }).subscribe({
      next: () => this.load(),
    });
  }
}
