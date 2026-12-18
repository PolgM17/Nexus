import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { loginSchema, registerSchema, resetSchema } from './schemas'

const signInWithPassword = vi.fn()
vi.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: { auth: { signInWithPassword: (...a: unknown[]) => signInWithPassword(...a) } },
}))

const { LoginPage } = await import('./auth-pages')

describe('esquemas de autenticación', () => {
  it('rechaza emails inválidos y contraseñas vacías', () => {
    const r = loginSchema.safeParse({ email: 'no-es-email', password: '' })
    expect(r.success).toBe(false)
  })

  it('exige contraseñas robustas y coincidentes en el registro', () => {
    expect(registerSchema.safeParse({ name: 'Pol', email: 'a@b.es', password: 'corta', confirm: 'corta' }).success).toBe(false)
    expect(registerSchema.safeParse({ name: 'Pol', email: 'a@b.es', password: 'segura123', confirm: 'otra1234' }).success).toBe(false)
    expect(registerSchema.safeParse({ name: 'Pol', email: 'a@b.es', password: 'segura123', confirm: 'segura123' }).success).toBe(true)
  })

  it('valida la nueva contraseña', () => {
    expect(resetSchema.safeParse({ password: 'solo-letras', confirm: 'solo-letras' }).success).toBe(false)
    expect(resetSchema.safeParse({ password: 'nueva1234', confirm: 'nueva1234' }).success).toBe(true)
  })
})

describe('<LoginPage />', () => {
  it('muestra errores de validación sin llamar al servidor', async () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>)
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByText('Introduce tu email')).toBeInTheDocument()
    expect(screen.getByText('Introduce tu contraseña')).toBeInTheDocument()
    expect(signInWithPassword).not.toHaveBeenCalled()
  })

  it('traduce el error de credenciales del servidor', async () => {
    signInWithPassword.mockResolvedValueOnce({ error: { message: 'Invalid login credentials' } })
    render(<MemoryRouter><LoginPage /></MemoryRouter>)
    await userEvent.type(screen.getByLabelText('Email'), 'pol@example.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'incorrecta1')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.')
    expect(signInWithPassword).toHaveBeenCalledWith({ email: 'pol@example.com', password: 'incorrecta1' })
  })
})
