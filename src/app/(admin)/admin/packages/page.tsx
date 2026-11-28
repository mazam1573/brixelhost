import Link from "next/link";
import { listProducts } from "@/modules/catalog/service";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

export default async function PackagesAdminPage() {
  const products = await listProducts(false);
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Packages</h1>
        <Link href="/admin/packages/new" className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
          New package
        </Link>
      </div>
      <p className="mt-2 text-sm text-slate-500">Public pricing reads from this table. Edit intro and renewal here.</p>
      {products.map((product) => (
        <section key={product.id} className="mt-8 rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="font-semibold">{product.name}</h2>
            <Link href={`/admin/packages/product/${product.id}`} className="text-sm text-teal-800">
              Edit product
            </Link>
          </div>
          <Table>
            <THead>
              <TR>
                <TH>Package</TH>
                <TH>Intro /mo</TH>
                <TH>Renewal /mo</TH>
                <TH>Status</TH>
                <TH></TH>
              </TR>
            </THead>
            <TBody>
              {product.packages.map((pkg) => (
                <TR key={pkg.id}>
                  <TD>
                    {pkg.name} {pkg.isPopular ? <Badge tone="teal">Popular</Badge> : null}
                  </TD>
                  <TD>{formatMoney(pkg.introPrice)}</TD>
                  <TD>{formatMoney(pkg.renewalPrice)}</TD>
                  <TD>{pkg.isActive ? "Live" : "Hidden"}</TD>
                  <TD>
                    <Link href={`/admin/packages/${pkg.id}`} className="text-sm font-semibold text-teal-800">
                      Edit
                    </Link>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </section>
      ))}
    </div>
  );
}
