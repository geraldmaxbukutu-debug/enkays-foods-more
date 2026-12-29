# Enkays Foods & More

Production-oriented Next.js storefront and admin platform for a modern Nigerian foodstuff brand.

## Brand direction

Enkays Foods & More is food-first: grains, beans, garri and cassava products, flour, oils, spices, pantry staples, packaged foods and related everyday essentials. The experience is intentionally premium, modern and lightly futuristic while keeping product discovery and ordering simple.

## Ordering model

Customers browse, add items to a cart and check out with their name, phone and either a delivery address or pickup. The order is saved (it appears under Admin → Orders) and the customer sends it to Enkays on WhatsApp. There is **no online payment**; stock, delivery fee and payment are agreed when the order is confirmed. Items set to "Phone" are ordered by call.

Stock is not reduced automatically when an order is placed. Update it on the product after confirming.

## Pages

| Route | What it is |
|---|---|
| `/` | All products, with categories, filters, search and deals |
| `/welcome` | Intro page, shown automatically on a device's first visit to `/` |
| `/products/[slug]` | Product, options, reviews |
| `/cart`, `/checkout`, `/track` | Cart, order, order status |
| `/admin` | Orders, products, categories and brands, reviews, customers, store settings |

**Before going live:** sign in to Admin → Store settings and enter the real WhatsApp and phone numbers.

A "deal" is any product whose compare-at price is higher than its price.

## Stack

- Next.js App Router + React + TypeScript
- Tailwind CSS + Lucide
- PostgreSQL + Prisma
- Auth.js / NextAuth
- Zod + Sonner
- Cloudinary media abstraction
- Versioned `/api/v1/*` APIs

## Development

```bash
npm install
cp .env.example .env
npm run db:generate
npx prisma migrate deploy
npm run db:seed
npm run typecheck
npm test
npm run lint
npm run build
```

`SEED_ADMIN_PASSWORD` must be supplied in the environment and contain at least 12 characters. Seed data is demo data only and does not represent real transactions or inventory.

## Production direction

The website, future mobile client, database, media layer and APIs are designed as a shared commerce platform. Mobile clients must use the versioned backend APIs and must never connect directly to PostgreSQL.

## Deployment

Production deployments are triggered from the `foundation/session-1` branch through Vercel. PostgreSQL is provided by Supabase and product media is handled through Cloudinary.

Production Prisma migrations are deployed automatically during the Vercel build.
