"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { formatPrice, getDiscountPercent } from "@/lib/utils";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  salePrice: number | null;
  images?: { imageUrl: string; altText?: string | null }[];
  category?: { name: string };
}

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const discount = getDiscountPercent(product.price, product.salePrice);
  const displayPrice = product.salePrice ?? product.price;
  const imageUrl = product.images?.[0]?.imageUrl;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="product-card group"
    >
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-[3/4] bg-gray-light overflow-hidden mb-3">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-muted text-sm">
              No Image
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-3 left-3 bg-black text-white text-[10px] uppercase tracking-wide px-2 py-1">
              -{discount}%
            </span>
          )}
          <button
            className="absolute top-3 right-3 p-2 bg-white/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => e.preventDefault()}
            aria-label="Add to wishlist"
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-1">
          {product.category && (
            <p className="text-[10px] uppercase tracking-luxury text-gray-muted">
              {product.category.name}
            </p>
          )}
          <h3 className="text-sm font-medium leading-snug group-hover:opacity-70 transition-opacity">
            {product.title}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{formatPrice(displayPrice)}</span>
            {product.salePrice && (
              <span className="text-sm text-gray-muted line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
