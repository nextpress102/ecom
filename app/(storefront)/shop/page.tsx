"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  salePrice: number | null;
  images: { imageUrl: string }[];
  category?: { name: string };
}

function ShopContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const sale = searchParams.get("sale") || "";
  const featured = searchParams.get("featured") || "";

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "12",
      sort,
    });
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    if (sale) params.set("sale", sale);
    if (featured) params.set("featured", featured);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);

    try {
      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, sort, category, search, sale, featured, minPrice, maxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    setPage(1);
  }, [category, search, sale, featured, sort, minPrice, maxPrice]);

  const getTitle = () => {
    if (search) return `Search: "${search}"`;
    if (sale) return "Sale";
    if (featured) return "Featured";
    if (category) return category.charAt(0).toUpperCase() + category.slice(1).replace("-", " ");
    return "All Products";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-3xl md:text-4xl font-light"
        >
          {getTitle()}
        </motion.h1>
        <div className="flex items-center gap-4">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="text-sm border border-gray-border px-3 py-2 focus:outline-none focus:border-black"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name A-Z</option>
          </select>
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 text-sm border border-gray-border px-3 py-2 lg:hidden"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <aside
          className={`${
            filtersOpen ? "fixed inset-0 z-50 bg-white p-6 overflow-y-auto" : "hidden"
          } lg:block lg:w-64 flex-shrink-0`}
        >
          {filtersOpen && (
            <button
              onClick={() => setFiltersOpen(false)}
              className="lg:hidden absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <h3 className="text-xs uppercase tracking-luxury mb-4">Price Range</h3>
          <div className="flex gap-2 mb-6">
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="input-field text-sm"
            />
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="input-field text-sm"
            />
          </div>
          <h3 className="text-xs uppercase tracking-luxury mb-4">Categories</h3>
          <ul className="space-y-2 text-sm">
            {["new-in", "women", "men", "girls", "accessories", "sale"].map((cat) => (
              <li key={cat}>
                <a
                  href={`/shop?category=${cat}`}
                  className={`hover:opacity-70 transition-opacity ${
                    category === cat ? "font-medium underline" : ""
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1).replace("-", " ")}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-gray-light mb-3" />
                  <div className="h-4 bg-gray-light mb-2 w-3/4" />
                  <div className="h-4 bg-gray-light w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-muted mb-4">No products found</p>
              <a href="/shop" className="btn-outline">View All Products</a>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {products.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-12">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-10 h-10 text-sm border transition-colors ${
                        p === page
                          ? "bg-black text-white border-black"
                          : "border-gray-border hover:border-black"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-center">Loading...</div>}>
      <ShopContent />
    </Suspense>
  );
}
