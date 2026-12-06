// Stockage de l'éditeur visuel, sans base de données :
// - avec NUXT_GITHUB_TOKEN + NUXT_GITHUB_REPO : lecture/écriture dans le dépôt GitHub (commit)
// - sinon (développement) : lecture/écriture des fichiers locaux
import { createHmac, timingSafeEqual, createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { dirname, join } from 'node:path'
import type { H3Event } from 'h3'

export const EDITS_FILE = 'content/site-edits.json'
const empty = () => ({ version: 1, theme: {}, pages: {} })

function gh() {
  const c = useRuntimeConfig()
  return c.githubToken && c.githubRepo ? { token: c.githubToken as string, repo: c.githubRepo as string, branch: (c.githubBranch as string) || 'main' } : null
}
export const githubEnabled = () => !!gh()

const headers = (token: string, raw = false) => ({
  Authorization: `Bearer ${token}`,
  Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'nino-editor'
})
const apiUrl = (repo: string, path: string) => `https://api.github.com/repos/${repo}/contents/${path}`

async function ghMeta(path: string): Promise<{ sha: string; content?: string; encoding?: string } | null> {
  const g = gh()!
  try {
    return await $fetch(apiUrl(g.repo, path), { headers: headers(g.token), query: { ref: g.branch } })
  } catch (e: any) {
    if (e?.response?.status === 404) return null
    throw e
  }
}

export async function readRepoFile(path: string): Promise<Buffer | null> {
  const g = gh()
  try {
    if (g) {
      const ab = await $fetch<ArrayBuffer>(apiUrl(g.repo, path), { headers: headers(g.token, true), query: { ref: g.branch }, responseType: 'arrayBuffer' })
      return Buffer.from(ab)
    }
    return await fs.readFile(join(process.cwd(), path))
  } catch {
    return null
  }
}

// Strict reads are used for all edit sessions. A failed remote read is never a new document.
const revisionOf = (data: Buffer) => createHash('sha256').update(data).digest('hex')
export async function readVersionedRepoFile(path: string, allowMissing = false): Promise<{ data: Buffer | null; revision: string }> {
  try {
    if (gh()) {
      const current = await ghMeta(path)
      if (!current) {
        // GitHub also returns 404 for inaccessible private repositories.
        if (!allowMissing || !await ghMeta('content/site-edits.json')) throw Error('Remote file inaccessible')
        return { data: null, revision: 'missing' }
      }
      if (current.encoding !== 'base64' || typeof current.content !== 'string' || !current.sha) throw Error('Invalid remote response')
      return { data: Buffer.from(current.content, 'base64'), revision: current.sha }
    }
    if (!import.meta.dev) throw Error('GitHub not configured')
    try {
      const data = await fs.readFile(join(process.cwd(), path))
      return { data, revision: revisionOf(data) }
    } catch (e: any) {
      if (allowMissing && e?.code === 'ENOENT') return { data: null, revision: 'missing' }
      throw e
    }
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Stockage indisponible : aucune modification enregistrée. Réessayez.' })
  }
}
const conflict = () => createError({statusCode:409,statusMessage:'Une autre version existe. Vos modifications ne sont pas publiées. Rechargez les données avant de recommencer.'})
export async function writeVersionedRepoFile(path: string, data: Buffer, message: string, revision: unknown, allowMissing = false): Promise<string> {
  if (typeof revision !== 'string' || !/^(missing|[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision)) throw createError({statusCode:400,statusMessage:'Version manquante : rechargez les données.'})
  const current = await readVersionedRepoFile(path, allowMissing)
  if (current.revision !== revision) throw conflict()
  const g = gh()
  if (g) {
    try {
      // Use exactly the revision the client read, not a newly fetched SHA.
      const result = await $fetch<{content:{sha:string}}>(apiUrl(g.repo,path), {
        method:'PUT', headers:headers(g.token), retry:0,
        body:{message,content:data.toString('base64'),branch:g.branch,...(revision==='missing'?{}:{sha:revision})}
      })
      return result.content.sha
    } catch (e:any) {
      if ([409,422].includes(e?.response?.status)) throw conflict()
      throw createError({statusCode:503,statusMessage:'Publication impossible : vérifiez la version avant de réessayer.'})
    }
  }
  // Development only: an exclusive lock prevents concurrent local writes.
  const full = join(process.cwd(),path)
  await fs.mkdir(dirname(full),{recursive:true})
  const lock = await fs.open(full+'.lock','wx').catch(()=>{throw conflict()})
  try {
    if ((await readVersionedRepoFile(path,allowMissing)).revision !== revision) throw conflict()
    await fs.writeFile(full+'.tmp',data)
    await fs.rename(full+'.tmp',full)
    return revisionOf(data)
  } finally { await lock.close(); await fs.unlink(full+'.lock') }
}

export async function writeRepoFile(path: string, data: Buffer, message: string) {
  const g = gh()
  if (g) {
    const cur = await ghMeta(path)
    await $fetch(apiUrl(g.repo, path), {
      method: 'PUT',
      headers: headers(g.token),
      body: { message, content: data.toString('base64'), branch: g.branch, ...(cur?.sha ? { sha: cur.sha } : {}) }
    })
    return
  }
  const full = join(process.cwd(), path)
  await fs.mkdir(dirname(full), { recursive: true })
  await fs.writeFile(full, data)
}

let cache: { at: number; data: any } | null = null

export async function readEdits(fresh = false) {
  if (!fresh && cache && Date.now() - cache.at < 15_000) return cache.data
  let data: any = null
  const buf = await readRepoFile(EDITS_FILE)
  if (buf) {
    try { data = JSON.parse(buf.toString('utf8')) } catch { data = null }
  }
  if (!data) {
    const bundled = await useStorage('assets:content').getItem('site-edits.json')
    data = typeof bundled === 'string' ? JSON.parse(bundled) : bundled || empty()
  }
  cache = { at: Date.now(), data }
  return data
}

export async function readEditableEdits() {
  const snapshot = await readVersionedRepoFile(EDITS_FILE)
  try {
    const data = JSON.parse(snapshot.data!.toString('utf8'))
    if (!data || !data.pages || !data.theme) throw Error('Invalid content')
    return { data, revision: snapshot.revision }
  } catch { throw createError({statusCode:503,statusMessage:'Contenu enregistré illisible : publication bloquée.'}) }
}
export async function writeEdits(data: any, revision: unknown) {
  const next = await writeVersionedRepoFile(EDITS_FILE, Buffer.from(JSON.stringify(data, null, 2) + '\n'), 'contenu : mise à jour depuis l’éditeur visuel', revision)
  cache = { at: Date.now(), data }
  return next
}

// ── Nettoyage de sécurité ──
const cleanStr = (s: unknown) => typeof s === 'string'
  ? s.replace(/<\s*(script|iframe|object|embed|style)[\s\S]*?(<\/\s*\1\s*>|$)/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/javascript:/gi, '').slice(0, 20_000)
  : undefined

export function sanitizeEdits(input: any) {
  if (!input || typeof input !== 'object' || typeof input.pages !== 'object') throw createError({ statusCode: 400, statusMessage: 'Contenu invalide' })
  const out: any = { version: 1, theme: {}, pages: {}, updatedAt: new Date().toISOString() }
  for (const [k, v] of Object.entries(input.theme || {})) {
    if (/^--[\w-]+$/.test(k) && typeof v === 'string' && !/[;{}<>]/.test(v)) out.theme[k] = v.slice(0, 200)
  }
  for (const [path, page] of Object.entries<any>(input.pages)) {
    if (!/^(\*|\/[\w\-/]*)$/.test(path)) continue
    const p: any = { edits: {}, blocks: {} }
    for (const [id, e] of Object.entries<any>(page?.edits || {})) {
      if (!/^[\w.]+$/.test(id) || !e || typeof e !== 'object') continue
      const ed: any = {}
      if (e.html !== undefined) ed.html = cleanStr(e.html)
      for (const key of ['src', 'alt', 'href'] as const) if (typeof e[key] === 'string') ed[key] = cleanStr(e[key])
      if (e.hidden) ed.hidden = true
      if (e.style && typeof e.style === 'object') {
        ed.style = {}
        for (const [sk, sv] of Object.entries(e.style)) {
          if (/^[a-z-]+$/.test(sk) && typeof sv === 'string' && sv && !/[;{}<>]|url\(|expression/i.test(sv)) ed.style[sk] = sv.slice(0, 120)
        }
        if (!Object.keys(ed.style).length) delete ed.style
      }
      if (Object.keys(ed).length) p.edits[id] = ed
    }
    for (const [id, b] of Object.entries<any>(page?.blocks || {})) {
      if (/^b_\w+$/.test(id) && ['heading', 'paragraph', 'image', 'button', 'text-image', 'spacer'].includes(b?.type)) p.blocks[id] = { type: b.type }
    }
    if (Array.isArray(page?.order)) p.order = page.order.filter((k: unknown) => typeof k === 'string' && /^(p\d+|b_\w+)$/.test(k))
    out.pages[path] = p
  }
  if (JSON.stringify(out).length > 1_000_000) throw createError({ statusCode: 413, statusMessage: 'Contenu trop volumineux' })
  return out
}

// ── Authentification simple par mot de passe ──
// Jeton de session signé avec une date d'expiration vérifiée côté serveur.
export const SESSION_MAX_AGE = 60 * 60 * 24 * 14 // 14 jours

function sign(p: string, exp: number) {
  return createHmac('sha256', p).update(`nino-editor-v2.${exp}`).digest('hex')
}

export function sessionToken() {
  const p = useRuntimeConfig().adminPassword as string
  if (!p) return ''
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE
  return `${exp}.${sign(p, exp)}`
}

export function isAdmin(event: H3Event) {
  const p = useRuntimeConfig().adminPassword as string
  if (!p) return import.meta.dev
  const t = getCookie(event, 'nino_admin') || ''
  const [expRaw, sig = ''] = t.split('.')
  const exp = Number(expRaw)
  if (!Number.isInteger(exp) || exp < Math.floor(Date.now() / 1000)) return false
  const expected = sign(p, exp)
  return sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
}

export function requireAdmin(event: H3Event) {
  if (!isAdmin(event)) throw createError({ statusCode: 401, statusMessage: 'Non autorisé' })
}
