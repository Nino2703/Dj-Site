<script setup lang="ts">
import { CalendarDays, ChevronRight, X, MapPin, Clock, Navigation, Share2, Copy, MessageCircle, Mail, ExternalLink } from 'lucide-vue-next'
import type { AgendaEvent } from '~/data/agenda'
const {data:studio}=await useStudioContent()
const agendaEvents=computed(()=>studio.value?.events||[])
useSeoMeta({ title: 'Agenda & Booking', description: 'Retrouvez les prochaines dates de NINO ARANGIO et réservez un DJ set.' })
const route = useRoute()
const requestUrl = useRequestURL()
const sharedEvent = computed(() => agendaEvents.value.find(e => e.id === route.query.event && e.visibility === 'public'))
const eventUrl = (e: AgendaEvent) => new URL('/agenda?event='+encodeURIComponent(e.id), requestUrl.origin).href
const photoIds: Record<string,string> = {
 'sainte-barbe-les-touches-2026':'photo-1470225620780-dba8ba36b745', 'event-2026-12-12':'photo-1581417478175-a9ef18f210c2',
 'event-2026-12-17':'/images/b4-1.jpg', 'event-2027-01-15':'/images/b4-2.jpg', 'event-2027-01-23':'/images/b4-3.jpg', 'event-2027-01-29':'/images/b4-4.jpg',
 'event-2027-01-30':'photo-1768508949307-044ec3c1836a', 'event-2027-02-06':'photo-1571266028243-d220c6a7edbf',
 'event-2027-05-08':'photo-1788156417100-7b82cc248d3c', 'event-2027-05-22':'photo-1648154164366-d067faecdc51', 'event-2027-07-17':'photo-1706742896803-4f6ffb07db1c', 'event-2027-09-25':'photo-1704455308461-1e18a7e11d28'
}
const stock = (id:string) => id.startsWith('/') ? id : 'https://images.unsplash.com/'+id
const photoSource = (e:AgendaEvent) => photoIds[e.id] ? stock(photoIds[e.id]!) : e.image || stock(e.visibility==='private' && /mariage/i.test(e.title) ? 'photo-1648154164366-d067faecdc51' : 'photo-1470225620780-dba8ba36b745')
const resizePhoto = (src:string,w:number,h:number) => src.startsWith('https://images.unsplash.com/') ? src.split('?')[0]+'?w='+w+'&h='+h+'&fit=crop&auto=format&q=85' : src
const thumb = (e:AgendaEvent) => resizePhoto(photoSource(e),320,240)
const eventImage = (e:AgendaEvent) => new URL(resizePhoto(photoSource(e),1200,630),requestUrl.origin).href
const shareDialog = ref<HTMLDialogElement|null>(null)
const shareTrigger = ref<HTMLButtonElement|null>(null)
const shareItem = ref<AgendaEvent|null>(null)
const shareFeedback = ref('')
const upcoming = computed(() => agendaEvents.value.filter(e => Date.parse(e.end) >= Date.now()).sort((a,b) => Date.parse(a.start)-Date.parse(b.start)))
const selected = ref<AgendaEvent | null>(null)
const panel = ref<HTMLElement | null>(null)
const lastButton = ref<HTMLElement | null>(null)
const notice = ref('')
const safeDate = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { timeZone:'Europe/Paris', ...options }).format(new Date(date))
const compact = (date:string) => new Date(date).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/, 'Z')
const location = (e:AgendaEvent) => [e.venue,e.address,e.city].filter(Boolean).join(', ')
const hasUnconfirmedHours = (e:AgendaEvent) => /Horaire (de fin )?à confirmer\./.test(e.description || '')
const timeLabel = (e:AgendaEvent) => (e.description || '').includes('Horaire à confirmer.') ? 'Horaire à confirmer' : (e.description || '').includes('Horaire de fin à confirmer.') ? 'À partir de '+safeDate(e.start,{timeStyle:'short'}) : safeDate(e.start,{timeStyle:'short'})+' – '+safeDate(e.end,{timeStyle:'short'})+(e.start.slice(0,10)!==e.end.slice(0,10)?' (le lendemain)':'')
const isB4 = (e:AgendaEvent) => /B4 Sauna Club/i.test(e.venue || e.title)
const isBarbe = (e:AgendaEvent) => /Sainte-Barbe/i.test(e.title)
const accessLabel = (e:AgendaEvent) => isB4(e) ? 'Adult only · Public' : isBarbe(e) ? '' : e.preview ? 'Accès à confirmer' : 'Public'
const eventDescription = (e:AgendaEvent) => isBarbe(e) && e.id==='sainte-barbe-les-touches-2026' ? 'DJ set à l’occasion de la Sainte-Barbe.' : e.description
const shareText = (e:AgendaEvent) => [e.title+' — NINO ARANGIO',safeDate(e.start,{dateStyle:'full'}),timeLabel(e),location(e),eventDescription(e)||'DJ set — NINO ARANGIO'].join('\n')
useSeoMeta({
  ogTitle: () => sharedEvent.value ? sharedEvent.value.title+' | NINO ARANGIO' : 'Agenda | NINO ARANGIO',
  ogDescription: () => sharedEvent.value ? shareText(sharedEvent.value).replace(/\n/g,' · ') : 'Retrouvez les prochaines dates de NINO ARANGIO.',
  ogImage: () => sharedEvent.value ? eventImage(sharedEvent.value) : new URL('/og-image.jpg',requestUrl.origin).href,
  ogImageAlt: () => sharedEvent.value ? 'Illustration de '+sharedEvent.value.title : 'NINO ARANGIO',
  ogUrl: () => sharedEvent.value ? eventUrl(sharedEvent.value) : new URL('/agenda',requestUrl.origin).href,
  twitterCard: 'summary_large_image',
  twitterTitle: () => sharedEvent.value ? sharedEvent.value.title+' | NINO ARANGIO' : 'Agenda | NINO ARANGIO',
  twitterDescription: () => sharedEvent.value ? shareText(sharedEvent.value).replace(/\n/g,' · ') : 'Les prochaines dates de NINO ARANGIO.',
  twitterImage: () => sharedEvent.value ? eventImage(sharedEvent.value) : new URL('/og-image.jpg',requestUrl.origin).href
})
const maps = (e:AgendaEvent) => 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(location(e))
const waze = (e:AgendaEvent) => 'https://www.waze.com/ul?q='+encodeURIComponent(location(e))+'&navigate=yes'
const apple = (e:AgendaEvent) => 'https://maps.apple.com/?daddr='+encodeURIComponent(location(e))
const googleCalendar = (e:AgendaEvent) => 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:e.title,dates:compact(e.start)+'/'+compact(e.end),location:location(e),details:e.description||'DJ set — NINO ARANGIO'}).toString()
const escapeIcs = (s:string) => s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')
function downloadCalendar(e:AgendaEvent) {
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NINO ARANGIO//Agenda//FR','BEGIN:VEVENT','UID:'+escapeIcs(e.id)+'@nino-arangio','DTSTAMP:'+compact(new Date().toISOString()),'DTSTART:'+compact(e.start),'DTEND:'+compact(e.end),'SUMMARY:'+escapeIcs(e.title),'LOCATION:'+escapeIcs(location(e)),'DESCRIPTION:'+escapeIcs(e.description||'DJ set — NINO ARANGIO'),'END:VEVENT','END:VCALENDAR']
  const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}))
  const a=document.createElement('a'); a.href=url; a.download='nino-arangio.ics'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
}
async function openEvent(e:AgendaEvent,event?:Event) {
  lastButton.value=event?.currentTarget as HTMLElement || null
  selected.value=e; notice.value=''
  await nextTick(); panel.value?.focus()
  if(window.matchMedia('(max-width: 900px)').matches) panel.value?.scrollIntoView({block:'start'})
}
async function closeEvent() { selected.value=null; notice.value=''; await nextTick(); lastButton.value?.focus() }
async function share(e:AgendaEvent) {
  if(e.visibility !== 'public') return
  shareItem.value=e; shareFeedback.value=''
  await nextTick(); shareDialog.value?.showModal()
}
function closeShare(){shareDialog.value?.close()}
async function copyShare(e:AgendaEvent) {
  try { await navigator.clipboard.writeText(shareText(e)+'\n'+eventUrl(e)); shareFeedback.value='Informations et lien copiés.' } catch { shareFeedback.value='Copiez le lien ci-dessous manuellement.' }
}
async function nativeShare(e:AgendaEvent) {
  const data={title:e.title+' — NINO ARANGIO',text:shareText(e),url:eventUrl(e)}
  try { if(navigator.share) await navigator.share(data); else await copyShare(e) } catch(err) { if((err as Error).name!=='AbortError') shareFeedback.value='Partage indisponible. Utilisez les autres options.' }
}
onMounted(()=>{const e=upcoming.value.find(e=>e.id===route.query.event && e.visibility==='public'); if(e) void openEvent(e)})
const references: {name:string;logo?:string;dark?:boolean;keyWhite?:boolean;whiteDark?:boolean}[] = [
  {
    "name": "B4 Sauna Club", "logo": "https://static.wixstatic.com/media/12abf6_4d0eeb652e654eeb8cc80356e87b9a9d~mv2.png"
  },
  {
    "name": "Dockside", "logo": "https://www.dock-side.fr/images/2025/07/16/logo-rs-blanc.png"
  },
  {
    "name": "Les Nantais", "logo": "/images/nantais.svg"
  },
  {
    "name": "Le Récif · Pornichet", "logo": "/images/recif.svg"
  },
  {
    "name": "Praja · Gallipoli", "keyWhite": true,
    "logo": "https://images.xceed.me/clubs/logos/praja-gallipoli-club-gallipoli-xceed-logo-a4e9.jpg?ar=1%3A1&fm=auto&h=1920&q=90&w=1920"
  },
  {
    "name": "Pura Vita Beach Resort · Pachino", "logo": "https://puravitabeachresort.com/media/2023/05/new_white.svg"
  },
  {
    "name": "L’Éros · Cap d’Agde", "logo": "/images/eros.svg", "whiteDark": true
  },
  {
    "name": "La Fraterne", "logo": "https://www.lafraterne.fr/wp-content/uploads/Fraterne-neg1-300x110.png", "whiteDark": true
  },
  {
    "name": "Le Graslin de Folie",
    "logo": "https://graslindefolie.fr/wp-content/uploads/2023/03/le-graslin-de-folie-bar-pub-nantes-logo-blanc.png",
    "dark": true
  },
  {
    "name": "Atlantic Beach · La Baule", "logo": "https://static.wixstatic.com/media/def432_ce749f6bc8f9429cac2419e087c1b55b~mv2.png"
  },
  {
    "name": "Le Corneille", "logo": "/images/corneille.svg"
  },
  {
    "name": "Le Bagadou", "logo": "/images/bagadou-hd.svg"
  },
  {
    "name": "Máximo Club", "logo": "/images/maximo-hd-v3.svg"
  },
  {
    "name": "Ruin Bar",
    "logo": "https://ruinbarbouffay.fr/wp-content/uploads/2022/03/cropped-logo-R-04-1024x504.png"
  },
  {
    "name": "La Ribouldingue", "logo": "/images/ribouldingue.svg"
  },
  {"name":"Restaurant Lucciola · Nantes","logo":"https://lucciola-trattoria.com/wp-content/uploads/2023/09/LUCCIOLA_LUCIOLE_BLANC_PNG.png"},
  {"name":"Giorgio Ristorante · Nantes","logo":"https://giorgio-restaurant-nantes.fr/wp-content/uploads/2020/06/logo-giorgio-ristorante@4x-300x300.png"},
  {"name":"Bateaux Nantais · Nantes","logo":"https://bateaux-nantais.fr/assets/front/images/logo-bateaux-nantais-carre.png"},
  {
    "name": "Hyundai Saint-Nazaire",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/4/44/Hyundai_Motor_Company_logo.svg"
  },
  {
    "name": "Pride de Nantes · Char B4 Sauna Club", "logo": "https://app.assoconnect.com/services/storage?id=4839355&type=picture&secret=nHvrrFDb8cZNkrHMIsMANGDncqu1rVXbJyPp8DW4&timestamp=1776707686", "keyWhite": true, "whiteDark": true
  },
  {
    "name": "Lido San Lorenzo · Noto", "logo": "https://www.lidosanlorenzo.it/wp-content/uploads/2025/04/logo@white.png"
  },
  {
    "name": "Les Krapados", "logo": "/images/krapados-original.png"
  }
]
const failedLogos = ref<Record<string, boolean>>({})
const referencesPaused = ref(false)
const thumbErrors = ref<Record<string,boolean>>({})
const venuePlaces: Record<string,string> = {'Dockside':'Saint-Herblain','B4 Sauna Club':'Sainte-Luce-sur-Loire','Les Nantais':'Saint-Herblain','La Fraterne':'Couëron','Le Graslin de Folie':'Nantes','Le Corneille':'Nantes','Máximo Club':'Nantes','La Ribouldingue':'Nantes','Ruin Bar':'Nantes','Les Krapados':'Saint-Lyphard','Hyundai Saint-Nazaire':'Saint-Nazaire'}
const venueLabel = (name:string) => name.includes(' · ') ? name.replace(' · ',' - ') : name==='Hyundai Saint-Nazaire' ? 'Hyundai - Saint-Nazaire' : venuePlaces[name] ? name+' - '+venuePlaces[name] : name
const venueCountry = (name:string) => /Praja/i.test(name) ? 'Les Pouilles - Italie' : /Pura Vita|San Lorenzo/i.test(name) ? 'Sicile - Italie' : 'France'
const referenceRows = computed(()=>[references.filter((_,i)=>i%2===0),references.filter((_,i)=>i%2===1)])
const privateType = (e:AgendaEvent) => /mariage/i.test(e.title) ? 'Mariage' : /anniversaire/i.test(e.title) ? 'Anniversaire' : /entreprise|professionnel/i.test(e.title) ? 'Événement d’entreprise' : 'Réception privée'
</script>
<template>
  <div>
    <UiPageHero eyebrow="Prochaines dates" title="Agenda" intro="Retrouvez les prochaines dates de Nino et les lieux où partager un moment en musique." />
    <section class="section agenda">
      <div class="container agenda__grid">
        <div>
          
          <h2 class="display title-lg">Prochaines dates</h2>
          <div v-if="!upcoming.length" class="empty"><CalendarDays :size="25" aria-hidden="true"/><p>Les prochaines dates seront annoncées ici.</p></div>
          <div v-else class="dates">
            <button v-for="e in upcoming" :key="e.id" type="button" class="date" :aria-pressed="selected?.id===e.id" @click="openEvent(e,$event)">
              <span class="date__day"><strong>{{ safeDate(e.start,{day:'numeric'}) }}</strong><span>{{ safeDate(e.start,{month:'short',year:'numeric'}) }}</span></span>
              <span class="date__thumb"><img :src="thumbErrors[e.id] ? stock('photo-1470225620780-dba8ba36b745') : thumb(e)" alt="Photo illustrative" loading="lazy" width="80" height="60" @error="thumbErrors[e.id]=true"/></span>
              <span class="date__text"><strong>{{ e.visibility==='private'?'PRIVATE':e.title }}</strong><small v-if="e.visibility==='private'">{{ privateType(e) }}</small><small v-else>{{ [e.venue && !e.title.includes(e.venue) ? e.venue : '', e.city, timeLabel(e), accessLabel(e)].filter(Boolean).join(' · ') }}</small></span><ChevronRight :size="20" aria-hidden="true"/>
            </button>
          </div>
        </div>
        <aside v-if="!selected" class="agenda-invitation" aria-labelledby="invitation-title">
          <span class="eyebrow">Imaginons la suite</span>
          <h2 id="invitation-title" class="display">Et si le prochain événement était le vôtre ?</h2>
          <p>Un lieu, un public, une ambiance. Nino imagine une expérience musicale qui s’adapte à votre événement.</p>
          <NuxtLink to="/reserver" class="btn invitation-link">Parlons de votre projet <UiArrowIcon/></NuxtLink>
        </aside>
        <div v-else ref="panel" tabindex="-1" class="agenda__panel" @keydown.esc="closeEvent">
          <template v-if="selected">
            <button class="close" type="button" aria-label="Fermer les détails" @click="closeEvent"><X :size="20"/></button>
            <figure class="event-cover"><img :src="thumbErrors[selected.id] ? stock('photo-1470225620780-dba8ba36b745') : eventImage(selected)" alt="Photo illustrative de l’événement" @error="thumbErrors[selected.id]=true"/><figcaption>Photo illustrative</figcaption></figure>
            <span class="eyebrow">{{ selected.visibility==='private'?'Événement privé':isB4(selected)?'Adult only · Public':isBarbe(selected)?'Événement public':selected.preview?'Accès à confirmer':'Événement public' }}</span>
            <h2 class="display title-md">{{ selected.visibility==='private'?'Événement privé':selected.title }}</h2>
            <p class="info"><CalendarDays :size="18"/> {{ safeDate(selected.start,{dateStyle:'full'}) }}</p>
            <template v-if="selected.visibility==='public'">
              <p class="info"><Clock :size="18"/> {{ timeLabel(selected) }}</p>
              <p class="info"><MapPin :size="18"/> {{ location(selected) }}</p>
              <p v-if="eventDescription(selected)">{{ eventDescription(selected) }}</p>
              <h3><Navigation :size="18"/> Y aller</h3>
              <small v-if="!selected.address && !selected.venue">Itinéraire vers la commune uniquement : adresse exacte à confirmer.</small>
              <div class="actions"><a :href="maps(selected)" target="_blank" rel="noopener noreferrer">Google Maps</a><a :href="apple(selected)" target="_blank" rel="noopener noreferrer">Apple Plans</a><a :href="waze(selected)" target="_blank" rel="noopener noreferrer">Waze</a></div>
              <h3 v-if="!hasUnconfirmedHours(selected)"><CalendarDays :size="18"/> Ajouter à mon agenda</h3>
              <div v-if="!hasUnconfirmedHours(selected)" class="actions"><a :href="googleCalendar(selected)" target="_blank" rel="noopener noreferrer">Google Calendar</a><button type="button" @click="downloadCalendar(selected)">Apple Calendar (.ics)</button></div>
              <button ref="shareTrigger" type="button" class="btn share" @click="share(selected)"><Share2 :size="18"/> Partager l’événement</button>
              <p role="status">{{ notice }}</p>
            </template>
            <template v-else><p>{{ privateType(selected) }}</p><p>Cette prestation est réservée aux invités. Les informations privées ne sont pas diffusées.</p></template>
          </template>
          
        </div>
      </div>
    </section>
    <section class="section venue-references" aria-labelledby="venue-references-title">
      <div class="container">
        <span class="eyebrow">Références</span>
        <h2 id="venue-references-title" class="display title-lg">Ils lui ont fait confiance.</h2>
        <p>Une sélection de lieux où Nino a partagé sa passion pour la musique.</p>
        <svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs><filter id="venue-white-key" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -3 -3 -3 1 8.7" result="keyed"/><feComposite in="keyed" in2="SourceAlpha" operator="in"/></filter><filter id="venue-light-dark" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2 -2 -2 0 1.2" result="dark"/><feComposite in="dark" in2="SourceAlpha" operator="in" result="mask"/><feFlood flood-color="white" result="white"/><feComposite in="white" in2="mask" operator="in" result="whiteText"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="whiteText"/></feMerge></filter><filter id="venue-nosig" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -3 -3 -3 1 8.7" result="keyed"/><feComposite in="keyed" in2="SourceAlpha" operator="in" result="base"/><feColorMatrix in="base" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2 -2 -2 0 2.4" result="dark"/><feComposite in="dark" in2="base" operator="in" result="mask"/><feFlood flood-color="white" result="white"/><feComposite in="white" in2="mask" operator="in" result="letters"/><feMerge><feMergeNode in="base"/><feMergeNode in="letters"/></feMerge></filter></defs></svg>
        <div v-for="(row, index) in referenceRows" :key="index" class="venue-window" :class="{ 'is-paused': referencesPaused, 'venue-window--reverse': index===1 }">
          <div class="venue-track">
            <ul v-for="group in 2" :key="group" class="venue-group" :aria-hidden="group === 2 ? 'true' : undefined">
              <li v-for="venue in row" :key="venue.name"><img v-if="venue.logo && !failedLogos[venue.name]" :class="{ 'logo-key-white': venue.keyWhite, 'logo-light-dark': venue.whiteDark }" :src="venue.logo" :alt="venue.name" decoding="async" referrerpolicy="no-referrer" @error="failedLogos[venue.name] = true"/><span class="venue-label">{{ venueLabel(venue.name) }}</span><small class="venue-country">{{ venueCountry(venue.name) }}</small></li>
            </ul>
          </div>
        </div>
        <button type="button" class="venue-pause" :aria-pressed="referencesPaused" @click="referencesPaused = !referencesPaused">{{ referencesPaused ? 'Reprendre le défilement' : 'Mettre en pause' }}</button>
      </div>
    </section>
    <dialog ref="shareDialog" class="share-dialog" aria-labelledby="share-heading" @close="shareTrigger?.focus()" @click.self="closeShare">
      <div v-if="shareItem" class="share-content">
        <button type="button" class="share-close" aria-label="Fermer le partage" @click="closeShare"><X :size="19"/></button>
        <span class="eyebrow">Agenda</span>
        <h2 id="share-heading" class="display title-md">Partager l’événement</h2>
        <article class="share-preview">
          <div class="share-image"><img :src="eventImage(shareItem)" alt="Photographie illustrative de l’événement" width="1200" height="630" loading="lazy" decoding="async"/></div>
          <div class="share-summary"><strong>{{ shareItem.title }}</strong><small>{{ safeDate(shareItem.start,{dateStyle:'long'}) }} · {{ timeLabel(shareItem) }}</small><small>{{ location(shareItem) }}</small><p>{{ eventDescription(shareItem) }}</p><small>NINO ARANGIO</small></div>
        </article>
        <div class="share-options">
          <button type="button" @click="nativeShare(shareItem)"><Share2 :size="19"/>Partager</button>
          <a :href="'https://wa.me/?text='+encodeURIComponent(shareText(shareItem)+'\n'+eventUrl(shareItem))" target="_blank" rel="noopener noreferrer"><MessageCircle :size="19"/>WhatsApp</a>
          <a :href="'mailto:?subject='+encodeURIComponent(shareItem.title)+'&body='+encodeURIComponent(shareText(shareItem)+'\n'+eventUrl(shareItem))"><Mail :size="19"/>E-mail</a>
          <button type="button" @click="copyShare(shareItem)"><Copy :size="19"/>Copier</button>
        </div>
        <label class="sr-only" for="share-url">Lien de l’événement</label><input id="share-url" class="share-url" :value="eventUrl(shareItem)" readonly @focus="($event.target as HTMLInputElement).select()"/>
        <small role="status">{{ shareFeedback }}</small>
      </div>
    </dialog>
  </div>
</template>
<style scoped>
.agenda{padding-block:clamp(40px,6vw,88px)}.agenda__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:clamp(28px,6vw,84px);align-items:start}.agenda h2{margin:12px 0 22px}.empty{display:flex;gap:16px;align-items:flex-start;padding:28px 0;border-block:1px solid var(--line);color:var(--muted)}.empty svg,.accent,.info svg,h3 svg{color:var(--gold);flex-shrink:0}.empty p{margin:0}.date{width:100%;display:grid;grid-template-columns:90px minmax(0,1fr) 20px;gap:18px;align-items:center;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:22px 0}.date:first-child{border-top:1px solid var(--line)}.date[aria-pressed=true]{color:var(--gold)}.date__day{display:grid;line-height:1.15}.date__day strong{font-size:2rem;font-weight:400}.date__day span,.date__text small{font-size:.8rem;color:var(--muted)}.date__text{display:grid;gap:5px}.date__text strong{font-family:var(--font-display);font-weight:500}.agenda__panel{position:relative;min-width:0;display:grid;gap:16px;background:#151515;border:1px solid var(--line);padding:clamp(22px,4vw,48px);scroll-margin-top:100px}.agenda__panel h2,.agenda__panel p{margin:0}.agenda__panel small{color:var(--muted)}.booking{background:#dbb87e;color:#000;letter-spacing:.08em;white-space:normal;text-align:center}.close{position:absolute;right:12px;top:12px;width:44px;height:44px;display:grid;place-items:center;background:none;border:0;color:var(--gold)}.info,h3{display:flex;gap:12px;align-items:center;overflow-wrap:anywhere}.info{padding-bottom:12px;border-bottom:1px solid var(--line-soft)}h3{font-size:1rem;font-weight:500;margin:8px 0 0}.actions{display:flex;flex-wrap:wrap;gap:8px}.actions a,.actions button{min-height:44px;display:inline-flex;align-items:center;background:none;border:1px solid var(--line);padding:8px 12px;color:var(--cream);font-size:.85rem}.share{letter-spacing:.08em}.actions a:hover,.actions button:hover{border-color:var(--gold)}@media(max-width:900px){.agenda__grid{grid-template-columns:1fr}}@media(max-width:420px){.date{grid-template-columns:65px minmax(0,1fr) 18px;gap:10px}.agenda__panel{padding:20px}.booking{padding-inline:12px}}

.agenda{padding-block:clamp(24px,4vw,48px)}.agenda__grid{gap:clamp(24px,4vw,48px);grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)}.agenda h2,.agenda__panel h2{font-size:clamp(1.15rem,2vw,1.5rem);font-weight:500;margin:0 0 14px;line-height:1.35}.agenda__panel{padding:clamp(18px,2.5vw,30px);gap:12px;background:#0b0b0b;border-color:rgba(219,184,126,.22)}.agenda__panel h2{margin:0}.agenda__panel .lead,.agenda__panel p,.empty p{font-size:.9rem;line-height:1.6}.empty{padding:18px 0;gap:10px}.empty svg{width:18px;height:18px}.booking{justify-self:start;min-height:44px;padding:10px 16px;font-size:.7rem;gap:12px}.agenda__panel small{font-size:.75rem}.date{padding:14px 0;grid-template-columns:66px minmax(0,1fr) 18px;gap:12px}.date__day strong{font-size:1.5rem}.date__text strong{font-size:.95rem}.info{padding-bottom:8px;font-size:.85rem}.actions a,.actions button{font-size:.78rem}.share{justify-self:start;min-height:44px;padding:10px 14px}@media(max-width:900px){.agenda__grid{grid-template-columns:1fr}}
.date:has(.date__thumb){grid-template-columns:60px 76px minmax(0,1fr) 18px}.date__thumb{aspect-ratio:4/3;overflow:hidden}.date__thumb :deep(img),.event-cover :deep(img){width:100%;height:100%;object-fit:cover;filter:grayscale(1)}.event-cover{margin:0;position:relative;aspect-ratio: 2.8/1;overflow:hidden;background:#151515}.event-cover figcaption{position:absolute;bottom:0;right:0;background:#000c;color:#fff;font-size:.65rem;padding:3px 7px}.close{z-index:2;background:#000;border-radius:50%}.info{flex-wrap:wrap}.info small{font-size:.7rem}@media(max-width:420px){.date:has(.date__thumb){grid-template-columns:48px 56px minmax(0,1fr) 14px;gap:8px}}

.share{background:transparent;border:0;border-bottom:1px solid var(--line);padding:10px 0;color:var(--gold);text-transform:none;letter-spacing:0;font-size:.85rem;justify-content:flex-start}.share:hover{background:none;color:#fff}.share-dialog{width:min(440px,calc(100% - 24px));max-height:calc(100dvh - 32px);overflow:auto;background:#111;color:#fff;border:1px solid rgba(219,184,126,.38);padding:0;border-radius:10px}.share-dialog::backdrop{background:rgba(0,0,0,.76)}.share-content{position:relative;padding:22px;display:grid;gap:14px}.share-content h2{margin:0;font-size:1.35rem;font-weight:500}.share-close{position:absolute;top:10px;right:10px;width:44px;height:44px;display:grid;place-items:center;background:none;border:0;color:#dbb87e}.share-preview{border:1px solid var(--line);overflow:hidden;border-radius:5px}.share-image{aspect-ratio:1200/630;background:#222}.share-image img{width:100%;height:100%;object-fit:cover}.share-summary{display:grid;gap:4px;padding:13px;font-size:.85rem}.share-summary strong{font-family:var(--font-display);font-size:1.05rem;font-weight:500}.share-summary small{color:var(--muted)}.share-summary p{margin:4px 0;font-size:.8rem;line-height:1.5}.share-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}.share-options button,.share-options a{display:grid;justify-items:center;align-content:center;gap:6px;min-height:60px;font-size:.7rem;background:none;border:1px solid var(--line);color:#fff;border-radius:4px}.share-options svg{color:#dbb87e}.share-options button:hover,.share-options a:hover{border-color:#dbb87e}.share-url{width:100%;min-width:0;background:#080808;border:1px solid var(--line);padding:10px;color:#ccc;font:inherit;font-size:.75rem}.share-content>small{font-size:.75rem;color:#dbb87e}@media(max-width:400px){.share-content{padding:16px}.share-options{grid-template-columns:repeat(2,minmax(0,1fr))}}

.venue-references{border-top:1px solid var(--line);padding-block:clamp(36px,6vw,80px);overflow:hidden;text-align:center}.venue-references h2{margin:12px 0;color:var(--gold)}.venue-references p{color:var(--muted);margin:0 0 28px}.venue-window{overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent);border-block:1px solid var(--line);padding-block:28px}.venue-track{display:flex;width:max-content;animation:venue-scroll 24s linear infinite}.venue-group{display:flex;align-items:center;gap:clamp(40px,7vw,110px);margin:0;padding:0 clamp(40px,7vw,110px) 0 0;list-style:none;flex:none}.venue-group li{font-family:var(--font-display);font-size:clamp(1.1rem,2.5vw,2rem);white-space:nowrap;color:var(--cream);letter-spacing:.05em}.venue-window:hover .venue-track,.venue-window.is-paused .venue-track{animation-play-state:paused}.venue-pause{margin-top:16px;background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;min-height:44px;font:inherit;font-size:.8rem}@keyframes venue-scroll{to{transform:translateX(-50%)}}@media(prefers-reduced-motion:reduce){.venue-track{animation:none;width:auto}.venue-group{flex-wrap:wrap;justify-content:center;padding:0;width:100%;gap:24px}.venue-group[aria-hidden=true],.venue-pause{display:none}.venue-window{mask-image:none}}
.agenda-invitation{min-width:0;display:grid;gap:16px;align-content:start;padding:clamp(22px,3vw,42px);border:1px solid var(--line);background:linear-gradient(135deg,#14110d,#090909)}.agenda .agenda-invitation h2{font-size:clamp(1.65rem,2.8vw,2.7rem);line-height:1.15;letter-spacing:-.025em;font-weight:400;margin:0;max-width:20ch}.agenda-invitation p{color:var(--muted);line-height:1.7;margin:0;max-width:48ch}.invitation-link{justify-self:start;max-width:100%;white-space:normal;background:#dbb87e;color:#0b0b0b;border:1px solid #dbb87e;min-height:48px;padding:12px 18px;font-size:.75rem;gap:14px;text-align:left}.invitation-link:hover{background:transparent;color:#dbb87e}.agenda__grid{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)}@media(max-width:900px){.agenda__grid{grid-template-columns:minmax(0,1fr)}.agenda-invitation{padding:24px}}@media(max-width:420px){.invitation-link{justify-self:stretch;font-size:.7rem}}
.venue-track{animation-duration:90s}.venue-group li{display:grid;justify-items:center;align-content:center;gap:10px;min-width:130px;min-height:105px;font-size:clamp(.85rem,1.4vw,1.1rem);letter-spacing:.02em}.venue-group li img,.pride-reference img{width:136px;height:70px;object-fit:contain;background:#eee;padding:8px;filter:grayscale(1);border-radius:3px}.venue-group li img.logo-dark{background:#151515}.pride-reference{display:flex;align-items:center;justify-content:center;gap:20px;margin:30px auto 0;text-align:left}.pride-reference h3{font-size:1.1rem;margin:5px 0}.pride-reference p{margin:0;color:var(--muted)}@media(max-width:480px){.pride-reference img{width:90px;height:62px}.pride-reference{gap:12px}.venue-group li{min-width:110px}}
.venue-group li img{background:transparent!important;filter:none!important;padding:0;border-radius:0;width:145px;height:78px;object-fit:contain;drop-shadow:none}.venue-group li img.logo-key-white{filter:url(#venue-white-key)!important}.venue-group li{min-width:140px}.venue-group li span{font-size:.85rem;white-space:normal;max-width:180px;text-align:center}.venue-references p{margin-bottom:22px}.venue-window{padding-block:24px}
.date{color:var(--gold);border-bottom-color:var(--line);min-height:82px}.date__day strong,.date__text strong,.date>svg{color:var(--gold)}.date__day span,.date__text small{color:var(--muted)}.date__thumb{background:#151515;width:100%;border-radius:0}.date__thumb img{display:block;width:100%;height:100%;object-fit:cover;filter:grayscale(1)}.date__text{min-width:0;gap:4px}.date__text small{line-height:1.45}.date:has(.date__thumb){grid-template-columns:60px 76px minmax(0,1fr) 18px}.venue-window--reverse{border-top:0}.venue-window--reverse .venue-track{animation-direction:reverse;animation-delay:-19s}.venue-window .venue-track{animation-duration:52s}@media(max-width:420px){.date:has(.date__thumb){grid-template-columns:50px 56px minmax(0,1fr) 14px;gap:9px}.date__day span{font-size:.75rem}.date__text small{font-size:.78rem}.date__text strong{font-size:.95rem}}
.venue-group li{gap:6px;min-height:112px;min-width:150px;max-width:220px}.venue-group li img{height:64px;width:124px}.venue-group li .venue-label{font-size:.85rem;line-height:1.25;max-width:220px}.venue-country{font-size:.72rem;color:var(--muted);letter-spacing:.03em}.venue-window{padding-block:16px}.venue-group{gap:clamp(28px,4vw,70px);padding-right:clamp(28px,4vw,70px)}
.venue-group li img.logo-light-dark{filter:url(#venue-light-dark)!important}.venue-group li img.logo-key-white.logo-light-dark{filter:url(#venue-nosig)!important}
.venue-group li img{width:150px;height:88px;image-rendering:auto}.venue-group li img[alt="Les Krapados"]{height:102px;width:102px}.venue-group li img[alt="Máximo Club"]{width:200px;height:96px;filter:none!important}.venue-group li img[alt="Le Bagadou"]{width:200px;height:96px}.venue-group li img[alt="Atlantic Beach · La Baule"]{width:100px;height:96px}.venue-group li img[alt="Hyundai Saint-Nazaire"]{width:172px;height:76px}.venue-group li img[alt="Pride de Nantes · Char B4 Sauna Club"]{width:170px;height:88px}.venue-group li{min-height:136px}
/* Références : format plus compact sur téléphone */
@media(max-width: 600px){
.venue-group li{min-height:100px;min-width:115px;max-width:175px;gap:5px}
.venue-group li img,.venue-group li img[alt]{width:112px;height:64px}
.venue-group li img[alt="Máximo Club"],.venue-group li img[alt="Le Bagadou"]{width:142px;height:65px}
.venue-group li img[alt="Les Krapados"],.venue-group li img[alt="Atlantic Beach · La Baule"]{width:70px;height:70px}
.venue-group li img[alt="Hyundai Saint-Nazaire"],.venue-group li img[alt="Pride de Nantes · Char B4 Sauna Club"]{width:125px;height:64px}
.venue-window{padding-block:12px}
}
</style>


