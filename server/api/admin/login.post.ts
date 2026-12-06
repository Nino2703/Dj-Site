import { timingSafeEqual } from 'node:crypto'

export default defineEventHandler(async (event) => {
  // 5 essais par quart d'heure et par adresse IP
  rateLimit(event, 'admin-login', 5, 15 * 60 * 1000)
  const { password } = await readBody<{ password?: string }>(event)
  const expected = useRuntimeConfig().adminPassword as string
  const a = Buffer.from(String(password || ''))
  const b = Buffer.from(expected || '')
  if (!expected || a.length !== b.length || !timingSafeEqual(a, b)) {
    await new Promise(r => setTimeout(r, 600))
    throw createError({ statusCode: 401, statusMessage: 'Mot de passe incorrect' })
  }
  clearRateLimit(event, 'admin-login')
  setCookie(event, 'nino_admin', sessionToken(), { httpOnly: true, secure: !import.meta.dev, sameSite: 'lax', path: '/', maxAge: SESSION_MAX_AGE })
  return { ok: true }
})
