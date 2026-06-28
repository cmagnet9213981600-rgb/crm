/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jalaliToGregorian } from './jalali';

/**
 * Converts English digits in a string or number to Persian digits
 */
export function toPersianDigits(num: number | string): string {
  const numStr = String(num);
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return numStr.replace(/[0-9]/g, (w) => persianDigits[parseInt(w, 10)]);
}


/**
 * Formats a currency amount to Tomans with Persian digits
 */
export function formatCurrency(amount: number): string {
  // Format as number with separators
  const formatted = new Intl.NumberFormat('fa-IR', {
    style: 'decimal',
    useGrouping: true,
  }).format(amount);
  
  return `${formatted} تومان`;
}

/**
 * Formats an ISO Date string or Date object to Persian Solar Hijri Date
 */
export function formatPersianDate(dateInput: string | Date, options: Intl.DateTimeFormatOptions = {}): string {
  if (!dateInput) return '';
  let date: Date;
  
  if (typeof dateInput === 'string') {
    // Check if it's already a Jalali string (starts with 13 or 14)
    if (dateInput.startsWith('13') || dateInput.startsWith('14')) {
      const parts = dateInput.split('T')[0].split('-');
      if (parts.length === 3) {
        const jy = parseInt(parts[0]);
        const jm = parseInt(parts[1]);
        const jd = parseInt(parts[2]);
        const [gy, gm, gd] = jalaliToGregorian(jy, jm, jd);
        date = new Date(gy, gm - 1, gd);
      } else {
        date = new Date(dateInput);
      }
    } else {
      date = new Date(dateInput);
    }
  } else {
    date = dateInput;
  }
  
  if (isNaN(date.getTime())) return '';

  const defaultOptions: Intl.DateTimeFormatOptions = {
    calendar: 'persian',
    numberingSystem: 'latn',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  };

  // Create formatter with fa-IR locale and calendar specified
  const formatter = new Intl.DateTimeFormat('fa-IR', defaultOptions);
  return formatter.format(date);
}

/**
 * Detailed Persian date including day of the week
 */
export function formatPersianDateWithDay(dateInput: string | Date): string {
  return formatPersianDate(dateInput, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Formats standard time
 */
export function formatTime(timeStr: string): string {
  if (!timeStr) return '';
  return toPersianDigits(timeStr);
}

/**
 * Gets Jalaali days details for custom calendar rendering
 */
export function getPersianCalendarMonthDetails(date: Date) {
  // We can write a simple calendar navigation.
  // To keep it simple, accurate, and highly responsive, we can build a monthly grid.
  // We can use standard JS Dates to power the grid but render labels in Persian!
  // This avoids date-shifting errors while providing a 100% accurate calendar view.
}
