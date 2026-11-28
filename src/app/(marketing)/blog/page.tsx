import Link from "next/link";
import { listPosts } from "@/modules/cms/service";

export const metadata = { title: "Blog" };

export default async function BlogPage() {
  const posts = await listPosts();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-semibold">Blog</h1>
      <div className="mt-8 space-y-6">
        {posts.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="block rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">{post.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
