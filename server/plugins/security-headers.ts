// Retire l'en-tête « x-powered-by » qui indique la technologie du site.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:response', (response) => {
    if (response?.headers) delete (response.headers as Record<string, unknown>)['x-powered-by']
  })
  nitroApp.hooks.hook('beforeResponse', (event) => {
    event.node?.res?.removeHeader?.('x-powered-by')
  })
})
