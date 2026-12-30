import Link from 'next/link';
import { BEAD_STRANDS as B } from '@/config/home';

// Diamond Bead Strands. Contained block: photo left, centred text right.
/** `photo`: from Admin → Pages → Home Page, shown without the close crop of the built-in one. */
export default function BeadStrands({ photo }: { photo?: string }) {
  return (
    <section className="beads" aria-labelledby="beads-title">
      <div className="beads__card">
        <div className={`beads__media ${photo ? 'is-own' : ''}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo ?? B.image} alt={photo ? 'Diamond bead strands' : 'Black diamond bead strands, close up'} loading="lazy" />
        </div>
        <div className="beads__copy">
          <h2 id="beads-title">{B.title}</h2>
          <p className="beads__text">{B.text}</p>
          <p className="beads__shapes">{B.shapes.join(' · ')}</p>
          <Link href={B.cta.to} className="btn">{B.cta.label}</Link>
          <div className="beads__links">
            {B.links.map((l) => (
              <Link key={l.to} href={l.to} className="k-link">{l.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
