import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { ThemeToggle } from '@/features/theme/components/ThemeToggle'
import { SandboxBanner } from './SandboxBanner'
import { ModalsRoot } from '@/app/ModalsRoot'

export function Layout() {
  return (
    <>
      <SandboxBanner />
      <Header />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
      <ThemeToggle />
      <ModalsRoot />
    </>
  )
}
