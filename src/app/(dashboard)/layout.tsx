import type { ReactNode } from 'react'
import { AppShell } from '@/components/layout/app-shell'
import { GesKitProvider } from '@/context/geskit-context'
import { AuthGuard } from '@/components/layout/auth-guard'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <GesKitProvider>
        <AppShell>{children}</AppShell>
      </GesKitProvider>
    </AuthGuard>
  )
}
