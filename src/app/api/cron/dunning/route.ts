import { NextResponse } from "next/server";
import { runDunning } from "@/modules/billing/service";

export async function GET(request: Request) {
  const secret = new URL(request.url).searchParams.get("secret");
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await runDunning();
  return NextResponse.json(result);
}
