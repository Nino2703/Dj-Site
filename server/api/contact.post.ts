import nodemailer from 'nodemailer'
import { bookingStatus } from '../../app/data/agenda'
// Formulaire de réservation → e-mail via SMTP (Hostinger par défaut), comme NeoVan.
// Variables : NUXT_SMTP_USER, NUXT_SMTP_PASS, NUXT_SMTP_HOST, NUXT_SMTP_PORT, NUXT_CONTACT_TO (voir .env.example)

interface ContactBody {
  name?: string
  email?: string
  phone?: string
  eventType?: string
  date?: string
  place?: string
  soundLighting?: boolean
  findVenue?: boolean
  findVendors?: boolean
  message?: string
  consent?: boolean
  website?: string
}

const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const clean = (value: unknown, max = 200) => String(value ?? '').trim().slice(0, max)
// Champs sur une ligne (utilisés dans l'objet de l'e-mail) : retours à la ligne supprimés
const line = (value: unknown, max = 200) => clean(value, max).replace(/[\r\n\t]+/g, ' ')

export default defineEventHandler(async (event) => {
  // Anti-abus : 5 envois par tranche de 10 minutes et par adresse IP
  rateLimit(event, 'contact', 5, 10 * 60 * 1000)
  const body = await readBody<ContactBody>(event)

  // Anti-spam : le champ caché doit rester vide.
  if (body?.website) return { ok: true }

  const data = {
    name: line(body?.name, 120),
    email: line(body?.email, 160),
    phone: line(body?.phone, 40),
    eventType: line(body?.eventType, 80),
    date: line(body?.date, 20),
    place: line(body?.place, 200),
    needs: [body?.soundLighting === true && "Sonorisation & éclairage", body?.findVenue === true && "Recherche d’un lieu", body?.findVendors === true && "Recherche de prestataires"].filter(Boolean).join(", "),
    message: clean(body?.message, 5000)
  }

  if (!data.name || !data.email || !data.date || !data.eventType) {
    throw createError({ statusCode: 400, message: 'Merci de remplir les champs obligatoires (*).' })
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    throw createError({ statusCode: 400, message: 'Adresse e-mail invalide.' })
  }

  if (!body?.consent) {
    throw createError({ statusCode: 400, message: 'Merci d’accepter l’utilisation de vos informations.' })
  }

  const parsedDate = new Date(data.date+'T12:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0,10) !== data.date) {
    throw createError({statusCode:400,message:'Date invalide.'})
  }
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
  const studio=await readStudio()
  if (['past','booked','unavailable','pending'].includes(bookingStatus(data.date,today,studio.events,studio.dates))) {
    throw createError({statusCode:409,message:'Cette date n’est pas réservable. Veuillez choisir une autre date.'})
  }
  const config = useRuntimeConfig(event)

  if (!config.smtpUser || !config.smtpPass || !config.contactTo) {
    console.error('[contact] Variables NUXT_SMTP_USER / NUXT_SMTP_PASS / NUXT_CONTACT_TO manquantes')
    throw createError({
      statusCode: 503,
      message: 'Le formulaire est momentanément indisponible. Écrivez-moi directement par e-mail.'
    })
  }

  const dateFr = new Date(`${data.date}T12:00:00`).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  const rows: [string, string][] = [
    ['Nom', data.name],
    ['E-mail', data.email],
    ['Téléphone', data.phone || '—'],
    ['Événement', data.eventType],
    ['Date', dateFr],
    ['Lieu', data.place || '—'],
    ['Besoins complémentaires', data.needs || '—']
  ]

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;background:#ffffff;color:#1f1c18;padding:28px 24px;max-width:640px">
      <div style="font-size:10px;letter-spacing:3px;color:#b0894f;margin:0 0 6px">SITE NINO ARANGIO</div>
      <h1 style="font-size:20px;font-weight:600;color:#1f1c18;margin:0 0 20px">Nouvelle demande de réservation</h1>
      <table style="border-collapse:collapse;font-size:14px;width:100%;border-top:1px solid #e6e1d8">
        ${rows.map(([k, v]) => `<tr><td style="padding:9px 24px 9px 0;color:#7a7268;border-bottom:1px solid #e6e1d8;width:38%">${k}</td><td style="padding:9px 0;border-bottom:1px solid #e6e1d8">${escapeHtml(v)}</td></tr>`).join('')}
      </table>
      <p style="font-size:14px;line-height:1.6;margin-top:20px;white-space:pre-line">${escapeHtml(data.message)}</p>
    </div>`

  try {
    const port = Number(config.smtpPort) || 465
    const transporter = nodemailer.createTransport({
      host: config.smtpHost || 'smtp.hostinger.com',
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: config.smtpUser, pass: config.smtpPass },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000
    })
    await transporter.sendMail({
      from: `"${config.contactFromName || 'Site Nino Arangio'}" <${config.smtpUser}>`,
      to: config.contactTo,
      replyTo: data.email,
      subject: `Réservation — ${data.eventType} le ${dateFr} (${data.name})`,
      html
    })

    // Confirmation au client (un échec ici n'annule pas la demande déjà transmise à Nino)
    try {
      const confirmation = confirmationEmail({ name: data.name, eventType: data.eventType, dateFr, place: data.place, needs: data.needs })
      await transporter.sendMail({
        from: `"Nino Arangio" <${config.smtpUser}>`,
        to: data.email,
        replyTo: config.contactTo,
        subject: confirmation.subject,
        html: confirmation.html,
        text: confirmation.text
      })
    } catch (error) {
      console.error('[contact] Échec de l’e-mail de confirmation au client', error)
    }
  } catch (error) {
    console.error('[contact] Échec de l’envoi SMTP', error)
    throw createError({
      statusCode: 502,
      message: 'L’envoi a échoué. Réessayez dans un instant ou écrivez-moi directement par e-mail.'
    })
  }

  return { ok: true }
})
