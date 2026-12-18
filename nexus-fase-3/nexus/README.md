# NEXUS

Centro de control personal: tareas, estudios (DAM), proyectos, finanzas, calendario, hábitos, notas y asistente IA.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | Vite · React 19 · TypeScript (strict) |
| UI | Tailwind CSS v4 · Radix UI · Lucide · cmdk · sonner |
| Estado | TanStack Query (servidor) · Zustand (UI) |
| Formularios | React Hook Form · Zod |
| Backend | Supabase: Postgres + RLS, Auth, Storage y Edge Functions |
| Tests | Vitest · Testing Library · Playwright |
| PWA | vite-plugin-pwa |

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local   # rellena la URL y la clave publicable de Supabase
pnpm dev
```

Scripts: `pnpm dev`, `pnpm build`, `pnpm test`, `pnpm preview`.

## Estructura

```
src/
  app/            shell, navegación, paleta de comandos, estado de UI
  components/ui/  sistema de diseño (Button, Input, Card, Dialog…)
  features/<mod>/ api (queries/mutations), componentes y esquemas por módulo
  lib/            cliente Supabase, tipos generados y utilidades
  pages/          páginas de ruta
supabase/migrations/  esquema versionado (SQL)
e2e/                  pruebas en navegador
```

## Seguridad

- Todas las tablas tienen **Row Level Security**, y cada usuario solo puede leer y escribir sus propias filas.
- En el frontend solo va la clave **publicable**. Las claves privadas (por ejemplo, la de IA) viven como *secrets* de las Edge Functions.
- Las funciones de trigger `SECURITY DEFINER` no se pueden ejecutar desde la API.

## Estado por fases

- [x] 1. Arquitectura
- [x] 2. Sistema visual y shell
- [x] 3. Base de datos, RLS y autenticación
- [ ] 4. Dashboard con widgets
- [ ] 5. Tareas y proyectos
- [ ] 6. Académico
- [ ] 7. Finanzas
- [ ] 8. Calendario, hábitos y notas
- [ ] 9. Asistente IA
- [ ] 10. Testing, optimización y despliegue
