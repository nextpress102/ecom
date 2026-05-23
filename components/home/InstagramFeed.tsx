"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

const instagramImages = [
  "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80",
  "https://images.unsplash.com/photo-1483985988355-763728e9125?w=400&q=80",
  "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&q=80",
  "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&q=80",
  "https://images.unsplash.com/photo-1572804013309-59a8663041a3?w=400&q=80",
  "https://images.unsplash.com/photo-1519238263530-99d27d2a8f11?w=400&q=80",
];

export default function InstagramFeed() {
  return (
    <section className="py-16 md:py-24 px-4 bg-gray-light">
      <div className="max-w-7xl mx-auto text-center">
        <p className="text-xs uppercase tracking-luxury text-gray-muted mb-2">@limelight.pk</p>
        <h2 className="section-title mb-12">Follow Us on Instagram</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {instagramImages.map((img, i) => (
            <motion.a
              key={i}
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="relative aspect-square overflow-hidden group"
            >
              <Image
                src={img}
                alt={`Instagram post ${i + 1}`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 768px) 33vw, 16vw"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setStatus("success");
      setEmail("");
    }
  };

  return (
    <section className="py-16 md:py-24 px-4">
      <div className="max-w-xl mx-auto text-center">
        <h2 className="font-heading text-3xl md:text-4xl font-light mb-4">
          Join Our Newsletter
        </h2>
        <p className="text-sm text-gray-muted mb-8">
          Subscribe to receive updates on new collections, exclusive offers, and style inspiration.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="input-field flex-1"
            required
          />
          <button type="submit" className="btn-primary whitespace-nowrap">
            Subscribe
          </button>
        </form>
        {status === "success" && (
          <p className="text-sm text-green-600 mt-4">
            Thank you for subscribing!
          </p>
        )}
      </div>
    </section>
  );
}
