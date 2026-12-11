// Langues du site : le français est la langue d'origine (adresses sans préfixe),
// les traductions sont servies sous /en, /it et /es (même pages, mêmes composants).
export const LANGS = ['fr', 'en', 'it', 'es'] as const
export type Lang = typeof LANGS[number]
export const FOREIGN: Lang[] = ['en', 'it', 'es']
export const LANG_LABELS: Record<Lang, string> = { fr: 'Français', en: 'English', it: 'Italiano', es: 'Español' }

export function langOf(path: string): Lang {
  const m = /^\/(en|it|es)(?=\/|$|\?|#)/.exec(path || '/')
  return (m ? m[1] : 'fr') as Lang
}

/** Adresse sans préfixe de langue : /en/agenda → /agenda */
export function stripLang(path: string): string {
  const p = (path || '/').replace(/^\/(en|it|es)(?=\/|$|\?|#)/, '')
  return p === '' ? '/' : (p.startsWith('/') ? p : '/' + p)
}

/** Ajoute le préfixe de langue à une adresse interne. */
export function withLang(path: string, lang: Lang): string {
  const base = stripLang(path)
  if (lang === 'fr') return base
  if (base === '/') return `/${lang}`
  if (base.startsWith('/?') || base.startsWith('/#')) return `/${lang}${base.slice(1)}`
  return `/${lang}${base}`
}

/** Liens internes à ne jamais préfixer (fichiers, administration, API). */
export function isTranslatablePath(href: string): boolean {
  if (!href.startsWith('/') || href.startsWith('//')) return false
  if (/^\/(en|it|es)(\/|$|\?|#)/.test(href)) return false
  if (/^\/(admin|api|_nuxt|_ipx|__|images|audio|videos|uploads|logos|fonts|\.well-known)(\/|$)/.test(href)) return false
  if (/\.[a-z0-9]{2,5}(\?|#|$)/i.test(href.split('?')[0]!)) return false
  return true
}
