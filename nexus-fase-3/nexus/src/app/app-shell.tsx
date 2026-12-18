import * as Dropdown from '@radix-ui/react-dropdown-menu'
import * as Tooltip from '@radix-ui/react-tooltip'
import { LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings, X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/logo'
import { Kbd } from '@/components/ui/primitives'
import { useAuth } from '@/features/auth/auth-provider'
import { useProfile } from '@/features/settings/api'
import { cn } from '@/lib/utils'
import { CommandPalette } from './command-palette'
import { NAV, NAV_GROUPS } from './navigation'
import { useUI } from './ui-store'

function NavItems({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <nav aria-label="Principal" className="flex flex-col gap-5">
      {NAV_GROUPS.map((g) => (
        <div key={g.id} className="flex flex-col gap-0.5">
          {g.label && !collapsed && (
            <p className="mb-1 px-2.5 text-[11px] font-medium uppercase tracking-wider text-fg-subtle">{g.label}</p>
          )}
          {NAV.filter((n) => n.group === g.id).map((item) => {
            const link = (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group relative flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg',
                    isActive && 'bg-surface-hover text-fg',
                    collapsed && 'justify-center px-0',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && <span className="absolute -left-3 h-4 w-0.5 rounded-full bg-accent" aria-hidden />}
                    <item.icon className={cn('size-4 shrink-0', isActive && 'text-accent')} aria-hidden />
                    {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
                  </>
                )}
              </NavLink>
            )
            return collapsed ? (
              <Tooltip.Root key={item.to}>
                <Tooltip.Trigger asChild>{link}</Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content side="right" sideOffset={8} className="z-50 flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-1 text-xs shadow-card">
                    {item.label} <Kbd>G</Kbd>
                    <Kbd>{item.shortcut.toUpperCase()}</Kbd>
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            ) : (
              link
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function UserMenu({ collapsed }: { collapsed?: boolean }) {
  const { user, signOut } = useAuth()
  const { data: profile } = useProfile()
  const navigate = useNavigate()
  const name = profile?.display_name || user?.email?.split('@')[0] || ''
  const parts = name.trim().split(/\s+/)
  const initials = (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 1)).toUpperCase()
  return (
    <Dropdown.Root>
      <Dropdown.Trigger
        className={cn(
          'flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-surface-hover',
          collapsed && 'justify-center',
        )}
        aria-label="Menú de usuario"
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
          {initials}
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium">{name}</span>
            <span className="block truncate text-[11px] text-fg-subtle">{user?.email}</span>
          </span>
        )}
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          side="top"
          align="start"
          sideOffset={6}
          className="z-50 min-w-52 animate-pop rounded-xl border border-border bg-surface p-1 shadow-card"
        >
          <Dropdown.Item
            onSelect={() => navigate('/ajustes')}
            className="flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-[13px] outline-none data-highlighted:bg-surface-hover"
          >
            <Settings className="size-4 text-fg-muted" /> Ajustes
          </Dropdown.Item>
          <Dropdown.Separator className="my-1 h-px bg-border" />
          <Dropdown.Item
            onSelect={() => void signOut()}
            className="flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-[13px] text-danger outline-none data-highlighted:bg-danger/10"
          >
            <LogOut className="size-4" /> Cerrar sesión
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

function SearchButton({ compact }: { compact?: boolean }) {
  const setCommand = useUI((s) => s.setCommand)
  if (compact)
    return (
      <button onClick={() => setCommand(true)} className="grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-surface-hover" aria-label="Buscar">
        <Search className="size-4" />
      </button>
    )
  return (
    <button
      onClick={() => setCommand(true)}
      className="flex h-8 w-full items-center gap-2 rounded-lg border border-border bg-bg px-2.5 text-[13px] text-fg-subtle transition-colors hover:border-border-strong hover:text-fg-muted"
    >
      <Search className="size-3.5" />
      Buscar o ir a…
      <span className="ml-auto flex gap-0.5">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  )
}

/** Atajos globales: ⌘K / Ctrl+K y secuencias "g + tecla" */
function useGlobalShortcuts() {
  const navigate = useNavigate()
  const setCommand = useUI((s) => s.setCommand)
  useEffect(() => {
    let pendingG = 0
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommand(true)
        return
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'g') {
        pendingG = Date.now()
        return
      }
      if (Date.now() - pendingG < 1000) {
        const item = NAV.find((n) => n.shortcut === e.key)
        if (item) {
          e.preventDefault()
          navigate(item.to)
        }
        pendingG = 0
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, setCommand])
}

export function AppShell({ children }: { children?: ReactNode }) {
  const { sidebarCollapsed: collapsed, toggleSidebar, mobileNavOpen, setMobileNav } = useUI()
  const location = useLocation()
  useGlobalShortcuts()
  useEffect(() => setMobileNav(false), [location.pathname, setMobileNav])

  const current = NAV.find((n) => (n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to)))

  return (
    <Tooltip.Provider delayDuration={300}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        Saltar al contenido
      </a>
      <div className="flex min-h-dvh">
        {/* Sidebar escritorio */}
        <aside
          className={cn(
            'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-bg-subtle transition-[width] duration-200 md:flex',
            collapsed ? 'w-[60px]' : 'w-60',
          )}
        >
          <div className={cn('flex h-14 items-center px-4', collapsed ? 'justify-center px-0' : 'justify-between')}>
            <Logo collapsed={collapsed} />
            {!collapsed && (
              <button onClick={toggleSidebar} className="rounded-md p-1 text-fg-subtle hover:bg-surface-hover hover:text-fg" aria-label="Contraer barra lateral">
                <PanelLeftClose className="size-4" />
              </button>
            )}
          </div>
          <div className={cn('px-3 pb-4', collapsed && 'px-2.5')}>
            {collapsed ? (
              <button onClick={toggleSidebar} className="mx-auto grid size-9 place-items-center rounded-lg text-fg-subtle hover:bg-surface-hover" aria-label="Expandir barra lateral">
                <PanelLeftOpen className="size-4" />
              </button>
            ) : (
              <SearchButton />
            )}
          </div>
          <div className={cn('flex-1 overflow-y-auto px-3', collapsed && 'px-2.5')}>
            <NavItems collapsed={collapsed} />
          </div>
          <div className={cn('border-t border-border p-2')}>
            <UserMenu collapsed={collapsed} />
          </div>
        </aside>

        {/* Navegación móvil (drawer) */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Navegación">
            <div className="absolute inset-0 bg-black/40 animate-in" onClick={() => setMobileNav(false)} />
            <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border bg-bg-subtle animate-in">
              <div className="flex h-14 items-center justify-between px-4">
                <Logo />
                <button onClick={() => setMobileNav(false)} className="rounded-md p-1.5 text-fg-muted hover:bg-surface-hover" aria-label="Cerrar menú">
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-2">
                <NavItems onNavigate={() => setMobileNav(false)} />
              </div>
              <div className="border-t border-border p-2">
                <UserMenu />
              </div>
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Barra superior móvil */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-bg/85 px-3 backdrop-blur md:hidden">
            <button onClick={() => setMobileNav(true)} className="grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-surface-hover" aria-label="Abrir menú">
              <Menu className="size-5" />
            </button>
            <span className="flex-1 truncate text-sm font-semibold">{current?.label ?? 'NEXUS'}</span>
            <SearchButton compact />
          </header>

          <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            {children ?? <Outlet />}
          </main>
        </div>
      </div>
      <CommandPalette />
    </Tooltip.Provider>
  )
}
