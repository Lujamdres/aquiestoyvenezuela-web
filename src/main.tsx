import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/index.css'
import App from '@/app/App'
import { isSupabaseConfigured } from '@/shared/lib/env'
import { seedPeople } from '@/features/people/api/people.sandbox'

// Seed demo data BEFORE the first render so queries can see it.
if (!isSupabaseConfigured) seedPeople()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
