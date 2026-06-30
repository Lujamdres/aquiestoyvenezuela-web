import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/shared/ui/Modal'
import { Button } from '@/shared/ui/Button'
import { useModalStore } from '@/app/modalStore'
import { useAuthStore } from '../store/authStore'
import { loginSchema, type LoginForm } from '../schema/loginSchema'
import { login, DEMO_EMAIL, DEMO_PASSWORD } from '../api/auth.api'
import { isSupabaseConfigured } from '@/shared/lib/env'

export function LoginModal() {
  const { t } = useTranslation()
  const open = useModalStore((s) => s.loginOpen)
  const close = useModalStore((s) => s.closeLogin)
  const setAdmin = useAuthStore((s) => s.setAdmin)
  const qc = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      await login(email, password)
      setAdmin(true)
      toast.success(t('toast.loginSuccess'))
      reset()
      close()
      void qc.invalidateQueries({ queryKey: ['people'] })
      void qc.invalidateQueries({ queryKey: ['statusStats'] })
    } catch {
      toast.error(t('toast.badCredentials'))
    }
  })

  return (
    <Modal open={open} title={t('login.title')} onClose={close}>
      <form className="form" onSubmit={onSubmit}>
        <div className="form__group">
          <label htmlFor="login-email">{t('login.email')}</label>
          <input
            id="login-email"
            type="email"
            className="form__input"
            placeholder={t('login.emailPlaceholder')}
            {...register('email')}
          />
          {errors.email && <span className="form__error">{errors.email.message}</span>}
        </div>
        <div className="form__group">
          <label htmlFor="login-password">{t('login.password')}</label>
          <input
            id="login-password"
            type="password"
            className="form__input"
            placeholder={t('login.passwordPlaceholder')}
            {...register('password')}
          />
          {errors.password && <span className="form__error">{errors.password.message}</span>}
        </div>

        {!isSupabaseConfigured && (
          <p className="card__info" style={{ fontSize: '0.8rem' }}>
            Demo: <code>{DEMO_EMAIL}</code> / <code>{DEMO_PASSWORD}</code>
          </p>
        )}

        <div className="form__footer">
          <Button variant="secondary" onClick={close}>
            {t('report.cancel')}
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {t('login.submit')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
