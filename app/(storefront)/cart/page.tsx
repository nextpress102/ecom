"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, isLoading } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-gray-border mb-6" />
        <h1 className="font-heading text-3xl font-light mb-4">Your Bag is Empty</h1>
        <p className="text-gray-muted mb-8">Discover our latest collections</p>
        <Link href="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <h1 className="font-heading text-3xl md:text-4xl font-light mb-8">Shopping Bag</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => {
            const price = item.product.salePrice ?? item.product.price;
            return (
              <div key={item.id} className="flex gap-4 md:gap-6 pb-6 border-b border-gray-border">
                <Link
                  href={`/product/${item.product.slug}`}
                  className="relative w-28 h-36 md:w-32 md:h-40 flex-shrink-0 bg-gray-light"
                >
                  {item.product.images?.[0]?.imageUrl && (
                    <Image
                      src={item.product.images[0].imageUrl}
                      alt={item.product.title}
                      fill
                      className="object-cover"
                      sizes="128px"
                    />
                  )}
                </Link>
                <div className="flex-1">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="font-medium hover:opacity-70"
                  >
                    {item.product.title}
                  </Link>
                  {(item.size || item.color) && (
                    <p className="text-sm text-gray-muted mt-1">
                      {[item.size, item.color].filter(Boolean).join(" / ")}
                    </p>
                  )}
                  <p className="mt-2">{formatPrice(price)}</p>
                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={isLoading}
                      className="p-1.5 border border-gray-border"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={isLoading}
                      className="p-1.5 border border-gray-border"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="ml-auto text-sm text-gray-muted hover:text-black"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right hidden md:block">
                  <p className="font-medium">{formatPrice(price * item.quantity)}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="border border-gray-border p-6 sticky top-24">
            <h2 className="text-xs uppercase tracking-luxury mb-6">Order Summary</h2>
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{subtotal >= 10000 ? "Free" : formatPrice(500)}</span>
              </div>
              <div className="flex justify-between font-medium text-base pt-3 border-t border-gray-border">
                <span>Total</span>
                <span>{formatPrice(subtotal + (subtotal >= 10000 ? 0 : 500))}</span>
              </div>
            </div>
            <Link href="/checkout" className="btn-primary w-full block text-center">
              Proceed to Checkout
            </Link>
            <Link href="/shop" className="btn-ghost w-full mt-3 block text-center">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
