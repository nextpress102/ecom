"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [form, setForm] = useState({
    shippingAddress: "",
    shippingCity: "",
    shippingPhone: "",
    paymentMethod: "COD",
    notes: "",
  });

  const shipping = subtotal >= 10000 ? 0 : 500;
  const total = subtotal + shipping - discount;

  const applyCoupon = async () => {
    if (!couponCode) return;
    const res = await fetch("/api/coupons", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode }),
    });
    if (res.ok) {
      const coupon = await res.json();
      if (coupon.type === "PERCENTAGE") {
        setDiscount((subtotal * coupon.discount) / 100);
      } else {
        setDiscount(coupon.discount);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, couponCode: couponCode || undefined }),
      });

      if (res.ok) {
        const order = await res.json();
        await clearCart();
        router.push(`/account/orders?success=${order.id}`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl font-light mb-4">Nothing to Checkout</h1>
        <a href="/shop" className="btn-primary">Continue Shopping</a>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <h1 className="font-heading text-3xl md:text-4xl font-light mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-xs uppercase tracking-luxury mb-4">Shipping Information</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-luxury mb-2 block">Address</label>
                <textarea
                  value={form.shippingAddress}
                  onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                  className="input-field h-24 resize-none"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-luxury mb-2 block">City</label>
                  <input
                    type="text"
                    value={form.shippingCity}
                    onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-luxury mb-2 block">Phone</label>
                  <input
                    type="tel"
                    value={form.shippingPhone}
                    onChange={(e) => setForm({ ...form, shippingPhone: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-luxury mb-2 block">Order Notes (Optional)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field h-20 resize-none"
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-luxury mb-4">Payment Method</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-4 border border-gray-border cursor-pointer hover:border-black transition-colors">
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={form.paymentMethod === "COD"}
                  onChange={() => setForm({ ...form, paymentMethod: "COD" })}
                />
                <div>
                  <p className="text-sm font-medium">Cash on Delivery</p>
                  <p className="text-xs text-gray-muted">Pay when you receive your order</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-4 border border-gray-border cursor-pointer hover:border-black transition-colors opacity-50">
                <input
                  type="radio"
                  name="payment"
                  value="STRIPE"
                  disabled
                />
                <div>
                  <p className="text-sm font-medium">Credit/Debit Card (Stripe)</p>
                  <p className="text-xs text-gray-muted">Configure Stripe keys to enable</p>
                </div>
              </label>
            </div>
          </section>
        </div>

        <div>
          <div className="border border-gray-border p-6 sticky top-24">
            <h2 className="text-xs uppercase tracking-luxury mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
              {items.map((item) => {
                const price = item.product.salePrice ?? item.product.price;
                return (
                  <div key={item.id} className="flex gap-3">
                    <div className="relative w-16 h-20 flex-shrink-0 bg-gray-light">
                      {item.product.images?.[0]?.imageUrl && (
                        <Image
                          src={item.product.images[0].imageUrl}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      )}
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="line-clamp-1">{item.product.title}</p>
                      <p className="text-gray-muted">Qty: {item.quantity}</p>
                      <p>{formatPrice(price * item.quantity)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="Coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="input-field text-sm flex-1"
              />
              <button type="button" onClick={applyCoupon} className="btn-outline px-4 py-2 text-xs">
                Apply
              </button>
            </div>

            <div className="space-y-2 text-sm mb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-medium text-base pt-3 border-t border-gray-border">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
