import Hero from './Hero';
import CuratedProducts from './CuratedProducts';
import BeadStrands from './BeadStrands';
import HerStory from './HerStory';
import Benefits from './Benefits';
import OurCraft from './OurCraft';
import Specialist from './Specialist';
import WhyKeian from './WhyKeian';
import CategoryStrip from '@/components/catalog/CategoryStrip';
import { getHeroBanner, getHomeProductIds, getSiteImages } from '@/lib/server/siteContent';
import './home.css';

// Home page sections, top to bottom (design: "Direction C", Dec 2026).
// Shown at: /
export default async function HomePage() {
  const [banner, homeProducts, images] = await Promise.all([getHeroBanner(), getHomeProductIds(), getSiteImages()]); // Admin → Pages → Home Page
  return (
    <>
      <Hero banner={banner} images={images} />
      <CategoryStrip images={images} />
      <HerStory images={images} />
      <CuratedProducts chosen={homeProducts} />
      <OurCraft photo={images.craft} />
      <BeadStrands photo={images.beads} />
      <WhyKeian />
      <Specialist />
      <Benefits />
    </>
  );
}
