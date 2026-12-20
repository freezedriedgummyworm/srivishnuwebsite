export interface SiteSettings {
  brand_name: string;
  logo_url: string | null;
  round_logo_url: string | null;
  use_image_logo: boolean;
  whatsapp_number: string;
  announcement_text: string;
  announcement_enabled: boolean;
  free_shipping_threshold: number;
  default_shipping_fee: number;
  primary_color: string;
  accent_color: string;
  header_color: string;
  warm_accent_color: string;
  show_best_sellers: boolean;
  show_new_arrivals: boolean;
  show_concern_section: boolean;
  show_dosha_section: boolean;
  show_doctor_strip: boolean;
  doctor_name: string;
  doctor_qualifications: string;
  doctor_bio: string;
  doctor_image_url: string | null;
  clinic_address: string;
  clinic_email: string;
  clinic_hours: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id?: string | null;
  display_order: number;
}

export interface HealthConcern {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
}

export interface Dosha {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
}

export interface ProductForm {
  id: string;
  name: string;
  slug: string;
  display_order: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
}

export interface FilterAttributeValue {
  id: string;
  attribute_id: string;
  value: string;
  slug: string;
  display_order: number;
}

export interface FilterAttribute {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  is_active: boolean;
  values: FilterAttributeValue[];
  category_ids: string[];
}

export interface ProductVariant {
  id: string;
  product_id: string;
  label: string;
  sku: string | null;
  price: number;
  mrp: number;
  stock: number;
  weight_grams?: number;
  is_default: boolean;
  display_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  display_order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  ingredients: string | null;
  dosage_usage: string | null;
  benefits: string | null;
  precautions: string | null;
  gst_percent?: number;
  tags?: string[];
  category_id: string | null;
  category?: Category | null;
  brand_id: string | null;
  brand?: Brand | null;
  form_id: string | null;
  form?: ProductForm | null;
  is_featured?: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_active: boolean;
  avg_rating: number;
  review_count: number;
  variants: ProductVariant[];
  images: ProductImage[];
  concerns: HealthConcern[];
  doshas: Dosha[];
  filterValueIds?: string[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  cta_label: string | null;
  cta_href: string | null;
  image_url: string | null;
  display_order: number;
  is_active?: boolean;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  title: string | null;
  comment: string;
  is_verified_purchase: boolean;
  is_approved?: boolean;
  created_at: string;
}

export interface StaticPage {
  slug: string;
  title: string;
  content: string;
  updated_at?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  expires_at: string | null;
  is_active: boolean;
}

export interface ShippingRule {
  id: string;
  name: string;
  rule_type: "amount" | "weight" | "pincode_prefix";
  min_value: number;
  max_value: number | null;
  pincode_prefix: string | null;
  shipping_fee: number;
  is_active: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  variantLabel: string;
  price: number;
  mrp: number;
  imageUrl: string;
  quantity: number;
  maxStock: number;
}

export interface CustomerAddress {
  id: string;
  full_name: string;
  phone: string;
  address_line: string;
  pincode: string;
  city: string;
  state: string;
  is_default: boolean;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  status: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: string;
  pincode: string;
  city: string;
  state: string;
  notes: string | null;
  internal_notes?: string | null;
  payment_method?: string | null;
  courier_name?: string | null;
  tracking_id?: string | null;
  coupon_code: string | null;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total: number;
  stock_deducted?: boolean;
  created_at: string;
  items?: {
    id: string;
    product_id?: string | null;
    variant_id?: string | null;
    product_name: string;
    variant_label: string;
    sku?: string | null;
    gst_percent?: number;
    quantity: number;
    unit_price: number;
    line_total: number;
  }[];
}

export interface CatalogFiltersMeta {
  categories: Category[];
  concerns: HealthConcern[];
  doshas: Dosha[];
  forms: ProductForm[];
  brands: Brand[];
  customAttributes: FilterAttribute[];
  priceRange: { min: number; max: number };
}

export interface ProductSearchParams {
  q?: string;
  category?: string;
  concern?: string;
  dosha?: string;
  form?: string;
  brand?: string;
  attr?: Record<string, string>;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  minDiscount?: number;
  inStockOnly?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}
