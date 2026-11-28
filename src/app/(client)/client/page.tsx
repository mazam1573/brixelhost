import { auth } from "@/lib/auth";
import { listServices } from "@/modules/portal/service";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { cancelServiceAction } from "./actions";
import { Button } from "@/components/ui/button";

export default async function ClientHome() {
  const session = await auth();
  const services = await listServices(session!.user.id);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Overview</h1>
      <p className="mt-1 text-sm text-slate-500">Services, renew dates, and locations — even while provisioning is manual.</p>
      <div className="mt-6 space-y-4">
        {services.length === 0 ? (
          <p className="text-slate-600">
            No services yet. <Link href="/pricing" className="font-semibold text-teal-800">Choose a plan</Link>
          </p>
        ) : (
          services.map((service) => (
            <article key={service.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{service.package.name}</h2>
                  <p className="text-sm text-slate-500">
                    {service.package.product.name}
                    {service.location ? ` · ${service.location.city}` : ""}
                    {service.renewsAt ? ` · renews ${formatDate(service.renewsAt)}` : ""}
                  </p>
                </div>
                <Badge tone={service.status === "ACTIVE" ? "green" : "amber"}>{service.status}</Badge>
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <Link href={`/client/services/${service.id}`} className="font-semibold text-teal-800">
                  Manage
                </Link>
                {service.status === "ACTIVE" ? (
                  <form action={cancelServiceAction}>
                    <input type="hidden" name="serviceId" value={service.id} />
                    <Button variant="ghost" size="sm" type="submit">
                      Request cancel
                    </Button>
                  </form>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
