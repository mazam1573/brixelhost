import { listProducts } from "@/modules/catalog/service";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://brixelhost.com";
  let products: Awaited<ReturnType<typeof listProducts>> = [];
  try {
    products = await listProducts();
  } catch {
    products = [];
  }
  const staticPaths = [
    "",
    "/pricing",
    "/locations",
    "/about",
    "/contact",
    "/migrate",
    "/blog",
    "/help",
    "/status",
    "/legal/privacy",
    "/legal/tos",
    "/legal/refund",
    "/legal/sla",
    "/legal/fair-use",
    "/web-hosting",
    "/wordpress-hosting",
    "/vps-hosting",
    "/cloud-hosting",
    "/reseller-hosting",
    "/domains",
    "/email",
    "/ssl",
  ];
  const urls = [
    ...staticPaths.map((path) => ({
      url: `${base}${path || "/"}`,
      lastModified: new Date(),
    })),
    ...products.map((product) => ({
      url: `${base}/${product.slug === "web-hosting" ? "web-hosting" : product.slug}`,
      lastModified: product.updatedAt,
    })),
  ];
  return urls;
}
