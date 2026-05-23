import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const banners = await prisma.banner.findMany({
      where: { active: true },
      orderBy: { position: "asc" },
    });
    return apiSuccess(banners);
  } catch (error) {
    return apiError("Failed to fetch banners", 500);
  }
}

export async function POST(req: NextRequest) {
  const { error } = await apiAuth("ADMIN");
  if (error) return error;

  try {
    const body = await req.json();
    const banner = await prisma.banner.create({ data: body });
    return apiSuccess(banner, 201);
  } catch (error) {
    return apiError("Failed to create banner", 500);
  }
}

export async function PUT(req: NextRequest) {
  const { error } = await apiAuth("ADMIN");
  if (error) return error;

  try {
    const body = await req.json();
    const { id, ...data } = body;
    const banner = await prisma.banner.update({ where: { id }, data });
    return apiSuccess(banner);
  } catch (error) {
    return apiError("Failed to update banner", 500);
  }
}

export async function DELETE(req: NextRequest) {
  const { error } = await apiAuth("ADMIN");
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return apiError("Banner ID required");

    await prisma.banner.delete({ where: { id } });
    return apiSuccess({ message: "Banner deleted" });
  } catch (error) {
    return apiError("Failed to delete banner", 500);
  }
}
