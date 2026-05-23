import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET() {
  const { error } = await apiAuth("ADMIN");
  if (error) return error;

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return apiSuccess(users);
  } catch (error) {
    return apiError("Failed to fetch users", 500);
  }
}
