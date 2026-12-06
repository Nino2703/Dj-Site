// Limitation simple du nombre de requêtes par adresse IP.
// Stockage en mémoire : chaque instance serveur compte séparément, ce qui freine
// les essais répétés sans remplacer une protection côté hébergeur.
import type { H3Event } from 'h3'

const buckets = new Map<string, number[]>()

export function rateLimit(event: H3Event, key: string, max: number, windowMs: number) {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'inconnue'
  const id = `${key}:${ip}`
  const now = Date.now()
  const hits = (buckets.get(id) || []).filter(t => now - t < windowMs)
  if (hits.length >= max) {
    buckets.set(id, hits)
    const retry = Math.ceil((windowMs - (now - hits[0]!)) / 1000)
    setResponseHeader(event, 'Retry-After', String(retry))
    throw createError({ statusCode: 429, statusMessage: 'Too Many Requests', message: 'Trop de tentatives. Réessayez dans quelques minutes.' })
  }
  hits.push(now)
  buckets.set(id, hits)
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some(t => now - t < windowMs)) buckets.delete(k)
  }
}

export function clearRateLimit(event: H3Event, key: string) {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'inconnue'
  buckets.delete(`${key}:${ip}`)
}
