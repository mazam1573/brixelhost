import { LeadForm } from "@/components/marketing/lead-form";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="text-4xl font-semibold">Contact</h1>
      <p className="mt-3 text-slate-600">Sales, billing, or a human on a ticket. We answer in the same queue.</p>
      <div className="mt-8">
        <LeadForm type="CONTACT" />
      </div>
    </div>
  );
}
