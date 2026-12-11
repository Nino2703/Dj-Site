<script setup lang="ts">
import { photos } from '~/data/site'
const route = useRoute()
const headline = computed(() => ({ '/presentation': 'Rencontrons-nous autour de votre projet.', '/prestations': 'Une date à préparer ?', '/experience': 'Et si la prochaine rencontre était la vôtre ?', '/mixes': 'Retrouvez Nino derrière les platines.' } as Record<string,string>)[stripLang(route.path)] || 'Créons ensemble un événement à votre image.')
</script>

<template>
  <section class="cta" aria-labelledby="cta-title">
    <UiPhoto :src="photos.stage.src" alt="" class="cta__bg" />
    <div class="cta__veil" aria-hidden="true" />
    <svg class="cta__arc" viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <path d="M400 10 C 180 40, 40 180, 10 400" stroke="currentColor" stroke-width="1" />
    </svg>

    <div class="cta__content container">
      <span v-reveal class="eyebrow">Disponibilités &amp; réservations</span>
      <h2 id="cta-title" v-reveal="100" class="display title-lg">
        {{ headline }}
      </h2>
      <NuxtLink v-reveal="200" to="/reserver" class="btn btn--solid">
        Contacter Nino
        <UiArrowIcon />
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.cta {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding-block: clamp(44px, 6vw, 84px);
  text-align: center;
}

.cta__bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: var(--photo-filter);
  z-index: -2;
}

.cta__veil {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(ellipse 70% 80% at 50% 50%, rgba(42, 29, 21, 0.55), rgba(14, 11, 9, 0.9)),
    linear-gradient(180deg, transparent 75%, var(--bg) 100%);
}

.cta__arc {
  position: absolute;
  right: 0;
  bottom: 0;
  width: min(36vw, 420px);
  color: var(--gold);
  opacity: 0.5;
  z-index: -1;
}

.cta__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}
</style>
