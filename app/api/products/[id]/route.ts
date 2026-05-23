import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api-utils";
import { serializeProduct, serializeProducts } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug: id }, { id }],
      },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        category: true,
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) return apiError("Product not found", 404);

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        status: "ACTIVE",
      },
      include: { images: { take: 1 } },
      take: 4,
    });

    const avgRating = product.reviews.length
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
      : 0;

    return apiSuccess({
      ...serializeProduct(product),
      images: product.images ?? [],
      avgRating,
      related: serializeProducts(
        related.map((p) => ({ ...p, price: p.price, salePrice: p.salePrice, images: p.images ?? [] }))
      ),
    });
  } catch (error) {
    console.error("Product GET error:", error);
    return apiError("Failed to fetch product", 500);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { requireAdmin } = await import("@/lib/session");
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...body,
        price: body.price ? parseFloat(body.price) : undefined,
        salePrice: body.salePrice !== undefined
          ? body.salePrice ? parseFloat(body.salePrice) : null
          : undefined,
      },
      include: { images: true },
    });

    return apiSuccess(product);
  } catch (error) {
    return apiError("Failed to update product", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { requireAdmin } = await import("@/lib/session");
    await requireAdmin();
    const { id } = await params;

    await prisma.product.delete({ where: { id } });
    return apiSuccess({ message: "Product deleted" });
  } catch (error) {
    return apiError("Failed to delete product", 500);
  }
}
