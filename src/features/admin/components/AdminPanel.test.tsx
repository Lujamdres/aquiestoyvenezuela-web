import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@/shared/lib/i18n'
import { AdminPanel } from './AdminPanel'

// --- hoisted mocks (must be defined before vi.mock factory closures run) ---

const mockNavigate = vi.hoisted(() => vi.fn())
const mockSetAdmin = vi.hoisted(() => vi.fn())
const mockLogout = vi.hoisted(() => vi.fn())

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('@/features/admin/api/auth.api', () => ({
  logout: mockLogout,
}))

vi.mock('@/features/admin/store/authStore', () => ({
  useAuthStore: (selector: (s: { setAdmin: () => void }) => unknown) =>
    selector({ setAdmin: mockSetAdmin }),
}))

// Stub heavy child components — not under test here.
vi.mock('./AdminDashboard', () => ({ AdminDashboard: () => null }))
vi.mock('./PeopleTable', () => ({ PeopleTable: () => null }))
vi.mock('./CsvImport', () => ({ CsvImport: () => null }))

vi.mock('react-toastify', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

// --- helpers ---

function renderAdminPanel() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <AdminPanel />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  mockNavigate.mockClear()
  mockSetAdmin.mockClear()
  mockLogout.mockReset()
  mockLogout.mockResolvedValue(undefined)
})

// --- tests ---

describe('AdminPanel — logout', () => {
  it('calls navigate("/") after the logout sequence completes', async () => {
    renderAdminPanel()

    fireEvent.click(screen.getByRole('button', { name: /cerrar sesión/i }))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
  })

  it('clears auth state before navigating', async () => {
    renderAdminPanel()

    fireEvent.click(screen.getByRole('button', { name: /cerrar sesión/i }))

    await waitFor(() => {
      expect(mockSetAdmin).toHaveBeenCalledWith(false)
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })

    // setAdmin(false) must happen before navigate('/')
    const setAdminOrder = mockSetAdmin.mock.invocationCallOrder[0]
    const navigateOrder = mockNavigate.mock.invocationCallOrder[0]
    expect(setAdminOrder).toBeLessThan(navigateOrder)
  })
})
