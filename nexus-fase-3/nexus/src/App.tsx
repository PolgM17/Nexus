import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppShell } from '@/app/app-shell'
import { ErrorBoundary } from '@/components/error-boundary'
import { AuthProvider, useAuth } from '@/features/auth/auth-provider'
import { ForgotPage, LoginPage, RegisterPage, ResetPasswordPage } from '@/features/auth/auth-pages'
import { useSettings } from '@/features/settings/api'
import { readCachedAppearance, useApplyAppearance } from '@/features/settings/theme'
import type { Accent, Theme } from '@/features/settings/api'
import { isSupabaseConfigured } from '@/lib/supabase'
import { HomePage } from '@/pages/home'
import { ModulePlaceholder } from '@/pages/module-placeholder'
import { NotFoundPage } from '@/pages/not-found'
import { SettingsPage } from '@/pages/settings'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: true },
  },
})

function FullScreenLoader() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-label="Cargando">
      <Loader2 className="size-5 animate-spin text-fg-subtle" />
    </div>
  )
}

/** Sincroniza tema/acento guardados en la base de datos */
function AppearanceSync() {
  const { data } = useSettings()
  useApplyAppearance(data ? { theme: data.theme as Theme, accent: data.accent as Accent } : undefined)
  return null
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading, recovering } = useAuth()
  const location = useLocation()
  if (loading) return <FullScreenLoader />
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  if (recovering) return <Navigate to="/nueva-contrasena" replace />
  return (
    <>
      <AppearanceSync />
      {children}
    </>
  )
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  const location = useLocation()
  if (loading) return <FullScreenLoader />
  if (session) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/'
    return <Navigate to={from} replace />
  }
  return <>{children}</>
}

function RecoveryOnly({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (!session) return <Navigate to="/recuperar" replace />
  return <>{children}</>
}

function ConfigMissing() {
  return (
    <div className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="max-w-md">
        <h1 className="text-lg font-semibold">Falta la configuración de Supabase</h1>
        <p className="mt-2 text-sm text-fg-muted">
          Crea un archivo <code className="font-mono">.env.local</code> con <code className="font-mono">VITE_SUPABASE_URL</code> y{' '}
          <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> (ver <code className="font-mono">.env.example</code>).
        </p>
      </div>
    </div>
  )
}

// Aplica el tema cacheado antes del primer render para evitar parpadeos
applyCachedAppearanceEarly()
function applyCachedAppearanceEarly() {
  if (typeof window === 'undefined') return
  const cached = readCachedAppearance()
  const dark = cached.theme === 'dark' || (cached.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.dataset.accent = cached.accent
}

export default function App() {
  if (!isSupabaseConfigured) return <ConfigMissing />
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
              <Route path="/registro" element={<PublicOnly><RegisterPage /></PublicOnly>} />
              <Route path="/recuperar" element={<PublicOnly><ForgotPage /></PublicOnly>} />
              <Route path="/nueva-contrasena" element={<RecoveryOnly><ResetPasswordPage /></RecoveryOnly>} />
              <Route element={<RequireAuth><AppShell /></RequireAuth>}>
                <Route index element={<HomePage />} />
                <Route path="tareas" element={<ModulePlaceholder title="Tareas" phase={5} description="Lista, Kanban, subtareas y recurrencia." />} />
                <Route path="proyectos" element={<ModulePlaceholder title="Proyectos" phase={5} description="Tarjetas, lista y Kanban con progreso real." />} />
                <Route path="academico" element={<ModulePlaceholder title="Académico" phase={6} description="Asignaturas de DAM, entregas, exámenes y medias." />} />
                <Route path="finanzas" element={<ModulePlaceholder title="Finanzas" phase={7} description="Ingresos, gastos, presupuestos y ahorro." />} />
                <Route path="calendario" element={<ModulePlaceholder title="Calendario" phase={8} description="Día, semana, mes y agenda." />} />
                <Route path="objetivos" element={<ModulePlaceholder title="Objetivos y hábitos" phase={8} description="Rachas, cumplimiento e historial." />} />
                <Route path="notas" element={<ModulePlaceholder title="Notas" phase={8} description="Carpetas, etiquetas, checklists y búsqueda." />} />
                <Route path="asistente" element={<ModulePlaceholder title="Asistente" phase={9} description="IA sobre tus propios datos, vía backend seguro." />} />
                <Route path="ajustes" element={<SettingsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </AuthProvider>
        </BrowserRouter>
        <Toaster position="bottom-right" richColors closeButton toastOptions={{ className: 'font-sans' }} />
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
