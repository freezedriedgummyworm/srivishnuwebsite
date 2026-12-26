export const siteConfig = {
  /**
   * Store brand name.
   */
  brandName: "SRI VISHNU AYURVEDIC HEALTH CARE",
  brandTagline: "Authentic Ayurvedic Formulations & Traditional Care",

  /**
   * Logo configuration:
   * - Normal logo: /public/logo.jpeg
   * - Round logo (mobile badge & favicon): /public/logo-round.jpeg
   */
  logo: {
    useImage: true,
    src: "/logo.jpeg",
    roundSrc: "/logo-round.jpeg",
    alt: "SRI VISHNU AYURVEDIC HEALTH CARE Logo",
    width: 180,
    height: 44,
  },

  /**
   * Fallback WhatsApp & phone number in international format without '+'.
   * Can be overridden at runtime from the admin settings stored in Supabase.
   */
  defaultWhatsappNumber:
    process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP_NUMBER || "919494049060",

  currency: {
    code: "INR",
    symbol: "₹",
    locale: "en-IN",
  },
} as const;

export type SiteConfig = typeof siteConfig;
