import type { CSSProperties, ReactNode } from 'react'

interface StatCardProps {
  value: ReactNode
  label: string
  color?: string
  urgent?: boolean
  className?: string
  style?: CSSProperties
}

export function StatCard({ value, label, color, urgent, className, style }: StatCardProps) {
  const classes = ['stat']
  if (urgent) classes.push('stat--urgent')
  if (className) classes.push(className)

  return (
    <div className={classes.join(' ')} style={style}>
      <div className="stat__value" style={color ? { color } : undefined}>
        {value}
      </div>
      <div className="stat__label">{label}</div>
      {urgent && <div className="stat__indicator" />}
    </div>
  )
}
