import ImageGallery, { type GalleryItem } from './ImageGallery';
import { galleryFor } from '@/lib/catalog/product';
import type { Product } from '@/lib/types/product';

/** Product photos and videos of the chosen color (order set in Admin → Products). Four placeholder views until there are real photos. */
export default function ProductGallery({ product, metal }: { product: Product; metal: string }) {
  const chosen = galleryFor(product, metal);
  const media = chosen.length > 0 ? chosen : null;
  const items: GalleryItem[] = media
    ? media.map((m, i) => ({
        id: `${i}-${m.src}`,
        src: m.type === 'video' ? m.poster : m.src,
        video: m.type === 'video' ? { src: m.src, poster: m.poster } : undefined,
        label: m.type === 'video' ? `Play video ${i + 1}` : `View photo ${i + 1}`,
        alt: m.alt,
        placeholderLabel: product.type,
      }))
    : (product.images && product.images.length > 0 ? product.images : ['', '', '', '']).map((src, i) => ({
        id: `${i}-${src}`,
        src: src || undefined,
        label: `View photo ${i + 1}`,
        placeholderLabel: i === 3 && !src ? 'sparkle' : product.type,
      }));

  return (
    <ImageGallery
      key={items[0]?.id} // another color: start at its first photo
      items={items}
      tone={product.tone}
      alt={product.name}
      overlay={product.badge ? <span className="pcard__badge">{product.badge}</span> : null}
    />
  );
}
