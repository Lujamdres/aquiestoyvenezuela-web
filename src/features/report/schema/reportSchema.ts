import { z } from 'zod'

/** Report form (modal and inline). */
export const reportSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  idPrefix: z.enum(['V', 'E']),
  idNumber: z.string().trim().min(1, 'La cédula es obligatoria'),
  age: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  isMinor: z.boolean(),
  location: z.string().trim().optional(),
  notes: z.string().trim().optional(),
})
export type ReportForm = z.infer<typeof reportSchema>
