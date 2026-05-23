import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    const where = productId ? { productId } : {};

    const reviews = await prisma.review.findMany({
      where,
      include: {
        user: { select: { name: true } },
        product: { select: { title: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return apiSuccess(reviews);
  } catch (error) {
    return apiError("Failed to fetch reviews", 500);
  }
}

export async function POST(req: NextRequest) {
  const { error, session } = await apiAuth();
  if (error) return error;

  try {
    const { productId, rating, comment } = await req.json();

    if (rating < 1 || rating > 5) {
      return apiError("Rating must be between 1 and 5");
    }

    const review = await prisma.review.upsert({
      where: {
        productId_userId: {
          productId,
          userId: session!.user.id,
        },
      },
      update: { rating, comment },
      create: {
        productId,
        userId: session!.user.id,
        rating,
        comment,
      },
      include: { user: { select: { name: true } } },
    });

    return apiSuccess(review, 201);
  } catch (error) {
    return apiError("Failed to create review", 500);
  }
}
