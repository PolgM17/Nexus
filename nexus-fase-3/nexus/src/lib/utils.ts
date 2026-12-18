import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Traduce errores de Supabase/Auth a mensajes comprensibles en español. */
export function humanizeError(error: unknown): string {
  const raw =
    typeof error === 'string'
      ? error
      : error && typeof error === 'object' && 'message' in error
        ? String((error as { message: unknown }).message)
        : 'Error desconocido'
  const map: Record<string, string> = {
    'Invalid login credentials': 'Email o contraseña incorrectos.',
    'Email not confirmed': 'Confirma tu email antes de iniciar sesión. Revisa tu bandeja de entrada.',
    'User already registered': 'Ya existe una cuenta con este email.',
    'Failed to fetch': 'No hay conexión con el servidor. Comprueba tu red.',
  }
  for (const [k, v] of Object.entries(map)) if (raw.includes(k)) return v
  if (/rate limit/i.test(raw)) return 'Demasiados intentos. Espera unos minutos y vuelve a probar.'
  if (/password/i.test(raw) && /characters/i.test(raw)) return 'La contraseña debe tener al menos 8 caracteres.'
  return raw
}

export function greeting(date = new Date()): string {
  const h = date.getHours()
  if (h < 6) return 'Buenas noches'
  if (h < 14) return 'Buenos días'
  if (h < 21) return 'Buenas tardes'
  return 'Buenas noches'
}
