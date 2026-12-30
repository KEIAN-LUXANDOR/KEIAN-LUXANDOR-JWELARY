// The branded email: logo band, the reply, the customer's own words, contact details.
// Mail programs ignore stylesheets and web fonts, so it is built from tables with inline styles.

export interface EmailColors {
  gold: string;
  goldText: string;
  text: string;
  soft: string;
  line: string;
  sand: string;
  white: string;
}

export interface EmailContent {
  name: string;
  /** What staff wrote. An empty line starts a new paragraph. */
  reply: string;
  /** The customer's message, shown under the reply. */
  quote: string | null;
  /** Requested day and time, for appointments. */
  appointment: string | null;
  /** Web address or data: picture of the logo band (1200×240, shown at 600×120). */
  logo: string;
  /** Website link in the footer; null while the site is only on this computer. */
  siteUrl: string | null;
  phone: string;
  email: string;
}

const HEADING = "'Ibarra Real Nova',Georgia,'Times New Roman',serif";
const BODY = 'Jost,Helvetica,Arial,sans-serif';

export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lines = (s: string) => escapeHtml(s.trim()).replace(/\r?\n/g, '<br>');
const paragraphs = (s: string) => s.trim().split(/\r?\n\s*\n/).filter((p) => p.trim());

export function emailHtml(m: EmailContent, c: EmailColors): string {
  const text = `font-family:${BODY};font-size:16px;line-height:26px;color:${c.text}`;
  const small = `font-family:${BODY};font-size:13px;line-height:22px;color:${c.soft}`;
  const link = `color:${c.goldText};text-decoration:none`;
  const box = (label: string, value: string) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px"><tr><td bgcolor="${c.sand}" style="background-color:${c.sand};border-left:2px solid ${c.gold};padding:16px 20px">` +
    `<div style="font-family:${BODY};font-size:12px;line-height:18px;letter-spacing:1px;color:${c.goldText}">${label}</div>` +
    `<div style="font-family:${BODY};font-size:15px;line-height:24px;color:${c.soft}">${lines(value)}</div></td></tr></table>`;
  const site = m.siteUrl ? `<br><a href="${escapeHtml(m.siteUrl)}" style="${link}">${escapeHtml(m.siteUrl.replace(/^https?:\/\//, ''))}</a>` : '';

  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">` +
    `<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:${c.white};border:1px solid ${c.line}">` +
    // If the picture is blocked, the alt text shows as a dark serif name on the white band.
    `<tr><td align="center" bgcolor="${c.white}" style="background-color:${c.white};border-bottom:1px solid ${c.line}"><img src="${m.logo}" width="600" alt="KEIAN LUXANDOR" style="display:block;width:100%;max-width:600px;height:auto;border:0;font-family:${HEADING};font-size:26px;line-height:80px;letter-spacing:3px;color:${c.text}"></td></tr>` +
    `<tr><td align="left" style="padding:40px 40px 24px">` +
    `<div style="font-family:${HEADING};font-size:26px;line-height:34px;color:${c.text};margin:0 0 20px">Dear ${escapeHtml(m.name.trim())},</div>` +
    paragraphs(m.reply).map((p) => `<div style="${text};margin:0 0 18px">${lines(p)}</div>`).join('') +
    `<div style="${text};margin:28px 0 0">Warm regards,</div>` +
    `<div style="font-family:${HEADING};font-size:20px;line-height:30px;color:${c.text};margin:0 0 32px">Keian Luxandor</div>` +
    (m.appointment ? box('Your requested time', m.appointment) : '') +
    (m.quote?.trim() ? box('Your message', m.quote) : '') +
    `</td></tr>` +
    `<tr><td align="center" style="border-top:1px solid ${c.line};padding:24px 40px 28px;${small}">` +
    `<a href="mailto:${m.email}" style="${link}">${m.email}</a> &nbsp;|&nbsp; <a href="tel:${m.phone.replace(/[^\d+]/g, '')}" style="${link};white-space:nowrap">${m.phone}</a>${site}` +
    `</td></tr></table></td></tr></table>`
  );
}

/** The same email without design, for programs that only take plain text. */
export function emailText(m: EmailContent): string {
  const quote = m.quote?.trim() ? `\n\nYour message:\n${m.quote.trim()}` : '';
  const appointment = m.appointment ? `\n\nYour requested time: ${m.appointment}` : '';
  return `Dear ${m.name.trim()},\n\n${m.reply.trim()}\n\nWarm regards,\nKeian Luxandor${appointment}${quote}\n\n${m.email} | ${m.phone}`;
}
