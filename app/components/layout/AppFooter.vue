<script setup lang="ts">
import { navLinks, site } from '~/data/site'

const year = new Date().getFullYear()
const { data: studioVisibility } = useStudioContent()
const visibleLinks = computed(() => navLinks.filter(link => !studioVisibility.value?.hiddenPages?.includes(link.to)))
</script>

<template>
  <footer class="footer">
    <div class="footer__inner container">
      <div class="footer__brand">
        <NuxtLink to="/" class="footer__logo" aria-label="Accueil NINO ARANGIO"><img src="/images/logo-nino-navigation.svg" alt="NINO ARANGIO" width="220" height="75" loading="lazy" decoding="async"></NuxtLink>
        <p class="footer__tagline">{{ site.tagline }}</p>
        <div class="footer__company"><span>{{ site.legal.name }} · EI</span><span>SIRET {{ site.legal.siret }}</span></div>
      </div>

      <nav class="footer__col" aria-label="Pied de page">
        <span class="eyebrow">Navigation</span>
        <NuxtLink v-for="link in visibleLinks" :key="link.to" :to="link.to">{{ link.label }}</NuxtLink>
      </nav>

      <div class="footer__col">
        <span class="eyebrow">Contact</span>
        <a :href="`mailto:${site.email}`">{{ site.email }}</a>
        <a v-if="site.phoneHref !== '+33600000000'" :href="`tel:${site.phoneHref}`">{{ site.phone }}</a>
        <span>{{ site.zone }}</span>
        <div class="footer__social">
          <a :href="site.instagram" target="_blank" rel="noopener" aria-label="Instagram">Instagram</a>
          <a :href="site.soundcloud" target="_blank" rel="noopener" aria-label="SoundCloud">SoundCloud</a>
        </div>
      </div>
    </div>

    <div class="footer__bottom container">
      <span>© {{ year }} {{ site.name }} — Tous droits réservés</span>
      <div class="footer__legal">
        <NuxtLink to="/mentions-legales">Mentions légales</NuxtLink>
        <NuxtLink to="/politique-confidentialite">Confidentialité</NuxtLink>
        <NuxtLink to="/conditions-generales">Conditions générales</NuxtLink>
        <a href="https://www.alerya.fr" target="_blank" rel="noopener">Site créé par Alerya</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer { border-top:1px solid var(--line-soft); background:#000; padding-top:clamp(22px,3vw,36px); }
.footer__inner { display:grid; grid-template-columns:1.3fr .8fr 1fr; gap:24px; padding-bottom:22px; align-items:start; }
.footer__logo { display:inline-flex; align-items:center; }
.footer__logo img { width:150px; height:auto; }
.footer__tagline { margin:8px 0 12px; font-size:.72rem; color:var(--muted); line-height:1.5; }
.footer__company { display:flex; flex-direction:column; gap:2px; color:var(--muted); font-size:.75rem; line-height:1.5; }
.footer__col { display:flex; flex-direction:column; gap:6px; font-size:.88rem; color:var(--muted); min-width:0; overflow-wrap:anywhere; }
.footer__col .eyebrow { margin-bottom:4px; font-size:.72rem; }
.footer__col a:hover,.footer__legal a:hover { color:var(--gold); }
.footer__social { display:flex; flex-wrap:wrap; gap:5px 12px; margin-top:6px; font-size:.72rem; color:var(--gold); }
.footer__bottom { display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px 20px; padding-block:14px; border-top:1px solid var(--line-soft); font-size:.72rem; color:var(--muted); }
.footer__legal { display:flex; flex-wrap:wrap; gap:6px 16px; }
@media(max-width:860px) {
  .footer__inner { grid-template-columns:minmax(0,1fr) minmax(0,1.15fr); gap:18px 14px; }
  .footer__brand { grid-column:1/-1; padding-bottom:12px; border-bottom:1px solid var(--line-soft); }
}
@media(max-width:520px) {
  .footer__inner { padding-bottom:16px; }
  .footer__logo img { width:130px; }
  .footer__tagline { margin:4px 0 8px; }
  .footer__col { font-size:.8rem; gap:5px; }
  .footer__bottom { flex-direction:column; gap:7px; font-size:.68rem; }
  .footer__legal { gap:5px 10px; }
}
</style>
