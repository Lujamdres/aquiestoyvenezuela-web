import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Select } from './Select'
import type { SelectOption } from './Select'

const OPTIONS: SelectOption[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'nameAsc', label: 'Name A-Z' },
  { value: 'ageAsc', label: 'Age Asc' },
]

/** Wrapper that holds value in state so the component can respond to changes. */
function ControlledSelect({
  initialValue = 'recent',
  onChange,
  disabled,
  options = OPTIONS,
}: {
  initialValue?: string
  onChange?: (val: string) => void
  disabled?: boolean
  options?: SelectOption[]
}) {
  const [value, setValue] = useState(initialValue)
  return (
    <Select
      variant="filter"
      options={options}
      value={value}
      onChange={(val) => {
        setValue(val)
        onChange?.(val)
      }}
      disabled={disabled}
    />
  )
}

describe('Select', () => {
  it('renders the trigger showing the label matching the value prop', () => {
    render(<ControlledSelect initialValue="nameAsc" />)
    expect(screen.getByRole('combobox')).toHaveTextContent('Name A-Z')
  })

  it('opens the dropdown on trigger click', async () => {
    const user = userEvent.setup()
    render(<ControlledSelect />)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('closes on Escape and does not call onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ControlledSelect onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('clicking an option calls onChange with the string value and closes dropdown', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ControlledSelect onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: 'Name A-Z' }))

    expect(onChange).toHaveBeenCalledWith('nameAsc')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('ArrowDown while open moves focusedIndex (focused class on next option)', async () => {
    const user = userEvent.setup()
    render(<ControlledSelect initialValue="recent" />)

    // Open via click so trigger has focus, then press ArrowDown
    await user.click(screen.getByRole('combobox'))
    // After opening, focusedIndex is initialised to the current value index (0).
    // ArrowDown should move it to index 1.
    await user.keyboard('{ArrowDown}')

    const options = screen.getAllByRole('option')
    expect(options[1]).toHaveClass('select__option--focused')
  })

  it('Enter while an option is focused selects it and calls onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ControlledSelect onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    // focusedIndex starts at 0 (matching 'recent'); ArrowDown moves to index 1 ('nameAsc')
    await user.keyboard('{ArrowDown}{Enter}')

    expect(onChange).toHaveBeenCalledWith('nameAsc')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('calls onBlur after selection', async () => {
    const user = userEvent.setup()
    const onBlur = vi.fn()
    render(
      <Select
        variant="filter"
        options={OPTIONS}
        value="recent"
        onChange={() => {}}
        onBlur={onBlur}
      />,
    )

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: 'Name A-Z' }))

    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('disabled prop: dropdown does NOT open on click', async () => {
    const user = userEvent.setup()
    render(<ControlledSelect disabled />)

    await user.click(screen.getByRole('combobox'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('ArrowDown wraps from last option back to first', async () => {
    const user = userEvent.setup()
    render(<ControlledSelect initialValue="ageAsc" />)

    await user.click(screen.getByRole('combobox'))
    // focusedIndex starts at 2 (last); ArrowDown should wrap to 0
    await user.keyboard('{ArrowDown}')

    const opts = screen.getAllByRole('option')
    expect(opts[0]).toHaveClass('select__option--focused')
    expect(opts[2]).not.toHaveClass('select__option--focused')
  })

  it('ArrowUp wraps from first option back to last', async () => {
    const user = userEvent.setup()
    render(<ControlledSelect initialValue="recent" />)

    await user.click(screen.getByRole('combobox'))
    // focusedIndex starts at 0 (first); ArrowUp should wrap to 2 (last)
    await user.keyboard('{ArrowUp}')

    const opts = screen.getAllByRole('option')
    expect(opts[2]).toHaveClass('select__option--focused')
    expect(opts[0]).not.toHaveClass('select__option--focused')
  })
})
