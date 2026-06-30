import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Modal } from '@/shared/ui/Modal'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { FormField } from '@/shared/ui/FormField'
import { TextInput } from '@/shared/ui/TextInput'
import { useModalStore } from '@/app/modalStore'
import { useUpdatePersonStatus } from '@/features/people/hooks/usePersonMutations'
import { useTranslatedOptions } from '@/shared/hooks/useTranslatedOptions'
import { statusSchema, type StatusForm } from '../schema/statusSchema'
import { buildIdNumber, formatIdNumber } from '@/shared/utils/idNumber'
import type { StatusUpdate } from '@/features/people/types/person'

const STATUS_VALUES = ['Desaparecido', 'Encontrado'] as const
const STATUS_LABEL_KEYS: Record<(typeof STATUS_VALUES)[number], string> = {
  Desaparecido: 'status.missing',
  Encontrado: 'status.found',
}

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
    control,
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
  const statusOptions = useTranslatedOptions(STATUS_VALUES, STATUS_LABEL_KEYS)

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
        <FormField label={t('status.person')}>
          <TextInput value={person.name} readOnly />
        </FormField>

        <FormField label={t('status.label')} htmlFor="status-select" required>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                variant="form"
                id="status-select"
                options={statusOptions}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        </FormField>

        {status === 'Encontrado' && (
          <div className="form__group">
            <label htmlFor="status-location">{t('status.whereFound')} *</label>
            <TextInput
              id="status-location"
              placeholder={t('status.whereFoundPlaceholder')}
              {...register('foundLocation')}
            />
            {errors.foundLocation && (
              <span className="form__error">{errors.foundLocation.message}</span>
            )}

            <label htmlFor="status-by" className="form__label-spaced">
              {t('status.foundBy')} *
            </label>
            <TextInput
              id="status-by"
              placeholder={t('status.foundByPlaceholder')}
              {...register('foundBy')}
            />
            {errors.foundBy && <span className="form__error">{errors.foundBy.message}</span>}

            <label htmlFor="status-by-id" className="form__label-spaced">
              {t('status.foundByCedula')} *
            </label>
            <div className="cedula">
              <Controller
                control={control}
                name="idPrefix"
                render={({ field }) => (
                  <Select
                    variant="prefix"
                    options={[
                      { value: 'V', label: 'V-' },
                      { value: 'E', label: 'E-' },
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
              <TextInput
                id="status-by-id"
                className="cedula__number"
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
          <Button variant="secondary" onClick={close}>
            {t('report.cancel')}
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {t('status.save')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
