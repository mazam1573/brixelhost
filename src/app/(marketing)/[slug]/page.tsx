import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/modules/catalog/service";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { LeadForm } from "@/components/marketing/lead-form";

const routeToSlug: Record<string, string> = {
  "web-hosting": "web-hosting",
  "wordpress-hosting": "wordpress-hosting",
  "vps-hosting": "vps-hosting",
  "cloud-hosting": "cloud-hosting",
  "reseller-hosting": "reseller-hosting",
  domains: "domains",
  email: "email",
  ssl: "ssl",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(routeToSlug[slug] ?? slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.tagline,
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { slug } = await params;
  const { q } = await searchParams;
  const product = await getProductBySlug(routeToSlug[slug] ?? slug);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.tagline,
    brand: { "@type": "Brand", name: "BrixelHost" },
    offers: product.packages.map((pkg) => ({
      "@type": "Offer",
      name: pkg.name,
      price: Number(pkg.introPrice),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">{product.name}</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight">{product.tagline}</h1>
      <p className="mt-4 max-w-3xl text-slate-600">{product.description}</p>
      {q && product.slug === "domains" ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="font-semibold">Search results for {q}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {[".com", ".net", ".org", ".io"].map((ext) => (
              <li key={ext} className="flex justify-between">
                <span>
                  {q.replace(/\.[a-z]+$/i, "")}
                  {ext}
                </span>
                <span className="text-slate-500">Register via a plan below — live WHOIS in a later release.</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="mt-12">
        <PricingCards packages={product.packages} productSlug={product.slug} />
      </div>
      {product.locations.length ? (
        <section className="mt-16">
          <h2 className="text-2xl font-semibold">Available locations</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {product.locations.map((row) => (
              <span key={row.locationId} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-slate-200">
                {row.location.city}, {row.location.country}
              </span>
            ))}
          </div>
        </section>
      ) : null}
      {product.faqs.length ? (
        <section className="mt-16 max-w-3xl">
          <h2 className="text-2xl font-semibold">FAQ</h2>
          <div className="mt-5 space-y-3">
            {product.faqs.map((faq) => (
              <details key={faq.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <summary className="cursor-pointer font-medium">{faq.question}</summary>
                <p className="mt-2 text-sm text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
      <section className="mt-16 max-w-xl">
        <h2 className="text-2xl font-semibold">Talk to sales</h2>
        <p className="mt-2 text-sm text-slate-600">Not sure which plan? Send traffic numbers and we will recommend the smallest one that fits.</p>
        <div className="mt-6">
          <LeadForm type="SALES" />
        </div>
      </section>
    </div>
  );
}
