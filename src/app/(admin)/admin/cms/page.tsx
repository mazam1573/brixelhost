import { listFaqs, listPages, listPosts } from "@/modules/cms/service";
import { saveFaqAction, savePageAction, savePostAction } from "../actions";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function CmsPage() {
  const [pages, faqs, posts] = await Promise.all([listPages(), listFaqs(), listPosts(false)]);
  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-2xl font-semibold">CMS</h1>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {pages.map((page) => (
            <form key={page.id} action={savePageAction} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
              <input type="hidden" name="id" value={page.id} />
              <Label>Title</Label>
              <Input name="title" defaultValue={page.title} />
              <Label>Slug</Label>
              <Input name="slug" defaultValue={page.slug} />
              <Label>SEO title</Label>
              <Input name="seoTitle" defaultValue={page.seoTitle ?? ""} />
              <Label>SEO description</Label>
              <Input name="seoDescription" defaultValue={page.seoDescription ?? ""} />
              <Label>Content (HTML)</Label>
              <Textarea name="content" defaultValue={page.content} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="published" defaultChecked={page.published} /> Published
              </label>
              <Button size="sm" type="submit">
                Save page
              </Button>
            </form>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-xl font-semibold">FAQs</h2>
        <form action={saveFaqAction} className="mt-4 max-w-xl space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
          <Input name="question" placeholder="Question" required />
          <Textarea name="answer" placeholder="Answer" required />
          <Input name="sortOrder" type="number" defaultValue={faqs.length + 1} />
          <Button size="sm" type="submit">
            Add FAQ
          </Button>
        </form>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Blog</h2>
        <form action={savePostAction} className="mt-4 max-w-xl space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
          <Input name="title" placeholder="Title" required />
          <Input name="slug" placeholder="slug" required />
          <Input name="excerpt" placeholder="Excerpt" required />
          <Textarea name="content" placeholder="HTML content" required />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked /> Publish now
          </label>
          <Button size="sm" type="submit">
            Save post
          </Button>
        </form>
        <ul className="mt-4 text-sm text-slate-600">
          {posts.map((post) => (
            <li key={post.id}>{post.title}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
