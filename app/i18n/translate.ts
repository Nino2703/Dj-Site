// Moteur de traduction du site (utilisé au rendu serveur et dans le navigateur).
// Le texte français affiché est remplacé par sa traduction issue de dict.ts.
// Un texte absent du dictionnaire reste en français.
import { entries, prefixes } from './dict'
import { isTranslatablePath, withLang, type Lang } from '../utils/lang'

type Foreign = Exclude<Lang, 'fr'>
const IDX: Record<Foreign, number> = { en: 1, it: 2, es: 3 }

export const norm = (s: string) => s.replace(/\s+/g, ' ').replace(/[’‘]/g, "'").trim()

const maps: Record<Foreign, Map<string, string>> = { en: new Map(), it: new Map(), es: new Map() }
for (const row of entries) {
  for (const l of ['en', 'it', 'es'] as Foreign[]) {
    const t = row[IDX[l]]
    if (t) maps[l].set(norm(row[0]), t)
  }
}

// ── Dates écrites en français par le site ──
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const DAYS = '(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)'
const monthIndex = (m: string) => { const i = MONTHS.indexOf(m); return i >= 0 ? i : MONTHS_SHORT.indexOf(m) }
const fmt = (l: Foreign, y: number, m: number, d: number, o: Intl.DateTimeFormatOptions) => {
  try { return new Intl.DateTimeFormat(l, { timeZone: 'UTC', ...o }).format(new Date(Date.UTC(y, m, d, 12))) } catch { return null }
}
function translateDate(s: string, l: Foreign): string | null {
  let m = new RegExp(`^(${DAYS} )?(\\d{1,2}) (${MONTHS.join('|')}) (\\d{4})$`).exec(s)
  if (m) return fmt(l, +m[4]!, MONTHS.indexOf(m[3]!), +m[2]!, m[1] ? { dateStyle: 'full' } : { dateStyle: 'long' })
  m = new RegExp(`^(${MONTHS_SHORT.map(x => x.replace('.', '\\.')).join('|')}|${MONTHS.join('|')}) (\\d{4})$`).exec(s)
  if (m) {
    const i = monthIndex(m[1]!)
    const short = MONTHS_SHORT.includes(m[1]!) && !MONTHS.includes(m[1]!)
    return fmt(l, +m[2]!, i, 1, { month: short ? 'short' : 'long', year: 'numeric' })
  }
  return null
}

const NEXT_DAY: Record<Foreign, string> = { en: '(next day)', it: '(giorno successivo)', es: '(día siguiente)' }

export function lookup(text: string, l: Foreign): string | null {
  const n = norm(text)
  if (!n) return null
  const hit = maps[l].get(n)
  if (hit !== undefined) return hit
  const d = translateDate(n, l)
  if (d) return d
  if (n.includes(' · ')) {
    let changed = false
    const parts = n.split(' · ').map(p => { const t = lookup(p, l); if (t !== null) { changed = true; return t } return p })
    if (changed) return parts.join(' · ')
  }
  if (n.includes('(le lendemain)')) return n.replace('(le lendemain)', NEXT_DAY[l])
  let s = /^(.+) \| NINO ARANGIO$/.exec(n)
  if (s) { const t = lookup(s[1]!, l); if (t !== null) return `${t} | NINO ARANGIO` }
  s = /^NINO ARANGIO \| (.+)$/.exec(n)
  if (s) { const t = lookup(s[1]!, l); if (t !== null) return `NINO ARANGIO | ${t}` }
  for (const [fr, ...tr] of prefixes) {
    if (n.startsWith(fr + ' ') && n.length > fr.length + 1) {
      const rest = n.slice(fr.length + 1)
      return `${tr[IDX[l] - 1]} ${lookup(rest, l) ?? rest}`
    }
  }
  return null
}

/** Traduit un texte en conservant ses espaces de début et de fin. */
export function translateText(raw: string, l: Lang): string | null {
  if (l === 'fr' || !raw || !raw.trim()) return null
  const t = lookup(raw, l)
  if (t === null || t === norm(raw)) return null
  const lead = /^\s*/.exec(raw)![0], trail = /\s*$/.exec(raw)![0]
  return lead + t + trail
}

// ── Traduction du HTML rendu par le serveur ──
const decode = (s: string) => s
  .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&amp;/g, '&')
const encText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const encAttr = (s: string) => encText(s).replace(/"/g, '&quot;')

const ATTRS = /\s(placeholder|aria-label|alt|title)="([^"]*)"/g

function translateTag(tag: string, l: Lang): string {
  if (tag.startsWith('<!') || tag.startsWith('</')) return tag
  let out = tag.replace(ATTRS, (all, name: string, value: string) => {
    const t = translateText(decode(value), l)
    return t === null ? all : ` ${name}="${encAttr(t)}"`
  })
  if (/^<a\s/i.test(out) && !/data-lang-switch/.test(out)) {
    out = out.replace(/\shref="([^"]*)"/, (all, href: string) => {
      const h = decode(href)
      return isTranslatablePath(h) ? ` href="${encAttr(withLang(h, l))}"` : all
    })
  }
  if (/^<meta\s/i.test(out) && /(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"/.test(out)) {
    out = out.replace(/\scontent="([^"]*)"/, (all, v: string) => {
      const t = translateText(decode(v), l)
      return t === null ? all : ` content="${encAttr(t)}"`
    })
  }
  return out
}

export function translateHtml(html: string, l: Lang): string {
  if (l === 'fr') return html
  return html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/i).map(part => {
    if (!part) return part
    if (part[0] === '<') {
      if (/^<(script|style)\b/i.test(part) || part.startsWith('<!--')) return part
      return translateTag(part, l)
    }
    const t = translateText(decode(part), l)
    return t === null ? part : encText(t)
  }).join('')
}

