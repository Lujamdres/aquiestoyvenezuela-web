import { z } from 'zod'

/** Status-update form. The "found" fields are required only when the status
 *  is "Encontrado". */
export const statusSchema = z
  .object({
    status: z.enum(['Desaparecido', 'Encontrado']),
    foundLocation: z.string(),
    foundBy: z.string(),
    idPrefix: z.enum(['V', 'E']),
    foundByIdNumber: z.string(),
  })
  .refine((d) => d.status !== 'Encontrado' || d.foundLocation.trim() !== '', {
    path: ['foundLocation'],
    message: 'Requerido',
  })
  .refine((d) => d.status !== 'Encontrado' || d.foundBy.trim() !== '', {
    path: ['foundBy'],
    message: 'Requerido',
  })
  .refine((d) => d.status !== 'Encontrado' || d.foundByIdNumber.trim() !== '', {
    path: ['foundByIdNumber'],
    message: 'Requerido',
  })
export type StatusForm = z.infer<typeof statusSchema>
