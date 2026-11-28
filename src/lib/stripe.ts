import Stripe from "stripe";
import { markOrderPaid } from "@/modules/checkout/service";

export function stripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export async function createStripeCheckout(order: {
  id: string;
  number: string;
  total: number;
  userEmail: string;
}) {
  const stripe = stripeClient();
  if (!stripe) return null;
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: order.userEmail,
    success_url: `${origin}/client/billing?paid=${order.number}`,
    cancel_url: `${origin}/checkout?cancelled=1`,
    metadata: { orderId: order.id },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(order.total * 100),
          product_data: { name: `BrixelHost order ${order.number}` },
        },
      },
    ],
  });
  return session.url;
}

export async function handleStripeEvent(payload: string, signature: string) {
  const stripe = stripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) throw new Error("STRIPE_NOT_CONFIGURED");
  const event = stripe.webhooks.constructEvent(payload, signature, secret);
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) await markOrderPaid(orderId, session.id);
  }
  return event.type;
}
