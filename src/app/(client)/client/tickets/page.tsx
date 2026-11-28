import { auth } from "@/lib/auth";
import { listTickets } from "@/modules/support/service";
import { createTicketAction, replyTicketAction } from "../actions";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function TicketsPage() {
  const session = await auth();
  const tickets = await listTickets(session!.user.id);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Support</h1>
      <form action={createTicketAction} className="mt-6 max-w-lg space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <Label>Subject</Label>
        <Input name="subject" required />
        <Label>Message</Label>
        <Textarea name="body" required />
        <Button type="submit">Open ticket</Button>
      </form>
      <div className="mt-8 space-y-4">
        {tickets.map((ticket) => (
          <article key={ticket.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{ticket.subject}</h2>
              <Badge>{ticket.status}</Badge>
            </div>
            <div className="mt-3 space-y-2 text-sm">
              {ticket.messages.map((message) => (
                <p key={message.id}>
                  <span className="font-medium">{message.user.name}:</span> {message.body}
                </p>
              ))}
            </div>
            <form action={replyTicketAction} className="mt-4 space-y-2">
              <input type="hidden" name="ticketId" value={ticket.id} />
              <Textarea name="body" required />
              <Button size="sm" type="submit">
                Reply
              </Button>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
