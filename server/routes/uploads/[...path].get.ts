// Sert les images envoyées depuis l'éditeur tant que le site n'a pas été redéployé
// (après redéploiement, l'hébergeur les sert directement depuis public/uploads).
const MIME: Record<string, string> = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', avif: 'image/avif' }

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'path') || ''
  const ext = name.split('.').pop()?.toLowerCase() || ''
  if (!/^[\w.-]+$/.test(name) || !MIME[ext]) throw createError({ statusCode: 404 })
  const buf = await readRepoFile(`public/uploads/${name}`)
  if (!buf) throw createError({ statusCode: 404 })
  setHeader(event, 'content-type', MIME[ext])
  // Noms de fichiers uniques (horodatés) : mise en cache longue au niveau du CDN,
  // pour éviter de relancer la fonction serveur (et de consommer des crédits) à chaque visite.
  setHeader(event, 'cache-control', 'public, max-age=86400, s-maxage=31536000')
  setHeader(event, 'netlify-cdn-cache-control', 'public, durable, s-maxage=31536000')
  return buf
})
