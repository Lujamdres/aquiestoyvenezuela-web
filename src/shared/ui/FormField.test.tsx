import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FormField } from './FormField'

describe('FormField', () => {
  it('wraps children in a form__group and renders the label', () => {
    const { container } = render(
      <FormField label="Full name">
        <input id="name" />
      </FormField>,
    )
    const group = container.querySelector('.form__group')
    expect(group).not.toBeNull()
    const label = screen.getByText('Full name')
    expect(label.tagName).toBe('LABEL')
    expect(group?.contains(screen.getByRole('textbox'))).toBe(true)
  })

  it('links the label to its control via htmlFor', () => {
    render(
      <FormField label="Email" htmlFor="login-email">
        <input id="login-email" />
      </FormField>,
    )
    expect(screen.getByText('Email')).toHaveAttribute('for', 'login-email')
  })

  it('omits the for attribute when htmlFor is not provided', () => {
    render(
      <FormField label="Person">
        <input readOnly value="Ada" />
      </FormField>,
    )
    expect(screen.getByText('Person')).not.toHaveAttribute('for')
  })

  it('appends a " *" suffix to the label when required', () => {
    render(
      <FormField label="Full name" required>
        <input />
      </FormField>,
    )
    expect(screen.getByText('Full name *')).toBeInTheDocument()
  })

  it('does not append the suffix when not required', () => {
    render(
      <FormField label="Phone">
        <input />
      </FormField>,
    )
    expect(screen.getByText('Phone')).toBeInTheDocument()
    expect(screen.queryByText('Phone *')).toBeNull()
  })

  it('renders the error as a form__error span when present', () => {
    render(
      <FormField label="Name" error="Required field">
        <input />
      </FormField>,
    )
    const error = screen.getByText('Required field')
    expect(error.tagName).toBe('SPAN')
    expect(error).toHaveClass('form__error')
  })

  it('does not render an error span when no error', () => {
    const { container } = render(
      <FormField label="Name">
        <input />
      </FormField>,
    )
    expect(container.querySelector('.form__error')).toBeNull()
  })

  it('renders children after the label and before the error', () => {
    const { container } = render(
      <FormField label="Name" error="Bad">
        <input data-testid="ctrl" />
      </FormField>,
    )
    const children = Array.from(container.querySelector('.form__group')!.children)
    expect(children[0].tagName).toBe('LABEL')
    expect(children[1].getAttribute('data-testid')).toBe('ctrl')
    expect(children[2]).toHaveClass('form__error')
  })
})
