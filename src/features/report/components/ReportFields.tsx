import type { UseFormRegister, FieldErrors, Control } from 'react-hook-form'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Select } from '@/shared/ui/Select'
import type { ReportForm } from '../schema/reportSchema'
import { formatIdNumber } from '@/shared/utils/idNumber'

interface ReportFieldsProps {
  register: UseFormRegister<ReportForm>
  errors: FieldErrors<ReportForm>
  control: Control<ReportForm>
  /** Prefix for unique HTML ids (avoids clashes between modal and inline). */
  htmlPrefix: string
}

export function ReportFields({ register, errors, control, htmlPrefix }: ReportFieldsProps) {
  const { t } = useTranslation()
  const idNumber = register('idNumber')

  return (
    <>
      <div className="form__group">
        <label htmlFor={`${htmlPrefix}-name`}>{t('report.fullName')} *</label>
        <input
          id={`${htmlPrefix}-name`}
          className="form__input"
          placeholder={t('report.fullNamePlaceholder')}
          {...register('name')}
        />
        {errors.name && <span className="form__error">{errors.name.message}</span>}
      </div>

      <div className="form__group">
        <label htmlFor={`${htmlPrefix}-id`}>{t('report.cedula')} *</label>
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
          <input
            id={`${htmlPrefix}-id`}
            className="form__input cedula__number"
            placeholder={t('report.cedulaPlaceholder')}
            inputMode="numeric"
            maxLength={12}
            {...idNumber}
            onChange={(e) => {
              e.target.value = formatIdNumber(e.target.value)
              void idNumber.onChange(e)
            }}
          />
        </div>
        {errors.idNumber && <span className="form__error">{errors.idNumber.message}</span>}
      </div>

      <div className="form__row">
        <div className="form__group">
          <label htmlFor={`${htmlPrefix}-age`}>{t('report.age')}</label>
          <input
            id={`${htmlPrefix}-age`}
            type="number"
            min={0}
            max={120}
            className="form__input"
            placeholder={t('report.agePlaceholder')}
            {...register('age')}
          />
        </div>
        <div className="form__group">
          <label htmlFor={`${htmlPrefix}-phone`}>{t('report.phone')}</label>
          <input
            id={`${htmlPrefix}-phone`}
            type="tel"
            className="form__input"
            placeholder={t('report.phonePlaceholder')}
            {...register('phone')}
          />
        </div>
      </div>

      <div className="form__group form__group--checkbox">
        <input id={`${htmlPrefix}-minor`} type="checkbox" {...register('isMinor')} />
        <label htmlFor={`${htmlPrefix}-minor`}>{t('report.isMinor')}</label>
      </div>

      <div className="form__group">
        <label htmlFor={`${htmlPrefix}-location`}>{t('report.lastLocation')}</label>
        <input
          id={`${htmlPrefix}-location`}
          className="form__input"
          placeholder={t('report.lastLocationPlaceholder')}
          {...register('location')}
        />
      </div>

      <div className="form__group">
        <label htmlFor={`${htmlPrefix}-notes`}>{t('report.observations')}</label>
        <textarea
          id={`${htmlPrefix}-notes`}
          className="form__input form__input--textarea"
          placeholder={t('report.observationsPlaceholder')}
          {...register('notes')}
        />
      </div>
    </>
  )
}
