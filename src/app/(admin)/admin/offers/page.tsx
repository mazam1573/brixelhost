import { listOffers, listProducts } from "@/modules/catalog/service";
import { saveOfferAction } from "../actions";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

export default async function OffersPage() {
  const [offers, products] = await Promise.all([listOffers(false), listProducts(false)]);
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h1 className="text-2xl font-semibold">Offers</h1>
        <Table>
          <THead>
            <TR>
              <TH>Code</TH>
              <TH>%</TH>
              <TH>Active</TH>
            </TR>
          </THead>
          <TBody>
            {offers.map((offer) => (
              <TR key={offer.id}>
                <TD>{offer.code}</TD>
                <TD>{offer.discountPercent}</TD>
                <TD>{offer.isActive ? "Yes" : "No"}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </div>
      <form action={saveOfferAction} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Create / replace coupon</h2>
        <div>
          <Label>Code</Label>
          <Input name="code" required />
        </div>
        <div>
          <Label>Name</Label>
          <Input name="name" required />
        </div>
        <div>
          <Label>Percent off</Label>
          <Input name="discountPercent" type="number" defaultValue={0} />
        </div>
        <div>
          <Label>Amount off</Label>
          <Input name="discountAmount" type="number" step="0.01" defaultValue={0} />
        </div>
        <div>
          <Label>Product scope</Label>
          <Select name="productId" defaultValue="">
            <option value="">All products</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </Select>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked /> Active
        </label>
        <Button type="submit">Save offer</Button>
      </form>
    </div>
  );
}
