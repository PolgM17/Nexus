import { Hammer } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/ui/primitives'

/** Página provisional y explícita para módulos aún no construidos: nunca muestra datos ficticios. */
export function ModulePlaceholder({ title, phase, description }: { title: string; phase: number; description: string }) {
  return (
    <div className="animate-in">
      <PageHeader title={title} description={description} />
      <div className="rounded-xl border border-dashed border-border">
        <EmptyState icon={<Hammer />} title={`En construcción · fase ${phase}`} description="Este módulo todavía no está disponible. Se activará cuando esté implementado y probado." />
      </div>
    </div>
  )
}
