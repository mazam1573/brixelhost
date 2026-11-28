import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminHome() {
  const [orders, leads, services, tickets] = await Promise.all([
    db.order.count(),
    db.lead.count({ where: { status: "NEW" } }),
    db.service.count({ where: { status: "ACTIVE" } }),
    db.ticket.count({ where: { status: { in: ["OPEN", "PENDING"] } } }),
  ]);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Orders", orders],
          ["New leads", leads],
          ["Active services", services],
          ["Open tickets", tickets],
        ].map(([label, value]) => (
          <Card key={String(label)}>
            <CardHeader>
              <CardTitle>{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
