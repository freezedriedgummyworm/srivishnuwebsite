import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Award,
  MessageCircle,
  Truck,
  Stethoscope,
  ArrowRight,
} from "lucide-react";
import {
  getAllProducts,
  getBanners,
  getCatalogFiltersMeta,
  getSiteSettings,
} from "@/lib/data/catalog";
import { BannerCarousel } from "@/components/BannerCarousel";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [banners, meta, allProducts, settings] = await Promise.all([
    getBanners(),
    getCatalogFiltersMeta(),
    getAllProducts(),
    getSiteSettings(),
  ]);

  const bestSellers = allProducts.filter((p) => p.is_best_seller).slice(0, 8);
  const newArrivals = allProducts.filter((p) => p.is_new_arrival).slice(0, 8);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      {/* Banner Carousel */}
      <BannerCarousel banners={banners} />

      {/* Trust Badges Strip */}
      <section
        aria-label="Store assurances"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        <div className="bg-cream-card border border-olive-border rounded px-3 py-2.5 flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-sage-dark shrink-0" />
          <div>
            <p className="text-xs font-semibold text-olive-text">Authentic Ayurveda</p>
            <p className="text-[11px] text-olive-muted">Traditional formulations</p>
          </div>
        </div>
        <div className="bg-cream-card border border-olive-border rounded px-3 py-2.5 flex items-center gap-2.5">
          <Award className="w-5 h-5 text-sage-dark shrink-0" />
          <div>
            <p className="text-xs font-semibold text-olive-text">Doctor Guided</p>
            <p className="text-[11px] text-olive-muted">{settings.doctor_name}</p>
          </div>
        </div>
        <div className="bg-cream-card border border-olive-border rounded px-3 py-2.5 flex items-center gap-2.5">
          <MessageCircle className="w-5 h-5 text-amber-accent shrink-0" />
          <div>
            <p className="text-xs font-semibold text-olive-text">WhatsApp Ordering</p>
            <p className="text-[11px] text-olive-muted">Direct clinic support</p>
          </div>
        </div>
        <div className="bg-cream-card border border-olive-border rounded px-3 py-2.5 flex items-center gap-2.5">
          <Truck className="w-5 h-5 text-sage-dark shrink-0" />
          <div>
            <p className="text-xs font-semibold text-olive-text">Pan-India Delivery</p>
            <p className="text-[11px] text-olive-muted">
              Free above ₹{settings.free_shipping_threshold}
            </p>
          </div>
        </div>
      </section>

      {/* Shop by Category Tiles */}
      <section>
        <div className="flex items-baseline justify-between border-b border-olive-border pb-1.5 mb-3">
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-olive-text">
            Shop by Category
          </h2>
          <Link
            href="/products"
            className="text-xs font-medium text-sage-dark hover:text-amber-accent inline-flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {meta.categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="bg-cream-card border border-olive-border hover:border-sage-dark rounded p-3 flex flex-col items-center text-center gap-2 transition-colors"
            >
              <div className="w-16 h-16 bg-cream border border-olive-border rounded-sm flex items-center justify-center p-1.5">
                <Image
                  src={cat.image_url || "/images/product-herb.svg"}
                  alt={cat.name}
                  width={56}
                  height={56}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xs font-semibold text-olive-text leading-snug">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Shop by Health Concern + Shop by Dosha */}
      {(settings.show_concern_section || settings.show_dosha_section) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {settings.show_concern_section && (
            <section
              className={`${
                settings.show_dosha_section ? "lg:col-span-8" : "lg:col-span-12"
              } bg-cream-card border border-olive-border rounded p-4`}
            >
              <div className="flex items-baseline justify-between border-b border-olive-border pb-1.5 mb-3">
                <h2 className="font-serif text-base sm:text-lg font-semibold text-olive-text">
                  Shop by Health Concern
                </h2>
                <Link
                  href="/products"
                  className="text-xs text-sage-dark hover:underline"
                >
                  All concerns
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {meta.concerns.map((concern) => (
                  <Link
                    key={concern.id}
                    href={`/products?concern=${concern.slug}`}
                    className="px-3 py-2.5 bg-cream hover:bg-cream-muted border border-olive-border hover:border-sage-dark rounded text-xs font-medium text-olive-text flex items-center justify-between transition-colors"
                  >
                    <span>{concern.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-sage-dark shrink-0" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {settings.show_dosha_section && (
            <section
              className={`${
                settings.show_concern_section ? "lg:col-span-4" : "lg:col-span-12"
              } bg-cream-card border border-olive-border rounded p-4`}
            >
              <div className="border-b border-olive-border pb-1.5 mb-3">
                <h2 className="font-serif text-base sm:text-lg font-semibold text-olive-text">
                  Shop by Dosha
                </h2>
              </div>
              <div className="space-y-2">
                {meta.doshas.map((dosha) => (
                  <Link
                    key={dosha.id}
                    href={`/products?dosha=${dosha.slug}`}
                    className="block px-3 py-2 bg-cream hover:bg-cream-muted border border-olive-border hover:border-sage-dark rounded transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-sage-header">
                        {dosha.name} Balance
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-sage-dark" />
                    </div>
                    {dosha.description && (
                      <p className="text-[11px] text-olive-muted mt-0.5 line-clamp-1">
                        {dosha.description}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Best Sellers */}
      {settings.show_best_sellers && (
        <section>
          <div className="flex items-baseline justify-between border-b border-olive-border pb-1.5 mb-3">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-olive-text">
              Best Sellers
            </h2>
            <Link
              href="/products?sort=bestseller"
              className="text-xs font-medium text-sage-dark hover:text-amber-accent inline-flex items-center gap-1"
            >
              <span>See all best sellers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {(bestSellers.length > 0 ? bestSellers : allProducts.slice(0, 4)).map(
              (product) => (
                <ProductCard key={product.id} product={product} />
              )
            )}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {settings.show_new_arrivals && (
        <section>
          <div className="flex items-baseline justify-between border-b border-olive-border pb-1.5 mb-3">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-olive-text">
              New Arrivals
            </h2>
            <Link
              href="/products?sort=newest"
              className="text-xs font-medium text-sage-dark hover:text-amber-accent inline-flex items-center gap-1"
            >
              <span>See all new arrivals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {(newArrivals.length > 0 ? newArrivals : allProducts.slice(0, 4)).map(
              (product) => (
                <ProductCard key={product.id} product={product} />
              )
            )}
          </div>
        </section>
      )}

      {/* About the Doctor Strip */}
      {settings.show_doctor_strip && (
        <section className="bg-cream-card border border-olive-border rounded p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded bg-sage/20 border border-olive-border flex items-center justify-center shrink-0 overflow-hidden">
            {settings.doctor_image_url ? (
              <Image
                src={settings.doctor_image_url}
                alt={settings.doctor_name}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            ) : (
              <Stethoscope className="w-8 h-8 text-sage-header" />
            )}
          </div>
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-sage-dark">
              About the Doctor
            </span>
            <h2 className="font-serif text-base sm:text-lg font-semibold text-olive-text">
              {settings.doctor_name}
            </h2>
            <p className="text-xs font-medium text-amber-accent">
              {settings.doctor_qualifications}
            </p>
            <p className="text-xs sm:text-sm text-olive-muted max-w-2xl leading-relaxed">
              {settings.doctor_bio}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/consult"
            className="px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs sm:text-sm font-semibold transition-colors"
          >
            Book Consultation
          </Link>
          <Link
            href="/about"
            className="px-4 py-2 rounded bg-cream hover:bg-cream-muted border border-olive-border text-olive-text text-xs sm:text-sm font-medium transition-colors"
          >
            Read Clinic Story
          </Link>
        </div>
      </section>
      )}
    </div>
  );
}
