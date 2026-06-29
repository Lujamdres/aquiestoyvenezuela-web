import { z } from 'zod'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export const loginSchema = z.object({
  email: z.string().trim().regex(EMAIL_RE, 'Correo electrónico inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
})
export type LoginForm = z.infer<typeof loginSchema>
