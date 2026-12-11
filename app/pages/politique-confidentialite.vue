<script setup lang="ts">
import { site } from '~/data/site'
useSeoMeta({ title: 'Politique de confidentialité', description: 'Protection des données personnelles sur le site Nino Arangio.', robots: 'noindex, follow' })
const isTranslated = computed(() => langOf(useRoute().path) !== 'fr')
</script>
<template>
  <div>
    <UiPageHero eyebrow="Informations" title="Politique de confidentialité" />
    <section class="section"><div class="container legal"><p v-if="isTranslated" class="legal-note">Traduction fournie à titre informatif : seule la version française fait foi.</p>
      <h2>Responsable du traitement</h2>
      <p>{{ site.legal.name }}, entrepreneur individuel, {{ site.legal.address }}. Contact : <a :href="'mailto:' + site.email">{{ site.email }}</a>.</p>
      <h2>Données et finalités</h2>
      <p>Le formulaire recueille votre nom, e-mail, type et date de l’événement (obligatoires), téléphone, lieu, besoins complémentaires (sonorisation et éclairage, recherche de lieu ou de prestataires) et message (facultatifs). Ces informations servent à répondre, vérifier les disponibilités et préparer un devis. Sans les champs obligatoires, la demande ne peut être traitée. Évitez de transmettre des données sensibles ou des informations inutiles sur des tiers.</p>
      <h2>Bases légales</h2>
      <p>Les demandes de devis des particuliers relèvent des mesures précontractuelles prises à leur demande (article 6.1.b du RGPD). Les autres échanges, notamment avec les interlocuteurs professionnels, reposent sur l’intérêt légitime à répondre aux demandes (article 6.1.f). Les obligations comptables relèvent de la loi (article 6.1.c).</p>
      <h2>Destinataires</h2>
      <p>Les demandes sont adressées à Nino Arangio par Google Workspace (messagerie Gmail et SMTP), qui envoie également un e-mail de confirmation au demandeur. Netlify héberge le site. Les prestataires techniques traitent les données nécessaires à leurs services, y compris les journaux techniques. Les données ne sont pas vendues. Toute transmission à un prestataire événementiel est limitée aux besoins convenus avec le client.</p>
      <h2>Transferts internationaux</h2>
      <p>Certains fournisseurs techniques sont établis hors de l’Espace économique européen : Netlify, Inc. (États-Unis), qui héberge le site et exécute les traitements du formulaire ; Google (Google Workspace pour la messagerie) ; Unsplash pour certaines images d’illustration. Ces transferts sont encadrés par la décision d’adéquation de la Commission européenne du 10 juillet 2023 (cadre de protection des données UE–États-Unis) lorsque le fournisseur y adhère, ou à défaut par des clauses contractuelles types. Les informations sur les garanties applicables peuvent être demandées à notre adresse de contact.</p>
      <h2>Conservation</h2>
      <p>Les demandes sans suite ont vocation à être supprimées au plus tard trois ans après le dernier échange. Les données contractuelles sont conservées selon les besoins d’exécution du contrat et de défense des droits. Les pièces comptables sont conservées dix ans lorsque cette obligation s’applique. Les journaux techniques sont conservés selon les nécessités de sécurité et les paramètres des prestataires.</p>
      <h2>Vos droits</h2>
      <p>Vous pouvez demander l’accès, la rectification, l’effacement ou la limitation du traitement de vos données et, selon la base légale, vous opposer au traitement ou demander la portabilité. Écrivez à <a :href="'mailto:' + site.email">{{ site.email }}</a>. Vous pouvez aussi définir des directives relatives au sort de vos données après votre décès. Vous pouvez également adresser une réclamation à la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.</p>
      <h2>Cookies et ressources externes</h2>
      <p>Un cookie de session est nécessaire à l’administration du site. Aucun cookie de mesure d’audience ni de publicité n’est utilisé. Les polices de caractères sont hébergées sur le site lui-même. Certaines images d’illustration (Unsplash) sont chargées depuis les serveurs de leur fournisseur, qui reçoit à cette occasion des informations techniques, notamment votre adresse IP. Les liens vers les réseaux sociaux et plateformes musicales ouvrent des services soumis à leurs propres politiques. Les traceurs non nécessaires, s’ils sont activés, doivent être soumis à votre choix préalable.</p>
      <p>Dernière mise à jour : 6 décembre 2026.</p>
    </div></section>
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
