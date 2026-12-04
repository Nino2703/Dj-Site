<script setup lang="ts">
import { photos, promises, site } from '~/data/site'
</script>

<template>
  <section id="presentation" class="about section theme-light" aria-labelledby="about-title">
    <div class="about__inner container">
      <div v-reveal class="about__media">
        <UiPhoto
          :src="photos.portrait.src"
          :alt="photos.portrait.alt"
          sizes="(max-width: 760px) 90vw, 420px"
          :widths="[480, 840, 1200]"
          class="about__img"
        />
      </div>

      <div class="about__text">
        <span v-reveal class="eyebrow">À propos</span>
        <h2 id="about-title" v-reveal="100" class="display title-lg">
          Des racines italiennes,<br>une passion pour la musique
        </h2>
        <p v-reveal="200" class="lead">Né en Italie, NINO ARANGIO débute ses premiers mix dans les années 90 à travers des soirées privées avant de se faire rapidement remarquer pour son énergie et sa capacité à créer des moments uniques.</p>
        <p v-reveal="250" class="lead">Entre house, afro et techno, son univers musical mélange rythmes chaleureux, émotion et ambiance festive, avec une seule mission : réunir les gens autour d’une vibe positive et inoubliable. Inspiré par la culture club européenne et les sonorités internationales, il se produit au fil des années dans des discothèques, bars d’ambiance, festivals, beach bars et événements privés à travers l’Europe.</p>
        <p v-reveal="280" class="lead">Reconnu aujourd’hui pour son style authentique, sa proximité avec le public et ses propres productions, NINO ARANGIO transforme chaque set en un véritable moment de partage, de retrouvailles et de célébration.</p>
        <div v-reveal="300" class="about__sign">
          <hr class="rule">
          <span class="signature">{{ site.signature }}</span>
        </div>
      </div>

      <aside v-reveal="200" class="about__promise" aria-label="L'expérience">
        <span class="eyebrow">L'expérience {{ site.name }}</span>
        <ul>
          <li v-for="item in promises" :key="item">
            <span class="about__mark" aria-hidden="true">//</span>
            {{ item }}
          </li>
        </ul>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.about__inner {
  display: grid;
  grid-template-columns: minmax(240px, 340px) minmax(0, 1fr);
  gap: clamp(22px, 3.5vw, 44px);
  align-items: center;
}

.about__media {
  position: relative;
}

.about__img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}

.about__text {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.about__text .lead {
  margin: 0;
}

@media (min-width: 1200px) {
  .about__text .lead { max-width: 100%; }
}

.about__sign {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 6px;
}

.about__sign .signature { font-size: .95rem; font-weight: 500; letter-spacing: .06em; }

.about__promise {
  grid-column: 1 / -1;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.about__promise ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.about__promise li {
  display: flex;
  gap: 16px;
  font-size: 0.72rem;
  font-weight: 400;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--cream);
}

.about__mark {
  font-family: var(--font-display);
  font-style: italic;
  letter-spacing: -0.08em;
  color: var(--gold);
}

@media (max-width: 1080px) {
  .about__inner {
    grid-template-columns: minmax(200px, 300px) minmax(0, 1fr);
  }

  .about__promise {
    grid-column: 1 / -1;
    border-left: 0;
    border-top: 1px solid var(--line);
    padding: 18px 0 0;
  }
}

@media (max-width: 760px) {
  .about__inner {
    grid-template-columns: 1fr;
  }

  .about__media {
    max-width: 380px;
  }
}
@media(min-width:761px){.about__promise ul{flex-direction:row;flex-wrap:wrap;gap:12px 24px}}
@media(max-width:760px){.about__media{max-width:280px;margin-inline:auto;width:100%}.about__text .lead{font-size:1.06rem}}
.about__img { filter: grayscale(1) sepia(.17) contrast(1.09) brightness(.87); }
.about__media { isolation: isolate; }
.about__media::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(90deg, rgba(0,0,0,.32), transparent 58%), linear-gradient(0deg, rgba(0,0,0,.55), transparent 44%);
}
</style>
