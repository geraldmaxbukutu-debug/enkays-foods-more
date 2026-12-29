"use client";

export default function ShopError({ reset }: { reset: () => void }) {
  return (
    <div className="panel mx-auto max-w-lg p-8 text-center">
      <h1 className="text-2xl font-extrabold">This page didn&apos;t load</h1>
      <p className="mt-2 text-sm text-ink-500">We couldn&apos;t reach the store. Check your connection and try again.</p>
      <button onClick={reset} className="btn-green mt-5">Try again</button>
    </div>
  );
}
