const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const EN_DIGITS = '0123456789';

export function toEnglishDigits(str: string | number): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/[,\s]/g, '');
}

export function toBengaliDigits(str: string | number): string {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[0-9]/g, (d) => BN_DIGITS[parseInt(d, 10)]);
}

export function parseNum(str: string | number): number {
  if (typeof str === 'number') return isFinite(str) ? str : NaN;
  const en = toEnglishDigits(str);
  const n = parseFloat(en);
  return isFinite(n) ? n : NaN;
}

export function safeNum(str: string | number): number {
  const n = parseNum(str);
  return isNaN(n) ? 0 : n;
}

/**
 * Format numbers with comma grouping (Indian system: 1,00,000)
 * and display either in Bengali or English based on lang setting.
 */
export function formatCurrency(
  value: number | null | undefined,
  lang: 'bn' | 'en' = 'bn',
  fractionDigits: number = 2
): string {
  if (value === null || value === undefined || isNaN(value)) return '—';
  
  // Format with en-IN numbering
  const formatted = value.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  });

  return lang === 'bn' ? toBengaliDigits(formatted) : formatted;
}

const BENGALI_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

export function formatDateTime(isoString: string, lang: 'bn' | 'en' = 'bn'): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    const formatted = d.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return formatted;
  } catch {
    return isoString;
  }
}

/**
 * Format exact Bengali Date & Time matching Tally screenshots:
 * e.g. "২১ আগস্ট, ২০২৬ ০৮:২৪ PM"
 */
export function formatBengaliPartyDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    
    const day = toBengaliDigits(d.getDate());
    const month = BENGALI_MONTHS[d.getMonth()];
    const year = toBengaliDigits(d.getFullYear());

    let hours = d.getHours();
    const period = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const hoursStr = toBengaliDigits(hours.toString().padStart(2, '0'));
    const minutesStr = toBengaliDigits(d.getMinutes().toString().padStart(2, '0'));

    return `${day} ${month}, ${year} ${hoursStr}:${minutesStr} ${period}`;
  } catch {
    return isoString;
  }
}

/**
 * Format live ticking Bengali Date and Time
 */
export function formatLiveBengaliDateTime(d: Date = new Date()): { date: string; time: string; full: string } {
  const day = toBengaliDigits(d.getDate().toString().padStart(2, '0'));
  const month = BENGALI_MONTHS[d.getMonth()];
  const year = toBengaliDigits(d.getFullYear());

  let hours = d.getHours();
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const hoursStr = toBengaliDigits(hours.toString().padStart(2, '0'));
  const minutesStr = toBengaliDigits(d.getMinutes().toString().padStart(2, '0'));
  const secondsStr = toBengaliDigits(d.getSeconds().toString().padStart(2, '0'));

  const dateStr = `${day} ${month}, ${year}`;
  const timeStr = `${hoursStr}:${minutesStr}:${secondsStr} ${period}`;
  return {
    date: dateStr,
    time: timeStr,
    full: `${dateStr} • ${timeStr}`,
  };
}

/**
 * Relative time in Bengali e.g. "আজ", "২ দিন আগে", "২ মাস", "৭৩ দিন আগে"
 */
export function getRelativeTimeBengali(isoString: string): string {
  try {
    const now = new Date().getTime();
    const then = new Date(isoString).getTime();
    if (isNaN(then)) return '—';

    const diffMs = now - then;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return 'আজ';
    if (diffDays === 1) return '১ দিন আগে';
    if (diffDays < 30) return `${toBengaliDigits(diffDays)} দিন আগে`;
    
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${toBengaliDigits(diffMonths)} মাস`;

    const diffYears = Math.floor(diffDays / 365);
    return `${toBengaliDigits(diffYears)} বছর`;
  } catch {
    return '—';
  }
}

/**
 * Bengali Number in Words (কথায় টাকা)
 */
const ones = [
  '', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ',
  'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ',
  'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আঠাশ', 'ঊনত্রিশ',
  'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'ঊনচল্লিশ',
  'চল্লিশ', 'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'ঊনপঞ্চাশ',
  'পঞ্চাশ', 'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'ঊনষাট',
  'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'ঊনসত্তর',
  'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'ঊনআশি',
  'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'অষ্টআশি', 'ঊননব্বই',
  'নব্বই', 'একানব্বই', 'বানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই'
];

export function amountInBengaliWords(num: number): string {
  if (!num || isNaN(num) || num <= 0) return 'শূন্য টাকা';
  
  const whole = Math.floor(num);
  const paisa = Math.round((num - whole) * 100);

  function convertTwoDigits(n: number): string {
    return ones[n] || '';
  }

  function convertPart(n: number): string {
    let result = '';
    
    // Crores (কোটি) - up to 9999999
    if (n >= 10000000) {
      const cr = Math.floor(n / 10000000);
      result += convertPart(cr) + ' কোটি ';
      n %= 10000000;
    }
    
    // Lakhs (লক্ষ)
    if (n >= 100000) {
      const lk = Math.floor(n / 100000);
      result += convertTwoDigits(lk) + ' লক্ষ ';
      n %= 100000;
    }

    // Thousands (হাজার)
    if (n >= 1000) {
      const th = Math.floor(n / 1000);
      result += convertTwoDigits(th) + ' হাজার ';
      n %= 1000;
    }

    // Hundreds (শত)
    if (n >= 100) {
      const hd = Math.floor(n / 100);
      result += convertTwoDigits(hd) + ' শত ';
      n %= 100;
    }

    if (n > 0) {
      result += convertTwoDigits(n) + ' ';
    }

    return result.trim();
  }

  const words = convertPart(whole);
  let finalStr = words ? words + ' টাকা' : '';

  if (paisa > 0) {
    const paisaWord = convertTwoDigits(paisa);
    finalStr += (finalStr ? ' ' : '') + paisaWord + ' পয়সা';
  }

  return finalStr ? finalStr + ' মাত্র' : 'শূন্য টাকা';
}
