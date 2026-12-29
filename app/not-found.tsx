import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap py-24 text-center">
      <h1 className="text-3xl font-extrabold">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-ink-500">The item may have been removed.</p>
      <Link href="/" className="btn-buy mt-6">Browse all products</Link>
    </main>
  );
}
