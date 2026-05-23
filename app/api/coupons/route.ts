import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });

    return apiSuccess(
      coupons.map((c) => ({
        ...c,
        discount: parseFloat(c.discount.toString()),
        minOrder: c.minOrder ? parseFloat(c.minOrder.toString()) : null,
      }))
    );
  } catch (error) {
    return apiError("Failed to fetch coupons", 500);
  }
}

export async function POST(req: NextRequest) {
  const { error } = await apiAuth("ADMIN");
  if (error) return error;

  try {
    const body = await req.json();
    const coupon = await prisma.coupon.create({
      data: {
        ...body,
        code: body.code.toUpperCase(),
        discount: parseFloat(body.discount),
        minOrder: body.minOrder ? parseFloat(body.minOrder) : null,
        expiryDate: new Date(body.expiryDate),
      },
    });
    return apiSuccess(coupon, 201);
  } catch (error) {
    return apiError("Failed to create coupon", 500);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { code } = await req.json();

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon || !coupon.active || coupon.expiryDate < new Date()) {
      return apiError("Invalid or expired coupon", 400);
    }

    return apiSuccess({
      ...coupon,
      discount: parseFloat(coupon.discount.toString()),
      minOrder: coupon.minOrder ? parseFloat(coupon.minOrder.toString()) : null,
    });
  } catch (error) {
    return apiError("Failed to validate coupon", 500);
  }
}
