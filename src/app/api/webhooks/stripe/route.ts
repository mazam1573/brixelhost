import { NextResponse } from "next/server";
import { handleStripeEvent } from "@/lib/stripe";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "No signature" }, { status: 400 });
  const payload = await request.text();
  try {
    const type = await handleStripeEvent(payload, signature);
    return NextResponse.json({ received: true, type });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 400 });
  }
}
