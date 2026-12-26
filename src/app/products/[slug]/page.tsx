import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
  getSiteSettings,
} from "@/lib/data/catalog";
import { getDefaultVariant, getPrimaryImage } from "@/lib/format";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  const image = getPrimaryImage(product);
  const description =
    product.short_description ||
    product.description ||
    `${product.name} — authentic Ayurvedic formulation.`;

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: [{ url: image }],
      type: "website",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [reviews, related, settings] = await Promise.all([
    getProductReviews(product.id),
    getRelatedProducts(product),
    getSiteSettings(),
  ]);

  const defaultVariant = getDefaultVariant(product);
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";
  const inStock = product.variants.some((v) => v.stock > 0);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.length
      ? product.images.map((img) =>
          img.url.startsWith("http") ? img.url : `${baseUrl}${img.url}`
        )
      : [`${baseUrl}${getPrimaryImage(product)}`],
    description:
      product.short_description || product.description || product.name,
    sku: defaultVariant?.sku || product.slug,
    brand: {
      "@type": "Brand",
      name: product.brand?.name || settings.brand_name,
    },
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/products/${product.slug}`,
      priceCurrency: "INR",
      price: defaultVariant?.price ?? 0,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: settings.brand_name,
        telephone: `+${settings.whatsapp_number.replace(/\D/g, "") || "919494049060"}`,
      },
    },
    ...(product.review_count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.avg_rating,
            reviewCount: reviews.length || product.review_count,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        relatedProducts={related}
      />
    </>
  );
}
