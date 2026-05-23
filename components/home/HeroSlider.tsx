"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  link?: string | null;
}

export default function HeroSlider() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    fetch("/api/banners")
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setBanners(list.filter((b) => b?.imageUrl));
      })
      .catch(console.error);
  }, []);

  const next = useCallback(() => {
    setCurrent((p) => (p + 1) % banners.length);
  }, [banners.length]);

  const prev = useCallback(() => {
    setCurrent((p) => (p - 1 + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [banners.length, next]);

  if (banners.length === 0) {
    return (
      <div className="relative h-[60vh] md:h-[80vh] bg-gray-light flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-heading text-4xl md:text-6xl font-light mb-4">
            Summer Collection 2026
          </h1>
          <Link href="/shop" className="btn-primary mt-6">
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  const banner = banners[current];

  if (!banner?.imageUrl) {
    return (
      <div className="relative h-[60vh] md:h-[80vh] bg-gray-light flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="font-heading text-4xl md:text-6xl font-light mb-4">
            Summer Collection 2026
          </h1>
          <Link href="/shop" className="btn-primary mt-6">
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="relative h-[60vh] md:h-[80vh] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <Image
            src={banner.imageUrl}
            alt={banner.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-black/20" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          key={`text-${current}`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-center text-white px-4"
        >
          <h1 className="font-heading text-4xl md:text-6xl lg:text-7xl font-light mb-4">
            {banner.title}
          </h1>
          {banner.subtitle && (
            <p className="text-sm md:text-base tracking-wide mb-8 opacity-90">
              {banner.subtitle}
            </p>
          )}
          <Link
            href={banner.link || "/shop"}
            className="inline-block px-10 py-3 border border-white text-white text-xs uppercase tracking-luxury hover:bg-white hover:text-black transition-all duration-300"
          >
            Shop Now
          </Link>
        </motion.div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-white hover:bg-white/20 transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white hover:bg-white/20 transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i === current ? "bg-white" : "bg-white/40"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
