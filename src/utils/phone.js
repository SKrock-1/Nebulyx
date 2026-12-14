const INDIA_MOBILE = /^[6-9]\d{9}$/;
const INDIA_CODE = '91';
const E164_MIN_DIGITS = 8;
const E164_MAX_DIGITS = 15;

export function normalizePhone(raw) {
  const text = String(raw || '').trim();
  const digits = text.replace(/\D/g, '');
  if (text.startsWith('+')) {
    return digits.length >= E164_MIN_DIGITS && digits.length <= E164_MAX_DIGITS ? `+${digits}` : '';
  }
  if (INDIA_MOBILE.test(digits)) return `+${INDIA_CODE}${digits}`;
  if (digits.startsWith(INDIA_CODE) && INDIA_MOBILE.test(digits.slice(INDIA_CODE.length))) return `+${digits}`;
  if (digits.startsWith('0') && INDIA_MOBILE.test(digits.slice(1))) return `+${INDIA_CODE}${digits.slice(1)}`;
  return '';
}
