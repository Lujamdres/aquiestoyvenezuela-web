import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Modal } from '@/shared/ui/Modal'
import { Button } from '@/shared/ui/Button'
import { ReportFields } from './ReportFields'
import { reportDefaults, buildNewPerson } from '../lib/reportForm'
import { reportSchema, type ReportForm } from '../schema/reportSchema'
import { useModalStore } from '@/app/modalStore'
import { useCreatePerson } from '@/features/people/hooks/usePersonMutations'
import { DuplicateIdNumberError } from '@/features/people/api/errors'

export function ReportModal() {
  const { t } = useTranslation()
  const open = useModalStore((s) => s.reportOpen)
  const close = useModalStore((s) => s.closeReport)
  const create = useCreatePerson()

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReportForm>({
    resolver: zodResolver(reportSchema),
    defaultValues: reportDefaults,
  })

  const onSubmit = handleSubmit(async (form) => {
    const input = buildNewPerson(form)
    try {
      await create.mutateAsync(input)
      toast.success(t('toast.reportSuccess'))
      reset(reportDefaults)
      close()
    } catch (err) {
      if (err instanceof DuplicateIdNumberError) {
        toast.error(t('toast.duplicateSimple', { cedula: input.idNumber }))
      } else {
        toast.error(t('toast.errorDb'))
      }
    }
  })

  return (
    <Modal open={open} title={t('report.title')} onClose={close}>
      <form className="form" onSubmit={onSubmit}>
        <ReportFields register={register} errors={errors} control={control} htmlPrefix="report" />
        <div className="form__footer">
          <Button variant="secondary" onClick={close}>
            {t('report.cancel')}
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('report.saving') : t('report.submit')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
