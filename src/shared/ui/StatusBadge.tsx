import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { statusBadgeClass } from '@/shared/utils/status'

interface StatusBadgeProps {
  status: string
  isMinor?: boolean | null
  className?: string
  style?: CSSProperties
  minorClassName?: string
  minorStyle?: CSSProperties
}

export function StatusBadge({
  status,
  isMinor,
  className,
  style,
  minorClassName,
  minorStyle,
}: StatusBadgeProps) {
  const { t } = useTranslation()

  const classes = ['card__status', statusBadgeClass(status)]
  if (className) classes.push(className)

  const minorClasses = ['card__status', 'card__status--minor']
  if (minorClassName) minorClasses.push(minorClassName)

  return (
    <>
      <span className={classes.join(' ')} style={style}>
        {status}
      </span>
      {isMinor && (
        <span className={minorClasses.join(' ')} style={minorStyle}>
          🧒 {t('card.minor')}
        </span>
      )}
    </>
  )
}
