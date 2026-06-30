import { forwardRef } from 'react'
import type { InputHTMLAttributes, TextareaHTMLAttributes, Ref } from 'react'

type Variant = 'form' | 'filter'

type InputAsProps = { as?: 'input'; variant?: Variant } & InputHTMLAttributes<HTMLInputElement>
type TextareaAsProps = { as: 'textarea'; variant?: Variant } & TextareaHTMLAttributes<HTMLTextAreaElement>

export type TextInputProps = InputAsProps | TextareaAsProps

function buildClassName(variant: Variant, isTextarea: boolean, readOnly: boolean | undefined, className?: string) {
  const classes = variant === 'filter' ? ['filters__input'] : ['form__input']
  if (variant === 'form' && isTextarea) classes.push('form__input--textarea')
  if (variant === 'form' && readOnly) classes.push('form__input--readonly')
  if (className) classes.push(className)
  return classes.join(' ')
}

export const TextInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, TextInputProps>(
  function TextInput(props, ref) {
    const { as = 'input', variant = 'form', className, ...rest } = props

    if (as === 'textarea') {
      const { readOnly, ...textareaRest } = rest as TextareaHTMLAttributes<HTMLTextAreaElement>
      return (
        <textarea
          ref={ref as Ref<HTMLTextAreaElement>}
          className={buildClassName(variant, true, readOnly, className)}
          readOnly={readOnly}
          {...textareaRest}
        />
      )
    }

    const { readOnly, ...inputRest } = rest as InputHTMLAttributes<HTMLInputElement>
    return (
      <input
        ref={ref as Ref<HTMLInputElement>}
        className={buildClassName(variant, false, readOnly, className)}
        readOnly={readOnly}
        {...inputRest}
      />
    )
  },
)
