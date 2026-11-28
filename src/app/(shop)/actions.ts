"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { addToCart, placeOrder, removeCartItem } from "@/modules/checkout/service";
import { createStripeCheckout } from "@/lib/stripe";
import { toNumber } from "@/lib/money";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export async function addToCartAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/cart");
  await addToCart({
    userId: session.user.id,
    packageId: String(formData.get("packageId")),
    cycleMonths: Number(formData.get("cycleMonths") ?? 12),
    locationId: String(formData.get("locationId") || "") || undefined,
    domainHint: String(formData.get("domainHint") || "") || undefined,
  });
  revalidatePath("/cart");
  redirect("/cart");
}

export async function removeCartItemAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return;
  await removeCartItem(session.user.id, String(formData.get("id")));
  revalidatePath("/cart");
}

export async function checkoutAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const method = String(formData.get("method") ?? "BANK_TRANSFER") as
    | "STRIPE"
    | "PAYPAL"
    | "BANK_TRANSFER";
  const coupon = String(formData.get("coupon") ?? "") || undefined;
  const order = await placeOrder({
    userId: session.user.id,
    couponCode: coupon,
    paymentMethod: method,
  });

  if (method === "STRIPE") {
    const user = await db.user.findUnique({ where: { id: session.user.id } });
    const url = await createStripeCheckout({
      id: order.id,
      number: order.number,
      total: toNumber(order.total),
      userEmail: user?.email ?? "",
    });
    if (url) redirect(url);
  }

  redirect(`/client/billing?order=${order.number}`);
}
