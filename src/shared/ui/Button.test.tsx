import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from './Button'

describe('Button', () => {
  it('renders children and the primary variant classes', () => {
    render(<Button variant="primary">Click me</Button>)
    const btn = screen.getByRole('button', { name: 'Click me' })
    expect(btn).toHaveClass('btn', 'btn--primary')
  })

  it('composes secondary + sm modifier classes in order', () => {
    render(
      <Button variant="secondary" size="sm">
        Action
      </Button>,
    )
    expect(screen.getByRole('button', { name: 'Action' })).toHaveClass('btn', 'btn--secondary', 'btn--sm')
  })

  it('composes glow and block modifiers', () => {
    render(
      <Button variant="primary" glow block>
        Search
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Search' })
    expect(btn).toHaveClass('btn', 'btn--primary', 'btn--glow', 'btn--block')
  })

  it('defaults the native type to "button"', () => {
    render(<Button variant="primary">Default</Button>)
    expect(screen.getByRole('button', { name: 'Default' })).toHaveAttribute('type', 'button')
  })

  it('honors an explicit type="submit"', () => {
    render(
      <Button variant="primary" type="submit">
        Submit
      </Button>,
    )
    expect(screen.getByRole('button', { name: 'Submit' })).toHaveAttribute('type', 'submit')
  })

  it('loading sets disabled but renders no extra spinner', () => {
    render(
      <Button variant="secondary" loading>
        Loading
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Loading' })
    expect(btn).toBeDisabled()
    expect(btn).not.toHaveClass('btn--loading')
    expect(btn.querySelector('svg')).toBeNull()
  })

  it('respects an explicit disabled prop', () => {
    render(
      <Button variant="primary" disabled>
        Off
      </Button>,
    )
    expect(screen.getByRole('button', { name: 'Off' })).toBeDisabled()
  })

  it('forwards native handlers and arbitrary attributes', () => {
    const onClick = vi.fn()
    render(
      <Button variant="secondary" onClick={onClick} aria-label="custom" style={{ marginTop: '1rem' }}>
        Native
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'custom' })
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(btn).toHaveStyle({ marginTop: '1rem' })
  })

  it('appends a custom className without dropping the base classes', () => {
    render(
      <Button variant="primary" className="extra">
        Extra
      </Button>,
    )
    expect(screen.getByRole('button', { name: 'Extra' })).toHaveClass('btn', 'btn--primary', 'extra')
  })
})
