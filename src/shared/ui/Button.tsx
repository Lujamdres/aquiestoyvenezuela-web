import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant: 'primary' | 'secondary'
  size?: 'sm'
  block?: boolean
  glow?: boolean
  loading?: boolean
}

export function Button({
  variant,
  size,
  block,
  glow,
  loading,
  className,
  type = 'button',
  disabled,
  children,
  ...rest
}: ButtonProps) {
  const classes = ['btn', `btn--${variant}`]
  if (size) classes.push(`btn--${size}`)
  if (glow) classes.push('btn--glow')
  if (block) classes.push('btn--block')
  if (className) classes.push(className)

  return (
    <button type={type} className={classes.join(' ')} disabled={disabled || loading} {...rest}>
      {children}
    </button>
  )
}
