"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Minus, Plus, Star, Truck, RotateCcw, Shield } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSession } from "next-auth/react";
import ProductCard from "@/components/shop/ProductCard";
import { formatPrice, getDiscountPercent, parseSizes, parseColors } from "@/lib/utils";

interface ProductData {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  salePrice: number | null;
  stock: number;
  sizes: string;
  colors: string;
  brand: string;
  sku: string;
  images: { imageUrl: string; altText?: string }[];
  category: { name: string; slug: string };
  reviews: { id: string; rating: number; comment?: string; user: { name: string }; createdAt: string }[];
  avgRating: number;
  related: ProductData[];
}

export default function ProductPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { addToCart, isLoading } = useCart();
  const { data: session } = useSession();

  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data || data.error || !data.id) {
          setProduct(null);
          return;
        }
        setProduct({ ...data, images: data.images ?? [] });
        const sizes = parseSizes(data.sizes || "");
        const colors = parseColors(data.colors || "");
        if (sizes.length) setSelectedSize(sizes[0]);
        if (colors.length) setSelectedColor(colors[0]);
        setSelectedImage(0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = async () => {
    if (!product) return;
    await addToCart(product.id, quantity, selectedSize, selectedColor);
  };

  const handleWishlist = async () => {
    if (!session) {
      window.location.href = "/auth/login";
      return;
    }
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product?.id }),
    });
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !product) return;
    await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });
    const res = await fetch(`/api/products/${slug}`);
    const data = await res.json();
    setProduct(data);
    setReviewComment("");
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-[3/4] bg-gray-light" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-light w-3/4" />
            <div className="h-6 bg-gray-light w-1/4" />
            <div className="h-20 bg-gray-light" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl mb-4">Product Not Found</h1>
        <Link href="/shop" className="btn-primary">Back to Shop</Link>
      </div>
    );
  }

  const discount = getDiscountPercent(product.price, product.salePrice);
  const displayPrice = product.salePrice ?? product.price;
  const sizes = parseSizes(product.sizes);
  const colors = parseColors(product.colors);
  const images = (product.images ?? []).filter((img) => img?.imageUrl);
  const mainImage = images[selectedImage]?.imageUrl;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <div className="grid md:grid-cols-2 gap-8 md:gap-16">
        {/* Gallery */}
        <div>
          <motion.div
            className="relative aspect-[3/4] bg-gray-light overflow-hidden mb-4 cursor-zoom-in group"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            {mainImage ? (
              <Image
                src={mainImage}
                alt={product.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-muted">
                No Image
              </div>
            )}
          </motion.div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative w-20 h-24 flex-shrink-0 border-2 transition-colors ${
                    i === selectedImage ? "border-black" : "border-transparent"
                  }`}
                >
                  <Image src={img.imageUrl} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-xs uppercase tracking-luxury text-gray-muted mb-2">
            {product.category.name}
          </p>
          <h1 className="font-heading text-3xl md:text-4xl font-light mb-4">
            {product.title}
          </h1>

          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl font-medium">{formatPrice(displayPrice)}</span>
            {product.salePrice && (
              <>
                <span className="text-lg text-gray-muted line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm text-red-600">-{discount}%</span>
              </>
            )}
          </div>

          {product.avgRating > 0 && (
            <div className="flex items-center gap-2 mb-6">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.avgRating)
                        ? "fill-black text-black"
                        : "text-gray-border"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-muted">
                ({product.reviews.length} reviews)
              </span>
            </div>
          )}

          {product.shortDescription && (
            <p className="text-sm text-gray-muted mb-6 leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          {/* Size Selection */}
          {sizes.length > 0 && (
            <div className="mb-6">
              <p className="text-xs uppercase tracking-luxury mb-3">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-sm border transition-colors ${
                      selectedSize === size
                        ? "bg-black text-white border-black"
                        : "border-gray-border hover:border-black"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selection */}
          {colors.length > 0 && (
            <div className="mb-6">
              <p className="text-xs uppercase tracking-luxury mb-3">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 text-sm border transition-colors ${
                      selectedColor === color
                        ? "bg-black text-white border-black"
                        : "border-gray-border hover:border-black"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-8">
            <p className="text-xs uppercase tracking-luxury mb-3">Quantity</p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2 border border-gray-border hover:border-black"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm w-8 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="p-2 border border-gray-border hover:border-black"
              >
                <Plus className="w-4 h-4" />
              </button>
              <span className="text-xs text-gray-muted ml-2">
                {product.stock} in stock
              </span>
            </div>
          </div>

          <div className="flex gap-3 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={isLoading || product.stock === 0}
              className="btn-primary flex-1"
            >
              {product.stock === 0 ? "Out of Stock" : "Add to Bag"}
            </button>
            <button
              onClick={handleWishlist}
              className="p-3 border border-gray-border hover:border-black transition-colors"
              aria-label="Add to wishlist"
            >
              <Heart className="w-5 h-5" />
            </button>
          </div>

          {/* Delivery Info */}
          <div className="border-t border-gray-border pt-6 space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Truck className="w-5 h-5 flex-shrink-0" />
              <span>Free delivery on orders over PKR 10,000</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <RotateCcw className="w-5 h-5 flex-shrink-0" />
              <span>Easy 14-day returns & exchanges</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield className="w-5 h-5 flex-shrink-0" />
              <span>100% authentic products guaranteed</span>
            </div>
          </div>

          <div className="mt-8 text-sm text-gray-muted">
            <p>SKU: {product.sku}</p>
            <p>Brand: {product.brand}</p>
          </div>
        </motion.div>
      </div>

      {/* Description */}
      <section className="mt-16 md:mt-24 border-t border-gray-border pt-12">
        <h2 className="font-heading text-2xl mb-6">Description</h2>
        <p className="text-sm leading-relaxed text-gray-muted max-w-3xl whitespace-pre-line">
          {product.description}
        </p>
      </section>

      {/* Reviews */}
      <section className="mt-16 border-t border-gray-border pt-12">
        <h2 className="font-heading text-2xl mb-8">
          Reviews ({product.reviews.length})
        </h2>

        {session && (
          <form onSubmit={handleReview} className="mb-8 max-w-lg">
            <div className="mb-4">
              <p className="text-xs uppercase tracking-luxury mb-2">Your Rating</p>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setReviewRating(i + 1)}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        i < reviewRating ? "fill-black text-black" : "text-gray-border"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Write your review..."
              className="input-field mb-4 h-24 resize-none"
            />
            <button type="submit" className="btn-primary">Submit Review</button>
          </form>
        )}

        <div className="space-y-6">
          {product.reviews.map((review) => (
            <div key={review.id} className="border-b border-gray-border pb-6">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${
                        i < review.rating ? "fill-black text-black" : "text-gray-border"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium">{review.user.name}</span>
              </div>
              {review.comment && (
                <p className="text-sm text-gray-muted">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {product.related.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="font-heading text-2xl md:text-3xl font-light mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {product.related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
