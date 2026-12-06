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

  const gold = '#b0894f'
  const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:8px 24px 0;text-align:center;">
<img src="${url}/images/email-logo.png" width="56" alt="" style="display:inline-block;border:0;height:auto;">
<div style="font-family:Arial,Helvetica,sans-serif;font-size:18px;letter-spacing:4px;color:#1f1c18;margin-top:14px;">NINO ARANGIO</div>
<table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin:10px auto 0;"><tr><td style="width:48px;height:1px;line-height:1px;font-size:1px;background:${gold};">&nbsp;</td></tr></table>
<div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:3px;color:${gold};margin-top:10px;">DJ &amp; PRODUCTEUR</div>
</td></tr>
<tr><td style="padding:32px 24px 8px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#1f1c18;">
<p style="margin:0 0 16px;">Bonjour ${esc(firstName)},</p>
<p style="margin:0 0 16px;">Merci pour votre demande. Je reviens vers vous très prochainement pour échanger sur votre événement.</p>
<p style="margin:0;">Nino</p>
</td></tr>
<tr><td style="padding:28px 24px 8px;">
<div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:3px;color:${gold};margin-bottom:10px;">RÉCAPITULATIF DE VOTRE DEMANDE</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6e1d8;font-family:Arial,Helvetica,sans-serif;font-size:14px;">
${rows.map(([k, v]) => `<tr><td style="padding:10px 12px 10px 0;color:#7a7268;border-bottom:1px solid #e6e1d8;width:42%;vertical-align:top;">${k}</td><td style="padding:10px 0;color:#1f1c18;border-bottom:1px solid #e6e1d8;vertical-align:top;">${esc(v)}</td></tr>`).join('')}
</table>
</td></tr>
<tr><td style="padding:22px 24px 28px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#7a7268;">
Une information à ajouter ? Répondez simplement à cet e-mail.
</td></tr>
<tr><td style="padding:18px 24px;border-top:1px solid #e6e1d8;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.8;color:#9a9186;">
<a href="mailto:${esc(site.email)}" style="color:${gold};text-decoration:none;">${esc(site.email)}</a> · <a href="${url}" style="color:${gold};text-decoration:none;">${esc(url.replace(/^https?:\/\//, ''))}</a><br>
<a href="${url}/mentions-legales" style="color:#9a9186;">Mentions légales</a> · <a href="${url}/politique-confidentialite" style="color:#9a9186;">Politique de confidentialité</a>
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
    `Mentions légales : ${url}/mentions-legales`
  ].join('\n')

  return { subject, html, text }
}
