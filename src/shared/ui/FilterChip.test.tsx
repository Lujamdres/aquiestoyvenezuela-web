import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FilterChip } from './FilterChip'

describe('FilterChip', () => {
  it('renders a button with the base class and the children', () => {
    render(<FilterChip>All</FilterChip>)
    const chip = screen.getByRole('button', { name: 'All' })
    expect(chip.tagName).toBe('BUTTON')
    expect(chip).toHaveClass('filters__chip')
    expect(chip).not.toHaveClass('filters__chip--active')
  })

  it('adds the active modifier when active', () => {
    render(<FilterChip active>All</FilterChip>)
    expect(screen.getByRole('button', { name: 'All' })).toHaveClass(
      'filters__chip',
      'filters__chip--active',
    )
  })

  it('sets aria-pressed=true when active and aria-pressed=false when inactive', () => {
    const { rerender } = render(<FilterChip active>All</FilterChip>)
    const chip = screen.getByRole('button', { name: 'All' })
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    rerender(<FilterChip active={false}>All</FilterChip>)
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('defaults to type="button" so it does not submit forms', () => {
    render(<FilterChip>All</FilterChip>)
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('type', 'button')
  })

  it('forwards onClick', async () => {
    const onClick = vi.fn()
    render(<FilterChip onClick={onClick}>All</FilterChip>)
    await userEvent.click(screen.getByRole('button', { name: 'All' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('accepts a raw ReactNode as children (no baked-in i18n)', () => {
    render(<FilterChip>Hospitalizado</FilterChip>)
    expect(screen.getByRole('button', { name: 'Hospitalizado' })).toBeInTheDocument()
  })

  it('spreads native attrs and appends className', () => {
    render(
      <FilterChip className="extra" disabled aria-label="custom">
        All
      </FilterChip>,
    )
    const chip = screen.getByRole('button', { name: 'custom' })
    expect(chip).toHaveClass('filters__chip', 'extra')
    expect(chip).toBeDisabled()
  })
})
