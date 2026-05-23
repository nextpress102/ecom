import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api-utils";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { requireAdmin } = await import("@/lib/session");
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();

    const category = await prisma.category.update({ where: { id }, data: body });
    return apiSuccess(category);
  } catch (error) {
    return apiError("Failed to update category", 500);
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

    await prisma.category.delete({ where: { id } });
    return apiSuccess({ message: "Category deleted" });
  } catch (error) {
    return apiError("Failed to delete category", 500);
  }
}
