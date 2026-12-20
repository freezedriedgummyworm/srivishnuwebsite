import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/products", "/consult", "/about", "/contact", "/faq"],
      disallow: [
        "/admin",
        "/api/",
        "/checkout",
        "/cart",
        "/account",
        "/orders",
        "/order-confirmation",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
