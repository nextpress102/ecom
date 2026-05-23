"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface WishlistItem {
  id: string;
  product: {
    id: string;
    title: string;
    slug: string;
    price: number;
    salePrice: number | null;
    images: { imageUrl: string }[];
  };
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const removeItem = async (productId: string) => {
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center">Loading...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Heart className="w-16 h-16 mx-auto text-gray-border mb-6" />
        <h1 className="font-heading text-3xl font-light mb-4">Your Wishlist is Empty</h1>
        <Link href="/shop" className="btn-primary">Discover Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <h1 className="font-heading text-3xl md:text-4xl font-light mb-8">Wishlist</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {items.map((item) => {
          const price = item.product.salePrice ?? item.product.price;
          return (
            <div key={item.id} className="group">
              <Link href={`/product/${item.product.slug}`}>
                <div className="relative aspect-[3/4] bg-gray-light overflow-hidden mb-3">
                  {item.product.images?.[0]?.imageUrl && (
                    <Image
                      src={item.product.images[0].imageUrl}
                      alt={item.product.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  )}
                </div>
              </Link>
              <h3 className="text-sm font-medium">{item.product.title}</h3>
              <p className="text-sm mt-1">{formatPrice(price)}</p>
              <button
                onClick={() => removeItem(item.product.id)}
                className="text-xs text-gray-muted hover:text-black mt-2"
              >
                Remove
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
