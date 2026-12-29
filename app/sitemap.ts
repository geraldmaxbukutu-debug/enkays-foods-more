import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

import { SITE_URL } from "@/lib/constants";
import { visibleProducts } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseEntries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/categories`, changeFrequency: "weekly", priority: 0.7 },
  ];

  try {
    const products = await db.product.findMany({
      where: visibleProducts,
      select: { slug: true, updatedAt: true },
    });

    return [
      ...baseEntries,
      ...products.map((product) => ({
        url: `${SITE_URL}/products/${product.slug}`,
        lastModified: product.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return baseEntries;
  }
}
