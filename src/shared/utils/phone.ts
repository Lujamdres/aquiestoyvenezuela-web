/** Masks a phone number, keeping only the last 4 digits visible.
 *  e.g. "0412-1234567" → "****4567", "0000-0000000" → "****0000" */
export function maskPhone(phone: string | null | undefined): string | null {
  if (!phone) return null
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 0) return null
  const visible = digits.slice(-4)
  return `****${visible}`
}
