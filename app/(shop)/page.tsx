import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { ProductGrid } from "@/components/shop/ProductCard";
import { ProductImage } from "@/components/shop/ProductImage";
import { PRODUCTS_PER_PAGE } from "@/lib/constants";
import { db } from "@/lib/db";
import { cardInclude, getCategories, getStore, visibleProducts } from "@/lib/shop";
import { discountPercent, formatPrice, whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { alternates: { canonical: "/" } };

type Params = Partial<Record<"q" | "category" | "brand" | "sort" | "min" | "max" | "deals" | "page", string>>;

const SORTS: Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput[] }> = {
  new: { label: "Newest", orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
  "price-low": { label: "Price: low to high", orderBy: [{ price: "asc" }] },
  "price-high": { label: "Price: high to low", orderBy: [{ price: "desc" }] },
};

function href(params: Params, changes: Params) {
  const query = new URLSearchParams(Object.entries({ ...params, page: undefined, ...changes }).filter((e): e is [string, string] => Boolean(e[1])));
  return query.size ? `/?${query}` : "/";
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const params = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])) as Params;
  const { q, category, brand, deals } = params;
  const sort = params.sort && SORTS[params.sort] ? params.sort : "new";
  const naira = (value?: string) => (value && Number(value) >= 0 ? Math.round(Number(value) * 100) : undefined);
  const min = naira(params.min);
  const max = naira(params.max);
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  const isFront = !q && !category && !brand && !deals && min === undefined && max === undefined && page === 1 && sort === "new";

  const onSale: Prisma.ProductWhereInput = { priceVisibility: "SHOW_PRICE", compareAtPrice: { gt: db.product.fields.price } };
  const where: Prisma.ProductWhereInput = {
    ...visibleProducts,
    AND: [
      category ? { category: { active: true, OR: [{ slug: category }, { parent: { slug: category } }] } } : {},
      brand ? { brand: { slug: brand, active: true } } : {},
      deals ? onSale : {},
      min !== undefined || max !== undefined ? { priceVisibility: "SHOW_PRICE", price: { gte: min, lte: max } } : {},
      q ? { OR: (["name", "sku", "description"] as const).map((key) => ({ [key]: { contains: q, mode: "insensitive" as const } }))
            .concat([{ brand: { name: { contains: q, mode: "insensitive" } } } as never, { category: { name: { contains: q, mode: "insensitive" } } } as never]) } : {},
    ],
  };

  const [products, total, categories, brands, dealItems, store] = await Promise.all([
    db.product.findMany({ where, include: cardInclude, orderBy: SORTS[sort].orderBy, skip: (page - 1) * PRODUCTS_PER_PAGE, take: PRODUCTS_PER_PAGE }),
    db.product.count({ where }),
    getCategories(),
    db.brand.findMany({ where: { active: true, products: { some: visibleProducts } }, select: { name: true, slug: true }, orderBy: { name: "asc" } }),
    isFront ? db.product.findMany({ where: { ...visibleProducts, status: "PUBLISHED", ...onSale }, include: cardInclude, orderBy: { updatedAt: "desc" }, take: 6 }) : Promise.resolve([]),
    getStore(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
  const activeCategory = categories.flatMap((c) => [c, ...c.children]).find((c) => c.slug === category);
  const title = q ? `Results for “${q}”` : deals ? "Deals" : activeCategory?.name ?? "All products";
  const bestOff = Math.max(0, ...dealItems.map((p) => discountPercent(p.price, p.compareAtPrice) ?? 0));

  const categoryLinks = (
    <ul className="space-y-0.5 text-sm">
      <li><Link href="/" className={`block rounded-md px-2.5 py-1.5 hover:bg-enkays-50 ${!category && !deals ? "bg-enkays-50 font-bold" : ""}`}>All products</Link></li>
      {categories.map((c) => (
        <li key={c.id}>
          <Link href={href(params, { category: c.slug, deals: undefined })} className={`block rounded-md px-2.5 py-1.5 hover:bg-enkays-50 ${category === c.slug ? "bg-enkays-50 font-bold" : ""}`}>{c.name}</Link>
          {c.children.map((child) => (
            <Link key={child.id} href={href(params, { category: child.slug, deals: undefined })} className={`block rounded-md py-1 pl-6 pr-2 text-ink-500 hover:bg-enkays-50 ${category === child.slug ? "font-bold text-ink-900" : ""}`}>{child.name}</Link>
          ))}
        </li>
      ))}
    </ul>
  );

  const filters = (
    <form key={JSON.stringify(params)} action="/" className="space-y-3 text-sm">
      {q && <input type="hidden" name="q" value={q} />}
      {category && <input type="hidden" name="category" value={category} />}
      {deals && <input type="hidden" name="deals" value="1" />}
      <fieldset>
        <legend className="mb-1.5 font-bold">Price (₦)</legend>
        <div className="flex items-center gap-2">
          <input name="min" type="number" min="0" inputMode="numeric" defaultValue={params.min} placeholder="Min" aria-label="Minimum price" className="field" />
          <input name="max" type="number" min="0" inputMode="numeric" defaultValue={params.max} placeholder="Max" aria-label="Maximum price" className="field" />
        </div>
      </fieldset>
      {brands.length > 0 && (
        <label className="block">
          <span className="mb-1.5 block font-bold">Brand</span>
          <select name="brand" defaultValue={brand ?? ""} className="field">
            <option value="">All brands</option>
            {brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </select>
        </label>
      )}
      <label className="block">
        <span className="mb-1.5 block font-bold">Sort by</span>
        <select name="sort" defaultValue={sort} className="field">
          {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
        </select>
      </label>
      <button className="btn-green w-full">Apply</button>
    </form>
  );

  return (
    <div className="flex items-start gap-4">
      <aside className="hidden w-56 shrink-0 space-y-3 lg:block">
        <nav aria-label="Categories" className="panel p-2">{categoryLinks}</nav>
        <div className="panel p-3">{filters}</div>
      </aside>

      <div className="min-w-0 flex-1 space-y-4">
        {isFront && (
          <>
            <section className="grid gap-3 md:grid-cols-[1fr_220px]">
              <div className="relative overflow-hidden rounded-lg bg-palm-600 px-5 py-6 text-white sm:px-8 sm:py-9">
                <h1 className="max-w-md text-3xl font-extrabold leading-[1.05] sm:text-4xl">Stock your kitchen from your phone</h1>
                <p className="mt-2 max-w-sm text-sm text-white">Add items to your cart, then we confirm your order with you on WhatsApp.</p>
                <a href={bestOff ? "#deals" : "#products"} className="btn mt-4 bg-white text-palm-700 hover:bg-garri-100">{bestOff ? `Shop deals up to ${bestOff}% off` : "Shop now"}</a>
              </div>
              <div className="hidden flex-col gap-3 md:flex">
                {store.whatsapp && (
                  <a href={whatsappLink(store.whatsapp, "Hello Enkays, I need help finding an item.")} target="_blank" rel="noopener noreferrer" className="panel flex-1 p-4 hover:border-enkays-400">
                    <b className="block">Can&apos;t find an item?</b><span className="text-sm text-ink-500">Ask us on WhatsApp</span>
                  </a>
                )}
                <Link href="/track" className="panel flex-1 p-4 hover:border-enkays-400"><b className="block">Already ordered?</b><span className="text-sm text-ink-500">Check your order status</span></Link>
              </div>
            </section>

            {categories.length > 0 && (
              <nav aria-label="Shop by category" className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
                {categories.map((c) => <Link key={c.id} href={href({}, { category: c.slug })} className="shrink-0 rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm font-semibold">{c.name}</Link>)}
              </nav>
            )}

            {dealItems.length > 0 && (
              <section id="deals" className="scroll-mt-32 overflow-hidden rounded-lg border border-palm-100 bg-white">
                <div className="flex items-center justify-between bg-palm-50 px-4 py-2.5">
                  <h2 className="text-lg font-extrabold text-palm-700">Deals</h2>
                  <Link href="/?deals=1" className="text-sm font-bold text-palm-700 hover:underline">See all deals</Link>
                </div>
                <div className="flex snap-x gap-2 overflow-x-auto p-2 sm:p-3">
                  {dealItems.map((p) => (
                    <Link key={p.id} href={`/products/${p.slug}`} className="w-36 shrink-0 snap-start rounded-md p-1.5 hover:bg-ink-50 sm:w-44">
                      <div className="aspect-square overflow-hidden rounded-md"><ProductImage src={p.images[0]?.secureUrl} alt="" className="h-full w-full" /></div>
                      <p className="mt-1.5 truncate text-sm text-ink-700">{p.name}</p>
                      <p className="font-display font-extrabold">{formatPrice(p.price)}</p>
                      <p className="text-xs"><s className="text-ink-400">{formatPrice(p.compareAtPrice!)}</s> <b className="text-palm-700">-{discountPercent(p.price, p.compareAtPrice)}%</b></p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <section id="products" className="scroll-mt-32 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            {isFront ? <h2 className="text-xl font-extrabold">{title}</h2> : <h1 className="text-xl font-extrabold">{title}</h1>}
            <p className="text-sm text-ink-500">{total} {total === 1 ? "item" : "items"}{!isFront && <> · <Link href="/" className="font-semibold text-enkays-700 hover:underline">Clear filters</Link></>}</p>
          </div>

          <details className="panel lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 p-3 text-sm font-bold"><SlidersHorizontal size={16} aria-hidden />Filter and sort</summary>
            <div className="border-t border-ink-100 p-3">{filters}</div>
          </details>

          {products.length ? (
            <ProductGrid products={products} className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-4" />
          ) : (
            <div className="panel p-8 text-center">
              <p className="font-bold">No items match</p>
              <p className="mt-1 text-sm text-ink-500">Try a shorter search word or clear the filters.</p>
              <Link href="/" className="btn-green mt-4">Show all products</Link>
            </div>
          )}

          {totalPages > 1 && (
            <nav aria-label="Pages" className="flex items-center justify-center gap-3 pt-3 text-sm">
              {page > 1 && <Link href={href(params, { page: page > 2 ? String(page - 1) : undefined })} className="btn-line">Previous</Link>}
              <span className="text-ink-500">Page {page} of {totalPages}</span>
              {page < totalPages && <Link href={href(params, { page: String(page + 1) })} className="btn-line">Next</Link>}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
