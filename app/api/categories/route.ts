import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        children: true,
        _count: { select: { products: true } },
      },
      orderBy: { name: "asc" },
    });
    return apiSuccess(categories);
  } catch (error) {
    return apiError("Failed to fetch categories", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { requireAdmin } = await import("@/lib/session");
    await requireAdmin();
    const body = await req.json();

    const category = await prisma.category.create({ data: body });
    return apiSuccess(category, 201);
  } catch (error) {
    return apiError("Failed to create category", 500);
  }
}
