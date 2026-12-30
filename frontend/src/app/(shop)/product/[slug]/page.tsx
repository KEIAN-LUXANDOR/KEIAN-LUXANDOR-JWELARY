// PAGE: ProductDetailsPage  →  src/components/product/ProductDetailsPage.tsx
// Loaded on the server, so search engines and share previews see the product's own name, price, text and photo.
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import ProductDetailsPage from '@/components/product/ProductDetailsPage';
import { getServerProduct } from '@/lib/server/catalog';
import { productHref } from '@/lib/catalog/product';
import { productJsonLd, productMetaDescription, withoutBrand } from '@/lib/seo/productSeo';

type Props = PageProps<'/product/[slug]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getServerProduct((await params).slug);
  if (product === 'not-found') return { title: 'Piece Not Found', robots: { index: false } };
  if (!product) return {};
  // The layout adds "| Keian Luxandor": drop it from admin titles that already end with it.
  const title = withoutBrand(product.seoTitle || '') || product.name;
  const description = productMetaDescription(product);
  const image = product.image || product.media?.find((m) => m.type === 'image')?.src;
  return {
    title,
    description,
    alternates: { canonical: productHref(product) },
    openGraph: {
      type: 'website',
      title,
      description,
      url: productHref(product),
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, ...(image ? { images: [image] } : {}) },
  };
}

// Address: /product/18k-yellow-gold-diamond-ring-1-29-ct (old /product/2 links move there for good)
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const product = await getServerProduct(slug);
  if (product === 'not-found') notFound();
  if (product && product.slug && slug !== product.slug) permanentRedirect(productHref(product));

  return (
    <>
      {product && (
        <script
          type="application/ld+json"
          // Product details for Google (name, photo, price, in stock). `<` is escaped so the text can't end the tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)).replace(/</g, '\\u003c') }}
        />
      )}
      <ProductDetailsPage slug={slug} initialProduct={product ?? undefined} />
    </>
  );
}
