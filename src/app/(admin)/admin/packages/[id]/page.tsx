import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { savePackageAction } from "../../actions";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { listBillingCycles } from "@/modules/catalog/service";

export default async function EditPackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const pkg = isNew
    ? null
    : await db.package.findUnique({
        where: { id },
        include: { features: true, cycles: true },
      });
  if (!isNew && !pkg) notFound();
  const products = await db.product.findMany({ orderBy: { sortOrder: "asc" } });
  const cycles = await listBillingCycles();

  return (
    <form action={savePackageAction} className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">{isNew ? "New package" : `Edit ${pkg?.name}`}</h1>
      {pkg ? <input type="hidden" name="id" value={pkg.id} /> : null}
      <div>
        <Label>Product</Label>
        <Select name="productId" defaultValue={pkg?.productId ?? products[0]?.id}>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Name</Label>
          <Input name="name" defaultValue={pkg?.name} required />
        </div>
        <div>
          <Label>Slug</Label>
          <Input name="slug" defaultValue={pkg?.slug} required />
        </div>
      </div>
      <div>
        <Label>Tagline</Label>
        <Input name="tagline" defaultValue={pkg?.tagline} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label>Intro /mo</Label>
          <Input name="introPrice" type="number" step="0.01" defaultValue={pkg ? Number(pkg.introPrice) : 0} />
        </div>
        <div>
          <Label>Renewal /mo</Label>
          <Input name="renewalPrice" type="number" step="0.01" defaultValue={pkg ? Number(pkg.renewalPrice) : 0} />
        </div>
        <div>
          <Label>Sort</Label>
          <Input name="sortOrder" type="number" defaultValue={pkg?.sortOrder ?? 0} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPopular" defaultChecked={pkg?.isPopular} /> Popular
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={pkg?.isActive ?? true} /> Active
      </label>
      <div>
        <Label>Features (key | label | value per line)</Label>
        <Textarea
          name="features"
          rows={8}
          defaultValue={pkg?.features.map((f) => `${f.key} | ${f.label} | ${f.value}`).join("\n")}
        />
      </div>
      <input type="hidden" name="cycleIds" value={cycles.map((c) => c.id).join(",")} />
      <Button type="submit">Save package</Button>
    </form>
  );
}
