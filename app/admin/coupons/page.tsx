"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  discount: number;
  type: string;
  minOrder?: number;
  expiryDate: string;
  active: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    code: "",
    discount: "",
    type: "PERCENTAGE",
    minOrder: "",
    expiryDate: "",
  });

  const fetchCoupons = () => {
    fetch("/api/coupons").then((r) => r.json()).then(setCoupons);
  };

  useEffect(() => { fetchCoupons(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ code: "", discount: "", type: "PERCENTAGE", minOrder: "", expiryDate: "" });
    setShowForm(false);
    fetchCoupons();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Coupons</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm">
          <Plus className="w-4 h-4" /> Add Coupon
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 mb-6 max-w-md space-y-4">
          <input type="text" placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" required />
          <div className="grid grid-cols-2 gap-4">
            <input type="number" placeholder="Discount" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" required />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="PERCENTAGE">Percentage</option>
              <option value="FIXED">Fixed Amount</option>
            </select>
          </div>
          <input type="number" placeholder="Min Order (optional)" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" required />
          <button type="submit" className="bg-black text-white px-4 py-2 rounded-lg text-sm">Create</button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 font-medium">Code</th>
              <th className="text-left p-4 font-medium">Discount</th>
              <th className="text-left p-4 font-medium">Type</th>
              <th className="text-left p-4 font-medium">Expires</th>
              <th className="text-left p-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id} className="border-t border-gray-100">
                <td className="p-4 font-mono font-medium">{coupon.code}</td>
                <td className="p-4">{coupon.discount}{coupon.type === "PERCENTAGE" ? "%" : " PKR"}</td>
                <td className="p-4">{coupon.type}</td>
                <td className="p-4">{new Date(coupon.expiryDate).toLocaleDateString()}</td>
                <td className="p-4">
                  <span className={`text-xs px-2 py-1 rounded-full ${coupon.active ? "bg-green-100 text-green-800" : "bg-gray-100"}`}>
                    {coupon.active ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
