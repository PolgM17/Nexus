import * as D from '@radix-ui/react-dialog'
import { Command } from 'cmdk'
import { LogOut, Monitor, Moon, Sun } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Kbd } from '@/components/ui/primitives'
import { useAuth } from '@/features/auth/auth-provider'
import { useUpdateSettings } from '@/features/settings/api'
import { NAV } from './navigation'
import { useUI } from './ui-store'

const itemCls =
  'flex h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-fg-muted data-[selected=true]:bg-surface-hover data-[selected=true]:text-fg [&_svg]:size-4'

export function CommandPalette() {
  const { commandOpen, setCommand } = useUI()
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const updateSettings = useUpdateSettings()

  const run = (fn: () => void) => {
    setCommand(false)
    fn()
  }

  return (
    <D.Root open={commandOpen} onOpenChange={setCommand}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] animate-in" />
        <D.Content className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl animate-pop">
          <D.Title className="sr-only">Paleta de comandos</D.Title>
          <D.Description className="sr-only">Busca secciones y acciones</D.Description>
          <Command label="Paleta de comandos" loop>
            <Command.Input
              autoFocus
              placeholder="Busca una sección o acción…"
              className="h-12 w-full border-b border-border bg-transparent px-4 text-sm outline-none placeholder:text-fg-subtle"
            />
            <Command.List className="max-h-80 overflow-y-auto p-2">
              <Command.Empty className="py-8 text-center text-sm text-fg-muted">Sin resultados</Command.Empty>
              <Command.Group heading="Ir a" className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-subtle">
                {NAV.map((n) => (
                  <Command.Item key={n.to} value={`ir ${n.label}`} onSelect={() => run(() => navigate(n.to))} className={itemCls}>
                    <n.icon /> {n.label}
                    <span className="ml-auto flex gap-0.5">
                      <Kbd>G</Kbd>
                      <Kbd>{n.shortcut.toUpperCase()}</Kbd>
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group heading="Apariencia" className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-subtle">
                <Command.Item value="tema claro" onSelect={() => run(() => updateSettings.mutate({ theme: 'light' }))} className={itemCls}>
                  <Sun /> Tema claro
                </Command.Item>
                <Command.Item value="tema oscuro" onSelect={() => run(() => updateSettings.mutate({ theme: 'dark' }))} className={itemCls}>
                  <Moon /> Tema oscuro
                </Command.Item>
                <Command.Item value="tema sistema" onSelect={() => run(() => updateSettings.mutate({ theme: 'system' }))} className={itemCls}>
                  <Monitor /> Tema del sistema
                </Command.Item>
              </Command.Group>
              <Command.Group heading="Cuenta" className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-subtle">
                <Command.Item value="cerrar sesión salir" onSelect={() => run(() => void signOut())} className={itemCls}>
                  <LogOut /> Cerrar sesión
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}
