import type { UseFormRegister, FieldErrors } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { ReportForm } from '../schema/reportSchema'
import { formatIdNumber } from '@/shared/utils/idNumber'
import { FormField } from '@/shared/ui/FormField'

interface ReportFieldsProps {
  register: UseFormRegister<ReportForm>
  errors: FieldErrors<ReportForm>
  /** Prefix for unique HTML ids (avoids clashes between modal and inline). */
  htmlPrefix: string
}

export function ReportFields({ register, errors, htmlPrefix }: ReportFieldsProps) {
  const { t } = useTranslation()
  const idNumber = register('idNumber')

  return (
    <>
      <FormField label={t('report.fullName')} htmlFor={`${htmlPrefix}-name`} required error={errors.name?.message}>
        <input
          id={`${htmlPrefix}-name`}
          className="form__input"
          placeholder={t('report.fullNamePlaceholder')}
          {...register('name')}
        />
      </FormField>

      <FormField label={t('report.cedula')} htmlFor={`${htmlPrefix}-id`} required error={errors.idNumber?.message}>
        <div className="cedula">
          <select className="cedula__prefix" {...register('idPrefix')}>
            <option value="V">V-</option>
            <option value="E">E-</option>
          </select>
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
      </FormField>

      <div className="form__row">
        <FormField label={t('report.age')} htmlFor={`${htmlPrefix}-age`}>
          <input
            id={`${htmlPrefix}-age`}
            type="number"
            min={0}
            max={120}
            className="form__input"
            placeholder={t('report.agePlaceholder')}
            {...register('age')}
          />
        </FormField>
        <FormField label={t('report.phone')} htmlFor={`${htmlPrefix}-phone`}>
          <input
            id={`${htmlPrefix}-phone`}
            type="tel"
            className="form__input"
            placeholder={t('report.phonePlaceholder')}
            {...register('phone')}
          />
        </FormField>
      </div>

      <div className="form__group form__group--checkbox">
        <input id={`${htmlPrefix}-minor`} type="checkbox" {...register('isMinor')} />
        <label htmlFor={`${htmlPrefix}-minor`}>{t('report.isMinor')}</label>
      </div>

      <FormField label={t('report.lastLocation')} htmlFor={`${htmlPrefix}-location`}>
        <input
          id={`${htmlPrefix}-location`}
          className="form__input"
          placeholder={t('report.lastLocationPlaceholder')}
          {...register('location')}
        />
      </FormField>

      <FormField label={t('report.observations')} htmlFor={`${htmlPrefix}-notes`}>
        <textarea
          id={`${htmlPrefix}-notes`}
          className="form__input form__input--textarea"
          placeholder={t('report.observationsPlaceholder')}
          {...register('notes')}
        />
      </FormField>
    </>
  )
}
