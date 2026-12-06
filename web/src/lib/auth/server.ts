import { createNeonAuth } from "@neon/auth/next/server";
import { connection } from "next/server";
import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const auth = createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: {
        secret: process.env.NEON_AUTH_COOKIE_SECRET!,
    },
});

// Reuse authentication within the same server request.
export const getRequestSession = cache(async () => {
    await connection();

    return auth.getSession();
});

// Reuse membership access within the same server request.
export const getRequestMemberAccess = cache(
    async (authUserId: string) => {
        return prisma.userAccess.findUnique({
            where: {
                authUserId,
            },
            select: {
                status: true,
            },
        });
    }
);
