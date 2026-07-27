/**
 * Utility functions for Solar Hijri (Jalali / Shamsi) date & time formatting
 */

export function toPersianDigits(str: string | number): string {
  if (str === undefined || str === null) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(str).replace(/[0-9]/g, (w) => persianDigits[parseInt(w, 10)]);
}

/**
 * Format date to Solar Hijri (Persian) string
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

  const includeTime = options?.includeTime ?? true;
  const includeSeconds = options?.includeSeconds ?? false;
  const dateOnly = options?.dateOnly ?? false;

  if (options?.formatStyle === 'full' || options?.formatStyle === 'long') {
    return new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  }

  if (dateOnly) {
    return new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }

  if (includeTime) {
    return new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      ...(includeSeconds ? { second: '2-digit' } : {}),
    }).format(date);
  }

  return new Intl.DateTimeFormat('fa-IR', {
    calendar: 'persian',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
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
    // Fallback if locale extension is unsupported
    const parts = new Intl.DateTimeFormat('fa-IR', {
      calendar: 'persian',
      year: 'numeric',
    }).formatToParts(date);
    const yearPart = parts.find(p => p.type === 'year')?.value || '1405';
    // Convert Persian digits to Latin
    const latnYear = yearPart.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
    return latnYear;
  }
}

/**
 * Format time in Jalali (e.g. "۱۴:۳۰")
 */
export function formatJalaliTime(dateInput?: Date | string | number): string {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
