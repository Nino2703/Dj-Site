import { agendaEvents, availability, type AgendaEvent } from '../../app/data/agenda'
import { experiences, type Experience } from '../../app/data/experiences'
const hideablePages = new Set(['/presentation','/prestations','/experience','/mixes','/agenda','/reserver','/contact'])
function normalizeHiddenPages(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((p): p is string => typeof p === 'string' && hideablePages.has(p)))] : []
}
const FILE = 'content/studio.json'
type Dates = Record<string, 'available'|'unavailable'|'pending'>
export type StudioData = { events: AgendaEvent[]; stories: Experience[]; dates: Dates; hiddenPages: string[] }
export async function readStudioSnapshot(): Promise<{data:StudioData;revision:string}> {
  const snapshot = await readVersionedRepoFile(FILE,true)
  if (!snapshot.data) return {data:{events:agendaEvents,stories:experiences,dates:availability,hiddenPages:[]},revision:snapshot.revision}
  try {
    const data=JSON.parse(snapshot.data.toString('utf8'))
    if (!data || !Array.isArray(data.events) || !Array.isArray(data.stories) || !data.dates || typeof data.dates!=='object' || Array.isArray(data.dates)) throw Error('Invalid content')
    return {data:{...data,hiddenPages:normalizeHiddenPages(data.hiddenPages)},revision:snapshot.revision}
  } catch { throw createError({statusCode:503,statusMessage:'Contenu enregistré illisible : publication bloquée.'}) }
}
export async function readStudio(): Promise<StudioData> {
  return (await readStudioSnapshot()).data
}
const text = (v: unknown, max=2000) => typeof v === 'string' ? v.slice(0,max) : ''
const url = (v: unknown) => { const s=text(v,2000); return /^https?:\/\//i.test(s)||/^\/(?!\/)/.test(s) ? s : '' }
const dateKey = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s
export function validateStudio(input: any): StudioData {
  if (!input || !Array.isArray(input.events) || !Array.isArray(input.stories) || !input.dates || typeof input.dates !== 'object' || Array.isArray(input.dates) || JSON.stringify(input).length>800000 || input.events.length>1000 || input.stories.length>500) throw createError({statusCode:400,statusMessage:'Données invalides'})
  const bad=()=>{throw createError({statusCode:400,statusMessage:'Événement, article ou date invalide'})}
  const events: AgendaEvent[]=input.events.map((e:any)=>{
    if (!e || !/^[\w-]+$/.test(e.id) || !text(e.title).trim() || !['public','private'].includes(e.visibility) || !Number.isFinite(Date.parse(e.start)) || !Number.isFinite(Date.parse(e.end)) || Date.parse(e.start)>=Date.parse(e.end)) return bad()
    return {id:e.id,title:text(e.title,200),start:text(e.start,40),end:text(e.end,40),visibility:e.visibility,city:text(e.city,200),venue:text(e.venue,200),address:text(e.address,300),description:text(e.description,10000),image:url(e.image),preview:e.preview===true}
  })
  const stories: Experience[]=input.stories.map((s:any)=>{
    if(!s || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.slug) || !text(s.title).trim() || !['etablissement','professionnel','prive','artistique'].includes(s.category)|| !['draft','archive','reportage'].includes(s.status)||!Array.isArray(s.paragraphs)||!Array.isArray(s.gallery)||!Array.isArray(s.videos)) return bad()
    return {slug:s.slug,title:text(s.title,200),date:text(s.date,20),dateLabel:text(s.dateLabel,100),city:text(s.city,200),category:s.category,status:s.status,excerpt:text(s.excerpt),paragraphs:s.paragraphs.map((p:unknown)=>text(p,20000)),cover:url(s.cover),coverAlt:text(s.coverAlt,300),illustrative:s.illustrative===true,featured:s.featured===true,gallery:s.gallery.map((p:any)=>({src:url(p?.src),alt:text(p?.alt,300)})).filter((p:any)=>p.src),videos:s.videos.map((p:any)=>({src:url(p?.src),title:text(p?.title,300)})).filter((p:any)=>p.src),audio:url(s.audio),source:url(s.source),sourceLabel:text(s.sourceLabel,200),seoTitle:text(s.seoTitle,200),seoDescription:text(s.seoDescription,500),agendaId:text(s.agendaId,200)}
  })
  if(new Set(events.map(e=>e.id)).size!==events.length||new Set(stories.map(s=>s.slug)).size!==stories.length) return bad()
  const dates: Dates={}
  for(const [k,v] of Object.entries(input.dates)) {if(!dateKey(k)||!['available','unavailable','pending'].includes(String(v))) return bad();dates[k]=v as Dates[string]}
  return {events,stories,dates,hiddenPages:normalizeHiddenPages(input.hiddenPages)}
}
export async function saveStudio(data: StudioData, revision: unknown) {
  return await writeVersionedRepoFile(FILE,Buffer.from(JSON.stringify(data,null,2)+'\n'),'studio : publication du contenu et de la visibilité',revision,true)
}
export function publicStudio(data: StudioData): StudioData {
  return {events:data.events.map(e=>e.visibility==='private'?{id:e.id,title:/mariage/i.test(e.title)?'Mariage':/anniversaire/i.test(e.title)?'Anniversaire':/entreprise|professionnel/i.test(e.title)?'Événement d’entreprise':'Événement privé',start:e.start,end:e.end,visibility:e.visibility,city:''}:e),stories:data.stories.filter(s=>s.status!=='draft'),dates:data.dates,hiddenPages:data.hiddenPages}
}
