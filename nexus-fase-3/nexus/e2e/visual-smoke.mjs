// Revisión visual: páginas públicas + shell autenticado con la red de Supabase simulada (solo en el test).
import { chromium } from '@playwright/test'
const BASE = 'http://localhost:4173'
const OUT = process.argv[2] ?? '/home/claude/shots'
const REF = 'ljbzbfhjxcjeidfbvxar'
const user = { id: '00000000-0000-4000-8000-000000000001', email: 'pol@example.com', aud: 'authenticated', role: 'authenticated', user_metadata: {}, app_metadata: {} }
const session = { access_token: 'test', refresh_token: 'test', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now()/1000)+3600, user }

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const errors = []
async function page(viewport, { auth = false, theme = 'light', accent = 'indigo' } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: theme, locale: 'es-ES', timezoneId: 'Europe/Madrid' })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  if (auth) {
    await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), [`sb-${REF}-auth-token`, JSON.stringify(session)])
    await p.route(`**/rest/v1/user_settings**`, (r) => r.fulfill({ json: { user_id: user.id, theme, accent, dashboard_layout: [], preferences: {}, updated_at: '' } }))
    await p.route(`**/rest/v1/profiles**`, (r) => r.fulfill({ json: { id: user.id, display_name: 'Pol', avatar_url: null, timezone: 'Europe/Madrid', currency: 'EUR', created_at: '', updated_at: '' } }))
    await p.route(`**/auth/v1/user**`, (r) => r.fulfill({ json: user }))
  }
  return p
}
const desktop = { width: 1440, height: 900 }, mobile = { width: 390, height: 844 }

let p = await page(desktop); await p.goto(BASE + '/login'); await p.waitForSelector('text=Bienvenido'); await p.screenshot({ path: `${OUT}/01-login-desktop.png` })
await p.click('button[type=submit]'); await p.waitForSelector('text=Introduce tu email'); await p.screenshot({ path: `${OUT}/02-login-validacion.png` })
p = await page(mobile, { theme: 'dark' }); await p.goto(BASE + '/registro'); await p.waitForSelector('text=Crea tu cuenta'); await p.screenshot({ path: `${OUT}/03-registro-movil-oscuro.png`, fullPage: true })
p = await page(desktop, { auth: true }); await p.goto(BASE + '/'); await p.waitForSelector('text=Accesos rápidos'); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/04-inicio-claro.png` })
p = await page(desktop, { auth: true, theme: 'dark', accent: 'teal' }); await p.goto(BASE + '/'); await p.waitForSelector('text=Accesos rápidos'); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/05-inicio-oscuro-teal.png` })
await p.keyboard.press('Control+k'); await p.waitForSelector('[cmdk-input]'); await p.keyboard.type('fin'); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/06-paleta-comandos.png` })
await p.keyboard.press('Escape'); await p.keyboard.press('g'); await p.keyboard.press('s'); await p.waitForSelector('text=Color de acento'); await p.mouse.move(900,800); await p.screenshot({ path: `${OUT}/07-ajustes-oscuro.png` }); console.log('activos:', await p.locator('aside nav a[aria-current=page]').allTextContents())
p = await page(mobile, { auth: true }); await p.goto(BASE + '/'); await p.waitForSelector('text=Accesos rápidos'); await p.screenshot({ path: `${OUT}/08-inicio-movil.png`, fullPage: true })
await p.click('[aria-label="Abrir menú"]'); await p.waitForTimeout(250); await p.screenshot({ path: `${OUT}/09-menu-movil.png` })
await p.getByRole('dialog', { name: 'Navegación' }).getByRole('link', { name: 'Tareas' }).click(); await p.waitForSelector('text=En construcción'); await p.screenshot({ path: `${OUT}/10-modulo-pendiente-movil.png` })
await browser.close()
console.log(errors.length ? 'ERRORES:\n' + errors.join('\n') : 'Sin errores de consola')
