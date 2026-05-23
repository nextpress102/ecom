import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api-utils";
import { serializeProducts } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const featured = searchParams.get("featured");
    const sale = searchParams.get("sale");
    const statusParam = searchParams.get("status");
    const where: Record<string, unknown> = {};
    if (statusParam === "ALL") {
      // no status filter
    } else if (statusParam) {
      where.status = statusParam;
    } else {
      where.status = "ACTIVE";
    }

    if (category) {
      const cat = await prisma.category.findUnique({ where: { slug: category } });
      if (cat) where.categoryId = cat.id;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { brand: { contains: search } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) (where.price as Record<string, number>).gte = parseFloat(minPrice);
      if (maxPrice) (where.price as Record<string, number>).lte = parseFloat(maxPrice);
    }

    if (featured === "true") where.featured = true;
    if (sale === "true") where.salePrice = { not: null };

    let orderBy: Record<string, string> = { createdAt: "desc" };
    switch (sort) {
      case "price-asc": orderBy = { price: "asc" }; break;
      case "price-desc": orderBy = { price: "desc" }; break;
      case "name": orderBy = { title: "asc" }; break;
      case "oldest": orderBy = { createdAt: "asc" }; break;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: { select: { name: true, slug: true } },
          reviews: { select: { rating: true } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    const enriched = products.map((p) => ({
      ...serializeProducts([p])[0],
      images: p.images ?? [],
      avgRating: p.reviews.length
        ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
        : 0,
      reviewCount: p.reviews.length,
    }));

    return apiSuccess({
      products: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Products GET error:", error);
    return apiError("Failed to fetch products", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { requireAdmin } = await import("@/lib/session");
    await requireAdmin();

    const body = await req.json();
    const { images, ...data } = body;

    const product = await prisma.product.create({
      data: {
        ...data,
        price: parseFloat(data.price),
        salePrice: data.salePrice ? parseFloat(data.salePrice) : null,
        images: images?.length
          ? { create: images.map((url: string, i: number) => ({ imageUrl: url, altText: data.title, sortOrder: i })) }
          : undefined,
      },
      include: { images: true, category: true },
    });

    return apiSuccess(product, 201);
  } catch (error) {
    console.error("Products POST error:", error);
    return apiError(error instanceof Error ? error.message : "Failed to create product", 500);
  }
}
