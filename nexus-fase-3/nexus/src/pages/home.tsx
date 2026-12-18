import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/primitives'
import { NAV } from '@/app/navigation'
import { useProfile } from '@/features/settings/api'
import { greeting } from '@/lib/utils'

function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function HomePage() {
  const now = useNow()
  const { data: profile } = useProfile()
  const firstName = profile?.display_name?.split(' ')[0]

  return (
    <div className="animate-in">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-fg-subtle">
            {format(now, "EEEE, d 'de' MMMM", { locale: es }).replace(/^./, (c) => c.toUpperCase())}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {greeting(now)}
            {firstName ? `, ${firstName}` : ''}.
          </h1>
        </div>
        <p className="tabular font-mono text-3xl font-light tracking-tight text-fg-muted sm:text-4xl" aria-label="Hora actual">
          {format(now, 'HH:mm')}
        </p>
      </header>

      <section aria-labelledby="quick" className="mb-8">
        <h2 id="quick" className="mb-3 text-[13px] font-medium text-fg-muted">
          Accesos rápidos
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {NAV.filter((n) => n.to !== '/' && n.to !== '/ajustes').map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card"
            >
              <n.icon className="size-4 text-fg-subtle transition-colors group-hover:text-accent" />
              <span className="text-[13px] font-medium">{n.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <Card className="border-dashed bg-transparent p-6 shadow-none">
        <p className="text-sm font-medium">Tu panel se completará en la fase 4</p>
        <p className="mt-1 max-w-xl text-[13px] text-fg-muted">
          Aquí aparecerán los widgets personalizables de tareas, eventos, objetivos, finanzas, proyectos y actividad, con tus
          datos reales a medida que se construyan los módulos.
        </p>
      </Card>
    </div>
  )
}
