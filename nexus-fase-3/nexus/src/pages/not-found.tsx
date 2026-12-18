import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/primitives'

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<Compass />}
      title="Página no encontrada"
      description="La dirección no existe o se ha movido."
      action={
        <Link to="/" className="text-sm font-medium text-accent hover:underline">
          Volver al inicio
        </Link>
      }
    />
  )
}
