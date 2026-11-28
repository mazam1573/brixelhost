import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { fulfillAction, markPaidAction, provisionLiveAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default async function OrdersAdminPage() {
  const orders = await db.order.findMany({
    include: { user: true, items: { include: { package: true } }, services: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <h1 className="text-2xl font-semibold">Orders</h1>
      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{order.number}</p>
                <p className="text-sm text-slate-500">
                  {order.user.email} · {formatDate(order.createdAt)} · {formatMoney(order.total)}
                </p>
              </div>
              <Badge tone={order.status === "ACTIVE" ? "green" : order.status === "PENDING_PAYMENT" ? "amber" : "teal"}>
                {order.status}
              </Badge>
            </div>
            <ul className="mt-3 text-sm text-slate-600">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.package.name} · {item.cycleMonths} mo
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              {order.status === "PENDING_PAYMENT" ? (
                <form action={markPaidAction}>
                  <input type="hidden" name="orderId" value={order.id} />
                  <Button size="sm" type="submit">
                    Mark paid
                  </Button>
                </form>
              ) : null}
              {order.status === "PROVISIONING_MANUAL" || order.services.some((s) => s.status === "PENDING") ? (
                <form action={fulfillAction} className="flex flex-1 flex-col gap-2 sm:flex-row">
                  <input type="hidden" name="orderId" value={order.id} />
                  <Textarea name="credentials" placeholder="cPanel user / password / nameservers" className="min-h-16" />
                  <Button size="sm" type="submit">
                    Email credentials
                  </Button>
                </form>
              ) : null}
            </div>
            {order.services.map((service) => (
              <form key={service.id} action={provisionLiveAction} className="mt-3">
                <input type="hidden" name="serviceId" value={service.id} />
                <Button variant="outline" size="sm" type="submit">
                  Provision via adapter ({service.provider})
                </Button>
              </form>
            ))}
          </article>
        ))}
      </div>
    </div>
  );
}
