import Link from "next/link";
import Image from "next/image";

export default function SaleBanners() {
  return (
    <section className="py-8 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/shop?sale=true" className="group relative aspect-[16/9] overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80"
            alt="Summer Sale"
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <div className="text-center text-white">
              <p className="text-xs uppercase tracking-luxury mb-2">Limited Time</p>
              <h3 className="font-heading text-3xl md:text-4xl font-light">Summer Sale</h3>
              <p className="text-sm mt-2 opacity-90">Up to 40% Off</p>
            </div>
          </div>
        </Link>
        <Link href="/shop?category=new-in" className="group relative aspect-[16/9] overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80"
            alt="New Arrivals"
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <div className="text-center text-white">
              <p className="text-xs uppercase tracking-luxury mb-2">Just Dropped</p>
              <h3 className="font-heading text-3xl md:text-4xl font-light">New Arrivals</h3>
              <p className="text-sm mt-2 opacity-90">Explore the Collection</p>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
