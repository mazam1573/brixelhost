import { listCustomers } from "@/modules/portal/service";
import { db } from "@/lib/db";
import { approveCancelAction, upgradeAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import Link from "next/link";

export default async function CustomersPage() {
  const customers = await listCustomers();
  const packages = await db.package.findMany({ orderBy: { name: "asc" } });
  const pendingCancel = await db.service.findMany({
    where: { status: "PENDING_CANCEL" },
    include: { user: true, package: true },
  });
  return (
    <div>
      <h1 className="text-2xl font-semibold">Customers</h1>
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Customer</th>
              <th>Services</th>
              <th>Orders</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((user) => (
              <tr key={user.id} className="border-t border-slate-100">
                <td className="p-3">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-slate-500">{user.email}</p>
                </td>
                <td>{user._count.services}</td>
                <td>{user._count.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pendingCancel.length ? (
        <section className="mt-10">
          <h2 className="font-semibold">Cancel requests</h2>
          {pendingCancel.map((service) => (
            <form key={service.id} action={approveCancelAction} className="mt-3 flex items-center justify-between rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <p className="text-sm">
                {service.user.email} · {service.package.name}
              </p>
              <input type="hidden" name="serviceId" value={service.id} />
              <Button size="sm" variant="danger" type="submit">
                Approve cancel
              </Button>
            </form>
          ))}
        </section>
      ) : null}
      <section className="mt-10 max-w-lg rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Upgrade a service</h2>
        <form action={upgradeAction} className="mt-3 space-y-3">
          <Select name="serviceId" required>
            <option value="">Select service</option>
            {(await db.service.findMany({ include: { user: true, package: true } })).map((service) => (
              <option key={service.id} value={service.id}>
                {service.user.email} · {service.package.name}
              </option>
            ))}
          </Select>
          <Select name="packageId" required>
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name}
              </option>
            ))}
          </Select>
          <Button type="submit">Apply upgrade</Button>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          Staff impersonation: open a ticket as the customer from{" "}
          <Link href="/admin/tickets" className="underline">
            tickets
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
