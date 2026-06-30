import type { NewPerson } from '@/features/people/types/person'
import type { ReportForm } from '../schema/reportSchema'
import { buildIdNumber } from '@/shared/utils/idNumber'

export const reportDefaults: ReportForm = {
  name: '',
  idPrefix: 'V',
  idNumber: '',
  age: '',
  phone: '',
  isMinor: false,
  location: '',
  notes: '',
}

/** Converts form values into the `NewPerson` payload. */
export function buildNewPerson(f: ReportForm): NewPerson {
  const age = f.age && f.age.trim() ? Number.parseInt(f.age, 10) : null
  return {
    name: f.name.trim(),
    idNumber: buildIdNumber(f.idPrefix, f.idNumber),
    age: age !== null && !Number.isNaN(age) ? age : null,
    contactPhone: f.phone?.trim() || null,
    lastLocation: f.location?.trim() || null,
    notes: f.notes?.trim() || null,
    isMinor: f.isMinor,
  }
}
