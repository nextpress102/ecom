import Link from "next/link";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/shop/ProductCard";
import { serializeProducts } from "@/lib/utils";

interface ProductSectionProps {
  title: string;
  viewAllHref: string;
  query: Record<string, string>;
}

async function getProducts(query: Record<string, string>) {
  try {
    const where: Record<string, unknown> = { status: "ACTIVE" };
    if (query.featured === "true") where.featured = true;
    if (query.sale === "true") where.salePrice = { not: null };
    if (query.category) {
      const cat = await prisma.category.findUnique({ where: { slug: query.category } });
      if (cat) where.categoryId = cat.id;
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        images: { take: 1, orderBy: { sortOrder: "asc" } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    });

    return serializeProducts(products);
  } catch {
    return [];
  }
}

export default async function ProductSection({
  title,
  viewAllHref,
  query,
}: ProductSectionProps) {
  const products = await getProducts(query);

  if (products.length === 0) return null;

  return (
    <section className="py-16 md:py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <h2 className="font-heading text-3xl md:text-4xl font-light tracking-wide">
            {title}
          </h2>
          <Link href={viewAllHref} className="luxury-link">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, i) => (
            <ProductCard key={product.id as string} product={product as never} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
