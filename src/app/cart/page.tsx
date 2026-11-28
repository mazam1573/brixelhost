import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getCart, quoteCart } from "@/modules/checkout/service";
import { formatMoney } from "@/lib/money";
import { removeCartItemAction } from "../(shop)/actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/chrome";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/cart");
  const items = await getCart(session.user.id);
  const quote = await quoteCart(session.user.id);

  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <h1 className="text-3xl font-semibold">Cart</h1>
        <div className="mt-8 space-y-4">
          {items.length === 0 ? (
            <p className="text-slate-600">
              Empty. <Link href="/pricing" className="font-semibold text-teal-800">Browse plans</Link>
            </p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <p className="font-semibold">{item.package.name}</p>
                  <p className="text-sm text-slate-500">
                    {item.package.product.name} · {item.cycleMonths} months
                    {item.location ? ` · ${item.location.city}` : ""}
                  </p>
                </div>
                <form action={removeCartItemAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <Button variant="ghost" size="sm" type="submit">
                    Remove
                  </Button>
                </form>
              </div>
            ))
          )}
        </div>
        {items.length ? (
          <div className="mt-8 rounded-2xl bg-slate-950 p-6 text-white">
            <p>Subtotal {formatMoney(quote.subtotal)}</p>
            <p className="text-sm text-slate-300">Discount {formatMoney(quote.discount)}</p>
            <p className="mt-2 text-xl font-semibold">Total {formatMoney(quote.total)}</p>
            <Link href="/checkout" className="mt-5 inline-flex rounded-full bg-teal-500 px-5 py-2 text-sm font-semibold text-slate-950">
              Checkout
            </Link>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
