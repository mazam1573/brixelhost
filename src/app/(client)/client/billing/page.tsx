import { auth } from "@/lib/auth";
import { listInvoices } from "@/modules/billing/service";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; paid?: string }>;
}) {
  const session = await auth();
  const { order, paid } = await searchParams;
  const invoices = await listInvoices(session!.user.id);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Billing</h1>
      {order ? (
        <p className="mt-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-900">
          Order {order} placed. Pay by bank transfer or wait for Stripe confirmation, then we provision.
        </p>
      ) : null}
      {paid ? (
        <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">Payment received for {paid}.</p>
      ) : null}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Invoice</th>
              <th>Amount</th>
              <th>Due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-t border-slate-100">
                <td className="p-3">
                  <Link href={`/client/billing/${invoice.id}`} className="font-medium text-teal-800">
                    {invoice.number}
                  </Link>
                </td>
                <td>{formatMoney(invoice.amount, invoice.currency)}</td>
                <td>{formatDate(invoice.dueAt)}</td>
                <td>
                  <Badge tone={invoice.status === "PAID" ? "green" : invoice.status === "OVERDUE" ? "red" : "amber"}>
                    {invoice.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
