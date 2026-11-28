import Link from "next/link";
import { listLocations, listProducts } from "@/modules/catalog/service";
import { listFaqs } from "@/modules/cms/service";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { DomainSearch } from "@/components/marketing/domain-search";

export default async function HomePage() {
  const [products, locations, faqs] = await Promise.all([
    listProducts(),
    listLocations(),
    listFaqs(),
  ]);
  const web = products.find((p) => p.slug === "web-hosting");

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">BrixelHost</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
          Hosting with both prices on the card.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-7 text-slate-600">
          Web, WordPress, VPS, and cloud in locations you choose. Intro and renewal are printed before checkout.
          99.99% SLA with credits — not a slogan.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/pricing" className="rounded-full bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950">
            Explore plans
          </Link>
          <Link href="/migrate" className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold">
            Free migration
          </Link>
        </div>
        <DomainSearch />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-semibold">Hosting, servers, domains, and mail</h2>
        <p className="mt-2 text-slate-600">One login. Every moving part. Catalog managed from admin — never hardcoded.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const cheapest = product.packages[0];
            return (
              <Link
                key={product.id}
                href={`/${product.slug === "web-hosting" ? "web-hosting" : product.slug === "wordpress-hosting" ? "wordpress-hosting" : product.slug === "vps-hosting" ? "vps-hosting" : product.slug === "cloud-hosting" ? "cloud-hosting" : product.slug === "reseller-hosting" ? "reseller-hosting" : product.slug}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-300"
              >
                <h3 className="font-semibold">{product.name}</h3>
                <p className="mt-2 text-sm text-slate-500">{product.tagline}</p>
                {cheapest ? (
                  <p className="mt-4 text-sm font-medium text-teal-800">From ${Number(cheapest.introPrice).toFixed(2)}/mo</p>
                ) : null}
              </Link>
            );
          })}
        </div>
      </section>

      {web ? (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Web hosting, priced honestly</h2>
              <p className="mt-2 text-slate-600">12-month term shown. Renewal is on every card.</p>
            </div>
            <Link href="/web-hosting" className="text-sm font-semibold text-teal-800">
              Compare all →
            </Link>
          </div>
          <PricingCards packages={web.packages} productSlug="web-hosting" />
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-semibold">Put the server where they are</h2>
        <p className="mt-2 text-slate-600">{locations.length} locations across six continents. Pick at checkout.</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {locations.map((location) => (
            <div key={location.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="font-medium">{location.city}</p>
              <p className="text-sm text-slate-500">{location.country}</p>
            </div>
          ))}
        </div>
        <Link href="/locations" className="mt-6 inline-block text-sm font-semibold text-teal-800">
          See all locations →
        </Link>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-3">
        {[
          ["99.99% SLA", "Credits apply automatically if we miss the monthly target."],
          ["Engineers, not scripts", "First response on service-affecting issues inside 15 minutes."],
          ["Free migration", "We copy, verify, and cut DNS. Keep the old host for two weeks."],
        ].map(([title, copy]) => (
          <div key={title} className="rounded-2xl bg-slate-950 p-6 text-white">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-slate-300">{copy}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">
        <h2 className="text-2xl font-semibold">Questions before you buy</h2>
        <div className="mt-6 space-y-4">
          {faqs.map((faq) => (
            <details key={faq.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer font-medium">{faq.question}</summary>
              <p className="mt-2 text-sm leading-6 text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
