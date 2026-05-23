import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";

type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
};

const fallbackCategories: CategoryItem[] = [
  { id: "1", name: "Women", slug: "women", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80" },
  { id: "2", name: "Men", slug: "men", image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&q=80" },
  { id: "3", name: "Girls", slug: "girls", image: "https://images.unsplash.com/photo-1519238263530-99d27d2a8f11?w=800&q=80" },
  { id: "4", name: "Accessories", slug: "accessories", image: "https://images.unsplash.com/photo-1523170335258-f5ed11844cdb?w=800&q=80" },
];

export default async function FeaturedCategories() {
  let categories: CategoryItem[] = fallbackCategories;

  try {
    categories = await prisma.category.findMany({
      where: { slug: { in: ["women", "men", "girls", "accessories"] } },
      take: 4,
    });
    if (categories.length === 0) categories = fallbackCategories;
  } catch {
    categories = fallbackCategories;
  }

  return (
    <section className="py-16 md:py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="section-title mb-12">Shop by Category</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden"
            >
              {cat.image && (
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              )}
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
              <div className="absolute inset-0 flex items-end p-6">
                <h3 className="text-white font-heading text-2xl md:text-3xl font-light">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
