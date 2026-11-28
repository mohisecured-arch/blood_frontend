import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { DefaultLocationResponse, LocationItem } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';

export interface LocationSelection {
  divisionId: string;
  districtId: string;
  upazilaId: string;
  unionId: string;
}

@Component({
  selector: 'app-location-cascade',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="loc-grid">
      @if (allowAllBangladesh) {
        <div class="loc-mode-bar">
          <button
            type="button"
            class="btn btn-sm"
            [class.btn-primary]="!allBangladeshMode()"
            [class.btn-outline]="allBangladeshMode()"
            (click)="applyDefaultShyamnagar()"
          >
            {{ i18n.t('shyamnagarDefault') }}
          </button>
          <button
            type="button"
            class="btn btn-sm"
            [class.btn-navy]="allBangladeshMode()"
            [class.btn-outline]="!allBangladeshMode()"
            (click)="selectAllBangladesh()"
          >
            {{ i18n.t('allBangladesh') }}
          </button>
        </div>
      }

      <div class="grid grid-3">
        <div class="form-group">
          <label class="form-label" [for]="idPrefix + '-div'">
            {{ i18n.t('division') }} @if (required) { <span>*</span> }
          </label>
          <select
            [id]="idPrefix + '-div'"
            class="form-control"
            [ngModel]="divisionId()"
            (ngModelChange)="onDivisionChange($event)"
          >
            <option value="">{{ i18n.t('selectDivision') }}</option>
            @for (d of divisions(); track d.id) {
              <option [value]="d.id">{{ i18n.pick(d.nameBn, d.nameEn) }}</option>
            }
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" [for]="idPrefix + '-dist'">
            {{ i18n.t('district') }} @if (required) { <span>*</span> }
          </label>
          <select
            [id]="idPrefix + '-dist'"
            class="form-control"
            [ngModel]="districtId()"
            [disabled]="!divisionId()"
            (ngModelChange)="onDistrictChange($event)"
          >
            <option value="">{{ i18n.t('selectDistrict') }}</option>
            @for (dist of districts(); track dist.id) {
              <option [value]="dist.id">{{ i18n.pick(dist.nameBn, dist.nameEn) }}</option>
            }
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" [for]="idPrefix + '-upz'">
            {{ i18n.t('upazila') }} @if (required) { <span>*</span> }
          </label>
          <select
            [id]="idPrefix + '-upz'"
            class="form-control"
            [ngModel]="upazilaId()"
            [disabled]="!districtId()"
            (ngModelChange)="onUpazilaChange($event)"
          >
            <option value="">{{ i18n.t('selectUpazila') }}</option>
            @for (u of upazilas(); track u.id) {
              <option [value]="u.id">{{ i18n.pick(u.nameBn, u.nameEn) }}</option>
            }
          </select>
        </div>
      </div>

      @if (showUnion) {
        <div class="form-group">
          <label class="form-label" [for]="idPrefix + '-uni'">
            {{ i18n.t('union') }}
          </label>
          <select
            [id]="idPrefix + '-uni'"
            class="form-control"
            [ngModel]="unionId()"
            [disabled]="!upazilaId()"
            (ngModelChange)="onUnionChange($event)"
          >
            <option value="">{{ i18n.t('selectUnion') }}</option>
            @for (uni of unions(); track uni.id) {
              <option [value]="uni.id">{{ i18n.pick(uni.nameBn, uni.nameEn) }}</option>
            }
          </select>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .loc-mode-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
      }
      .loc-grid .form-group {
        margin-bottom: 8px;
      }
    `,
  ],
})
export class LocationCascadeComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);

  @Input() idPrefix = 'loc';
  @Input() showUnion = false;
  @Input() required = false;
  @Input() defaultToShyamnagar = true;
  @Input() allowAllBangladesh = false;
  @Input() initialSelection?: Partial<LocationSelection>;

  @Output() selectionChange = new EventEmitter<LocationSelection>();

  readonly divisions = signal<LocationItem[]>([]);
  readonly districts = signal<LocationItem[]>([]);
  readonly upazilas = signal<LocationItem[]>([]);
  readonly unions = signal<LocationItem[]>([]);

  readonly divisionId = signal('');
  readonly districtId = signal('');
  readonly upazilaId = signal('');
  readonly unionId = signal('');
  readonly allBangladeshMode = signal(false);

  private defaultLocation: DefaultLocationResponse | null = null;

  ngOnInit(): void {
    this.api.get<LocationItem[]>('/locations/divisions').subscribe({
      next: (divs) => {
        this.divisions.set(divs);
        if (this.initialSelection?.divisionId) {
          this.loadPreset(this.initialSelection);
        } else if (this.defaultToShyamnagar) {
          this.loadDefaultPreset();
        }
      },
    });
  }

  private loadDefaultPreset(): void {
    this.api.get<DefaultLocationResponse>('/locations/default').subscribe({
      next: (def) => {
        this.defaultLocation = def;
        if (def.division?.id && def.district?.id && def.upazila?.id) {
          this.allBangladeshMode.set(false);
          this.loadPreset({
            divisionId: def.division.id,
            districtId: def.district.id,
            upazilaId: def.upazila.id,
            unionId: '',
          });
        }
      },
    });
  }

  private loadPreset(sel: Partial<LocationSelection>): void {
    const divId = sel.divisionId ?? '';
    const distId = sel.districtId ?? '';
    const upzId = sel.upazilaId ?? '';
    const uniId = sel.unionId ?? '';
    this.divisionId.set(divId);

    if (!divId) {
      this.emit();
      return;
    }

    this.api.get<LocationItem[]>(`/locations/districts/${divId}`).subscribe({
      next: (dists) => {
        this.districts.set(dists);
        this.districtId.set(distId);
        if (!distId) {
          this.emit();
          return;
        }
        this.api.get<LocationItem[]>(`/locations/upazilas/${distId}`).subscribe({
          next: (upzs) => {
            this.upazilas.set(upzs);
            this.upazilaId.set(upzId);
            if (upzId && this.showUnion) {
              this.api.get<LocationItem[]>(`/locations/unions/${upzId}`).subscribe({
                next: (unis) => {
                  this.unions.set(unis);
                  this.unionId.set(uniId);
                  this.emit();
                },
              });
            } else {
              this.emit();
            }
          },
        });
      },
    });
  }

  applyDefaultShyamnagar(): void {
    this.allBangladeshMode.set(false);
    if (this.defaultLocation?.division?.id) {
      this.loadPreset({
        divisionId: this.defaultLocation.division.id,
        districtId: this.defaultLocation.district?.id ?? '',
        upazilaId: this.defaultLocation.upazila?.id ?? '',
        unionId: '',
      });
    } else {
      this.loadDefaultPreset();
    }
  }

  selectAllBangladesh(): void {
    this.allBangladeshMode.set(true);
    this.divisionId.set('');
    this.districtId.set('');
    this.upazilaId.set('');
    this.unionId.set('');
    this.districts.set([]);
    this.upazilas.set([]);
    this.unions.set([]);
    this.emit();
  }

  onDivisionChange(divId: string): void {
    this.allBangladeshMode.set(!divId);
    this.divisionId.set(divId);
    this.districtId.set('');
    this.upazilaId.set('');
    this.unionId.set('');
    this.districts.set([]);
    this.upazilas.set([]);
    this.unions.set([]);

    if (divId) {
      this.api.get<LocationItem[]>(`/locations/districts/${divId}`).subscribe({
        next: (list) => this.districts.set(list),
      });
    }
    this.emit();
  }

  onDistrictChange(distId: string): void {
    this.districtId.set(distId);
    this.upazilaId.set('');
    this.unionId.set('');
    this.upazilas.set([]);
    this.unions.set([]);

    if (distId) {
      this.api.get<LocationItem[]>(`/locations/upazilas/${distId}`).subscribe({
        next: (list) => this.upazilas.set(list),
      });
    }
    this.emit();
  }

  onUpazilaChange(upzId: string): void {
    this.upazilaId.set(upzId);
    this.unionId.set('');
    this.unions.set([]);

    if (upzId && this.showUnion) {
      this.api.get<LocationItem[]>(`/locations/unions/${upzId}`).subscribe({
        next: (list) => this.unions.set(list),
      });
    }
    this.emit();
  }

  onUnionChange(uniId: string): void {
    this.unionId.set(uniId);
    this.emit();
  }

  private emit(): void {
    this.selectionChange.emit({
      divisionId: this.divisionId(),
      districtId: this.districtId(),
      upazilaId: this.upazilaId(),
      unionId: this.unionId(),
    });
  }
}
