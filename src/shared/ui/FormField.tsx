import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  htmlFor?: string
  error?: string
  required?: boolean
  children: ReactNode
}

export function FormField({ label, htmlFor, error, required, children }: FormFieldProps) {
  return (
    <div className="form__group">
      <label htmlFor={htmlFor}>
        {label}
        {required && ' *'}
      </label>
      {children}
      {error && <span className="form__error">{error}</span>}
    </div>
  )
}
