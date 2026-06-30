import { getInitials } from '@/shared/utils/date'

interface AvatarProps {
  name: string
  photoUrl?: string | null
  /**
   * Reserved for future avatar sizing. The design system currently exposes a
   * single avatar style (the card image), so this prop is accepted for API
   * stability but does not alter the rendered markup yet.
   */
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Avatar({ name, photoUrl, className }: AvatarProps) {
  const classes = ['card__image']
  if (!photoUrl) classes.push('card__image--placeholder')
  if (className) classes.push(className)

  return (
    <div className={classes.join(' ')}>
      {photoUrl ? (
        <img src={photoUrl} alt={name} />
      ) : (
        <span className="card__initials">{getInitials(name)}</span>
      )}
    </div>
  )
}
