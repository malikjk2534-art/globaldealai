/** Pull a numeric price and a display currency prefix out of API price fields. */
export function parseMoney(
  value: unknown,
  fallbackCurrency: string,
): { amount: number; currency: string } {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return { amount: value, currency: fallbackCurrency };
  }
  const raw = String(value ?? '').trim();
  if (!raw) return { amount: 0, currency: fallbackCurrency };

  let currency = fallbackCurrency;
  if (raw.includes('£')) currency = '£';
  else if (raw.includes('€')) currency = '€';
  else if (/AED|د\.إ/i.test(raw)) currency = 'AED ';
  else if (/CA\$|C\$|\bCAD\b/i.test(raw)) currency = 'CA$';
  else if (raw.includes('$')) currency = '$';

  let num = raw.replace(/[^\d.,]/g, '');
  if (num.includes(',') && num.includes('.')) {
    if (num.lastIndexOf(',') > num.lastIndexOf('.')) {
      num = num.replace(/\./g, '').replace(',', '.');
    } else {
      num = num.replace(/,/g, '');
    }
  } else if (num.includes(',')) {
    const tail = num.split(',').pop() ?? '';
    num = tail.length === 2 ? num.replace(',', '.') : num.replace(/,/g, '');
  }
  const amount = parseFloat(num);
  return { amount: Number.isFinite(amount) ? amount : 0, currency };
}
