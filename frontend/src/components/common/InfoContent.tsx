import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShippingText } from '@/components/providers/ShippingContext';
import Icon from '@/components/ui/Icon';
import { INFO_PAGES, type InfoBlock } from '@/config/infoPages';
import { titleToId } from '@/lib/text';
import HelpBand from './HelpBand';
import PageHero from './PageHero';

/** {shipping} becomes the shipping rule from Admin → Settings, [words](/address) a link. */
function RichText({ text }: { text: string }): ReactNode {
  return text.split(/(\{shipping\}|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part === '{shipping}') return <ShippingText key={i} kind="detail" />;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return <Fragment key={i}>{part}</Fragment>;
    return link[2].startsWith('/') ? <Link key={i} href={link[2]}>{link[1]}</Link> : <a key={i} href={link[2]}>{link[1]}</a>;
  });
}

function Blocks({ body }: { body: InfoBlock[] }) {
  return body.map((block, i) => {
    if (typeof block === 'string') return <p key={i}><RichText text={block} /></p>;
    if ('list' in block) return <ul key={i} className="info-list">{block.list.map((t) => <li key={t}><RichText text={t} /></li>)}</ul>;
    const [head, ...rows] = block.table;
    return (
      <table key={i} className="info-table">
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}><RichText text={c} /></td>))}</tr>
          ))}
        </tbody>
      </table>
    );
  });
}

/** Policy, help and guide pages: title, short facts, contents on the left, sections, related pages. Texts: config/infoPages.ts. */
export default function InfoContent({ topic }: { topic: string }) {
  const page = Object.hasOwn(INFO_PAGES, topic) ? INFO_PAGES[topic] : undefined;
  if (!page) notFound();
  const contents = page.groups ? page.groups.map((g) => g.title) : page.sections.map((s) => s.title);

  return (
    <>
      <p className="info__english">This page is available in English.</p>
      <div data-english>
      <PageHero title={page.title} text={page.intro} crumbs={[{ label: page.title }]} />
      <div className="container info">
        {page.updated && <p className="info__updated">Last updated {page.updated}</p>}
        {page.facts && (
          <ul className="info-facts">
            {page.facts.map((f) => (
              <li key={f.title}>
                <strong>{f.title}</strong>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="info__grid">
          <nav className="info__contents" aria-label="On this page">
            <p className="muted">On this page</p>
            <ol>
              {contents.map((t) => (
                <li key={t}><a href={`#${titleToId(t)}`}>{t}</a></li>
              ))}
            </ol>
          </nav>

          <div className="info__body">
            {page.sections.map((s) => (
              <section key={s.title} id={titleToId(s.title)}>
                <h2>{s.title}</h2>
                <Blocks body={s.body} />
              </section>
            ))}
            {page.groups?.map((g) => (
              <section key={g.title} id={titleToId(g.title)}>
                <h2>{g.title}</h2>
                {g.questions.map(([q, answer]) => (
                  <details key={q} className="info-question">
                    <summary>{q}<Icon name="plus" size={16} /></summary>
                    <div><Blocks body={answer} /></div>
                  </details>
                ))}
              </section>
            ))}
            {page.related && (
              <div className="info__related">
                <ul>
                  {page.related.map((r) => (
                    <li key={r.to}><Link href={r.to} className="k-arrow">{r.label} <Icon name="arrowRight" size={16} /></Link></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      <HelpBand />
    </>
  );
}
