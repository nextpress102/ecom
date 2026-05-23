"use client";

import { useState, useEffect } from "react";
import { AlertTriangle } from "lucide-react";

interface Product {
  id: string;
  title: string;
  sku: string;
  stock: number;
  status: string;
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?limit=100")
      .then((r) => r.json())
      .then((data) => setProducts(data.products || []))
      .finally(() => setLoading(false));
  }, []);

  const updateStock = async (id: string, stock: number) => {
    await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock }),
    });
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock } : p))
    );
  };

  const lowStock = products.filter((p) => p.stock <= 10);
  const outOfStock = products.filter((p) => p.stock === 0);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-8">Inventory Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-3xl font-semibold mt-1">{products.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">Low Stock (&le;10)</p>
          <p className="text-3xl font-semibold mt-1 text-orange-600">{lowStock.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">Out of Stock</p>
          <p className="text-3xl font-semibold mt-1 text-red-600">{outOfStock.length}</p>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          <p className="text-sm text-orange-800">{lowStock.length} products need restocking</p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 font-medium">Product</th>
              <th className="text-left p-4 font-medium">SKU</th>
              <th className="text-left p-4 font-medium">Status</th>
              <th className="text-right p-4 font-medium">Stock</th>
              <th className="text-right p-4 font-medium">Update</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="border-t border-gray-100">
                  <td className="p-4 font-medium">{product.title}</td>
                  <td className="p-4 text-gray-500">{product.sku}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      product.stock === 0 ? "bg-red-100 text-red-800" :
                      product.stock <= 10 ? "bg-orange-100 text-orange-800" :
                      "bg-green-100 text-green-800"
                    }`}>
                      {product.stock === 0 ? "Out of Stock" : product.stock <= 10 ? "Low Stock" : "In Stock"}
                    </span>
                  </td>
                  <td className="p-4 text-right font-medium">{product.stock}</td>
                  <td className="p-4 text-right">
                    <input
                      type="number"
                      defaultValue={product.stock}
                      onBlur={(e) => updateStock(product.id, parseInt(e.target.value) || 0)}
                      className="w-20 border border-gray-200 rounded px-2 py-1 text-sm text-right"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
