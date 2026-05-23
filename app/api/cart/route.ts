import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET() {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const items = await prisma.cart.findMany({
      where: { userId: session!.user.id },
      include: {
        product: {
          include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const cartItems = items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      product: {
        ...item.product,
        price: parseFloat(item.product.price.toString()),
        salePrice: item.product.salePrice
          ? parseFloat(item.product.salePrice.toString())
          : null,
      },
    }));

    const subtotal = cartItems.reduce((sum, item) => {
      const price = item.product.salePrice ?? item.product.price;
      return sum + price * item.quantity;
    }, 0);

    return apiSuccess({ items: cartItems, subtotal });
  } catch (error) {
    return apiError("Failed to fetch cart", 500);
  }
}

export async function POST(req: NextRequest) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const { productId, quantity = 1, size, color } = await req.json();

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return apiError("Product not found", 404);

    const existing = await prisma.cart.findFirst({
      where: {
        userId: session!.user.id,
        productId,
        size: size || null,
        color: color || null,
      },
    });

    if (existing) {
      const updated = await prisma.cart.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
        include: { product: { include: { images: { take: 1 } } } },
      });
      return apiSuccess(updated);
    }

    const item = await prisma.cart.create({
      data: {
        userId: session!.user.id,
        productId,
        quantity,
        size,
        color,
      },
      include: { product: { include: { images: { take: 1 } } } },
    });

    return apiSuccess(item, 201);
  } catch (error) {
    return apiError("Failed to add to cart", 500);
  }
}

export async function DELETE() {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    await prisma.cart.deleteMany({ where: { userId: session!.user.id } });
    return apiSuccess({ message: "Cart cleared" });
  } catch (error) {
    return apiError("Failed to clear cart", 500);
  }
}
