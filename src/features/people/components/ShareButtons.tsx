import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import type { Person } from '../types/person'
import { InstagramIcon, FacebookIcon, XIcon, TiktokIcon } from '@/shared/ui/Icons'

export function ShareButtons({ person }: { person: Person }) {
  const { t } = useTranslation()
  const isMissing = person.status === 'Desaparecido'

  const shareUrl = window.location.href.split('?')[0]
  let shareText = isMissing
    ? `Ayúdame a encontrar a ${person.name}. Reportado(a) como desaparecido(a) en Venezuela.`
    : `¡Excelentes noticias! ${person.name} ha sido localizado(a) en Venezuela.`
  if (person.lastLocation && isMissing) {
    shareText += ` Visto(a) por última vez en: ${person.lastLocation}.`
  }
  shareText += ` Más información: ${shareUrl}`

  const encodedText = encodeURIComponent(shareText)
  const encodedUrl = encodeURIComponent(shareUrl)

  const copyThenOpen = (message: string, deeplink: string) => {
    void navigator.clipboard.writeText(shareText).then(() => {
      toast.success(message)
      setTimeout(() => {
        window.location.href = deeplink
      }, 1000)
    })
  }

  return (
    <div className="share__buttons">
      <button
        type="button"
        className="btn btn--share btn--instagram"
        onClick={() => copyThenOpen(t('toast.copiedInstagram'), 'instagram://camera')}
      >
        <InstagramIcon className="btn__icon" /> IG Stories
      </button>
      <button
        type="button"
        className="btn btn--share btn--facebook"
        onClick={() =>
          window.open(
            `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
            '_blank',
          )
        }
      >
        <FacebookIcon className="btn__icon" /> Facebook
      </button>
      <button
        type="button"
        className="btn btn--share btn--x"
        onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodedText}`, '_blank')}
      >
        <XIcon className="btn__icon" /> X
      </button>
      <button
        type="button"
        className="btn btn--share btn--tiktok"
        onClick={() => copyThenOpen(t('toast.copiedTiktok'), 'snssdk1233://')}
      >
        <TiktokIcon className="btn__icon" /> TikTok
      </button>
    </div>
  )
}
