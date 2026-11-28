import { listFaqs } from "@/modules/cms/service";

export const metadata = { title: "Help" };

export default async function HelpPage() {
  const faqs = await listFaqs();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-semibold">Knowledge base</h1>
      <div className="mt-8 space-y-4">
        {faqs.map((faq) => (
          <article key={faq.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">{faq.question}</h2>
            <p className="mt-2 text-sm text-slate-600">{faq.answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
