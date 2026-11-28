import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { DhakaDatePipe } from '../../core/pipes/dhaka-date.pipe';
import { ApiService } from '../../core/services/api.service';
import { StateFeedbackComponent } from '../../shared/components/state-feedback.component';

@Component({
  selector: 'app-admin-campaigns',
  standalone: true,
  imports: [ReactiveFormsModule, StateFeedbackComponent, DhakaDatePipe],
  template: `
    <h1 class="section-title">{{ i18n.locale() === 'bn' ? 'ক্যাম্পেইন ব্যবস্থাপনা' : 'Campaign Management' }}</h1>

    <div class="grid grid-2">
      <form class="card" [formGroup]="form" (ngSubmit)="create()">
        <h2>Create Campaign</h2>
        @if (saved()) { <div class="alert alert-success">Campaign created.</div> }
        @if (errorMsg()) { <div class="alert alert-danger">{{ errorMsg() }}</div> }

        <div class="form-group">
          <label class="form-label" for="cmp-slug">Slug *</label>
          <input id="cmp-slug" class="form-control" formControlName="slug" placeholder="nurnagar-winter-drive-2026" />
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="cmp-tbn">Title (Bangla) *</label>
            <input id="cmp-tbn" class="form-control" formControlName="titleBn" />
          </div>
          <div class="form-group">
            <label class="form-label" for="cmp-ten">Title (English) *</label>
            <input id="cmp-ten" class="form-control" formControlName="titleEn" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="cmp-sbn">Summary (Bangla) *</label>
            <input id="cmp-sbn" class="form-control" formControlName="summaryBn" />
          </div>
          <div class="form-group">
            <label class="form-label" for="cmp-sen">Summary (English) *</label>
            <input id="cmp-sen" class="form-control" formControlName="summaryEn" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="cmp-lbn">Location (Bangla) *</label>
            <input id="cmp-lbn" class="form-control" formControlName="locationTextBn" />
          </div>
          <div class="form-group">
            <label class="form-label" for="cmp-len">Location (English) *</label>
            <input id="cmp-len" class="form-control" formControlName="locationTextEn" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="cmp-st">Starts At *</label>
            <input id="cmp-st" class="form-control" type="datetime-local" formControlName="startsAt" />
          </div>
          <div class="form-group">
            <label class="form-label" for="cmp-en">Ends At *</label>
            <input id="cmp-en" class="form-control" type="datetime-local" formControlName="endsAt" />
          </div>
        </div>
        <label class="checkbox-row">
          <input type="checkbox" formControlName="isPublished" />
          <span>Publish immediately</span>
        </label>
        <button type="submit" class="btn btn-primary">Save Campaign</button>
      </form>

      <div class="card">
        <h2>All Campaigns</h2>
        <app-state-feedback [loading]="loading()" [error]="error()" (retry)="load()" />
        @for (c of items(); track c.id) {
          <div class="camp-row">
            <div>
              <strong>{{ c.titleBn }}</strong>
              <div class="form-hint">{{ c.startsAt | dhakaDate }} · {{ c.status }} · {{ c.isPublished ? 'Published' : 'Draft' }}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" (click)="togglePublish(c)">
              {{ c.isPublished ? 'Unpublish' : 'Publish' }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .camp-row {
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
export class AdminCampaignsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  readonly items = signal<any[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly errorMsg = signal('');
  readonly saved = signal(false);

  readonly form = this.fb.nonNullable.group({
    slug: ['', Validators.required],
    titleBn: ['', Validators.required],
    titleEn: ['', Validators.required],
    summaryBn: ['', Validators.required],
    summaryEn: ['', Validators.required],
    locationTextBn: ['', Validators.required],
    locationTextEn: ['', Validators.required],
    startsAt: ['', Validators.required],
    endsAt: ['', Validators.required],
    isPublished: [true],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getPaged<any[]>('/admin/campaigns', { page: 1, limit: 30 }).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(this.i18n.t('errorGeneric'));
        this.loading.set(false);
      },
    });
  }

  create(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.api
      .post('/admin/campaigns', {
        ...v,
        descriptionBn: v.summaryBn,
        descriptionEn: v.summaryEn,
        startsAt: new Date(v.startsAt).toISOString(),
        endsAt: new Date(v.endsAt).toISOString(),
      })
      .subscribe({
        next: () => {
          this.saved.set(true);
          this.form.reset({ isPublished: true });
          this.load();
        },
        error: (err) => this.errorMsg.set(err?.error?.message || this.i18n.t('errorGeneric')),
      });
  }

  togglePublish(c: any): void {
    this.api.put(`/admin/campaigns/${c.id}`, { isPublished: !c.isPublished }).subscribe({
      next: () => this.load(),
    });
  }
}
