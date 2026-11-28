import { auth } from "@/lib/auth";
import { getInvoice } from "@/modules/billing/service";
import { notFound } from "next/navigation";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;
  const invoice = await getInvoice(id);
  if (!invoice || invoice.userId !== session!.user.id) notFound();
  return (
    <article className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8">
      <p className="text-xs uppercase tracking-widest text-slate-500">Invoice</p>
      <h1 className="mt-2 text-2xl font-semibold">{invoice.number}</h1>
      <p className="mt-4 text-3xl font-semibold">{formatMoney(invoice.amount, invoice.currency)}</p>
      <dl className="mt-6 space-y-2 text-sm text-slate-600">
        <div className="flex justify-between">
          <dt>Status</dt>
          <dd>{invoice.status}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Due</dt>
          <dd>{formatDate(invoice.dueAt)}</dd>
        </div>
        {invoice.service ? (
          <div className="flex justify-between">
            <dt>Service</dt>
            <dd>{invoice.service.package.name}</dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-8 text-xs text-slate-400">BrixelHost · PDF export ships with the next billing polish pass.</p>
    </article>
  );
}
