import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const isAdmin = session!.user.role === "ADMIN";

    const orders = await prisma.order.findMany({
      where: isAdmin ? {} : { userId: session!.user.id },
      include: {
        items: {
          include: {
            product: {
              include: { images: { take: 1 } },
            },
          },
        },
        user: isAdmin ? { select: { name: true, email: true } } : false,
      },
      orderBy: { createdAt: "desc" },
    });

    return apiSuccess(
      orders.map((o) => ({
        ...o,
        total: parseFloat(o.total.toString()),
        discount: parseFloat(o.discount.toString()),
        items: o.items.map((i) => ({
          ...i,
          price: parseFloat(i.price.toString()),
        })),
      }))
    );
  } catch (error) {
    return apiError("Failed to fetch orders", 500);
  }
}

export async function POST(req: NextRequest) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const {
      shippingAddress,
      shippingCity,
      shippingPhone,
      paymentMethod = "COD",
      notes,
      couponCode,
    } = body;

    const cartItems = await prisma.cart.findMany({
      where: { userId: session!.user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return apiError("Cart is empty", 400);
    }

    let discount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });
      if (coupon && coupon.active && coupon.expiryDate > new Date()) {
        const subtotal = cartItems.reduce((sum, item) => {
          const price = item.product.salePrice ?? item.product.price;
          return sum + parseFloat(price.toString()) * item.quantity;
        }, 0);

        if (!coupon.minOrder || subtotal >= parseFloat(coupon.minOrder.toString())) {
          if (coupon.type === "PERCENTAGE") {
            discount = (subtotal * parseFloat(coupon.discount.toString())) / 100;
          } else {
            discount = parseFloat(coupon.discount.toString());
          }
        }
      }
    }

    const total = cartItems.reduce((sum, item) => {
      const price = item.product.salePrice ?? item.product.price;
      return sum + parseFloat(price.toString()) * item.quantity;
    }, 0) - discount;

    const order = await prisma.order.create({
      data: {
        userId: session!.user.id,
        total,
        discount,
        paymentMethod,
        paymentStatus: paymentMethod === "COD" ? "PENDING" : "PENDING",
        orderStatus: "PENDING",
        shippingAddress,
        shippingCity,
        shippingPhone,
        notes,
        couponCode,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.salePrice ?? item.product.price,
            size: item.size,
            color: item.color,
          })),
        },
      },
      include: { items: true },
    });

    for (const item of cartItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await prisma.cart.deleteMany({ where: { userId: session!.user.id } });

    return apiSuccess(order, 201);
  } catch (error) {
    console.error("Order creation error:", error);
    return apiError("Failed to create order", 500);
  }
}
