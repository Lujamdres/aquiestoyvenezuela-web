/** Formats a national ID number with dots: 12345678 → 12.345.678 */
export function formatIdNumber(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return digits.slice(0, -3) + '.' + digits.slice(-3)
  return digits.slice(0, -6) + '.' + digits.slice(-6, -3) + '.' + digits.slice(-3)
}

/** Builds the full ID with prefix: ('V', '12345678') → 'V-12.345.678' */
export function buildIdNumber(prefix: string, rawNumber: string): string {
  const formatted = formatIdNumber(rawNumber.replace(/\D/g, ''))
  return `${prefix}-${formatted}`
}
