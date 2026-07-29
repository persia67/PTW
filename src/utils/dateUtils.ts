/**
 * Utility functions for Solar Hijri (Jalali / Shamsi) date & time formatting
 */

export function toPersianDigits(str: string | number): string {
  if (str === undefined || str === null) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(str).replace(/[0-9]/g, (w) => persianDigits[parseInt(w, 10)]);
}

/**
 * Format date to Solar Hijri (Persian / Shamsi) string
 */
export function formatJalali(
  dateInput?: Date | string | number | null,
  options?: {
    includeTime?: boolean;
    includeSeconds?: boolean;
    dateOnly?: boolean;
    formatStyle?: 'full' | 'short' | 'long';
  }
): string {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '-';

  const includeTime = options?.includeTime ?? false;
  const includeSeconds = options?.includeSeconds ?? false;
  const dateOnly = options?.dateOnly ?? false;

  let result = '';

  if (options?.formatStyle === 'full' || options?.formatStyle === 'long') {
    result = new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
    return toPersianDigits(result);
  }

  if (options?.formatStyle === 'short' || dateOnly) {
    result = new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
    return toPersianDigits(result);
  }

  if (includeTime) {
    result = new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      ...(includeSeconds ? { second: '2-digit' } : {}),
    }).format(date);
    return toPersianDigits(result);
  }

  result = new Intl.DateTimeFormat('fa-IR', {
    calendar: 'persian',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  return toPersianDigits(result);
}

/**
 * Get 4-digit Jalali year in English numbers (e.g. "1405")
 */
export function getJalaliYear(dateInput?: Date | string | number): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(date.getTime())) return '1405';
  
  try {
    const formatter = new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
      calendar: 'persian',
      year: 'numeric',
    });
    return formatter.format(date);
  } catch (e) {
    const parts = new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      year: 'numeric',
    }).formatToParts(date);
    const yearPart = parts.find(p => p.type === 'year')?.value || '1405';
    const latnYear = yearPart.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
    return latnYear;
  }
}

/**
 * Format time in Jalali (e.g. "۱۴:۳۰:۰۵" or "۱۴:۳۰")
 */
export function formatJalaliTime(dateInput?: Date | string | number, includeSeconds = false): string {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '-';

  const result = new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
  }).format(date);

  return toPersianDigits(result);
}

