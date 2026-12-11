<script setup lang="ts">
import { site } from '~/data/site'
useSeoMeta({ title: 'Mentions légales', description: 'Mentions légales du site Nino Arangio.', robots: 'noindex, follow' })
const isTranslated = computed(() => langOf(useRoute().path) !== 'fr')
</script>
<template>
  <div>
    <UiPageHero eyebrow="Informations" title="Mentions légales" />
    <section class="section">
      <div class="container legal"><p v-if="isTranslated" class="legal-note">Traduction fournie à titre informatif : seule la version française fait foi.</p>
        <h2>Éditeur du site</h2>
        <p>{{ site.legal.name }} — {{ site.legal.status }}<br>
          SIREN : {{ site.legal.siren }}<br>
          SIRET : {{ site.legal.siret }}<br>
          Code APE : {{ site.legal.ape }}<br>
          Adresse professionnelle : {{ site.legal.address }}<br>
          Début d'activité : {{ site.legal.startDate }}<br>
          E-mail : <a :href="'mailto:' + site.email">{{ site.email }}</a><br>
          Téléphone : <a href="tel:+33684759978">06 84 75 99 78</a></p>
        <p>Directeur de la publication : {{ site.legal.name }}</p>
        <h2>Conception &amp; développement</h2>
        <p>Site créé par <a href="https://www.alerya.fr" target="_blank" rel="noopener">Alerya</a>.</p>
        <h2>Hébergement</h2>
        <p>Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis. Téléphone : +1 415 691 1573. Site : <a href="https://www.netlify.com" target="_blank" rel="noopener">www.netlify.com</a>.</p>
        <h2>Propriété intellectuelle</h2>
        <p>Les contenus du site sont protégés par les droits de leurs titulaires respectifs. Toute utilisation non autorisée est interdite, sous réserve des exceptions légales et licences applicables.</p>
        <p>Crédits photographiques : certaines photographies d’illustration proviennent d’<a href="https://unsplash.com" target="_blank" rel="noopener">Unsplash</a> et sont utilisées selon la licence Unsplash.</p>
        <h2>Médiation de la consommation</h2>
        <p>Conformément aux articles L611-1 et suivants du Code de la consommation, le client consommateur peut recourir gratuitement au médiateur de la consommation suivant, après une réclamation écrite préalable restée sans solution :<br>
          CM2C — Centre de la Médiation de la Consommation de Conciliateurs de Justice<br>
          49 rue de Ponthieu, 75008 Paris<br>
          Site internet : <a href="https://www.cm2c.net" target="_blank" rel="noopener">www.cm2c.net</a></p>
        <h2>Conditions générales de prestation</h2>
        <p><NuxtLink to="/conditions-generales">Consulter les conditions générales de prestation</NuxtLink>.</p>
        <h2>Données personnelles</h2>
        <p>Consultez notre <NuxtLink to="/politique-confidentialite">politique de confidentialité</NuxtLink>.</p>
      </div>
    </section>
  </div>
</template>
<style scoped>
.legal-note{font-size:.85rem;font-style:italic;color:var(--muted);margin:0 0 24px}
.legal { max-width: 820px; color: var(--muted); }
.legal h2 { margin: 28px 0 10px; font-family: var(--font-display); font-style: italic; font-weight: 400; font-size: 1.3rem; color: var(--cream); }
.legal h2:first-child { margin-top: 0; }
.legal p, .legal li { margin: 0 0 12px; }
.legal a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }
</style>
