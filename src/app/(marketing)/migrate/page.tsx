import { LeadForm } from "@/components/marketing/lead-form";

export const metadata = { title: "Migrate" };

export default function MigratePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-4xl font-semibold">Free migration, scheduled around your traffic</h1>
      <ol className="mt-8 list-decimal space-y-3 pl-5 text-slate-700">
        <li>We inventory domains, mailboxes, crons, and PHP versions.</li>
        <li>A staged copy lands on BrixelHost while your live site keeps serving.</li>
        <li>You verify checkout, forms, and admin.</li>
        <li>DNS cutover with a 14-day rollback copy.</li>
      </ol>
      <div className="mt-10">
        <LeadForm type="MIGRATION" />
      </div>
    </div>
  );
}
