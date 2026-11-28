import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-full place-items-center px-4">
      <div className="text-center">
        <p className="text-sm font-semibold text-teal-700">404</p>
        <h1 className="mt-2 text-3xl font-semibold">Page not found</h1>
        <Link href="/" className="mt-6 inline-block text-sm font-semibold text-teal-800">
          Back home
        </Link>
      </div>
    </div>
  );
}
