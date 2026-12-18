import { describe, expect, it } from 'vitest'
import { cn, greeting, humanizeError } from './utils'

describe('utils', () => {
  it('cn fusiona clases de Tailwind en conflicto', () => {
    expect(cn('px-2 text-sm', false && 'hidden', 'px-4')).toBe('text-sm px-4')
  })

  it('greeting depende de la hora', () => {
    expect(greeting(new Date(2026, 0, 1, 9))).toBe('Buenos días')
    expect(greeting(new Date(2026, 0, 1, 16))).toBe('Buenas tardes')
    expect(greeting(new Date(2026, 0, 1, 23))).toBe('Buenas noches')
  })

  it('humanizeError traduce errores conocidos y conserva el resto', () => {
    expect(humanizeError({ message: 'Failed to fetch' })).toMatch(/conexión/)
    expect(humanizeError(new Error('Email rate limit exceeded'))).toMatch(/Demasiados intentos/)
    expect(humanizeError('otro error')).toBe('otro error')
  })
})
