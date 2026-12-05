import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { storage, PROFILE_PHOTO_BUCKET } from "@/lib/storage";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { connection } from "next/server";
import sharp from "sharp";

const ALLOWED_IMAGE_SIZES = new Set([64, 96, 192, 224, 512]);

export async function GET(request: Request) {
    // Member photographs require request-time authentication.
    await connection();

    try {
        // Only signed-in, approved members can view photographs
        const { data: session } = await auth.getSession();

        if (!session?.user) {
            return new Response("Sign in required.", { status: 401 });
        }

        const viewer = await prisma.userAccess.findUnique({
            where: { authUserId: session.user.id },
        });

        if (!viewer || viewer.status !== "APPROVED") {
            return new Response("Approved membership required.", {
                status: 403,
            });
        }

        // Identify the member whose photograph was requested
        const url = new URL(request.url);
        const memberId = url.searchParams.get("memberId");
        const sizeParam = url.searchParams.get("size");

        const size = sizeParam === null
            ? null
            : Number(sizeParam);

        if (size !== null && !ALLOWED_IMAGE_SIZES.has(size)) {
            return new Response("Invalid image size.", {
                status: 400,
            });
        }

        if (!memberId) {
            return new Response("Member ID required.", { status: 400 });
        }


        // Members can view their own photo even when their profile is private.
        // Other members can only view approved, shared profiles.
        const profile = await prisma.memberProfile.findFirst({
            where: {
                id: memberId,
                userAccess: {
                    status: "APPROVED",
                },
                OR: [
                    { authUserId: session.user.id },
                    { shareProfile: true },
                ],
            },
            select: {
                photoUrl: true,
            },
        });


        if (!profile?.photoUrl) {
            return new Response("Photograph not found.", {
                status: 404,
            });
        }

        const result = await storage.send(
            new GetObjectCommand({
                Bucket: PROFILE_PHOTO_BUCKET,
                Key: profile.photoUrl,
            })
        );

        if (!result.Body) {
            return new Response("Photograph not found.", {
                status: 404,
            });
        }

        const photoBytes = await result.Body.transformToByteArray();

        // Resize requested images while preserving
        // the original photograph in storage.
        const outputBytes = size === null
            ? photoBytes
            : await sharp(Buffer.from(photoBytes))
                .resize({
                    width: size,
                    height: size,
                    fit: "inside",
                    withoutEnlargement: true,
                })
                .webp({ quality: 80 })
                .toBuffer();

        return new Response(new Uint8Array(outputBytes), {
            headers: {
                "Content-Type": "image/webp",
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("Member photo GET error:", error);

        return new Response("Unable to load photograph.", {
            status: 500,
        });
    }
}
