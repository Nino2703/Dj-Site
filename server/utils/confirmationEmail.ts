// E-mail de confirmation envoyé au client après une demande via le formulaire.
// Volontairement sobre : pas de reprise du message libre du client (limite les abus),
// uniquement le récapitulatif des informations structurées.
import { site } from '../../app/data/site'

const esc = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

export interface ConfirmationData {
  name: string
  eventType: string
  dateFr: string
  place: string
  needs: string
}

export function confirmationEmail(d: ConfirmationData) {
  const firstName = d.name.split(/\s+/)[0] || d.name
  const url = site.url.replace(/\/$/, '')
  const rows: [string, string][] = [
    ['Événement', d.eventType],
    ['Date', d.dateFr],
    ['Lieu', d.place || '—'],
    ['Besoins complémentaires', d.needs || '—']
  ]

  const subject = `Votre demande pour le ${d.dateFr} — Nino Arangio`

  const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#0d0b09;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0d0b09;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#141210;border:1px solid #2a251e;">
<tr><td style="padding:32px 36px 8px;text-align:center;">
<img src="${url}/web-app-manifest-192x192.png" width="64" height="64" alt="" style="display:inline-block;border:0;">
<div style="font-family:Arial,Helvetica,sans-serif;font-size:18px;letter-spacing:4px;color:#efe4d6;margin-top:14px;">NINO ARANGIO</div>
<div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:3px;color:#dbb87e;margin-top:6px;">DJ &amp; PRODUCTEUR</div>
</td></tr>
<tr><td style="padding:24px 36px 8px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#efe4d6;">
<p style="margin:0 0 16px;">Bonjour ${esc(firstName)},</p>
<p style="margin:0 0 16px;">Merci pour votre demande. Je reviens vers vous très prochainement pour échanger sur votre événement.</p>
<p style="margin:0;">Nino</p>
</td></tr>
<tr><td style="padding:24px 36px 8px;">
<div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:3px;color:#dbb87e;margin-bottom:10px;">RÉCAPITULATIF DE VOTRE DEMANDE</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #2a251e;font-family:Arial,Helvetica,sans-serif;font-size:14px;">
${rows.map(([k, v]) => `<tr><td style="padding:10px 12px 10px 0;color:#b2a594;border-bottom:1px solid #2a251e;width:42%;vertical-align:top;">${k}</td><td style="padding:10px 0;color:#efe4d6;border-bottom:1px solid #2a251e;vertical-align:top;">${esc(v)}</td></tr>`).join('')}
</table>
</td></tr>
<tr><td style="padding:24px 36px 32px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#b2a594;">
Une information à ajouter ? Répondez simplement à cet e-mail.
</td></tr>
<tr><td style="padding:20px 36px;border-top:1px solid #2a251e;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7;color:#8a7f72;">
<a href="mailto:${esc(site.email)}" style="color:#dbb87e;text-decoration:none;">${esc(site.email)}</a> · <a href="${url}" style="color:#dbb87e;text-decoration:none;">${esc(url.replace(/^https?:\/\//, ''))}</a><br>
${esc(site.legal.name)} · EI · SIRET ${esc(site.legal.siret)}<br>
<a href="${url}/politique-confidentialite" style="color:#8a7f72;">Politique de confidentialité</a>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`

  const text = [
    `Bonjour ${firstName},`,
    '',
    'Merci pour votre demande. Je reviens vers vous très prochainement pour échanger sur votre événement.',
    '',
    'Nino',
    '',
    'Récapitulatif de votre demande',
    ...rows.map(([k, v]) => `- ${k} : ${v}`),
    '',
    'Une information à ajouter ? Répondez simplement à cet e-mail.',
    '',
    `Nino Arangio — DJ & producteur`,
    `${site.email} · ${url}`,
    `${site.legal.name} · EI · SIRET ${site.legal.siret}`
  ].join('\n')

  return { subject, html, text }
}
