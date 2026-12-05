<template>
  <section id="presentation" class="about section" aria-labelledby="about-title">
    <div class="container about__inner">
      <span class="eyebrow">Derrière les platines</span>
      <h2 id="about-title" class="display title-lg">La musique comme langage universel.</h2>
      <p class="lead">Une grande culture musicale, une sensibilité artistique et cette capacité à ressentir l’énergie d’un public. Nino partage bien plus que des morceaux : des moments, des émotions et le plaisir d’être ensemble.</p>
      <NuxtLink to="/presentation" class="btn about__link">Découvrir Nino <UiArrowIcon/></NuxtLink>
    </div>
  </section>
</template>
<style scoped>
.about{position:relative;isolation:isolate;overflow:hidden;background:#090909;border-block:1px solid var(--line);padding-block:clamp(44px,7vw,96px);text-align:center}.about::before,.about::after{content:'';position:absolute;z-index:-1;pointer-events:none;border:1px solid #dbb87e38;border-radius:50%;width:clamp(260px,42vw,650px);aspect-ratio:1}.about::before{left:-24vw;top:-14vw}.about::after{right:-24vw;bottom:-15vw}.about__inner{display:grid;justify-items:center;gap:18px}.about h2{margin:0;color:var(--cream);font-size:clamp(1.8rem,4vw,3.2rem);line-height:1.15}.about .lead{max-width:65ch;margin:0;color:var(--muted);line-height:1.8}.about__link{margin-top:8px;border-color:var(--gold);color:var(--gold);white-space:normal;text-align:center}@media(max-width:760px){.about__inner{gap:14px}.about::before{left:-180px;top:-150px}.about::after{right:-190px;bottom:-140px}}
</style>
