import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
    params: Promise<{
        id: string;
        imageId: string;
    }>;
};

export async function GET(
    request: NextRequest,
    context: RouteContext
) {
    try {
        // =====================================
        // ADMIN AUTHENTICATION
        // =====================================

        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "প্রথমে Login করুন।" },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return NextResponse.json(
                { error: "ছবিটি দেখার অনুমতি আপনার নেই।" },
                { status: 403 }
            );
        }

        // =====================================
        // VALIDATE PARAMS
        // =====================================

        const { id, imageId } = await context.params;

        if (
            !id ||
            !imageId ||
            id.length > 100 ||
            imageId.length > 100
        ) {
            return NextResponse.json(
                { error: "সঠিক ID পাওয়া যায়নি।" },
                { status: 400 }
            );
        }

        // =====================================
        // FIND IMAGE
        // =====================================

        const image = await prisma.missingPersonImage.findFirst({
            where: {
                id: imageId,
                caseId: id,
            },
            select: {
                id: true,
                imageUrl: true,
                publicId: true,
            },
        });

        if (!image) {
            return NextResponse.json(
                { error: "ছবিটি পাওয়া যায়নি।" },
                { status: 404 }
            );
        }

        // =====================================
        // GET IMAGE FORMAT
        // =====================================

        let format = "";

        try {
            const imagePath = new URL(image.imageUrl).pathname;
            const fileName = imagePath.split("/").pop() ?? "";

            format = fileName.split(".").pop()?.toLowerCase() ?? "";
        } catch {
            return NextResponse.json(
                { error: "ছবির URL সঠিক নয়।" },
                { status: 400 }
            );
        }

        const allowedFormats = ["jpg", "jpeg", "png", "webp"];

        if (!allowedFormats.includes(format)) {
            return NextResponse.json(
                { error: "ছবির ফরম্যাট অনুমোদিত নয়।" },
                { status: 400 }
            );
        }

        // =====================================
        // GENERATE SHORT-LIVED SIGNED URL
        // =====================================

        const expiresAt = Math.floor(Date.now() / 1000) + 60;

        const signedUrl = cloudinary.utils.private_download_url(
            image.publicId,
            format,
            {
                resource_type: "image",
                type: "authenticated",
                expires_at: expiresAt,
            }
        );

        // =====================================
        // REDIRECT TO CLOUDINARY
        // =====================================

        return NextResponse.redirect(signedUrl, {
            status: 302,
            headers: {
                "Cache-Control": "private, no-store, max-age=0",
                "Referrer-Policy": "no-referrer",
            },
        });
    } catch (error) {
        console.error(
            "ADMIN_MISSING_PERSON_IMAGE_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error: "ছবিটি লোড করা যায়নি।",
            },
            { status: 500 }
        );
    }
}