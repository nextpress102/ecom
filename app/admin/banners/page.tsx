"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";

interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  link?: string;
  position: number;
  active: boolean;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    imageUrl: "",
    link: "",
    position: "0",
  });

  const fetchBanners = () => {
    fetch("/api/banners").then((r) => r.json()).then(setBanners);
  };

  useEffect(() => { fetchBanners(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, position: parseInt(form.position) }),
    });
    setForm({ title: "", subtitle: "", imageUrl: "", link: "", position: "0" });
    setShowForm(false);
    fetchBanners();
  };

  const deleteBanner = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    await fetch(`/api/banners?id=${id}`, { method: "DELETE" });
    fetchBanners();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Homepage Banners</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm">
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 mb-6 max-w-lg space-y-4">
          <input type="text" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" required />
          <input type="text" placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          <input type="url" placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" required />
          <input type="text" placeholder="Link (e.g. /shop?sale=true)" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          <button type="submit" className="bg-black text-white px-4 py-2 rounded-lg text-sm">Create Banner</button>
        </form>
      )}

      <div className="grid gap-4">
        {banners.map((banner) => (
          <div key={banner.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <img src={banner.imageUrl} alt={banner.title} className="w-32 h-20 object-cover rounded" />
            <div className="flex-1">
              <h3 className="font-medium">{banner.title}</h3>
              {banner.subtitle && <p className="text-sm text-gray-500">{banner.subtitle}</p>}
              {banner.link && <p className="text-xs text-gray-400 mt-1">{banner.link}</p>}
            </div>
            <button onClick={() => deleteBanner(banner.id)} className="p-2 hover:bg-red-50 text-red-600 rounded">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
