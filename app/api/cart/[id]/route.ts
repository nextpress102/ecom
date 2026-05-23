import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const { id } = await params;
    const { quantity } = await req.json();

    const item = await prisma.cart.findFirst({
      where: { id, userId: session!.user.id },
    });

    if (!item) return apiError("Cart item not found", 404);

    if (quantity <= 0) {
      await prisma.cart.delete({ where: { id } });
      return apiSuccess({ message: "Item removed" });
    }

    const updated = await prisma.cart.update({
      where: { id },
      data: { quantity },
    });

    return apiSuccess(updated);
  } catch (error) {
    return apiError("Failed to update cart", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const { id } = await params;

    await prisma.cart.deleteMany({
      where: { id, userId: session!.user.id },
    });

    return apiSuccess({ message: "Item removed" });
  } catch (error) {
    return apiError("Failed to remove item", 500);
  }
}
