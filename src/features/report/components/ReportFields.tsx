import type { UseFormRegister, FieldErrors, Control } from 'react-hook-form'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Select } from '@/shared/ui/Select'
import type { ReportForm } from '../schema/reportSchema'
import { formatIdNumber } from '@/shared/utils/idNumber'
import { FormField } from '@/shared/ui/FormField'
import { TextInput } from '@/shared/ui/TextInput'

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
      <FormField label={t('report.fullName')} htmlFor={`${htmlPrefix}-name`} required error={errors.name?.message}>
        <TextInput
          id={`${htmlPrefix}-name`}
          placeholder={t('report.fullNamePlaceholder')}
          {...register('name')}
        />
      </FormField>

      <FormField label={t('report.cedula')} htmlFor={`${htmlPrefix}-id`} required error={errors.idNumber?.message}>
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
            id={`${htmlPrefix}-id`}
            className="cedula__number"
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
          <TextInput
            id={`${htmlPrefix}-age`}
            type="number"
            min={0}
            max={120}
            placeholder={t('report.agePlaceholder')}
            {...register('age')}
          />
        </FormField>
        <FormField label={t('report.phone')} htmlFor={`${htmlPrefix}-phone`}>
          <TextInput
            id={`${htmlPrefix}-phone`}
            type="tel"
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
        <TextInput
          id={`${htmlPrefix}-location`}
          placeholder={t('report.lastLocationPlaceholder')}
          {...register('location')}
        />
      </FormField>

      <FormField label={t('report.observations')} htmlFor={`${htmlPrefix}-notes`}>
        <TextInput
          as="textarea"
          id={`${htmlPrefix}-notes`}
          placeholder={t('report.observationsPlaceholder')}
          {...register('notes')}
        />
      </FormField>
    </>
  )
}
