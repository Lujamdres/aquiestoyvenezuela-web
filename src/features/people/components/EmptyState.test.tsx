import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@/shared/lib/i18n'
import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('renders the Spanish empty message', () => {
    render(<EmptyState />)
    expect(screen.getByText('No hay personas en este filtro')).toBeInTheDocument()
  })
})
