// Pages traduites (/en, /it, /es) : le HTML est traduit avant l'envoi,
// pour que les visiteurs et les moteurs de recherche reçoivent directement la bonne langue.
// Chaque page indique aussi ses versions dans les autres langues (hreflang).
import { translateHtml } from '../../app/i18n/translate'
import { LANGS, langOf, stripLang, withLang } from '../../app/utils/lang'
import { site } from '../../app/data/site'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html, { event }) => {
    const path = getRequestURL(event).pathname
    if (path.startsWith('/admin') || path.startsWith('/api')) return
    const lang = langOf(path)
    const base = stripLang(path)

    const alternates = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${site.url}${withLang(base, l) === '/' ? '' : withLang(base, l)}">`)
    alternates.push(`<link rel="alternate" hreflang="x-default" href="${site.url}${base === '/' ? '' : base}">`)
    html.head.push(alternates.join(''))

    if (lang === 'fr') return
    html.htmlAttrs = html.htmlAttrs.map(a => a.replace(/lang="[^"]*"/, `lang="${lang}"`))
    html.head = html.head.map(h => translateHtml(h, lang))
    html.body = html.body.map(b => translateHtml(b, lang))
    html.bodyPrepend = html.bodyPrepend.map(b => translateHtml(b, lang))
    html.bodyAppend = html.bodyAppend.map(b => translateHtml(b, lang))
  })
})
