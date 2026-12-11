<script setup lang="ts">
import { site } from '~/data/site'
useSeoMeta({ title: 'Conditions générales de prestation', robots: 'noindex, follow' })
const isTranslated = computed(() => langOf(useRoute().path) !== 'fr')
</script>
<template><div>
<UiPageHero eyebrow="Informations" title="Conditions générales de prestation" />
<section class="section"><div class="container legal"><p v-if="isTranslated" class="legal-note">Traduction fournie à titre informatif : seule la version française fait foi.</p>
<h2>1. Prestataire et objet</h2><p>{{ site.legal.name }}, entrepreneur individuel, SIRET {{ site.legal.siret }}, {{ site.legal.address }}. Contact : <a :href="'mailto:' + site.email">{{ site.email }}</a> — 06 84 75 99 78. Les conditions concernent les prestations DJ pour particuliers et professionnels ; les prestations complémentaires sont définies au devis.</p>
<h2>2. Devis et réservation</h2><p>La demande de contact ne vaut pas réservation. Le devis précise la date, le lieu, les horaires, les prestations, le prix total applicable et les frais éventuels. La réservation est confirmée après signature du devis et encaissement d’un acompte de 30 % du prix total, sauf modalités différentes convenues par écrit. Le solde de 70 % est payable à l’échéance indiquée au devis.</p>
<h2>3. Préparation et conditions techniques</h2><p>Les parties conviennent des horaires, de l’ambiance musicale et des moyens techniques nécessaires. Le client communique les contraintes du lieu, garantit les accès et les conditions de sécurité nécessaires. Les heures supplémentaires et prestations non prévues nécessitent un accord préalable sur leur prix.</p>
<h2>4. Annulation et report</h2><p>Le client informe le prestataire par écrit dès que possible. Un report fait l’objet d’un accord écrit et dépend des disponibilités. Hors droit légal de rétractation ou force majeure, les conséquences financières d’une annulation sont déterminées par le devis et les règles applicables, en tenant compte des frais effectivement engagés et du préjudice justifié, sans double indemnisation. Si le prestataire annule sans cause exonératoire, les sommes correspondant aux prestations non réalisées sont remboursées, sans préjudice des droits du client.</p>
<h2>5. Droit de rétractation</h2><p>Pour les consommateurs concluant un contrat à distance ou hors établissement, le droit de rétractation de quatorze jours s’applique sauf exception légale, notamment pour une prestation de loisirs à date déterminée relevant de l’article L221-28, 12°, du Code de la consommation. Le client est informé avant engagement de l’existence ou de l’absence de ce droit et, lorsqu’il s’applique, reçoit les modalités et le formulaire de rétractation. Les prestations autres que celles relevant de cette exception sont appréciées séparément.</p>
<h2>6. Force majeure et sécurité</h2><p>La force majeure est appréciée conformément à l’article 1218 du Code civil. Les parties se concertent pour un report lorsque possible ; en cas de résolution, les restitutions sont effectuées selon les règles légales. La prestation peut être interrompue si un danger immédiat le justifie.</p>
<h2>7. Droits musicaux et responsabilité</h2><p>Le devis précise la répartition des démarches et droits de diffusion musicale applicables. Les parties restent responsables de leurs obligations respectives. Aucune clause ne limite les droits impératifs du consommateur.</p>
<h2>8. Réclamations</h2><p>Les réclamations peuvent être transmises par écrit à <a :href="'mailto:' + site.email">{{ site.email }}</a>. En cas de litige non résolu par une réclamation écrite préalable, le consommateur peut recourir gratuitement au médiateur de la consommation dont relève le prestataire : CM2C — Centre de la Médiation de la Consommation de Conciliateurs de Justice, 49 rue de Ponthieu, 75008 Paris, <a href="https://www.cm2c.net" target="_blank" rel="noopener">www.cm2c.net</a>. Le médiateur peut être saisi en ligne sur son site ou par courrier, dans un délai d’un an à compter de la réclamation écrite. Les droits de recours devant les juridictions compétentes sont préservés.</p>
<h2>9. Données personnelles</h2><p>Les informations relatives au traitement des données figurent dans la <NuxtLink to="/politique-confidentialite">politique de confidentialité</NuxtLink>.</p>
</div></section></div></template>
<style scoped>
.legal-note{font-size:.85rem;font-style:italic;color:var(--muted);margin:0 0 24px}
.legal { max-width: 820px; color: var(--muted); }
.legal h2 { margin: 28px 0 10px; font-family: var(--font-display); font-style: italic; font-weight: 400; font-size: 1.3rem; color: var(--cream); }
.legal h2:first-child { margin-top: 0; }
.legal p { margin: 0 0 12px; }
.legal a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }
</style>
