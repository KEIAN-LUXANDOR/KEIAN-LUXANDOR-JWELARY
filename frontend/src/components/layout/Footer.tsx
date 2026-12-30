'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { FOOTER_LEGAL } from '@/config/footer';
import { useFooterMenu } from '@/components/providers/SiteMenusContext';
import { CHAT_ENABLED, SITE } from '@/config/site';
import { subscribeNewsletter } from '@/lib/api/forms';
import HiddenCheck from '@/components/contact/HiddenCheck';
import { useUI } from '@/components/providers/UIProvider';
import Icon from '@/components/ui/Icon';
import Logo from '@/components/ui/Logo';
import type { FooterLink as FooterLinkItem } from '@/lib/types/common';
import './Footer.css';

function FooterLink({ link }: { link: FooterLinkItem }) {
  const { open } = useUI();
  const content = (
    <>
      {link.icon && <Icon name={link.icon} size={16} />}
      <span>{link.label}</span>
    </>
  );
  const { action, href, to } = link;
  if (action) return <button onClick={() => open(action)}>{content}</button>;
  if (href) return <a href={href}>{content}</a>;
  return <Link href={to ?? '/'}>{content}</Link>;
}

export default function Footer() {
  const { showToast } = useUI();
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // hidden robot check
  const [busy, setBusy] = useState(false);
  const [openCol, setOpenCol] = useState<string | null>(null); // mobile accordion
  const footerColumns = useFooterMenu(); // from Admin → Menus

  const subscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return showToast('Please enter a valid email address');
    setBusy(true);
    try {
      await subscribeNewsletter(email, website); // Admin → Newsletter
      setEmail('');
      showToast('Thank you. You’re on the list.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="footer">
      <div className="container footer__main">
        <div className="footer__stay">
          <h2 className="footer__nl-title">Stay in Touch</h2>
          <p className="muted">We’ll email you when we add new pieces.</p>
          <form
            className="footer__nl-form"
            onSubmit={subscribe}
            noValidate
            toolname="subscribe_newsletter"
            tooldescription="Subscribe an email address to the Keian Luxandor newsletter for new collections and events."
          >
            <label htmlFor="nl-email" className="visually-hidden">Email address</label>
            <input id="nl-email" name="email" className="input" type="email" required placeholder="Email address" toolparamdescription="The email address to subscribe." value={email} onChange={(e) => setEmail(e.target.value)} />
            <HiddenCheck id="nl-website" value={website} onChange={setWebsite} />
            <button className="btn" type="submit" disabled={busy}>Sign Up</button>
          </form>
          <ul className="footer__social" aria-label="Follow us">
            {SITE.social.filter((s) => s.url).map((s) => (
              <li key={s.name}>
                <a href={s.url} aria-label={s.name} target="_blank" rel="noreferrer">
                  <Icon name={s.icon} size={16} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {footerColumns.map((col) => {
          const isOpen = openCol === col.title;
          return (
            <div key={col.title} className={`footer__col ${isOpen ? 'is-open' : ''}`}>
              <button className="footer__col-title eyebrow" onClick={() => setOpenCol(isOpen ? null : col.title)} aria-expanded={isOpen}>
                {col.title}
                <Icon name={isOpen ? 'minus' : 'plus'} size={14} className="footer__col-icon" />
              </button>
              <ul className="footer__links">
                {col.links.filter((link) => CHAT_ENABLED || link.action !== 'chat').map((link) => (
                  <li key={link.label}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}

      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <Link href="/" aria-label="Home"><Logo place="footer_logo" /></Link>
          <ul className="footer__legal">
            {FOOTER_LEGAL.map((l) => (
              <li key={l.to}><Link href={l.to}>{l.label}</Link></li>
            ))}
          </ul>
          <p className="footer__copy">© {new Date().getFullYear()} {SITE.fullName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}