import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: { include: { images: { take: 1 } } },
          },
        },
        user: { select: { name: true, email: true, phone: true } },
      },
    });

    if (!order) return apiError("Order not found", 404);

    if (
      session!.user.role !== "ADMIN" &&
      order.userId !== session!.user.id
    ) {
      return apiError("Forbidden", 403);
    }

    return apiSuccess({
      ...order,
      total: parseFloat(order.total.toString()),
      discount: parseFloat(order.discount.toString()),
    });
  } catch (error) {
    return apiError("Failed to fetch order", 500);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await apiAuth("ADMIN");
  if (error) return error;

  try {
    const { id } = await params;
    const { orderStatus, paymentStatus } = await req.json();

    const order = await prisma.order.update({
      where: { id },
      data: {
        ...(orderStatus && { orderStatus }),
        ...(paymentStatus && { paymentStatus }),
      },
    });

    return apiSuccess(order);
  } catch (error) {
    return apiError("Failed to update order", 500);
  }
}
