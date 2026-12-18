import {
  Calendar,
  CheckSquare,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Sparkles,
  Target,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  /** atajo de teclado: g + tecla */
  shortcut: string
  group: 'main' | 'workspace' | 'system'
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', icon: LayoutDashboard, shortcut: 'h', group: 'main' },
  { to: '/tareas', label: 'Tareas', icon: CheckSquare, shortcut: 't', group: 'main' },
  { to: '/calendario', label: 'Calendario', icon: Calendar, shortcut: 'c', group: 'main' },
  { to: '/proyectos', label: 'Proyectos', icon: FolderKanban, shortcut: 'p', group: 'workspace' },
  { to: '/academico', label: 'Académico', icon: GraduationCap, shortcut: 'a', group: 'workspace' },
  { to: '/finanzas', label: 'Finanzas', icon: Wallet, shortcut: 'f', group: 'workspace' },
  { to: '/objetivos', label: 'Objetivos y hábitos', icon: Target, shortcut: 'o', group: 'workspace' },
  { to: '/notas', label: 'Notas', icon: NotebookPen, shortcut: 'n', group: 'workspace' },
  { to: '/asistente', label: 'Asistente', icon: Sparkles, shortcut: 'i', group: 'system' },
  { to: '/ajustes', label: 'Ajustes', icon: Settings, shortcut: 's', group: 'system' },
]

export const NAV_GROUPS: { id: NavItem['group']; label?: string }[] = [
  { id: 'main' },
  { id: 'workspace', label: 'Espacio' },
  { id: 'system', label: 'Sistema' },
]
