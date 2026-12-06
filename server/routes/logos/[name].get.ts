// Relais en cache des logos d'établissements (voir server/utils/venueLogos.ts)
const TYPES = /^image\/(png|jpe?g|webp|gif|avif|svg\+xml)/

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name') || ''
  const source = venueLogos[name]
  if (!source) throw createError({ statusCode: 404 })
  const res = await fetch(source, { headers: { 'user-agent': 'Mozilla/5.0 (site ninoarangio.com)' }, signal: AbortSignal.timeout(8000) }).catch(() => null)
  const type = res?.headers.get('content-type') || ''
  if (!res?.ok || !TYPES.test(type)) throw createError({ statusCode: 502, statusMessage: 'Logo indisponible' })
  const body = Buffer.from(await res.arrayBuffer())
  if (body.length > 3_000_000) throw createError({ statusCode: 502, statusMessage: 'Logo trop lourd' })
  setHeader(event, 'content-type', type)
  setHeader(event, 'x-content-type-options', 'nosniff')
  // Un SVG ouvert directement ne peut exécuter aucun script
  setHeader(event, 'content-security-policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox")
  // Cache navigateur 1 jour, cache CDN 30 jours (Vercel et Netlify)
  setHeader(event, 'cache-control', 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400')
  setHeader(event, 'netlify-cdn-cache-control', 'public, durable, s-maxage=2592000, stale-while-revalidate=86400')
  return body
})
