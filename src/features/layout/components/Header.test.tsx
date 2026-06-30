import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@/shared/lib/i18n'
import { Header } from './Header'

// StatsCards uses useStatusStats (QueryClient dep) — stub it out for unit isolation.
vi.mock('@/features/stats/components/StatsCards', () => ({
  StatsCards: () => null,
}))

describe('Header', () => {
  it('renders the logo as a link to "/"', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    )

    // Accessible name comes from the img alt text → header.logoAlt = "Aquí Estoy Venezuela"
    const link = screen.getByRole('link', { name: /aquí estoy venezuela/i })
    expect(link).toHaveAttribute('href', '/')
  })

  it('the logo link wraps the header__img image', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: /aquí estoy venezuela/i })
    const img = link.querySelector('img.header__img')
    expect(img).not.toBeNull()
  })
})
