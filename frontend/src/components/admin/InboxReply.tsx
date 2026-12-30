'use client';

import { useEffect, useMemo, useState } from 'react';
import Button from '@/components/admin/buttons/Button';
import { TextAreaField } from '@/components/admin/forms/Field';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { SITE } from '@/config/site';
import { emailHtml, emailText, type EmailColors, type EmailContent } from '@/lib/admin/inbox/emailTemplate';
import { contactLinks } from '@/lib/admin/inbox/reply';
import type { Inquiry } from '@/lib/api/admin/inquiries';

const LOGO = '/icons/email-header.png';
export const REPLY_START = 'Thank you for contacting Keian Luxandor.\n\n';

/** Brand colours from tokens.css as plain values: emails can't use CSS variables. */
function brandColors(): EmailColors {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(`--brand-${name}`).trim();
  return { gold: v('gold'), goldText: v('gold-text'), text: v('text'), soft: v('text-soft'), line: v('line'), sand: v('sand'), white: v('white') };
}

const isLocal = () => /^(localhost|127\.|192\.168\.|10\.)/.test(window.location.hostname);

/** On the live site the logo is a normal web address. On this computer customers can't reach it, so the picture itself goes into the email. */
async function logoSource(): Promise<string> {
  if (!isLocal()) return window.location.origin + LOGO;
  const blob = await (await fetch(LOGO)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

interface Props {
  item: Inquiry;
  appointment: string | null;
  draft: string;
  onDraft: (text: string) => void;
  onBack: () => void;
  /** The designed email was copied and the mail program opened. */
  onContacted: () => void;
}

/** Write a reply, see it in the branded email, then paste it into Gmail or another mail program. */
export default function InboxReply({ item, appointment, draft, onDraft, onBack, onContacted }: Props) {
  const toast = useToast();
  const [setup, setSetup] = useState<{ logo: string; colors: EmailColors; siteUrl: string | null } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    logoSource()
      .catch(() => LOGO)
      .then((logo) => alive && setSetup({ logo, colors: brandColors(), siteUrl: isLocal() ? null : window.location.origin }));
    return () => {
      alive = false;
    };
  }, []);

  const email = useMemo(() => {
    if (!setup) return null;
    const content: EmailContent = { name: item.name, reply: draft, quote: item.message, appointment, logo: setup.logo, siteUrl: setup.siteUrl, phone: SITE.phone, email: SITE.email };
    return { html: emailHtml(content, setup.colors), text: emailText(content) };
  }, [setup, item, appointment, draft]);

  const written = draft.trim() !== '' && draft.trim() !== REPLY_START.trim();
  const links = contactLinks(item);

  const copyAndOpen = async (where: 'gmail' | 'mailApp') => {
    if (!email) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/html': new Blob([email.html], { type: 'text/html' }), 'text/plain': new Blob([email.text], { type: 'text/plain' }) }),
      ]);
    } catch {
      toast('The browser did not allow copying. Click the page once and try again.');
      return;
    }
    setCopied(true);
    onContacted();
    if (where === 'mailApp') {
      window.location.href = links.mailApp;
      return;
    }
    const tab = window.open(links.gmail, '_blank');
    if (tab) tab.opener = null;
    else toast('Email copied, but the browser blocked the Gmail tab. Allow pop-ups for this page.');
  };

  return (
    <div className="inquiry">
      <TextAreaField id="reply-text" label={`Your reply to ${item.name}`} hint="“Dear …”, “Warm regards” and the customer’s message are added for you. Leave an empty line to start a new paragraph." rows={7} maxLength={8000} value={draft} onChange={(e) => onDraft(e.target.value)} />
      <div>
        <p className="field__label">How the email will look</p>
        <iframe className="reply-preview" title="Email preview" sandbox="" srcDoc={email ? `<body style="margin:16px">${email.html}</body>` : ''} />
      </div>
      <p className="reply-help" role="status">
        {copied ? (
          <>
            <strong>The email is copied.</strong> In the new message, click the empty text area, press <strong>Ctrl + V</strong> (Mac: ⌘ V), check it and press Send.
          </>
        ) : (
          'The button copies this email and opens a new message with the address and subject filled in. You paste it there with Ctrl + V and press Send.'
        )}
      </p>
      <div className="form-actions">
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
        <Button variant="secondary" onClick={() => copyAndOpen('mailApp')} disabled={!written || !email}>
          Copy and open mail app
        </Button>
        <Button onClick={() => copyAndOpen('gmail')} disabled={!written || !email}>
          Copy and open Gmail
        </Button>
      </div>
    </div>
  );
}
