import { NextRequest } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { z } from "zod";

const forgotSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = forgotSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return apiSuccess({
        message: "If an account exists, a reset link has been sent",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000);

    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await prisma.passwordResetToken.create({
      data: { token, userId: user.id, expires },
    });

    return apiSuccess({
      message: "If an account exists, a reset link has been sent",
      resetToken: process.env.NODE_ENV === "development" ? token : undefined,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError(error.errors[0].message);
    }
    return apiError("Request failed", 500);
  }
}
