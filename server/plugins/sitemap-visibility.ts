import { readStudio } from '../utils/studioStore'
import { stripLang } from '../../app/utils/lang'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('sitemap:resolved', async (ctx) => {
    const { hiddenPages } = await readStudio()
    ctx.urls = ctx.urls.filter(({ loc }) => {
      const path = stripLang(new URL(loc, 'https://sitemap.invalid').pathname).replace(/\/+$/, '') || '/'
      return !hiddenPages.some(hidden => path === hidden || path.startsWith(hidden + '/'))
    })
  })
})
