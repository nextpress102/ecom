import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET() {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const items = await prisma.wishlist.findMany({
      where: { userId: session!.user.id },
      include: {
        product: {
          include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return apiSuccess(items.map((item) => ({
      id: item.id,
      product: {
        ...item.product,
        price: parseFloat(item.product.price.toString()),
        salePrice: item.product.salePrice
          ? parseFloat(item.product.salePrice.toString())
          : null,
      },
    })));
  } catch (error) {
    return apiError("Failed to fetch wishlist", 500);
  }
}

export async function POST(req: NextRequest) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const { productId } = await req.json();

    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: session!.user.id,
          productId,
        },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return apiSuccess({ message: "Removed from wishlist", added: false });
    }

    const item = await prisma.wishlist.create({
      data: { userId: session!.user.id, productId },
      include: { product: { include: { images: { take: 1 } } } },
    });

    return apiSuccess({ item, added: true }, 201);
  } catch (error) {
    return apiError("Failed to update wishlist", 500);
  }
}
