import { auth } from "@/lib/auth";
import { getService } from "@/modules/portal/service";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import Link from "next/link";

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;
  const service = await getService(id, session!.user.id);
  if (!service) notFound();
  return (
    <div>
      <Link href="/client" className="text-sm text-teal-800">
        ← Overview
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">{service.package.name}</h1>
      <p className="text-slate-500">
        {service.status} · {service.location?.city ?? "Location TBD"} ·{" "}
        {service.renewsAt ? `renews ${formatDate(service.renewsAt)}` : "pending"}
      </p>
      {service.credentials ? (
        <pre className="mt-6 overflow-x-auto rounded-2xl bg-slate-950 p-4 text-sm text-slate-100">
          {service.credentials}
        </pre>
      ) : (
        <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
          Credentials appear here after an operator fulfills the order.
        </p>
      )}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link href="/client/websites" className="rounded-2xl border border-slate-200 bg-white p-4">
          Websites ({service.websites.length})
        </Link>
        <Link href="/client/emails" className="rounded-2xl border border-slate-200 bg-white p-4">
          Mailboxes ({service.mailboxes.length})
        </Link>
        <Link href="/client/billing" className="rounded-2xl border border-slate-200 bg-white p-4">
          Invoices ({service.invoices.length})
        </Link>
      </section>
      <ul className="mt-8 text-sm text-slate-600">
        {service.package.features.map((feature) => (
          <li key={feature.id}>
            {feature.label}: {feature.value}
          </li>
        ))}
      </ul>
      {service.invoices[0] ? (
        <p className="mt-6 text-sm">Latest invoice {formatMoney(service.invoices[0].amount)}</p>
      ) : null}
    </div>
  );
}
