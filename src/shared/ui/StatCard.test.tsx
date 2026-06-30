import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatCard } from './StatCard'

describe('StatCard', () => {
  it('renders the value and label inside the stat markup', () => {
    render(<StatCard value={42} label="Total" />)
    const value = screen.getByText('42')
    const label = screen.getByText('Total')
    expect(value).toHaveClass('stat__value')
    expect(label).toHaveClass('stat__label')
    const root = value.parentElement as HTMLElement
    expect(root).toHaveClass('stat')
  })

  it('renders a ReactNode value', () => {
    render(<StatCard value="-" label="Total" />)
    expect(screen.getByText('-')).toHaveClass('stat__value')
  })

  it('appends a custom className to the root without dropping the base', () => {
    render(<StatCard value={1} label="Total" className="stat--total" />)
    const root = screen.getByText('1').parentElement as HTMLElement
    expect(root).toHaveClass('stat', 'stat--total')
  })

  it('applies inline color style to the value when color is provided', () => {
    render(<StatCard value={3} label="Desaparecido" color="rgb(220, 38, 38)" />)
    expect(screen.getByText('3')).toHaveStyle({ color: 'rgb(220, 38, 38)' })
  })

  it('does not render the indicator and adds no urgent modifier by default', () => {
    const { container } = render(<StatCard value={5} label="Encontrado" />)
    const root = screen.getByText('5').parentElement as HTMLElement
    expect(root).not.toHaveClass('stat--urgent')
    expect(container.querySelector('.stat__indicator')).toBeNull()
  })

  it('adds the urgent modifier and renders the indicator when urgent', () => {
    const { container } = render(<StatCard value={7} label="Desaparecido" urgent />)
    const root = screen.getByText('7').parentElement as HTMLElement
    expect(root).toHaveClass('stat', 'stat--urgent')
    expect(container.querySelector('.stat__indicator')).not.toBeNull()
  })
})
