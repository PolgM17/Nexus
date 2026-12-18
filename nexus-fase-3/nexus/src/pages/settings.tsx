import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, Field, Input, PageHeader, Skeleton } from '@/components/ui/primitives'
import { useAuth } from '@/features/auth/auth-provider'
import { ACCENTS, useProfile, useSettings, useUpdateProfile, useUpdateSettings, type Theme } from '@/features/settings/api'
import { cn } from '@/lib/utils'

const ACCENT_LABEL: Record<string, string> = {
  indigo: 'Índigo', blue: 'Azul', teal: 'Verde azulado', green: 'Verde', amber: 'Ámbar',
  orange: 'Naranja', rose: 'Rosa', violet: 'Violeta', mono: 'Monocromo',
}

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Oscuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
]

const profileSchema = z.object({
  display_name: z.string().trim().min(1, 'Introduce un nombre').max(80, 'Máximo 80 caracteres'),
})

function AppearanceCard() {
  const { data: settings, isLoading } = useSettings()
  const update = useUpdateSettings()

  return (
    <Card>
      <CardHeader title="Apariencia" description="Se sincroniza entre todos tus dispositivos." />
      <div className="space-y-6 p-4">
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium">Tema</legend>
          {isLoading ? (
            <Skeleton className="h-20" />
          ) : (
            <div className="grid grid-cols-3 gap-2" role="radiogroup">
              {THEME_OPTIONS.map((o) => {
                const active = settings?.theme === o.value
                return (
                  <button
                    key={o.value}
                    role="radio"
                    aria-checked={active}
                    onClick={() => update.mutate({ theme: o.value })}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-xl border p-3 text-[13px] transition-colors',
                      active ? 'border-accent bg-accent-soft text-fg' : 'border-border text-fg-muted hover:bg-surface-hover',
                    )}
                  >
                    <o.icon className="size-4" />
                    {o.label}
                  </button>
                )
              })}
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-[13px] font-medium">Color de acento</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {ACCENTS.map((a) => {
              const active = settings?.accent === a
              return (
                <button
                  key={a}
                  role="radio"
                  aria-checked={active}
                  aria-label={ACCENT_LABEL[a]}
                  title={ACCENT_LABEL[a]}
                  onClick={() => update.mutate({ accent: a })}
                  data-accent={a}
                  className={cn(
                    'grid size-8 place-items-center rounded-full bg-accent text-accent-fg ring-offset-2 ring-offset-surface transition-transform hover:scale-110',
                    active && 'ring-2 ring-accent',
                  )}
                >
                  {active && <Check className="size-4" />}
                </button>
              )
            })}
          </div>
        </fieldset>
      </div>
    </Card>
  )
}

function ProfileCard() {
  const { user } = useAuth()
  const { data: profile, isLoading } = useProfile()
  const update = useUpdateProfile()
  const { register, handleSubmit, reset, formState } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
  })
  useEffect(() => {
    if (profile) reset({ display_name: profile.display_name ?? '' })
  }, [profile, reset])

  return (
    <Card>
      <CardHeader title="Perfil" description="Cómo te saluda NEXUS." />
      <form onSubmit={handleSubmit((v) => update.mutate(v))} className="space-y-4 p-4" noValidate>
        {isLoading ? (
          <Skeleton className="h-16" />
        ) : (
          <Field label="Nombre" htmlFor="display_name" error={formState.errors.display_name?.message}>
            <Input id="display_name" invalid={!!formState.errors.display_name} {...register('display_name')} />
          </Field>
        )}
        <Field label="Email" htmlFor="email">
          <Input id="email" value={user?.email ?? ''} disabled readOnly />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" variant="primary" loading={update.isPending} disabled={!formState.isDirty}>
            Guardar
          </Button>
        </div>
      </form>
    </Card>
  )
}

export function SettingsPage() {
  return (
    <div className="animate-in">
      <PageHeader title="Ajustes" description="Personaliza NEXUS y gestiona tu cuenta." />
      <div className="grid max-w-3xl gap-4">
        <AppearanceCard />
        <ProfileCard />
      </div>
    </div>
  )
}
