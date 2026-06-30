import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@/shared/lib/i18n'
import { StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it('renders the raw status text with the base + mapped class', () => {
    render(<StatusBadge status="Desaparecido" />)
    const badge = screen.getByText('Desaparecido')
    expect(badge.tagName).toBe('SPAN')
    expect(badge).toHaveClass('card__status', 'card__status--missing')
  })

  it('falls back to the neutral class for an unknown status', () => {
    render(<StatusBadge status="Hospitalizado-custom" />)
    expect(screen.getByText('Hospitalizado-custom')).toHaveClass('card__status', 'card__status--neutral')
  })

  it('does not render the minor badge by default', () => {
    render(<StatusBadge status="Encontrado" />)
    expect(screen.queryByText(/Menor de Edad/)).toBeNull()
  })

  it('renders the minor badge with i18n copy and minor classes when isMinor', () => {
    render(<StatusBadge status="Desaparecido" isMinor />)
    const minor = screen.getByText('🧒 Menor de Edad')
    expect(minor).toHaveClass('card__status', 'card__status--minor')
  })

  it('appends a custom className to the status span without dropping the base classes', () => {
    render(<StatusBadge status="Encontrado" className="extra" />)
    expect(screen.getByText('Encontrado')).toHaveClass('card__status', 'card__status--found', 'extra')
  })

  it('applies inline style to the status span', () => {
    render(<StatusBadge status="Encontrado" style={{ fontSize: '1rem', padding: '0.35rem 1rem' }} />)
    expect(screen.getByText('Encontrado')).toHaveStyle({ fontSize: '1rem', padding: '0.35rem 1rem' })
  })

  it('applies inline style and className to the minor span independently', () => {
    render(
      <StatusBadge
        status="Desaparecido"
        isMinor
        minorClassName="minor-extra"
        minorStyle={{ fontSize: '0.9rem', marginLeft: '0.5rem' }}
      />,
    )
    const minor = screen.getByText('🧒 Menor de Edad')
    expect(minor).toHaveClass('card__status', 'card__status--minor', 'minor-extra')
    expect(minor).toHaveStyle({ fontSize: '0.9rem', marginLeft: '0.5rem' })
  })
})
