import { listProducts } from "@/modules/catalog/service";
import { PricingCards } from "@/components/marketing/pricing-cards";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const products = await listProducts();
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="text-4xl font-semibold tracking-tight">Plans and prices</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Intro, renewal, and term total on every card. Change a price in admin and this page updates.
      </p>
      <div className="mt-12 space-y-16">
        {products.map((product) => (
          <section key={product.id}>
            <h2 className="mb-6 text-2xl font-semibold">{product.name}</h2>
            <PricingCards packages={product.packages} productSlug={product.slug} />
          </section>
        ))}
      </div>
    </div>
  );
}
