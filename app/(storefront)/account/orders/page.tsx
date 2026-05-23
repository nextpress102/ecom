"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatPrice } from "@/lib/utils";

interface Order {
  id: string;
  total: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  items: { quantity: number; product: { title: string } }[];
}

function OrdersContent() {
  const searchParams = useSearchParams();
  const successId = searchParams.get("success");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    PROCESSING: "bg-purple-100 text-purple-800",
    SHIPPED: "bg-indigo-100 text-indigo-800",
    DELIVERED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <h1 className="font-heading text-3xl md:text-4xl font-light mb-8">My Orders</h1>

      {successId && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-sm mb-8">
          Order placed successfully! Order ID: {successId.slice(0, 8)}...
        </div>
      )}

      <div className="grid md:grid-cols-4 gap-8">
        <nav className="space-y-2">
          <Link href="/account" className="block py-2 text-sm text-gray-muted hover:text-black">
            Profile
          </Link>
          <Link href="/account/orders" className="block py-2 text-sm font-medium border-b border-black">
            Orders
          </Link>
          <Link href="/wishlist" className="block py-2 text-sm text-gray-muted hover:text-black">
            Wishlist
          </Link>
        </nav>

        <div className="md:col-span-3">
          {loading ? (
            <p>Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-muted mb-4">No orders yet</p>
              <Link href="/shop" className="btn-primary">Start Shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border border-gray-border p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-muted">
                        Order #{order.id.slice(0, 8)}
                      </p>
                      <p className="text-sm">
                        {new Date(order.createdAt).toLocaleDateString("en-PK", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full ${statusColors[order.orderStatus] || ""}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                  <div className="text-sm text-gray-muted mb-2">
                    {order.items.map((item) => (
                      <span key={item.product.title} className="mr-3">
                        {item.product.title} x{item.quantity}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{formatPrice(order.total)}</span>
                    <span className="text-xs text-gray-muted">{order.paymentMethod}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12">Loading...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
