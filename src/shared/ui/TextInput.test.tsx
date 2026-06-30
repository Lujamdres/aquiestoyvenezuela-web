import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { useRef, useEffect } from 'react'
import { TextInput } from './TextInput'

describe('TextInput', () => {
  it('renders an input with the form variant base class by default', () => {
    render(<TextInput placeholder="name" />)
    const el = screen.getByPlaceholderText('name')
    expect(el.tagName).toBe('INPUT')
    expect(el).toHaveClass('form__input')
  })

  it('renders a textarea with the textarea modifier when as="textarea"', () => {
    render(<TextInput as="textarea" placeholder="notes" />)
    const el = screen.getByPlaceholderText('notes')
    expect(el.tagName).toBe('TEXTAREA')
    expect(el).toHaveClass('form__input', 'form__input--textarea')
  })

  it('adds the readonly modifier on a readOnly form input', () => {
    render(<TextInput value="John" readOnly />)
    const el = screen.getByDisplayValue('John')
    expect(el).toHaveClass('form__input', 'form__input--readonly')
    expect(el).toHaveAttribute('readonly')
  })

  it('uses the filter variant class instead of the form base', () => {
    render(<TextInput variant="filter" type="text" placeholder="loc" />)
    const el = screen.getByPlaceholderText('loc')
    expect(el).toHaveClass('filters__input')
    expect(el).not.toHaveClass('form__input')
  })

  it('appends a custom className without dropping the base class', () => {
    render(<TextInput className="cedula__number" placeholder="ced" />)
    expect(screen.getByPlaceholderText('ced')).toHaveClass('form__input', 'cedula__number')
  })

  it('forwards native attributes (type, inputMode, maxLength, style)', () => {
    render(
      <TextInput
        type="number"
        inputMode="numeric"
        maxLength={12}
        style={{ maxWidth: 320 }}
        placeholder="num"
      />,
    )
    const el = screen.getByPlaceholderText('num')
    expect(el).toHaveAttribute('type', 'number')
    expect(el).toHaveAttribute('inputmode', 'numeric')
    expect(el).toHaveAttribute('maxlength', '12')
    expect(el).toHaveStyle({ maxWidth: '320px' })
  })

  it('forwards the ref to the underlying input element', () => {
    function Probe() {
      const ref = useRef<HTMLInputElement | null>(null)
      useEffect(() => {
        ref.current?.setAttribute('data-focused', 'yes')
      }, [])
      return <TextInput ref={ref} placeholder="ref-input" />
    }
    render(<Probe />)
    expect(screen.getByPlaceholderText('ref-input')).toHaveAttribute('data-focused', 'yes')
  })

  it('forwards the ref to the underlying textarea element', () => {
    function Probe() {
      const ref = useRef<HTMLTextAreaElement | null>(null)
      useEffect(() => {
        ref.current?.setAttribute('data-focused', 'yes')
      }, [])
      return <TextInput as="textarea" ref={ref} placeholder="ref-area" />
    }
    render(<Probe />)
    expect(screen.getByPlaceholderText('ref-area')).toHaveAttribute('data-focused', 'yes')
  })

  it('fires onChange when the value changes', () => {
    const onChange = vi.fn()
    render(<TextInput onChange={onChange} placeholder="ch" />)
    fireEvent.change(screen.getByPlaceholderText('ch'), { target: { value: 'abc' } })
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('lets a later onChange override an earlier spread onChange', () => {
    const spreadOnChange = vi.fn()
    const overrideOnChange = vi.fn()
    render(
      <TextInput
        placeholder="ov"
        {...{ onChange: spreadOnChange }}
        onChange={overrideOnChange}
      />,
    )
    fireEvent.change(screen.getByPlaceholderText('ov'), { target: { value: 'x' } })
    expect(overrideOnChange).toHaveBeenCalledTimes(1)
    expect(spreadOnChange).not.toHaveBeenCalled()
  })
})
