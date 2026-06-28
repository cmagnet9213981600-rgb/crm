/**
 * Jalali (Solar Hijri) Date Utility Functions
 * Designed for accurate calendar rendering and conversion
 */

export const JALALI_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد', 
  'تیر', 'مرداد', 'شهریور', 
  'مهر', 'آبان', 'آذر', 
  'دی', 'بهمن', 'اسفند'
];

export const JALALI_WEEKDAYS = [
  'شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'
];

export function isJalaliLeapYear(jy: number): boolean {
  const r = jy % 33;
  return r === 1 || r === 5 || r === 9 || r === 13 || r === 17 || r === 22 || r === 26 || r === 30;
}

export function getJalaliDaysInMonth(jy: number, jm: number): number {
  if (jm >= 1 && jm <= 6) return 31;
  if (jm >= 7 && jm <= 11) return 30;
  if (jm === 12) {
    return isJalaliLeapYear(jy) ? 30 : 29;
  }
  return 0;
}

/**
 * Convert Gregorian date to Jalali date
 * @returns [jy, jm, jd]
 */
export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_days_in_month = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  
  // Leap year check
  const isGregorianLeap = (gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0);
  if (isGregorianLeap) g_days_in_month[2] = 29;
  
  let g_day_no = 0;
  for (let i = 1; i < gm; i++) {
    g_day_no += g_days_in_month[i];
  }
  g_day_no += gd;
  
  let j_day_no = g_day_no - 79;
  
  let gy_diff = gy - 1600;
  
  // count leap years
  let leap_g = Math.floor(gy_diff / 4) - Math.floor(gy_diff / 100) + Math.floor(gy_diff / 400);
  j_day_no += gy_diff * 365 + leap_g;
  
  let jy = 979 + 33 * Math.floor(j_day_no / 12053);
  j_day_no %= 12053;
  
  jy += 4 * Math.floor(j_day_no / 1461);
  j_day_no %= 1461;
  
  if (j_day_no >= 366) {
    jy += Math.floor((j_day_no - 1) / 365);
    j_day_no = (j_day_no - 1) % 365;
  }
  
  let jm = 0;
  let jd = 0;
  for (let i = 0; i < 11; i++) {
    const days = (i < 6) ? 31 : 30;
    if (j_day_no < days) {
      jm = i + 1;
      jd = j_day_no + 1;
      return [jy, jm, jd];
    }
    j_day_no -= days;
  }
  jm = 12;
  jd = j_day_no + 1;
  return [jy, jm, jd];
}

/**
 * Convert Jalali date to Gregorian date
 * @returns [gy, gm, gd]
 */
export function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
  let jy_diff = jy - 979;
  let j_day_no = jy_diff * 365 + Math.floor(jy_diff / 33) * 8 + Math.floor(((jy_diff % 33) + 3) / 4);
  
  for (let i = 0; i < jm - 1; i++) {
    j_day_no += (i < 6) ? 31 : 30;
  }
  j_day_no += jd - 1;
  
  let g_day_no = j_day_no + 79;
  
  let gy = 1600 + 400 * Math.floor(g_day_no / 146097);
  g_day_no %= 146097;
  
  let leap = true;
  if (g_day_no >= 36525) {
    g_day_no--;
    gy += 100 * Math.floor(g_day_no / 36524);
    g_day_no %= 36524;
    
    if (g_day_no >= 365) {
      g_day_no++;
    } else {
      leap = false;
    }
  }
  
  gy += 4 * Math.floor(g_day_no / 1461);
  g_day_no %= 1461;
  
  if (g_day_no >= 366) {
    leap = false;
    g_day_no--;
    gy += Math.floor(g_day_no / 365);
    g_day_no %= 365;
  }
  
  const g_days_in_month = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  
  let gm = 1;
  for (let i = 1; i <= 12; i++) {
    if (g_day_no < g_days_in_month[i]) {
      gm = i;
      break;
    }
    g_day_no -= g_days_in_month[i];
  }
  const gd = g_day_no + 1;
  return [gy, gm, gd];
}

/**
 * Get weekday of Jalali date
 * @returns 0 for شنبه (Saturday), 1 for یکشنبه (Sunday), ..., 6 for جمعه (Friday)
 */
export function getJalaliWeekday(jy: number, jm: number, jd: number): number {
  const [gy, gm, gd] = jalaliToGregorian(jy, jm, jd);
  const day = new Date(gy, gm - 1, gd).getDay(); // Sunday=0, Monday=1, ..., Saturday=6
  // JS getDay is: Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6
  // Jalali weekday index: Sat=0, Sun=1, Mon=2, Tue=3, Wed=4, Thu=5, Fri=6
  const mapToJalali = [1, 2, 3, 4, 5, 6, 0];
  return mapToJalali[day];
}

/**
 * Parse string 'YYYY-MM-DD' (Gregorian or Jalali depending on system context)
 * and convert to jalali
 */
export function dateStringToJalali(dateStr: string): [number, number, number] {
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]);
      const day = parseInt(parts[2]);
      if (year > 1600) {
        // It's Gregorian, convert
        return gregorianToJalali(year, month, day);
      }
      return [year, month, day];
    }
  } catch (e) {
    // fallback
  }
  return [1405, 4, 7]; // Fallback date (Tir 1405)
}

/**
 * Format a Jalali date string
 */
export function formatJalaliDate(jy: number, jm: number, jd: number): string {
  const mm = String(jm).padStart(2, '0');
  const dd = String(jd).padStart(2, '0');
  return `${jy}-${mm}-${dd}`;
}

/**
 * Normalizes any date string (Gregorian or Jalali) into a Jalali YYYY-MM-DD string
 */
export function normalizeToJalaliString(dateStr: string): string {
  if (!dateStr) return '';
  const clean = dateStr.split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0]);
    const m = parseInt(parts[1]);
    const d = parseInt(parts[2]);
    if (y > 1900) {
      const [jy, jm, jd] = gregorianToJalali(y, m, d);
      return `${jy}-${String(jm).padStart(2, '0')}-${String(jd).padStart(2, '0')}`;
    }
  }
  return clean;
}

