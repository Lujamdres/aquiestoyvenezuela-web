import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { router } from './router'
import { queryClient } from '@/shared/lib/queryClient'
import { useThemeStore } from '@/features/theme/store/themeStore'
import { useAdminSession } from '@/features/admin/hooks/useAdminSession'
import '@/shared/lib/i18n'

export default function App() {
  const initTheme = useThemeStore((s) => s.init)
  useAdminSession()

  useEffect(() => {
    initTheme()
  }, [initTheme])

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ToastContainer position="bottom-right" autoClose={4000} theme="colored" />
    </QueryClientProvider>
  )
}
