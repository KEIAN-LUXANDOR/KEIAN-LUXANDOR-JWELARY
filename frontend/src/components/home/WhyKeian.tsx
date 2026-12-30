import Link from 'next/link';
import { WHY } from '@/config/home';

// "Why Keian": short answers to what people ask before they order. Texts: config/home.ts → WHY.
export default function WhyKeian() {
  return (
    <section className="why" aria-labelledby="why-title">
      <div className="why__inner">
        <div className="why__head">
          <h2 id="why-title">{WHY.title}</h2>
          <p>{WHY.text}</p>
          <Link href={WHY.cta.to} className="k-arrow">{WHY.cta.label}</Link>
        </div>
        <ul className="why__list">
          {WHY.questions.map((q) => (
            <li key={q.ask}>
              <h3>{q.ask}</h3>
              <p>{q.answer}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
