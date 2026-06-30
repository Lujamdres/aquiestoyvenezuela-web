import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { ReportFields } from '@/features/report/components/ReportFields'
import { Button } from '@/shared/ui/Button'
import { reportDefaults, buildNewPerson } from '@/features/report/lib/reportForm'
import { reportSchema, type ReportForm } from '@/features/report/schema/reportSchema'
import { useCreatePerson } from '../hooks/usePersonMutations'
import { useSearchStore } from '@/features/search/store/searchStore'
import { DuplicateIdNumberError } from '../api/errors'

/** Shown when a search returns no results, to register the person directly
 *  (with prefilled data). */
export function InlineReportForm({ query }: { query: string }) {
  const { t } = useTranslation()
  const create = useCreatePerson()
  const setInputText = useSearchStore((s) => s.setInputText)
  const setQuery = useSearchStore((s) => s.setQuery)

  const isNumeric = /^[0-9.-]+$/.test(query.replace(/^[VEve]-?/, ''))
  const defaults: ReportForm = {
    ...reportDefaults,
    name: isNumeric ? '' : query,
    idNumber: isNumeric ? query.replace(/^[VE]-?/i, '') : '',
  }

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReportForm>({
    resolver: zodResolver(reportSchema),
    defaultValues: defaults,
  })

  const clearSearch = () => {
    setInputText('')
    setQuery('')
  }

  const onSubmit = handleSubmit(async (form) => {
    const input = buildNewPerson(form)
    try {
      await create.mutateAsync(input)
      toast.success(t('toast.reportSuccess'))
      clearSearch()
    } catch (err) {
      if (err instanceof DuplicateIdNumberError) {
        toast.error(t('toast.duplicateSimple', { cedula: input.idNumber }))
      } else {
        toast.error(t('toast.errorDb'))
      }
    }
  })

  return (
    <div className="card inline-report__card">
      <h4 style={{ marginTop: 0 }}>{t('empty.notFoundTitle')}</h4>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
        {t('empty.notFoundHint')}
      </p>
      <form className="form" onSubmit={onSubmit}>
        <ReportFields register={register} errors={errors} control={control} htmlPrefix="inline" />
        <div className="form__footer">
          <Button variant="secondary" onClick={clearSearch}>
            {t('report.cancel')}
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('report.saving') : t('report.submit')}
          </Button>
        </div>
      </form>
    </div>
  )
}
