import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { quoteCart } from "@/modules/checkout/service";
import { listLocations } from "@/modules/catalog/service";
import { formatMoney } from "@/lib/money";
import { checkoutAction } from "../(shop)/actions";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/marketing/chrome";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/checkout");
  const quote = await quoteCart(session.user.id);
  const locations = await listLocations();
  if (!quote.items.length) redirect("/cart");

  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader />
      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-4 py-12 lg:grid-cols-2">
        <form action={checkoutAction} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-semibold">Checkout</h1>
          <div>
            <Label htmlFor="coupon">Coupon</Label>
            <Input id="coupon" name="coupon" placeholder="LAUNCH35" />
          </div>
          <div>
            <Label htmlFor="method">Payment</Label>
            <Select id="method" name="method" defaultValue="BANK_TRANSFER">
              <option value="BANK_TRANSFER">Bank transfer / pay later</option>
              <option value="STRIPE">Card (Stripe)</option>
              <option value="PAYPAL">PayPal (manual confirm)</option>
            </Select>
          </div>
          <p className="text-xs text-slate-500">
            Stripe redirects if keys are set. Bank transfer creates an order for admin to mark paid. Locations available:{" "}
            {locations.map((l) => l.city).join(", ")}.
          </p>
          <Button type="submit">Place order</Button>
        </form>
        <aside className="rounded-3xl bg-slate-950 p-6 text-white">
          <h2 className="font-semibold">Summary</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            {quote.items.map((item) => (
              <li key={item.id}>
                {item.package.name} · {item.cycleMonths} mo
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm">Subtotal {formatMoney(quote.subtotal)}</p>
          <p className="text-sm">Discount {formatMoney(quote.discount)}</p>
          <p className="mt-2 text-2xl font-semibold">Total {formatMoney(quote.total)}</p>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
