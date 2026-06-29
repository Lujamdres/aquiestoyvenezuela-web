import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Modal } from '@/shared/ui/Modal'
import { Select } from '@/shared/ui/Select'
import { useModalStore } from '@/app/modalStore'
import { useUpdatePersonStatus } from '@/features/people/hooks/usePersonMutations'
import { statusSchema, type StatusForm } from '../schema/statusSchema'
import { buildIdNumber, formatIdNumber } from '@/shared/utils/idNumber'
import type { StatusUpdate } from '@/features/people/types/person'

export function StatusModal() {
  const { t } = useTranslation()
  const person = useModalStore((s) => s.statusPerson)
  const close = useModalStore((s) => s.closeStatus)
  const update = useUpdatePersonStatus()

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StatusForm>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      status: 'Desaparecido',
      foundLocation: '',
      foundBy: '',
      idPrefix: 'V',
      foundByIdNumber: '',
    },
  })

  useEffect(() => {
    if (person) {
      reset({
        status: person.status === 'Encontrado' ? 'Encontrado' : 'Desaparecido',
        foundLocation: person.foundLocation ?? '',
        foundBy: person.foundBy ?? '',
        idPrefix: 'V',
        foundByIdNumber: person.foundByIdNumber ?? '',
      })
    }
  }, [person, reset])

  const status = watch('status')
  const idNumber = register('foundByIdNumber')

  if (!person) return null

  const onSubmit = handleSubmit(async (form) => {
    const found = form.status === 'Encontrado'
    const update_: StatusUpdate = {
      status: form.status,
      foundLocation: found ? form.foundLocation.trim() : null,
      foundBy: found ? form.foundBy.trim() : null,
      foundByIdNumber: found ? buildIdNumber(form.idPrefix, form.foundByIdNumber) : null,
    }
    try {
      await update.mutateAsync({ id: person.id, update: update_ })
      toast.success(t('toast.statusSuccess'))
      close()
    } catch {
      toast.error(t('toast.errorStatus'))
    }
  })

  return (
    <Modal open title={t('status.title')} onClose={close}>
      <form className="form" onSubmit={onSubmit}>
        <div className="form__group">
          <label>{t('status.person')}</label>
          <input className="form__input form__input--readonly" value={person.name} readOnly />
        </div>

        <div className="form__group">
          <label htmlFor="status-select">{t('status.label')} *</label>
          <Select variant="form" id="status-select" {...register('status')}>
            <option value="Desaparecido">{t('status.missing')}</option>
            <option value="Encontrado">{t('status.found')}</option>
          </Select>
        </div>

        {status === 'Encontrado' && (
          <div className="form__group">
            <label htmlFor="status-location">{t('status.whereFound')} *</label>
            <input
              id="status-location"
              className="form__input"
              placeholder={t('status.whereFoundPlaceholder')}
              {...register('foundLocation')}
            />
            {errors.foundLocation && (
              <span className="form__error">{errors.foundLocation.message}</span>
            )}

            <label htmlFor="status-by" className="form__label-spaced">
              {t('status.foundBy')} *
            </label>
            <input
              id="status-by"
              className="form__input"
              placeholder={t('status.foundByPlaceholder')}
              {...register('foundBy')}
            />
            {errors.foundBy && <span className="form__error">{errors.foundBy.message}</span>}

            <label htmlFor="status-by-id" className="form__label-spaced">
              {t('status.foundByCedula')} *
            </label>
            <div className="cedula">
              <Select variant="prefix" {...register('idPrefix')}>
                <option value="V">V-</option>
                <option value="E">E-</option>
              </Select>
              <input
                id="status-by-id"
                className="form__input cedula__number"
                placeholder={t('status.foundByCedulaPlaceholder')}
                inputMode="numeric"
                maxLength={12}
                {...idNumber}
                onChange={(e) => {
                  e.target.value = formatIdNumber(e.target.value)
                  void idNumber.onChange(e)
                }}
              />
            </div>
            {errors.foundByIdNumber && (
              <span className="form__error">{errors.foundByIdNumber.message}</span>
            )}
          </div>
        )}

        <div className="form__footer">
          <button type="button" className="btn btn--secondary" onClick={close}>
            {t('report.cancel')}
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            {t('status.save')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
