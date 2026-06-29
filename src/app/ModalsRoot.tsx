import { ReportModal } from '@/features/report/components/ReportModal'
import { StatusModal } from '@/features/status/components/StatusModal'
import { PersonDetailsModal } from '@/features/people/components/PersonDetailsModal'
import { LoginModal } from '@/features/admin/components/LoginModal'

/** Mounts every modal once; they are controlled via useModalStore. */
export function ModalsRoot() {
  return (
    <>
      <ReportModal />
      <StatusModal />
      <PersonDetailsModal />
      <LoginModal />
    </>
  )
}
