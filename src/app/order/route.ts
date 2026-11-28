import { auth } from "@/lib/auth";
import { addToCart } from "@/modules/checkout/service";
import { redirect } from "next/navigation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const plan = url.searchParams.get("plan");
  const cycle = Number(url.searchParams.get("cycle") ?? 12);
  const location = url.searchParams.get("location") ?? undefined;
  if (!plan) redirect("/pricing");
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/register?plan=${plan}&cycle=${cycle}`);
  }
  await addToCart({
    userId: session.user.id,
    packageId: plan,
    cycleMonths: cycle || 12,
    locationId: location,
  });
  redirect("/cart");
}
