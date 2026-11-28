import { inject, Pipe, PipeTransform } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';

@Pipe({
  name: 'dhakaDate',
  standalone: true,
  pure: false,
})
export class DhakaDatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(
    value: string | Date | null | undefined,
    mode: 'date' | 'datetime' = 'datetime',
  ): string {
    if (!value) return '—';
    const d = typeof value === 'string' ? new Date(value) : value;
    if (Number.isNaN(d.getTime())) return '—';

    const locale = this.i18n.locale() === 'bn' ? 'bn-BD' : 'en-GB';
    const options: Intl.DateTimeFormatOptions =
      mode === 'date'
        ? {
            timeZone: 'Asia/Dhaka',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }
        : {
            timeZone: 'Asia/Dhaka',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          };

    return new Intl.DateTimeFormat(locale, options).format(d);
  }
}
