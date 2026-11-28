import { listTickets } from "@/modules/support/service";
import { ticketCloseAction, ticketReplyAction } from "../actions";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function AdminTicketsPage() {
  const tickets = await listTickets();
  return (
    <div>
      <h1 className="text-2xl font-semibold">Tickets</h1>
      <div className="mt-6 space-y-4">
        {tickets.map((ticket) => (
          <article key={ticket.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">{ticket.subject}</h2>
              <Badge>{ticket.status}</Badge>
            </div>
            <p className="text-sm text-slate-500">{ticket.user.email}</p>
            <div className="mt-3 space-y-2 text-sm">
              {ticket.messages.map((message) => (
                <p key={message.id}>
                  <span className="font-medium">{message.user.name}:</span> {message.body}
                </p>
              ))}
            </div>
            <form action={ticketReplyAction} className="mt-4 space-y-2">
              <input type="hidden" name="ticketId" value={ticket.id} />
              <Textarea name="body" required />
              <div className="flex gap-2">
                <Button size="sm" type="submit">
                  Reply
                </Button>
              </div>
            </form>
            <form action={ticketCloseAction} className="mt-2">
              <input type="hidden" name="ticketId" value={ticket.id} />
              <Button size="sm" variant="outline" type="submit">
                Close
              </Button>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
