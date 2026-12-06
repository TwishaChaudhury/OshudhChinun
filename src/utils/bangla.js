const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(value) {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export const SCHEDULE_SLOTS = [
  { id: 'সকাল', label: 'সকাল', sublabel: 'নাশতার পর / আগে' },
  { id: 'দুপুর', label: 'দুপুর', sublabel: 'দুপুরের খাবারের পর' },
  { id: 'রাত', label: 'রাত', sublabel: 'ঘুমানোর আগে' },
];
