'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, type ReactNode } from 'react'
import { fetchWithAuth } from '@/lib/auth'
import { useGesKit } from '@/context/geskit-context'
import { GesKitModals } from '@/components/modals/geskit-modals'
import { AssetIcon, type AssetIconName } from '@/components/ui/asset-icon'
import { Brand } from '@/components/ui/brand'
import { Icon } from '@/components/ui/icon'

interface NavItem {
  label: string
  href: string
  icon: AssetIconName
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Visão geral', href: '/', icon: 'home' },
  { label: 'Pedidos', href: '/pedidos', icon: 'orders' },
  { label: 'Equipamentos', href: '/equipamentos', icon: 'equipment' },
  { label: 'Locais', href: '/locais', icon: 'places' },
  { label: 'Utilizadores', href: '/utilizadores', icon: 'profile' },
  { label: 'Notificações', href: '/notificacoes', icon: 'bell' },
  { label: 'Perfil', href: '/perfil', icon: 'profile' },
]

function isActiveRoute(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { unreadCount, notice } = useGesKit()
  const [mobileOpen, setMobileOpen] = useState(false)

  const [userProfile, setUserProfile] = useState<{name: string, role: string, initials: string} | null>(null)

  useEffect(() => {
    fetchWithAuth('http://localhost:8080/api/users/me')
      .then(res => res.json())
      .then(data => {
        if (data && data.name) {
          const initials = data.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
          setUserProfile({
            name: data.name,
            role: data.role === 'TECNICO_DTI' ? 'Técnico DTI' : data.role === 'ADMIN' ? 'Administrador' : 'Funcionário',
            initials
          })
        }
      })
      .catch(err => {
        console.error('Failed to fetch user profile', err)
      })
  }, [])

  const currentNav =
    NAV_ITEMS.find((item) => isActiveRoute(pathname, item.href)) ?? NAV_ITEMS[0]

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[72px_minmax(0,1fr)] lg:grid-cols-[212px_minmax(0,1fr)] xl:grid-cols-[228px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-[#141a24] px-3 py-5 text-white md:flex lg:px-4">
        <div className="flex justify-center pb-5 lg:hidden">
          <Link href="/" aria-label="GesKitInfo – Visão geral">
            <Brand dark compact />
          </Link>
        </div>
        <div className="hidden px-1 pb-5 lg:block">
          <Link href="/" aria-label="GesKitInfo – Visão geral">
            <Brand dark />
          </Link>
          <p className="mt-1 ml-1 text-sm font-medium tracking-[0.08em] text-[#b5bdca]">
            DTI · ISPTEC
          </p>
        </div>
        <div className="mb-5 border-t border-[#303744]" />
        <nav aria-label="Menu principal" className="space-y-1">
          <p className="hidden px-3 pb-2 text-sm font-semibold text-[#b5bdca] lg:block">
            ADMINISTRAÇÃO
          </p>
          {NAV_ITEMS.map(({ label, href, icon }) => {
            const active = isActiveRoute(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                title={label}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-11 w-full items-center justify-center gap-3 rounded-[10px] text-left font-semibold lg:justify-start lg:px-3 ${
                  active
                    ? 'bg-[#352e1e] text-[#ffda72]'
                    : 'text-[#e0e6ef] hover:bg-[#252d3b]'
                }`}
              >
                <AssetIcon
                  name={icon}
                  className={
                    active && icon === 'home' ? '' : 'brightness-0 invert'
                  }
                />
                <span className="hidden flex-1 lg:block">{label}</span>
                {label === 'Notificações' && unreadCount > 0 && (
                  <span className="hidden rounded-md bg-[#363e4c] px-1.5 py-0.5 text-xs text-white lg:block">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="relative z-10 border-b border-line bg-white">
          <div className="mx-auto flex min-h-[68px] max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-7 xl:px-8">
            <div className="flex min-w-0 items-center gap-2 text-muted">
              <button
                type="button"
                aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-canvas md:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                <Icon name={mobileOpen ? 'close' : 'menu'} />
              </button>
              <Link href="/" className="block w-32 min-w-0 md:hidden">
                <Brand />
              </Link>
              <span className="hidden md:inline">Área administrativa</span>
              <span className="hidden md:inline">
                <Icon name="right" size={14} />
              </span>
              <span className="hidden font-semibold text-ink md:inline">
                {currentNav.label}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/notificacoes"
                aria-label={`Notificações: ${unreadCount} por ler`}
                className="relative grid size-11 place-items-center rounded-xl border border-line hover:bg-canvas"
              >
                <AssetIcon name="bell" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 size-2 rounded-full bg-gold ring-2 ring-white" />
                )}
              </Link>
              <Link
                href="/perfil"
                className="flex min-h-11 items-center gap-2.5 rounded-lg text-left sm:px-1"
                aria-label={userProfile ? `Perfil de ${userProfile.name}` : "Perfil"}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f9edc8] font-bold text-[#664b0d]">
                  {userProfile?.initials || '..'}
                </span>
                <span className="hidden sm:block">
                  <strong className="block leading-5">{userProfile?.name || 'Carregando...'}</strong>
                  <span className="block leading-5 text-muted">{userProfile?.role || ''}</span>
                </span>
              </Link>
              <button
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    localStorage.removeItem('geskit_auth_token')
                    localStorage.removeItem('geskit_user')
                    window.location.href = '/login'
                  }
                }}
                className="grid size-11 place-items-center rounded-xl border border-line hover:bg-red-50 hover:text-red-600 hover:border-red-200 ml-1 text-muted"
                aria-label="Terminar Sessão"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav
              id="mobile-nav"
              aria-label="Menu principal"
              className="grid gap-1 border-t border-line bg-white p-3 sm:grid-cols-2 md:hidden"
            >
              {NAV_ITEMS.map(({ label, href }) => {
                const active = isActiveRoute(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-11 items-center rounded-lg px-3 text-left font-semibold ${
                      active ? 'bg-amber-100' : 'hover:bg-canvas'
                    }`}
                  >
                    {label}
                  </Link>
                )
              })}
            </nav>
          )}
        </header>

        <main className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-7 xl:px-8">
          {children}
          <footer className="flex flex-wrap justify-between gap-2 border-t border-line pt-4 text-muted">
            <span>GesKitInfo · DTI / ISPTEC</span>
          </footer>
        </main>
      </div>

      {notice && (
        <div
          role="status"
          className="fixed right-4 bottom-4 left-4 z-20 flex items-center gap-2 rounded-xl bg-[#162c24] px-4 py-3 text-white shadow-lg sm:left-auto"
        >
          <Icon name="check" />
          {notice}
        </div>
      )}

      <GesKitModals />
    </div>
  )
}
