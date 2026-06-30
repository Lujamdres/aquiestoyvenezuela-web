import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('renders the empty-state shell wrapper', () => {
    const { container } = render(<EmptyState>content</EmptyState>)
    expect(container.querySelector('.empty-state')).not.toBeNull()
  })

  it('renders the title inside an empty-state-title div when provided', () => {
    render(
      <EmptyState title="No results">
        <p>hint</p>
      </EmptyState>,
    )
    const title = screen.getByText('No results')
    expect(title.tagName).toBe('DIV')
    expect(title).toHaveClass('empty-state-title')
  })

  it('omits the empty-state-title div when no title is provided', () => {
    const { container } = render(
      <EmptyState>
        <p>loading</p>
      </EmptyState>,
    )
    expect(container.querySelector('.empty-state-title')).toBeNull()
  })

  it('renders children', () => {
    render(
      <EmptyState title="T">
        <p data-testid="child">body</p>
      </EmptyState>,
    )
    expect(screen.getByTestId('child')).toBeInTheDocument()
  })

  it('renders the title before its children', () => {
    const { container } = render(
      <EmptyState title="Heading">
        <p data-testid="child">body</p>
      </EmptyState>,
    )
    const root = container.querySelector('.empty-state')!
    const children = Array.from(root.children)
    expect(children[0]).toHaveClass('empty-state-title')
    expect(children[1].getAttribute('data-testid')).toBe('child')
  })
})
