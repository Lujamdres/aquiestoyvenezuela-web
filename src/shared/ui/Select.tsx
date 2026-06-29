import { useState, useRef, useEffect, useCallback, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDownIcon } from './Icons'

export interface SelectOption {
  value: string
  label: string
}

export type SelectVariant = 'filter' | 'prefix' | 'form'

export interface SelectProps {
  options: SelectOption[]
  value?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  id?: string
  name?: string
  disabled?: boolean
  variant?: SelectVariant
}

export function Select({
  options,
  value = '',
  onChange,
  onBlur,
  id,
  name: _name,
  disabled = false,
  variant = 'filter',
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties>({})
  const [dropUp, setDropUp] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLUListElement>(null)

  const listboxId = id ? `select-listbox-${id}` : undefined
  const focusedOptionId =
    focusedIndex >= 0 && id ? `select-option-${id}-${focusedIndex}` : undefined

  // Compute the label for the current value
  const selectedLabel =
    options.find((o) => o.value === value)?.label ?? options[0]?.label ?? ''

  const updateDropdownStyle = useCallback(() => {
    if (!triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const estimate = Math.min(options.length * 38 + 16, 280)
    const shouldDropUp = spaceBelow < estimate && spaceAbove > spaceBelow
    setDropUp(shouldDropUp)
    if (variant !== 'form') return
    setDropdownStyle(
      shouldDropUp
        ? { position: 'fixed' as const, top: 'auto' as const, bottom: window.innerHeight - rect.top + 4, left: rect.left, width: rect.width, minWidth: 'unset' as const, zIndex: 9999 }
        : { position: 'fixed' as const, top: rect.bottom + 4, left: rect.left, width: rect.width, minWidth: 'unset' as const, zIndex: 9999 },
    )
  }, [variant, options.length])

  const close = useCallback(() => {
    setIsOpen(false)
    setFocusedIndex(-1)
  }, [])

  const open = useCallback(() => {
    if (disabled) return
    const idx = options.findIndex((o) => o.value === value)
    setFocusedIndex(Math.max(0, idx))
    updateDropdownStyle()
    setIsOpen(true)
  }, [disabled, options, value, updateDropdownStyle])

  const selectOption = useCallback(
    (val: string) => {
      onChange?.(val)
      onBlur?.()
      close()
      triggerRef.current?.focus()
    },
    [onChange, onBlur, close],
  )

  // Click-outside listener — also checks dropdownRef for portaled form variant
  useEffect(() => {
    if (!isOpen) return
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (containerRef.current?.contains(target) || dropdownRef.current?.contains(target)) return
      close()
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [isOpen, close])

  // Scroll/resize listeners for form variant
  useEffect(() => {
    if (!isOpen || variant !== 'form') return
    const handleUpdate = () => updateDropdownStyle()
    window.addEventListener('scroll', handleUpdate, true)
    window.addEventListener('resize', handleUpdate)
    return () => {
      window.removeEventListener('scroll', handleUpdate, true)
      window.removeEventListener('resize', handleUpdate)
    }
  }, [isOpen, variant, updateDropdownStyle])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          if (!isOpen) {
            open()
          } else {
            setFocusedIndex((i) => (i < 0 ? 0 : (i + 1) % options.length))
          }
          break
        case 'ArrowUp':
          e.preventDefault()
          if (!isOpen) {
            open()
          } else {
            setFocusedIndex((i) => (i <= 0 ? options.length - 1 : i - 1))
          }
          break
        case 'Home':
          e.preventDefault()
          if (isOpen) setFocusedIndex(0)
          break
        case 'End':
          e.preventDefault()
          if (isOpen) setFocusedIndex(options.length - 1)
          break
        case 'Enter':
        case ' ':
          e.preventDefault()
          if (!isOpen) {
            open()
          } else if (focusedIndex >= 0) {
            selectOption(options[focusedIndex].value)
          }
          break
        case 'Escape':
          if (isOpen) {
            e.preventDefault()
            close()
            triggerRef.current?.focus()
          }
          break
        case 'Tab':
          if (isOpen) close()
          break
      }
    },
    [isOpen, focusedIndex, options, open, close, selectOption],
  )

  const rootClass = [
    'select',
    `select--${variant}`,
    isOpen ? 'select--open' : '',
    isOpen && dropUp ? 'select--drop-up' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={containerRef} className={rootClass}>
      <button
        ref={triggerRef}
        type="button"
        className="select__trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={focusedOptionId}
        id={id}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKeyDown}
      >
        <span className="select__value">{selectedLabel}</span>
        <span className="select__arrow" aria-hidden="true">
          <ChevronDownIcon size={14} />
        </span>
      </button>

      {(() => {
        if (!isOpen) return null
        const listbox = (
          <ul
            ref={dropdownRef}
            role="listbox"
            id={listboxId}
            className={[
              'select__dropdown',
              variant === 'form' && dropUp ? 'select__dropdown--drop-up' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={variant === 'form' ? dropdownStyle : undefined}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isFocused = index === focusedIndex
              const optionClass = [
                'select__option',
                isSelected ? 'select__option--selected' : '',
                isFocused ? 'select__option--focused' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <li
                  key={option.value}
                  id={id ? `select-option-${id}-${index}` : undefined}
                  role="option"
                  aria-selected={isSelected}
                  className={optionClass}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    selectOption(option.value)
                  }}
                  onMouseEnter={() => setFocusedIndex(index)}
                >
                  {option.label}
                </li>
              )
            })}
          </ul>
        )
        return variant === 'form' ? createPortal(listbox, document.body) : listbox
      })()}
    </div>
  )
}

Select.displayName = 'Select'
