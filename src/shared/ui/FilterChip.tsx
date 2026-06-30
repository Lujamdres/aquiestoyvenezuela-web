import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  children: ReactNode
}

export function FilterChip({
  active,
  className,
  type = 'button',
  children,
  ...rest
}: FilterChipProps) {
  const classes = ['filters__chip']
  if (active) classes.push('filters__chip--active')
  if (className) classes.push(className)

  return (
    <button type={type} className={classes.join(' ')} aria-pressed={active ?? false} {...rest}>
      {children}
    </button>
  )
}
