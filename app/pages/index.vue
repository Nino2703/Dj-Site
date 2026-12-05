<script setup lang="ts">
import { site } from '~/data/site'

useSeoMeta({
  title: 'DJ & producteur à Nantes, en France et en Europe',
  description: site.description,
  ogTitle: `${site.name} | DJ & producteur à Nantes, en France et en Europe`,
  ogDescription: site.description
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: site.name,
        description: site.description,
        url: site.url,
        jobTitle: 'DJ et producteur de musique',
        sameAs: [site.instagram, site.mixcloud, site.youtube, site.appleMusic, site.soundcloud]
      })
    }
  ]
})
</script>

<template>
  <div>
    <HomeHeroSection />
    <HomeAboutSection />
    <HomeExperienceSection :show-process="false" />
    <HomeJournalSection />
    <HomeMixesSection />
    <HomeFaqSection />
    <HomeCtaSection />
  </div>
</template>
