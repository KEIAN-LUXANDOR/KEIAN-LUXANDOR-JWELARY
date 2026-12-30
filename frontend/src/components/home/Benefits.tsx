import { ShippingText } from '@/components/providers/ShippingContext';
import { BENEFITS } from '@/config/home';

// The four promises above the footer: plain text, no icons (styles in home.css).
export default function Benefits() {
  return (
    <section className="benefits" aria-label="Our services">
      <ul className="benefits__list">
        {BENEFITS.map((b) => (
          <li key={b.title} className="benefits__item">
            <span className="benefits__title">{b.title}</span>
            <p className="benefits__text">{b.text === '{shipping}' ? <ShippingText kind="short" /> : b.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
