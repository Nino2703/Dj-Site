<script setup lang="ts">
import { Instagram, Mail, MapPin, Phone } from 'lucide-vue-next'
import { eventTypes, site } from '~/data/site'
import { eventsOnDate, bookingStatus } from '~/data/agenda'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-vue-next'

useSeoMeta({
  title: 'Contacter — Réserver un DJ set',
  description: `Réservez ${site.name} pour votre club, votre soirée ou votre événement privé : indiquez votre date, votre lieu et vos envies, je vous réponds rapidement.`
})

const {data:studio}=await useStudioContent()
const route = useRoute()
const initialType = computed(() => {
  switch (route.query.prestation) {
    case 'etablissement': return 'Club / discothèque'
    case 'professionnel': return "Événement d'entreprise"
    case 'prive': return 'Soirée privée'
    default: return eventTypes[0]
  }
})

const dateKey = (d:Date) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const today = dateKey(new Date())
const month = ref(new Date(new Date().getFullYear(),new Date().getMonth(),1))
const monthTitle = computed(()=>new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(month.value))
const days = computed(()=>{
  const y=month.value.getFullYear(),m=month.value.getMonth()
  const offset=(new Date(y,m,1).getDay()+6)%7
  return [...Array.from({length:offset},()=>null),...Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>dateKey(new Date(y,m,i+1)))]
})
const dateStatus = (date:string) => bookingStatus(date,today,studio.value?.events,studio.value?.dates)
function changeMonth(delta:number){month.value=new Date(month.value.getFullYear(),month.value.getMonth()+delta,1)}
const canPrevious=computed(()=>dateKey(month.value).slice(0,7)>today.slice(0,7))
const dayLabel=(d:string)=>new Intl.DateTimeFormat('fr-FR',{dateStyle:'full'}).format(new Date(d+'T12:00:00'))
const statusLabel=(d:string)=>({past:'Passé',booked:'Événement programmé',available:'Disponible',unavailable:'Non disponible',pending:'En attente',unknown:'À confirmer'}[dateStatus(d)])


const form = reactive({
  name: '',
  email: '',
  phone: '',
  eventType: initialType.value,
  date: typeof route.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(route.query.date) && !['past','unavailable','pending','booked'].includes(dateStatus(route.query.date)) ? route.query.date : '',
  place: '',
  soundLighting: false,
  findVenue: false,
  findVendors: false,
  message: '',
  consent: false,
  website: '' // anti-spam (champ caché)
})

const eventDay = ref('')
const dayEvents = computed(()=>eventsOnDate(eventDay.value,studio.value?.events))
function selectDay(date:string){
  const state=dateStatus(date)
  if(state==='booked'){eventDay.value=date;return}
  if(['past','unavailable','pending'].includes(state))return
  eventDay.value='';form.date=date
}
watch(initialType, value => { if (value) form.eventType = value })

const status = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
const errorMessage = ref('')

const submit = async () => {
  if (status.value === 'sending') return
  if (!form.date || ['past','unavailable','pending','booked'].includes(dateStatus(form.date))) { status.value='error'; errorMessage.value='Veuillez choisir une autre date.'; return }
  status.value = 'sending'
  errorMessage.value = ''
  try {
    await $fetch('/api/contact', { method: 'POST', body: { ...form } })
    status.value = 'sent'
  } catch (err: unknown) {
    const e = err as { data?: { statusMessage?: string, message?: string } }
    errorMessage.value = e.data?.message || e.data?.statusMessage ||'Une erreur est survenue. Réessayez ou contactez-moi sur Instagram.'
    status.value = 'error'
  }
}
</script>

<template>
  <div>
    <UiPageHero
      eyebrow="Réservations & collaborations"
      image="contact"
      title="Contacter"
      intro="Une demande de devis, une disponibilité ou une question ? Contactez Nino directement."
    />

    <section class="section contact">
      <div class="contact__inner container">
        <aside class="contact__info"><div class="contact-process"><span class="eyebrow">Construisons votre événement</span><h2 class="display title-lg">De votre projet au jour J.</h2><ol><li><span>01</span><div><h3>Prise de contact</h3><p>Indiquez la date, le type d’événement et les premières informations utiles via le formulaire.</p></div></li><li><span>02</span><div><h3>Un échange pour définir vos attentes</h3><p>Nino vous contacte pour échanger sur votre projet, vos préférences musicales, le déroulement et les besoins techniques. Une visite du lieu peut être prévue si nécessaire.</p></div></li><li><span>03</span><div><h3>Devis & confirmation</h3><p>Vous recevez une proposition adaptée. La réservation est confirmée à la signature du devis et au versement de l’acompte.</p></div></li><li><span>04</span><div><h3>Préparation & coordination</h3><p>Les horaires, les temps forts et les derniers détails techniques sont définis ensemble pour que tout soit prêt le jour J.</p></div></li></ol><a class="contact-mail" href="mailto:contact@ninoarangio.com"><Mail :size="18"/> contact@ninoarangio.com</a></div></aside>

        <div id="reservation" class="contact__form-wrap">
          <div v-if="status === 'sent'" class="contact__success" role="status">
            <span class="eyebrow">Demande envoyée</span>
            <h2 class="display title-md">Merci pour votre demande.</h2>
            <p class="lead">Je reviens vers vous très prochainement pour échanger sur votre événement.</p>
            <p>Cette demande ne vaut pas réservation : la date est confirmée à la signature du devis et au versement de l’acompte.</p>
            <NuxtLink to="/" class="btn">Retour à l'accueil<UiArrowIcon /></NuxtLink>
          </div>

          <form v-else class="form" @submit.prevent="submit">
            <div class="form__intro"><span class="eyebrow">Votre événement</span><h2 class="display title-md">Présentez votre projet.</h2><p>Les champs marqués d’un astérisque sont obligatoires.</p></div>
            <div class="form__grid">
              <div class="field">
                <label for="name">Nom & prénom *</label>
                <input id="name" v-model.trim="form.name" type="text" autocomplete="name" required>
              </div>
              <div class="field">
                <label for="email">E-mail *</label>
                <input id="email" v-model.trim="form.email" type="email" autocomplete="email" required>
              </div>
              <div class="field">
                <label for="phone">Téléphone</label>
                <input id="phone" v-model.trim="form.phone" type="tel" autocomplete="tel">
              </div>
              <div class="field">
                <label for="eventType">Type d'événement *</label>
                <select id="eventType" v-model="form.eventType" required>
                  <option v-for="type in eventTypes" :key="type" :value="type">{{ type }}</option>
                </select>
              </div>
              <div class="field">
                <label for="date">Date de l'événement *</label>
                <input id="date" v-model="form.date" type="date" :min="today" required>
              </div>
              <div class="field field--full">
                <label for="place">Lieu de réception</label>
                <input id="place" v-model.trim="form.place" type="text" placeholder="Club, ville, lieu privé…">
              </div>
              <fieldset class="field--full needs"><legend>Vos besoins complémentaires</legend><label><input v-model="form.soundLighting" type="checkbox"> Sonorisation &amp; éclairage</label><label><input v-model="form.findVenue" type="checkbox"> Recherche d’un lieu</label><label class="vendor-need"><input v-model="form.findVendors" type="checkbox"><span>Recherche de prestataires<small>Organisation, décoration, traiteur, artistes, communication, visuels, billetterie…</small></span></label></fieldset><div class="field field--full"><label for="message">Informations complémentaires (facultatif)</label>
                <textarea id="message" v-model.trim="form.message" placeholder="Ambiance souhaitée, styles musicaux, moments clés…" />
              </div>
            </div>

            <div class="form__hp" aria-hidden="true">
              <label for="website">Ne pas remplir</label>
              <input id="website" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
            </div>

            <label class="form__consent">
              <input v-model="form.consent" type="checkbox" required>
              <span>
                Je reconnais avoir été informé du traitement de mes données pour répondre à ma demande de devis.
                <NuxtLink to="/politique-confidentialite">En savoir plus</NuxtLink>
              </span>
            </label>

            <p v-if="status === 'error'" class="form__error" role="alert">{{ errorMessage }}</p>

            <button type="submit" class="btn btn--solid form__submit" :disabled="status === 'sending'">
              {{ status === 'sending' ? 'Envoi en cours…' : 'Envoyer ma demande' }}
              <UiArrowIcon />
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.contact__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(48px, 7vw, 110px);
}

.contact__info {
  display: flex;
  flex-direction: column;
  gap: 56px;
}

.contact__block {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact__block .eyebrow {
  margin-bottom: 6px;
}

.contact__line {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  color: var(--text);
  transition: color 0.3s;
  word-break: break-word;
}

.contact__line svg {
  color: var(--gold);
  flex-shrink: 0;
}

a.contact__line:hover {
  color: var(--gold-light);
}

.contact__quote {
  padding-top: 40px;
  border-top: 1px solid var(--line-soft);
}

.contact__quote .display {
  font-size: 1.35rem;
  line-height: 1.25;
}

.contact__form-wrap {
  min-width: 0;
  padding: clamp(20px, 4vw, 48px);
  background: #151515;
  border: 1px solid var(--line-soft);
}
.form__intro { display: grid; gap: 12px; }
.form__intro p { margin: 0; color: var(--muted); font-size: .9rem; }
.form__error { color: #963b2c; }
.form {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px 40px;
}

.field--full {
  grid-column: 1 / -1;
}

.form__hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.form__consent {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  font-size: 0.88rem;
  color: var(--muted);
  cursor: pointer;
}

.form__consent input {
  margin-top: 4px;
  width: 16px;
  height: 16px;
  accent-color: var(--gold);
  flex-shrink: 0;
}

.form__consent a {
  color: var(--gold);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.form__error {
  margin: 0;
  color: #963b2c;
  font-size: 0.92rem;
}

.form__submit {
  align-self: flex-start;
}

.form__submit:disabled {
  opacity: 0.6;
  cursor: wait;
}

.contact__success {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 22px;
  padding: clamp(32px, 5vw, 56px);
  border: 1px solid var(--line);
}

.contact__success .lead {
  margin: 0;
}

.contact__success p:not(.lead) {
  margin: 0;
  color: var(--muted);
  font-size: .9rem;
}

@media (max-width: 900px) {
  .contact__inner {
    grid-template-columns: 1fr;
  }

  .contact__info { order: 0; }
}

@media (max-width: 560px) {
  .contact__form-wrap { padding: 24px 18px; }
  .form__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }
  .field { min-width: 0; }
  .field input, .field select, .field textarea { min-width: 0; min-height: 44px; }
  .form__submit { padding-inline: 14px; letter-spacing: .15em; }
  .contact__info { gap: 32px; }

  .form__submit {
    align-self: stretch;
  }
}

.contact { padding-block:clamp(40px,6vw,88px); }
.contact__inner { gap:clamp(24px,4vw,60px); align-items:start; }
.calendar{border:1px solid var(--line);background:#151515;padding:clamp(16px,3vw,32px);display:grid;gap:18px;min-width:0}
.calendar__header{display:flex;justify-content:space-between;align-items:center;gap:8px;text-transform:capitalize}
.calendar__header button{width:44px;height:44px;border:1px solid var(--line);background:none;display:grid;place-items:center;color:var(--gold)}
.calendar button:disabled{cursor:not-allowed;opacity:.45}
.calendar__grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.weekday{text-align:center;font-size:.7rem;color:var(--muted)}
.calendar__grid button{min-width:0;min-height:40px;aspect-ratio:1;border:1px solid var(--line);background:transparent;color:#fff;font-size:.85rem;padding:0}
.calendar__grid button.available,.calendar__legend i.available{background:#dbb87e;color:#000}
.calendar__grid button.unavailable,.calendar__legend i.unavailable{background:#393939;text-decoration:line-through}
.calendar__grid button.pending,.calendar__legend i.pending{border:1px dashed #dbb87e}
.calendar__grid button.unknown,.calendar__legend i.unknown{border:1px solid #888}
.calendar__grid button.selected{outline:2px solid #dbb87e;outline-offset:1px;background:#dbb87e;color:#000}
.calendar__legend{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:.75rem;color:var(--muted)}
.calendar__legend span{display:flex;align-items:center;gap:6px}
.calendar__legend i{display:block;width:14px;height:14px}
.calendar__note{display:flex;align-items:flex-start;gap:8px;font-size:.8rem;color:var(--muted);margin:0}
.calendar__note svg{flex-shrink:0;color:var(--gold)}
.calendar__back{color:var(--gold);font-size:.85rem}
.form__error{color:#f0b5a5}
@media(max-width:420px){.calendar{padding:12px}.calendar__grid button{min-height:36px}.calendar__grid{gap:3px}}

.contact{padding-block:clamp(24px,4vw,48px)}.contact__inner{gap:clamp(20px,3vw,40px)}.calendar,.contact__form-wrap{background:#0b0b0b;padding:clamp(16px,2.5vw,28px)}.calendar{gap:12px}.calendar h2,.form__intro h2{font-size:1.35rem;font-weight:500}.calendar__grid button{aspect-ratio:auto;min-height:40px}.form{gap:22px}.form__grid{gap:20px 24px}.field label{letter-spacing:.08em}.form__submit{min-height:44px;padding:10px 16px}.calendar__note{font-size:.75rem}@media(max-width:420px){.calendar{padding:12px}.calendar__grid button{min-height:36px}}

.calendar__grid button.booked,.calendar__legend i.booked{background:#dbb87e;color:#000;border:1px solid #dbb87e}
.calendar__grid button.booked{opacity:1;position:relative;font-weight:600}
.booked-dot{display:block;width:4px;height:4px;border-radius:50%;background:#000;position:absolute;bottom:4px;left:calc(50% - 2px)}
.calendar__grid button.available,.calendar__legend i.available{background:#20392e;border:1px solid #739a83;color:#fff}
.calendar__grid button.selected{outline:2px solid #dbb87e;outline-offset:1px;background:#dbb87e;color:#000}

.calendar__grid button.booked:hover,.calendar__grid button.booked[aria-pressed=true]{outline:2px solid #fff;outline-offset:1px}
.calendar-events{display:grid;gap:12px;border-top:1px solid var(--line);padding-top:12px}
.calendar-events__head{display:flex;justify-content:space-between;align-items:center;font-size:.85rem}
.calendar-events__head button{min-width:44px;min-height:44px;border:0;background:none;color:var(--gold);font-size:1.3rem}
.calendar-event{display:flex;align-items:center;gap:12px;padding:8px 0}
.calendar-event__image{width:72px;aspect-ratio:4/3;object-fit:cover;filter:grayscale(1)}
.calendar-event>div{display:grid;gap:3px;min-width:0;font-size:.85rem}
.calendar-event small{color:var(--muted)}
.calendar-event a{display:inline-flex;align-items:center;gap:4px;color:var(--gold);min-height:32px}
/* Contact : hiérarchie, respiration et adaptation aux écrans */
.contact{padding-block:clamp(32px,5vw,76px)}.contact__inner{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(24px,4vw,64px)}.calendar,.contact__form-wrap{background:#0c0c0c;border:1px solid var(--line);padding:clamp(20px,3vw,40px)}.calendar{gap:18px}.calendar h2,.form__intro h2{font-size:clamp(1.45rem,2.4vw,2rem);line-height:1.2;font-weight:400;color:var(--gold);margin:0}.form__intro{padding-bottom:20px;border-bottom:1px solid var(--line)}.form{gap:28px}.form__grid{gap:22px 24px}.field input,.field select,.field textarea{min-height:48px;max-width:100%}.field textarea{min-height:120px}.form__submit{background:var(--gold);color:#000;min-height:50px;padding-inline:24px}.calendar__grid button{border-radius:3px}.calendar__back{display:inline-flex;min-height:44px;align-items:center}.calendar__note{line-height:1.55}@media(max-width:900px){.contact__inner{grid-template-columns:minmax(0,1fr)}}@media(max-width:560px){.calendar,.contact__form-wrap{padding:16px}.form__grid{gap:18px}.form__submit{width:100%}.calendar__grid button{min-height:36px}}
.contact-process{display:grid;gap:20px;min-width:0}.contact-process h2{margin:0;line-height:1.2}.contact-process ol{list-style:none;margin:0;padding:0}.contact-process li{display:grid;grid-template-columns:48px minmax(0,1fr);gap:14px;padding:22px 0;border-top:1px solid var(--line)}.contact-process li>span{color:var(--gold);font-size:1.55rem;font-family:var(--font-display)}.contact-process h3{margin:0 0 6px;font-size:1rem;color:var(--cream)}.contact-process p{margin:0;color:var(--muted);line-height:1.6}.contact-mail{display:flex;align-items:center;gap:10px;min-height:44px;color:var(--gold);overflow-wrap:anywhere}.needs{border:0;border-top:1px solid var(--line);padding:16px 0 0;margin:0;min-width:0;display:grid;gap:10px}.needs legend{color:var(--gold);padding-right:12px}.needs label{display:flex;align-items:center;gap:10px;min-height:44px;color:var(--cream);font-size:.9rem}.needs input{width:18px;height:18px;accent-color:var(--gold);flex-shrink:0}
.needs .vendor-need{align-items:flex-start}.needs .vendor-need input{margin-top:4px}.vendor-need small{display:block;color:var(--muted);font-size:.8rem;line-height:1.5;margin-top:4px;font-weight:400}
</style>


