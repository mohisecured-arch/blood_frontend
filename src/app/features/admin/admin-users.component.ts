import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { DonorAvatarComponent } from '../../shared/components/donor-avatar.component';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    StateFeedbackComponent,
    DhakaDatePipe,
    DonorAvatarComponent,
  ],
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
        @if (editSaved()) { <div class="alert alert-success">Admin information updated.</div> }
        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
        @for (u of users(); track u.id) {
          <div class="user-row">
            <div class="user-meta">
              <app-donor-avatar [src]="u.photoUrl" [name]="u.displayName" [size]="40" />
              <div>
                <strong>{{ u.displayName }}</strong> ({{ u.roles?.join(', ') }})
                <div class="form-hint">{{ u.email }} · Last login: {{ u.lastLoginAt | dhakaDate }}</div>
              </div>
            </div>
            <div class="user-actions">
              <button type="button" class="btn btn-soft btn-sm" (click)="startEdit(u)">Edit</button>
              <button type="button" class="btn btn-outline btn-sm" (click)="toggleActive(u)">
                {{ u.isActive ? 'Deactivate' : 'Activate' }}
              </button>
            </div>
          </div>
        }

        @if (editingUser(); as eu) {
          <div class="edit-box">
            <h3>Edit Admin: {{ eu.displayName }}</h3>
            <div class="form-group">
              <label class="form-label" for="eu-photo">Photo URL (Optional)</label>
              <div style="display:flex;align-items:center;gap:12px;">
                <app-donor-avatar [src]="editDraft.photoUrl" [name]="editDraft.displayName || eu.displayName" [size]="48" />
                <input id="eu-photo" type="url" class="form-control" [(ngModel)]="editDraft.photoUrl" placeholder="https://..." />
              </div>
            </div>
            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="eu-name">Display Name</label>
                <input id="eu-name" class="form-control" [(ngModel)]="editDraft.displayName" />
              </div>
              <div class="form-group">
                <label class="form-label" for="eu-email">Email</label>
                <input id="eu-email" type="email" class="form-control" [(ngModel)]="editDraft.email" />
              </div>
            </div>
            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="eu-phone">Phone (Optional)</label>
                <input id="eu-phone" class="form-control" [(ngModel)]="editDraft.phone" />
              </div>
              <div class="form-group">
                <label class="form-label" for="eu-role">Role</label>
                <select id="eu-role" class="form-control" [(ngModel)]="editDraft.role">
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="eu-pass">Reset Password (Optional, min 10 chars)</label>
              <input id="eu-pass" type="password" class="form-control" [(ngModel)]="editDraft.password" />
            </div>
            <div class="user-actions">
              <button type="button" class="btn btn-primary btn-sm" (click)="saveEdit()">Save Changes</button>
              <button type="button" class="btn btn-outline btn-sm" (click)="editingUser.set(null)">Cancel</button>
            </div>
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
        flex-wrap: wrap;
        gap: 10px;
        padding-block: 10px;
        border-bottom: 1px solid var(--nbb-border);
      }
      .user-meta {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .user-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid var(--nbb-border);
      }
      .user-actions {
        display: flex;
        gap: 8px;
      }
      .edit-box {
        margin-top: 16px;
        padding: 14px;
        border-radius: 12px;
        background: var(--nbb-surface);
        border: 1px solid var(--nbb-border);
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
  readonly editSaved = signal(false);
  readonly editingUser = signal<any | null>(null);

  editDraft = {
    displayName: '',
    email: '',
    phone: '',
    role: 'ADMIN',
    photoUrl: '',
    password: '',
  };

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

  startEdit(u: any): void {
    this.editSaved.set(false);
    this.editingUser.set(u);
    this.editDraft = {
      displayName: u.displayName ?? '',
      email: u.email ?? '',
      phone: u.phoneE164 ?? '',
      role: u.roles?.[0] ?? 'ADMIN',
      photoUrl: u.photoUrl ?? '',
      password: '',
    };
  }

  saveEdit(): void {
    const target = this.editingUser();
    if (!target) return;
    this.errorMsg.set('');
    this.api
      .patch(`/admin/users/${target.id}`, {
        displayName: this.editDraft.displayName,
        email: this.editDraft.email,
        phone: this.editDraft.phone,
        role: this.editDraft.role,
        photoUrl: this.editDraft.photoUrl,
        password: this.editDraft.password || undefined,
      })
      .subscribe({
        next: () => {
          this.editSaved.set(true);
          this.editingUser.set(null);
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
