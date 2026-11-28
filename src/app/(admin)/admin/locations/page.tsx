import { listLocations, listProducts } from "@/modules/catalog/service";
import { saveLocationAction } from "../actions";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function LocationsAdminPage() {
  const [locations, products] = await Promise.all([listLocations(false), listProducts(false)]);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Locations</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {locations.map((location) => (
          <div key={location.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
            <p className="font-semibold">
              {location.city}, {location.country}
            </p>
            <p className="text-slate-500">{location.code}</p>
          </div>
        ))}
      </div>
      <form action={saveLocationAction} className="mt-10 max-w-xl space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Add location</h2>
        <div>
          <Label>Code</Label>
          <Input name="code" placeholder="de-fra" required />
        </div>
        <div>
          <Label>City</Label>
          <Input name="city" required />
        </div>
        <div>
          <Label>Country</Label>
          <Input name="country" required />
        </div>
        <div>
          <Label>Continent</Label>
          <Input name="continent" required />
        </div>
        <div>
          <Label>Latency copy</Label>
          <Input name="latencyCopy" />
        </div>
        <input type="hidden" name="productIds" value={products.map((p) => p.id).join(",")} />
        <input type="hidden" name="sortOrder" value={locations.length + 1} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked /> Active
        </label>
        <Button type="submit">Save location</Button>
      </form>
    </div>
  );
}
