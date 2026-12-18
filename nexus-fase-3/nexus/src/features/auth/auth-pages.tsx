import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Eye, EyeOff, MailCheck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/primitives'
import { supabase } from '@/lib/supabase'
import { humanizeError } from '@/lib/utils'
import {
  forgotSchema,
  loginSchema,
  registerSchema,
  resetSchema,
  type ForgotValues,
  type LoginValues,
  type RegisterValues,
  type ResetValues,
} from './schemas'

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(480px,40%)]">
      {/* panel de marca: solo escritorio */}
      <aside className="relative hidden overflow-hidden border-r border-border bg-bg-subtle lg:block">
        <div
          aria-hidden
          className="absolute inset-0 opacity-60 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_70%)]"
        />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo />
          <div className="max-w-md">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-fg-subtle">Centro de control personal</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-balance">
              Tareas, estudios, proyectos y finanzas. Un único lugar, sin ruido.
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 text-sm text-fg-muted">
              {['Tareas y Kanban', 'Módulo DAM', 'Finanzas', 'Hábitos y objetivos', 'Calendario', 'Asistente IA'].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-accent" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-fg-subtle">Tus datos están protegidos por políticas de acceso por usuario.</p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm animate-in">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-fg-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-fg-muted">{footer}</div>}
        </div>
      </main>
    </div>
  )
}

function PasswordInput({ id, invalid, ...rest }: { id: string; invalid?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input id={id} type={show ? 'text' : 'password'} invalid={invalid} className="pr-10" aria-describedby={invalid ? `${id}-error` : undefined} {...rest} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center text-fg-subtle hover:text-fg"
        aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="rounded-lg border border-danger/30 bg-danger/8 px-3 py-2 text-[13px] text-danger">
      {message}
    </div>
  )
}

/* ───────────── Login ───────────── */
export function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })
  const { errors, isSubmitting } = formState

  const onSubmit = async (v: LoginValues) => {
    setError(null)
    const { error } = await supabase.auth.signInWithPassword(v)
    if (error) setError(humanizeError(error))
  }

  return (
    <AuthShell
      title="Bienvenido de nuevo"
      subtitle="Inicia sesión para continuar en NEXUS."
      footer={
        <>
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-medium text-fg hover:text-accent">
            Crear cuenta
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormError message={error} />
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field
          label="Contraseña"
          htmlFor="password"
          error={errors.password?.message}
          action={
            <Link to="/recuperar" className="text-xs text-fg-muted hover:text-accent">
              ¿La has olvidado?
            </Link>
          }
        >
          <PasswordInput id="password" autoComplete="current-password" invalid={!!errors.password} {...register('password')} />
        </Field>
        <Button type="submit" variant="primary" className="w-full" loading={isSubmitting}>
          Iniciar sesión
        </Button>
      </form>
    </AuthShell>
  )
}

/* ───────────── Registro ───────────── */
export function RegisterPage() {
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const { register, handleSubmit, formState } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })
  const { errors, isSubmitting } = formState

  const onSubmit = async (v: RegisterValues) => {
    setError(null)
    const { data, error } = await supabase.auth.signUp({
      email: v.email,
      password: v.password,
      options: { data: { display_name: v.name }, emailRedirectTo: `${window.location.origin}/` },
    })
    if (error) return setError(humanizeError(error))
    // Supabase devuelve un usuario sin identidades si el email ya existe (protección contra enumeración)
    if (data.user && data.user.identities?.length === 0) return setError('Ya existe una cuenta con este email.')
    if (!data.session) setSentTo(v.email)
  }

  if (sentTo)
    return (
      <AuthShell title="Revisa tu email" subtitle={`Hemos enviado un enlace de confirmación a ${sentTo}.`}>
        <div className="flex items-start gap-3 rounded-xl border border-border bg-bg-subtle p-4 text-sm text-fg-muted">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-accent" />
          Abre el enlace para activar tu cuenta. Después podrás iniciar sesión.
        </div>
        <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
          <ArrowLeft className="size-4" /> Volver al inicio de sesión
        </Link>
      </AuthShell>
    )

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Empieza a organizarlo todo desde un solo sitio."
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-fg hover:text-accent">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormError message={error} />
        <Field label="Nombre" htmlFor="name" error={errors.name?.message}>
          <Input id="name" autoComplete="given-name" invalid={!!errors.name} {...register('name')} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field label="Contraseña" htmlFor="password" error={errors.password?.message} hint="Mínimo 8 caracteres, con letras y números.">
          <PasswordInput id="password" autoComplete="new-password" invalid={!!errors.password} {...register('password')} />
        </Field>
        <Field label="Repite la contraseña" htmlFor="confirm" error={errors.confirm?.message}>
          <PasswordInput id="confirm" autoComplete="new-password" invalid={!!errors.confirm} {...register('confirm')} />
        </Field>
        <Button type="submit" variant="primary" className="w-full" loading={isSubmitting}>
          Crear cuenta
        </Button>
      </form>
    </AuthShell>
  )
}

/* ───────────── Recuperar ───────────── */
export function ForgotPage() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) })

  const onSubmit = async ({ email }: ForgotValues) => {
    setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/nueva-contrasena`,
    })
    if (error) return setError(humanizeError(error))
    setSent(true)
  }

  return (
    <AuthShell
      title="Recupera tu contraseña"
      subtitle={sent ? 'Si existe una cuenta con ese email, recibirás un enlace en unos minutos.' : 'Te enviaremos un enlace para crear una nueva.'}
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 hover:text-fg">
          <ArrowLeft className="size-4" /> Volver
        </Link>
      }
    >
      {!sent && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormError message={error} />
          <Field label="Email" htmlFor="email" error={formState.errors.email?.message}>
            <Input id="email" type="email" autoComplete="email" invalid={!!formState.errors.email} {...register('email')} />
          </Field>
          <Button type="submit" variant="primary" className="w-full" loading={formState.isSubmitting}>
            Enviar enlace
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

/* ───────────── Nueva contraseña ───────────── */
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState } = useForm<ResetValues>({ resolver: zodResolver(resetSchema) })
  const { errors, isSubmitting } = formState

  const onSubmit = async ({ password }: ResetValues) => {
    setError(null)
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return setError(humanizeError(error))
    toast.success('Contraseña actualizada')
    navigate('/', { replace: true })
  }

  return (
    <AuthShell title="Nueva contraseña" subtitle="Elige una contraseña segura que no uses en otros sitios.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormError message={error} />
        <Field label="Nueva contraseña" htmlFor="password" error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="new-password" invalid={!!errors.password} {...register('password')} />
        </Field>
        <Field label="Repite la contraseña" htmlFor="confirm" error={errors.confirm?.message}>
          <PasswordInput id="confirm" autoComplete="new-password" invalid={!!errors.confirm} {...register('confirm')} />
        </Field>
        <Button type="submit" variant="primary" className="w-full" loading={isSubmitting}>
          Guardar contraseña
        </Button>
      </form>
    </AuthShell>
  )
}
