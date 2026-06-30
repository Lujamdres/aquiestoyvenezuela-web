import { format } from 'date-fns'
import { es } from 'date-fns/locale'

/** Formats an ISO date in es-VE style: 29/06/2026, 11:32 */
export function formatDate(iso: string): string {
  try {
    return format(new Date(iso), 'dd/MM/yyyy, HH:mm', { locale: es })
  } catch {
    return iso
  }
}

/** Up to 2 initials from a full name: "Juan Pérez" → "JP" */
export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
