import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { z } from "zod";

const resetSchema = z.object({
  token: z.string(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, password } = resetSchema.parse(body);

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetToken || resetToken.expires < new Date()) {
      return apiError("Invalid or expired reset token", 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hashedPassword },
    });

    await prisma.passwordResetToken.delete({ where: { id: resetToken.id } });

    return apiSuccess({ message: "Password reset successfully" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError(error.errors[0].message);
    }
    return apiError("Reset failed", 500);
  }
}
