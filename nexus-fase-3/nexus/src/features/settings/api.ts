import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Tables, TablesUpdate } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'
import { humanizeError } from '@/lib/utils'
import { useUser } from '@/features/auth/auth-provider'

export type Settings = Tables<'user_settings'>
export type Profile = Tables<'profiles'>

export const THEMES = ['light', 'dark', 'system'] as const
export type Theme = (typeof THEMES)[number]
export const ACCENTS = ['indigo', 'blue', 'teal', 'green', 'amber', 'orange', 'rose', 'violet', 'mono'] as const
export type Accent = (typeof ACCENTS)[number]

export function useSettings() {
  const user = useUser()
  return useQuery({
    queryKey: ['settings', user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from('user_settings').select('*').eq('user_id', user.id).single()
      if (error) throw error
      return data
    },
    staleTime: Infinity,
  })
}

export function useUpdateSettings() {
  const user = useUser()
  const qc = useQueryClient()
  const key = ['settings', user.id]
  return useMutation({
    mutationFn: async (patch: TablesUpdate<'user_settings'>) => {
      const { data, error } = await supabase.from('user_settings').update(patch).eq('user_id', user.id).select().single()
      if (error) throw error
      return data
    },
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData<Settings>(key)
      if (prev) qc.setQueryData(key, { ...prev, ...patch })
      return { prev }
    },
    onError: (err, _p, ctx) => {
      if (ctx?.prev) qc.setQueryData(key, ctx.prev)
      toast.error('No se pudieron guardar los ajustes', { description: humanizeError(err) })
    },
    onSuccess: (data) => qc.setQueryData(key, data),
  })
}

export function useProfile() {
  const user = useUser()
  return useQuery({
    queryKey: ['profile', user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (error) throw error
      return data
    },
    staleTime: 5 * 60_000,
  })
}

export function useUpdateProfile() {
  const user = useUser()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (patch: TablesUpdate<'profiles'>) => {
      const { data, error } = await supabase.from('profiles').update(patch).eq('id', user.id).select().single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      qc.setQueryData(['profile', user.id], data)
      toast.success('Perfil actualizado')
    },
    onError: (err) => toast.error('No se pudo actualizar el perfil', { description: humanizeError(err) }),
  })
}
