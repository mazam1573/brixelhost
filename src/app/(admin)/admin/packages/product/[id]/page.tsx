import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { saveProductAction } from "../../../actions";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const types = ["WEB_HOSTING", "WORDPRESS", "VPS", "CLOUD", "EMAIL", "DOMAIN", "SSL", "RESELLER"];

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } });
  if (!product) notFound();
  return (
    <form action={saveProductAction} className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Edit {product.name}</h1>
      <input type="hidden" name="id" value={product.id} />
      <div>
        <Label>Name</Label>
        <Input name="name" defaultValue={product.name} required />
      </div>
      <div>
        <Label>Slug</Label>
        <Input name="slug" defaultValue={product.slug} required />
      </div>
      <div>
        <Label>Type</Label>
        <Select name="type" defaultValue={product.type}>
          {types.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label>Tagline</Label>
        <Input name="tagline" defaultValue={product.tagline} required />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea name="description" defaultValue={product.description} />
      </div>
      <div>
        <Label>Sort</Label>
        <Input name="sortOrder" type="number" defaultValue={product.sortOrder} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={product.isActive} /> Active
      </label>
      <Button type="submit">Save product</Button>
    </form>
  );
}
