import { describe, expect, it } from 'vitest';
import { emailHtml, emailText, type EmailContent } from '@/lib/admin/inbox/emailTemplate';

const colors = { gold: 'g', goldText: 'gt', text: 't', soft: 's', line: 'l', sand: 'sa', white: 'w' };
const mail: EmailContent = { name: 'Tina <b>', reply: 'Hello & thanks.\n\nSecond\nline', quote: '<img src=x onerror=alert(1)>', appointment: null, logo: 'logo.png', siteUrl: null, phone: '+1 212', email: 'a@b.c' };

describe('branded reply email', () => {
  it('shows customer text as text, never as HTML', () => {
    const html = emailHtml(mail, colors);
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('<b>');
    expect(html).toContain('Hello &amp; thanks.');
    expect(html).toContain('Second<br>line');
  });
  it('leaves out empty parts', () => {
    const html = emailHtml({ ...mail, quote: null }, colors);
    expect(html).not.toContain('Your message');
    expect(html).not.toContain('Your requested time');
    expect(emailText({ ...mail, quote: null })).not.toContain('Your message');
  });
});
