import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | string | { toString(): string }) {
  const num = typeof price === "number" ? price : parseFloat(price.toString());
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getDiscountPercent(price: number, salePrice: number | null) {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function parseSizes(sizes: string): string[] {
  return sizes.split(",").map((s) => s.trim()).filter(Boolean);
}

export function parseColors(colors: string): string[] {
  return colors.split(",").map((c) => c.trim()).filter(Boolean);
}

export function serializeProduct<T extends Record<string, unknown>>(product: T) {
  return {
    ...product,
    price: product.price ? parseFloat(product.price.toString()) : 0,
    salePrice: product.salePrice
      ? parseFloat(product.salePrice.toString())
      : null,
  };
}

export function serializeProducts<T extends Record<string, unknown>>(
  products: T[]
) {
  return products.map(serializeProduct);
}
