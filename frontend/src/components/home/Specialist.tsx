'use client';

import Link from 'next/link';
import { SPECIALIST as S } from '@/config/home';
import { CHAT_ENABLED } from '@/config/site';
import { useUI } from '@/components/providers/UIProvider';

// "Questions? Talk to Us": opens the appointment form, or the contact page (the chat once it is real).
export default function Specialist() {
  const { open } = useUI();
  return (
    <section className="specialist" aria-labelledby="specialist-title">
      <div className="home-head specialist__inner">
        <h2 id="specialist-title">{S.title}</h2>
        <p>{S.text}</p>
        <div className="specialist__actions">
          <button type="button" className="btn" onClick={() => open('appointment')}>{S.book}</button>
          {CHAT_ENABLED ? (
            <button type="button" className="btn btn--outline" onClick={() => open('chat')}>{S.chat}</button>
          ) : (
            <Link href="/contact" className="btn btn--outline">{S.message}</Link>
          )}
        </div>
      </div>
    </section>
  );
}
