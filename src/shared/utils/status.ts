/** Maps known person statuses to a badge class; anything else → neutral. */
const BADGE: Record<string, string> = {
  desaparecido: 'card__status--missing',
  buscado: 'card__status--missing',
  encontrado: 'card__status--found',
  localizado: 'card__status--found',
  hospitalizado: 'card__status--info',
  estable: 'card__status--found',
  fallecido: 'card__status--dark',
}

const COLOR: Record<string, string> = {
  desaparecido: 'var(--status-missing)',
  buscado: 'var(--status-missing)',
  encontrado: 'var(--status-found)',
  localizado: 'var(--status-found)',
  hospitalizado: 'var(--accent)',
  estable: 'var(--status-found)',
  fallecido: 'var(--text-muted)',
}

function key(status: string | null | undefined): string {
  return (status ?? '').toLowerCase().trim()
}

export function statusBadgeClass(status: string | null | undefined): string {
  return BADGE[key(status)] ?? 'card__status--neutral'
}

export function statusColor(status: string | null | undefined): string {
  return COLOR[key(status)] ?? 'var(--text-primary)'
}
