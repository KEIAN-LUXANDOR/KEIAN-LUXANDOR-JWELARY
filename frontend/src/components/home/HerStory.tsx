import Link from 'next/link';
import { HER_STORY as H } from '@/config/home';
import { storyKey, type SiteImages } from '@/lib/shop/siteImages';
import Icon from '@/components/ui/Icon';

// "Where to Start": two photo tiles (Engagement Rings, Gifts for Her) with the text under each photo.
export default function HerStory({ images }: { images: SiteImages }) {
  return (
    <section className="story" aria-labelledby="story-title">
      <div className="home-wrap">
        <div className="home-head">
          <h2 id="story-title">{H.title}</h2>
        </div>
        <div className="story__grid">
          {H.tiles.map((t) => (
            <Link key={t.title} href={t.cta.to} className="story__tile">
              <div className="story__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={images[storyKey(t.id)] ?? t.image} alt={t.title} loading="lazy" style={images[storyKey(t.id)] ? undefined : { objectPosition: t.position }} />
              </div>
              <div className="story__copy">
                <h3>{t.title}</h3>
                <p className="story__text">{t.text}</p>
                <span className="story__cta k-arrow">{t.cta.label} <Icon name="arrowRight" size={16} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
