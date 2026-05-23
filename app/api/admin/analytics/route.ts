import prisma from "@/lib/prisma";
import { apiAuth, apiSuccess, apiError } from "@/lib/api-utils";

export async function GET() {
  const { error } = await apiAuth("ADMIN");
  if (error) return error;

  try {
    const [
      totalOrders,
      totalRevenue,
      totalProducts,
      totalUsers,
      lowStockProducts,
      recentOrders,
      monthlySales,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
      prisma.product.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.product.findMany({
        where: { stock: { lte: 10 }, status: "ACTIVE" },
        select: { id: true, title: true, stock: true, sku: true },
        take: 10,
      }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
      prisma.order.findMany({
        where: {
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
          },
        },
        select: { total: true, createdAt: true },
      }),
    ]);

    const salesByMonth: Record<string, number> = {};
    monthlySales.forEach((order) => {
      const month = order.createdAt.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      });
      salesByMonth[month] =
        (salesByMonth[month] || 0) + parseFloat(order.total.toString());
    });

    const orderStatusCounts = await prisma.order.groupBy({
      by: ["orderStatus"],
      _count: true,
    });

    return apiSuccess({
      stats: {
        totalOrders,
        totalRevenue: parseFloat(totalRevenue._sum.total?.toString() || "0"),
        totalProducts,
        totalUsers,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      recentOrders: recentOrders.map((o) => ({
        ...o,
        total: parseFloat(o.total.toString()),
      })),
      salesByMonth: Object.entries(salesByMonth).map(([month, revenue]) => ({
        month,
        revenue,
      })),
      orderStatusCounts,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return apiError("Failed to fetch analytics", 500);
  }
}
