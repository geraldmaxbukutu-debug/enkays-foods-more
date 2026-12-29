import Link from "next/link";
import type { Metadata } from "next";
import { Footer } from "@/components/shop/Footer";
import { ProductImage } from "@/components/shop/ProductImage";
import { db } from "@/lib/db";
import { cardInclude, getCategories, getStore, visibleProducts } from "@/lib/shop";
import { formatPrice, whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Welcome" };

const TILTS = ["-rotate-3", "rotate-2 translate-y-6", "rotate-1 -translate-y-2", "-rotate-2 translate-y-4"];

export default async function WelcomePage() {
  const [shelf, categories, store] = await Promise.all([
    db.product.findMany({ where: { ...visibleProducts, status: "PUBLISHED", priceVisibility: "SHOW_PRICE" }, include: cardInclude, orderBy: [{ featured: "desc" }, { createdAt: "asc" }], take: 4 }).catch(() => []),
    getCategories(),
    getStore(),
  ]);
  const ask = store.whatsapp ? whatsappLink(store.whatsapp, "Hello Enkays, I would like to order.") : null;

  return (
    <div className="bg-white">
      <div className="overflow-hidden bg-enkays-800 text-white">
        <header className="wrap flex items-center justify-between py-4">
          <p className="font-display text-2xl font-extrabold leading-none">Enkays<span className="block text-[11px] font-semibold text-garri-300">Foods &amp; More</span></p>
          <Link href="/" className="btn border border-white/40 hover:bg-white/10">Skip to shop</Link>
        </header>
        <section className="wrap grid items-center gap-10 pb-16 pt-8 lg:grid-cols-2 lg:pb-24 lg:pt-14">
          <div>
            <h1 className="text-5xl font-extrabold leading-[.95] tracking-tight sm:text-7xl">Your kitchen shelf, filled from your phone.</h1>
            <p className="mt-5 max-w-md text-lg text-enkays-100">Rice, beans, garri, oil, spices and more. Pick what you need, send your order, and we confirm it with you on WhatsApp.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn-buy px-8 py-4 text-base">Start shopping</Link>
              {ask && <a href={ask} target="_blank" rel="noopener noreferrer" className="btn bg-white px-6 py-4 text-base text-enkays-800 hover:bg-enkays-50">Chat on WhatsApp</a>}
            </div>
          </div>
          {shelf.length > 0 && (
            <ul className="mx-auto grid w-full max-w-md grid-cols-2 gap-x-4 gap-y-8 pb-4" aria-label="Some items from the shop">
              {shelf.map((p, i) => (
                <li key={p.id} className={TILTS[i]}>
                  <Link href={`/products/${p.slug}`} className="block transition-transform hover:-translate-y-1">
                    <span className="block aspect-square overflow-hidden rounded-lg border-4 border-white bg-white shadow-2xl"><ProductImage src={p.images[0]?.secureUrl} alt={p.name} eager className="h-full w-full" /></span>
                    <span className="price-tag -mt-4 ml-3 inline-block -rotate-2 text-base shadow-lg">{formatPrice(p.price)}</span>
                    <span className="mt-1 block truncate text-sm font-semibold">{p.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="wrap py-14 sm:py-20">
        <h2 className="text-3xl font-extrabold sm:text-4xl">How ordering works</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-3">
          {[
            ["Fill your cart", "Browse by category or search, then add what you need."],
            ["Send your order", "Enter your name and phone, choose delivery or pickup, and send it on WhatsApp."],
            ["We confirm", "We check stock, tell you any delivery fee and agree payment before anything moves."],
          ].map(([title, text], i) => (
            <li key={title} className="border-t-4 border-enkays-700 pt-4">
              <span className="font-display text-5xl font-extrabold text-palm-500">{i + 1}</span>
              <h3 className="mt-2 text-lg font-extrabold">{title}</h3>
              <p className="mt-1 text-ink-500">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {categories.length > 0 && (
        <section className="bg-garri-100 py-14 sm:py-20">
          <div className="wrap">
            <h2 className="text-3xl font-extrabold sm:text-4xl">What&apos;s on the shelves</h2>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {categories.map((c) => (
                <li key={c.id}><Link href={`/?category=${encodeURIComponent(c.slug)}`} className="font-display text-2xl font-extrabold text-enkays-800 underline decoration-garri-400 decoration-4 underline-offset-4 hover:decoration-palm-500 sm:text-4xl">{c.name}</Link></li>
              ))}
            </ul>
            <Link href="/" className="btn-green mt-10 px-8 py-4 text-base">See all products</Link>
          </div>
        </section>
      )}

      <div className="[&_footer]:mt-0 [&_footer]:pb-0"><Footer store={store} /></div>
    </div>
  );
}
