import { forwardRef, type SelectHTMLAttributes } from 'react'
import { ChevronDownIcon } from './Icons'

export type SelectVariant = 'filter' | 'prefix' | 'form'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  variant?: SelectVariant
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ variant = 'filter', children, ...props }, ref) => (
    <div className={`select select--${variant}`}>
      <select ref={ref} className="select__control" {...props}>
        {children}
      </select>
      <span className="select__arrow" aria-hidden="true">
        <ChevronDownIcon size={14} />
      </span>
    </div>
  ),
)
Select.displayName = 'Select'
