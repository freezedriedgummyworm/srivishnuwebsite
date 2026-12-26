import fs from "node:fs";
import path from "node:path";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import {
  MOCK_BANNERS,
  MOCK_BRANDS,
  MOCK_CATEGORIES,
  MOCK_CONCERNS,
  MOCK_DOSHAS,
  MOCK_FORMS,
  MOCK_PRODUCTS,
  MOCK_REVIEWS,
  MOCK_SITE_SETTINGS,
  MOCK_STATIC_PAGES,
} from "@/lib/data/mock-catalog";
import {
  Banner,
  CatalogFiltersMeta,
  FilterAttribute,
  Product,
  ProductSearchParams,
  Review,
  SiteSettings,
  StaticPage,
} from "@/types/store";
import { getDefaultVariant, getDiscountPercent } from "@/lib/format";

function findPublicLogo(candidates: string[]): string | null {
  try {
    const publicDir = path.join(process.cwd(), "public");
    for (const file of candidates) {
      if (fs.existsSync(path.join(publicDir, file))) {
        return `/${file}`;
      }
    }
  } catch {
    // Ignore fs errors
  }
  return null;
}

function detectPublicLogos(settings: SiteSettings): SiteSettings {
  const localNormal = findPublicLogo(["logo.jpeg", "logo.jpg", "logo.png", "logo.webp"]);
  const localRound = findPublicLogo([
    "logo-round.jpeg",
    "logo-round.jpg",
    "logo-round.png",
    "logo-round.webp",
  ]);

  const hasCustomRemoteNormal =
    Boolean(settings.logo_url) && settings.logo_url!.startsWith("http");
  const hasCustomRemoteRound =
    Boolean(settings.round_logo_url) && settings.round_logo_url!.startsWith("http");

  if (localNormal || localRound) {
    return {
      ...settings,
      use_image_logo: settings.use_image_logo || Boolean(localNormal || localRound),
      logo_url: hasCustomRemoteNormal ? settings.logo_url : localNormal || settings.logo_url,
      round_logo_url: hasCustomRemoteRound
        ? settings.round_logo_url
        : localRound || settings.round_logo_url,
    };
  }
  return settings;
}

function normalizeSiteSettings(settings: SiteSettings): SiteSettings {
  const brand =
    !settings.brand_name ||
    settings.brand_name === "[BRAND NAME]" ||
    settings.brand_name === "Sri Vishnu Ayurvedic Health Care"
      ? "SRI VISHNU AYURVEDIC HEALTH CARE"
      : settings.brand_name;

  const whatsapp =
    !settings.whatsapp_number ||
    settings.whatsapp_number === "91XXXXXXXXXX" ||
    settings.whatsapp_number === "919963998779"
      ? "919494049060"
      : settings.whatsapp_number;

  const hasPersonalDoctorName =
    !settings.doctor_name ||
    settings.doctor_name.includes("[Doctor Name]") ||
    settings.doctor_name.toLowerCase().includes("lakshmi") ||
    /\bdr\.?\b/i.test(settings.doctor_name);

  const teamName = hasPersonalDoctorName
    ? "Our Ayurvedic Team"
    : settings.doctor_name;

  const teamQual =
    !settings.doctor_qualifications ||
    settings.doctor_qualifications.includes("15+ Years") ||
    settings.doctor_qualifications === "Ayurvedic Physician"
      ? "Traditional Care & Customer Support"
      : settings.doctor_qualifications;

  const announcement =
    settings.announcement_text?.replace(/doctor-formulated/gi, "traditional") ||
    MOCK_SITE_SETTINGS.announcement_text;

  return detectPublicLogos({
    ...settings,
    brand_name: brand,
    whatsapp_number: whatsapp,
    announcement_text: announcement,
    doctor_name: teamName,
    doctor_qualifications: teamQual,
  });
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return normalizeSiteSettings(MOCK_SITE_SETTINGS);

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return normalizeSiteSettings(MOCK_SITE_SETTINGS);
    return normalizeSiteSettings({
      ...MOCK_SITE_SETTINGS,
      ...data,
      free_shipping_threshold: Number(data.free_shipping_threshold ?? 799),
      default_shipping_fee: Number(data.default_shipping_fee ?? 60),
    });
  } catch {
    return normalizeSiteSettings(MOCK_SITE_SETTINGS);
  }
}

export async function getBanners(): Promise<Banner[]> {
  if (!isSupabaseConfigured()) return MOCK_BANNERS;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) return MOCK_BANNERS;
    return data;
  } catch {
    return MOCK_BANNERS;
  }
}

export async function getCatalogFiltersMeta(): Promise<CatalogFiltersMeta> {
  if (!isSupabaseConfigured()) {
    const prices = MOCK_PRODUCTS.flatMap((p) => p.variants.map((v) => v.price));
    return {
      categories: MOCK_CATEGORIES,
      concerns: MOCK_CONCERNS,
      doshas: MOCK_DOSHAS,
      forms: MOCK_FORMS,
      brands: MOCK_BRANDS,
      customAttributes: [],
      priceRange: {
        min: Math.min(...prices, 0),
        max: Math.max(...prices, 2000),
      },
    };
  }

  try {
    const supabase = await createClient();
    const [cats, cons, doshas, forms, brands, variants, attrs] = await Promise.all([
      supabase.from("categories").select("*").eq("is_active", true).order("display_order"),
      supabase.from("health_concerns").select("*").eq("is_active", true).order("display_order"),
      supabase.from("doshas").select("*").eq("is_active", true).order("display_order"),
      supabase.from("product_forms").select("*").eq("is_active", true).order("display_order"),
      supabase.from("brands").select("*").eq("is_active", true).order("name"),
      supabase.from("product_variants").select("price").eq("is_active", true),
      supabase
        .from("filter_attributes")
        .select(
          "*, values:filter_attribute_values(*), cats:filter_attribute_categories(category_id)"
        )
        .eq("is_active", true)
        .order("display_order"),
    ]);

    const customAttributes: FilterAttribute[] = (attrs.data || []).map((a) => ({
      id: String(a.id),
      name: String(a.name),
      slug: String(a.slug),
      display_order: Number(a.display_order ?? 0),
      is_active: Boolean(a.is_active),
      values: ((a.values as Record<string, unknown>[]) || [])
        .map((v) => ({
          id: String(v.id),
          attribute_id: String(v.attribute_id),
          value: String(v.value),
          slug: String(v.slug),
          display_order: Number(v.display_order ?? 0),
        }))
        .sort((x, y) => x.display_order - y.display_order),
      category_ids: ((a.cats as { category_id: string }[]) || []).map((c) =>
        String(c.category_id)
      ),
    }));

    const prices = (variants.data || [])
      .map((v) => Number(v.price))
      .filter((n) => !Number.isNaN(n));
    return {
      categories: cats.data?.length ? cats.data : MOCK_CATEGORIES,
      concerns: cons.data?.length ? cons.data : MOCK_CONCERNS,
      doshas: doshas.data?.length ? doshas.data : MOCK_DOSHAS,
      forms: forms.data?.length ? forms.data : MOCK_FORMS,
      brands: brands.data?.length ? brands.data : MOCK_BRANDS,
      customAttributes,
      priceRange: {
        min: prices.length ? Math.floor(Math.min(...prices)) : 0,
        max: prices.length ? Math.ceil(Math.max(...prices)) : 2000,
      },
    };
  } catch {
    return {
      categories: MOCK_CATEGORIES,
      concerns: MOCK_CONCERNS,
      doshas: MOCK_DOSHAS,
      forms: MOCK_FORMS,
      brands: MOCK_BRANDS,
      customAttributes: [],
      priceRange: { min: 100, max: 1000 },
    };
  }
}

function mapSupabaseProduct(raw: Record<string, unknown>): Product {
  const variants = ((raw.variants as Record<string, unknown>[]) || [])
    .filter((v) => v.is_active !== false)
    .map((v) => ({
      id: String(v.id),
      product_id: String(v.product_id),
      label: String(v.label),
      sku: v.sku ? String(v.sku) : null,
      price: Number(v.price),
      mrp: Number(v.mrp),
      stock: Number(v.stock),
      weight_grams: Number(v.weight_grams ?? 100),
      is_default: Boolean(v.is_default),
      display_order: Number(v.display_order ?? 0),
    }))
    .sort((a, b) => a.display_order - b.display_order);

  const images = ((raw.images as Record<string, unknown>[]) || [])
    .map((img) => ({
      id: String(img.id),
      product_id: String(img.product_id),
      url: String(img.url),
      alt_text: img.alt_text ? String(img.alt_text) : null,
      display_order: Number(img.display_order ?? 0),
    }))
    .sort((a, b) => a.display_order - b.display_order);

  const concernJoins = (raw.product_health_concerns as { concern?: unknown }[]) || [];
  const doshaJoins = (raw.product_doshas as { dosha?: unknown }[]) || [];
  const filterJoins = (raw.product_filter_values as { value_id?: string }[]) || [];

  return {
    id: String(raw.id),
    name: String(raw.name),
    slug: String(raw.slug),
    short_description: raw.short_description ? String(raw.short_description) : null,
    description: raw.description ? String(raw.description) : null,
    ingredients: raw.ingredients ? String(raw.ingredients) : null,
    dosage_usage: raw.dosage_usage ? String(raw.dosage_usage) : null,
    benefits: raw.benefits ? String(raw.benefits) : null,
    precautions: raw.precautions ? String(raw.precautions) : null,
    gst_percent: Number(raw.gst_percent ?? 12),
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
    category_id: raw.category_id ? String(raw.category_id) : null,
    category: (raw.category as Product["category"]) || null,
    brand_id: raw.brand_id ? String(raw.brand_id) : null,
    brand: (raw.brand as Product["brand"]) || null,
    form_id: raw.form_id ? String(raw.form_id) : null,
    form: (raw.form as Product["form"]) || null,
    is_featured: Boolean(raw.is_featured),
    is_best_seller: Boolean(raw.is_best_seller),
    is_new_arrival: Boolean(raw.is_new_arrival),
    is_active: raw.is_active !== false,
    avg_rating: Number(raw.avg_rating ?? 0),
    review_count: Number(raw.review_count ?? 0),
    variants,
    images,
    concerns: concernJoins
      .map((j) => j.concern)
      .filter(Boolean) as Product["concerns"],
    doshas: doshaJoins
      .map((j) => j.dosha)
      .filter(Boolean) as Product["doshas"],
    filterValueIds: filterJoins.map((f) => String(f.value_id)).filter(Boolean),
  };
}

export async function getAllProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return MOCK_PRODUCTS;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        category:categories(*),
        brand:brands(*),
        form:product_forms(*),
        variants:product_variants(*),
        images:product_images(*),
        product_health_concerns(concern:health_concerns(*)),
        product_doshas(dosha:doshas(*)),
        product_filter_values(value_id)
      `
      )
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error || !data) return MOCK_PRODUCTS;
    return data.map((row) => mapSupabaseProduct(row as Record<string, unknown>));
  } catch {
    return MOCK_PRODUCTS;
  }
}

export async function searchProducts(params: ProductSearchParams): Promise<{
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const [all, meta] = await Promise.all([getAllProducts(), getCatalogFiltersMeta()]);
  const q = params.q?.trim().toLowerCase() || "";

  let filtered = all.filter((p) => {
    if (q) {
      const hay = [
        p.name,
        p.short_description,
        p.ingredients,
        p.category?.name,
        p.brand?.name,
        p.form?.name,
        ...(p.tags || []),
        ...p.concerns.map((c) => c.name),
        ...p.doshas.map((d) => d.name),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (params.category) {
      const selectedCat = meta.categories.find((c) => c.slug === params.category);
      const childIds = selectedCat
        ? meta.categories
            .filter((c) => c.parent_id === selectedCat.id)
            .map((c) => c.id)
        : [];
      const matchesCat =
        p.category?.slug === params.category ||
        (p.category_id && childIds.includes(p.category_id));
      if (!matchesCat) return false;
    }

    if (params.concern && !p.concerns.some((c) => c.slug === params.concern)) return false;
    if (params.dosha && !p.doshas.some((d) => d.slug === params.dosha)) return false;
    if (params.form && p.form?.slug !== params.form) return false;
    if (params.brand && p.brand?.slug !== params.brand) return false;

    if (params.attr && Object.keys(params.attr).length > 0) {
      for (const [attrSlug, valueSlug] of Object.entries(params.attr)) {
        const attrDef = meta.customAttributes.find((a) => a.slug === attrSlug);
        const valDef = attrDef?.values.find((v) => v.slug === valueSlug);
        if (valDef && !(p.filterValueIds || []).includes(valDef.id)) {
          return false;
        }
      }
    }

    const defVar = getDefaultVariant(p);
    const price = defVar?.price ?? 0;
    const mrp = defVar?.mrp ?? price;
    const discount = getDiscountPercent(price, mrp);
    const inStock = p.variants.some((v) => v.stock > 0);

    if (params.minPrice !== undefined && price < params.minPrice) return false;
    if (params.maxPrice !== undefined && price > params.maxPrice) return false;
    if (params.minRating !== undefined && p.avg_rating < params.minRating) return false;
    if (params.minDiscount !== undefined && discount < params.minDiscount) return false;
    if (params.inStockOnly && !inStock) return false;

    return true;
  });

  switch (params.sort) {
    case "price_asc":
      filtered = [...filtered].sort(
        (a, b) => (getDefaultVariant(a)?.price ?? 0) - (getDefaultVariant(b)?.price ?? 0)
      );
      break;
    case "price_desc":
      filtered = [...filtered].sort(
        (a, b) => (getDefaultVariant(b)?.price ?? 0) - (getDefaultVariant(a)?.price ?? 0)
      );
      break;
    case "rating":
      filtered = [...filtered].sort((a, b) => b.avg_rating - a.avg_rating);
      break;
    case "discount":
      filtered = [...filtered].sort((a, b) => {
        const da = getDefaultVariant(a);
        const db = getDefaultVariant(b);
        return (
          getDiscountPercent(db?.price ?? 0, db?.mrp ?? 0) -
          getDiscountPercent(da?.price ?? 0, da?.mrp ?? 0)
        );
      });
      break;
    case "newest":
      filtered = [...filtered].sort(
        (a, b) => Number(b.is_new_arrival) - Number(a.is_new_arrival)
      );
      break;
    case "bestseller":
    default:
      filtered = [...filtered].sort(
        (a, b) => Number(b.is_best_seller) - Number(a.is_best_seller)
      );
      break;
  }

  const limit = params.limit ?? 12;
  const page = Math.max(1, params.page ?? 1);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * limit, safePage * limit);

  return { products: paginated, total, page: safePage, totalPages };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug) || null;
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  const all = await getAllProducts();
  return all
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.category_id === product.category_id ||
          p.concerns.some((c) => product.concerns.some((pc) => pc.id === c.id)))
    )
    .slice(0, 4);
}

export async function getProductReviews(productId: string): Promise<Review[]> {
  if (!isSupabaseConfigured()) {
    return MOCK_REVIEWS.filter((r) => r.product_id === productId);
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .eq("is_approved", true)
      .order("created_at", { ascending: false });
    if (error || !data) return MOCK_REVIEWS.filter((r) => r.product_id === productId);
    return data;
  } catch {
    return [];
  }
}

export async function getStaticPage(slug: string): Promise<StaticPage | null> {
  if (!isSupabaseConfigured()) {
    return MOCK_STATIC_PAGES[slug] || null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("static_pages")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error || !data) return MOCK_STATIC_PAGES[slug] || null;
    return data;
  } catch {
    return MOCK_STATIC_PAGES[slug] || null;
  }
}
