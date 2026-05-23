"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CartDrawer() {
  const {
    items,
    subtotal,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    isLoading,
  } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[70]"
            onClick={closeCart}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[80] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-border">
              <h2 className="font-heading text-xl flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Shopping Bag ({items.length})
              </h2>
              <button onClick={closeCart} aria-label="Close cart">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-12 h-12 mx-auto text-gray-border mb-4" />
                  <p className="text-gray-muted mb-4">Your bag is empty</p>
                  <button onClick={closeCart} className="btn-outline">
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {items.map((item) => {
                    const price = item.product.salePrice ?? item.product.price;
                    return (
                      <div key={item.id} className="flex gap-4">
                        <Link
                          href={`/product/${item.product.slug}`}
                          onClick={closeCart}
                          className="relative w-24 h-32 flex-shrink-0 bg-gray-light"
                        >
                          {item.product.images?.[0]?.imageUrl && (
                            <Image
                              src={item.product.images[0].imageUrl}
                              alt={item.product.title}
                              fill
                              className="object-cover"
                              sizes="96px"
                            />
                          )}
                        </Link>
                        <div className="flex-1">
                          <Link
                            href={`/product/${item.product.slug}`}
                            onClick={closeCart}
                            className="text-sm font-medium hover:opacity-70"
                          >
                            {item.product.title}
                          </Link>
                          {(item.size || item.color) && (
                            <p className="text-xs text-gray-muted mt-1">
                              {[item.size, item.color].filter(Boolean).join(" / ")}
                            </p>
                          )}
                          <p className="text-sm mt-1">{formatPrice(price)}</p>
                          <div className="flex items-center gap-3 mt-3">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={isLoading}
                              className="p-1 border border-gray-border hover:border-black transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm w-6 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={isLoading}
                              className="p-1 border border-gray-border hover:border-black transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="ml-auto text-xs text-gray-muted hover:text-black"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-gray-border">
                <div className="flex justify-between mb-4">
                  <span className="text-sm uppercase tracking-wide">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-xs text-gray-muted mb-4">
                  Shipping and taxes calculated at checkout
                </p>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-primary w-full mb-3"
                >
                  Checkout
                </Link>
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="btn-outline w-full"
                >
                  View Cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
