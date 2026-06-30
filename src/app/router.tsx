import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/features/layout/components/Layout'
import { HomePage } from '@/pages/HomePage'
import { AdminPage } from '@/pages/AdminPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'admin', element: <AdminPage /> },
    ],
  },
])
