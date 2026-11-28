import { NextResponse } from "next/server";
import { z } from "zod";
import { createLead } from "@/modules/cms/service";
import { brandedHtml, sendMail } from "@/lib/email";

const schema = z.object({
  type: z.enum(["CONTACT", "MIGRATION", "SALES"]),
  name: z.string().min(1),
  email: z.string().min(3),
  message: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.email.includes("@")) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const lead = await createLead(parsed.data);
  await sendMail({
    to: process.env.SMTP_FROM?.match(/<(.+)>/)?.[1] ?? "hello@brixelhost.com",
    subject: `New ${parsed.data.type.toLowerCase()} lead`,
    html: brandedHtml("New lead", `<p>${parsed.data.name} (${parsed.data.email})</p><p>${parsed.data.message}</p>`),
  });
  return NextResponse.json({ id: lead.id });
}
