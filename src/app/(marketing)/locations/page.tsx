import { listLocations } from "@/modules/catalog/service";

export const metadata = { title: "Locations" };

export default async function LocationsPage() {
  const locations = await listLocations();
  const continents = [...new Set(locations.map((l) => l.continent))];
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="text-4xl font-semibold tracking-tight">Deploy close to your visitors</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Latency is the cheapest performance win. Locations are admin-managed — we only list regions we can actually fulfill.
      </p>
      {continents.map((continent) => (
        <section key={continent} className="mt-12">
          <h2 className="text-xl font-semibold">{continent}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {locations
              .filter((l) => l.continent === continent)
              .map((location) => (
                <article key={location.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-semibold">
                    {location.city}, {location.country}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">{location.latencyCopy}</p>
                  <p className="mt-3 text-xs text-slate-500">
                    {location.products.map((p) => p.product.name).join(" · ")}
                  </p>
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
