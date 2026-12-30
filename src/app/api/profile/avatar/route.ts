import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

import sharp from "sharp";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_PIXELS = 20_000_000;
const MAX_DIMENSION = 10_000;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

function verifyImageSignature(
    buffer: Buffer,
    mimeType: string
): boolean {
    if (mimeType === "image/jpeg") {
        return (
            buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff
        );
    }

    if (mimeType === "image/png") {
        return (
            buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([
                    0x89, 0x50, 0x4e, 0x47,
                    0x0d, 0x0a, 0x1a, 0x0a,
                ])
            )
        );
    }

    if (mimeType === "image/webp") {
        return (
            buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP"
        );
    }

    return false;
}

function getCloudinaryPublicId(
    imageUrl: string
): string | null {
    try {
        const url = new URL(imageUrl);

        if (url.hostname !== "res.cloudinary.com") {
            return null;
        }

        const uploadMarker = "/image/upload/";
        const uploadIndex = url.pathname.indexOf(uploadMarker);

        if (uploadIndex === -1) {
            return null;
        }

        const pathAfterUpload = url.pathname.slice(
            uploadIndex + uploadMarker.length
        );

        const parts = pathAfterUpload.split("/");

        const versionIndex = parts.findIndex((part) =>
            /^v\d+$/.test(part)
        );

        if (versionIndex === -1) {
            return null;
        }

        const publicId = parts
            .slice(versionIndex + 1)
            .join("/")
            .replace(/\.[^/.]+$/, "");

        if (!publicId.startsWith("lost-found-bd/profiles/")) {
            return null;
        }

        return publicId;
    } catch {
        return null;
    }
}

async function deleteCloudinaryImage(imageUrl: string) {
    const publicId = getCloudinaryPublicId(imageUrl);

    if (!publicId) return;

    try {
        const result = await cloudinary.uploader.destroy(
            publicId,
            {
                resource_type: "image",
                invalidate: true,
            }
        );

        if (
            result.result !== "ok" &&
            result.result !== "not found"
        ) {
            console.error(
                "Cloudinary image deletion failed:",
                result
            );
        }
    } catch (error) {
        console.error(
            "Cloudinary cleanup error:",
            error
        );
    }
}

// ========================================
// UPLOAD PROFILE IMAGE
// ========================================

export async function POST(request: NextRequest) {
    let uploadedImageUrl: string | null = null;

    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return NextResponse.json(
                { error: "Please login first." },
                { status: 401 }
            );
        }

        const formData = await request.formData();
        const file = formData.get("file");

        if (!(file instanceof File)) {
            return NextResponse.json(
                { error: "Image file is required." },
                { status: 400 }
            );
        }

        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                {
                    error: "Only JPG, PNG and WebP images are allowed.",
                },
                { status: 400 }
            );
        }

        if (file.size === 0 || file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                {
                    error: "Image must be between 1 byte and 5 MB.",
                },
                { status: 400 }
            );
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        if (!verifyImageSignature(buffer, file.type)) {
            return NextResponse.json(
                { error: "Invalid image file." },
                { status: 400 }
            );
        }

        // Validate actual image metadata.
        const image = sharp(buffer, {
            limitInputPixels: MAX_PIXELS,
            failOn: "error",
        });

        const metadata = await image.metadata();

        const expectedFormat = {
            "image/jpeg": "jpeg",
            "image/png": "png",
            "image/webp": "webp",
        }[file.type];

        if (
            metadata.format !== expectedFormat ||
            !metadata.width ||
            !metadata.height
        ) {
            return NextResponse.json(
                { error: "Invalid image format." },
                { status: 400 }
            );
        }

        if (
            metadata.width > MAX_DIMENSION ||
            metadata.height > MAX_DIMENSION ||
            metadata.width * metadata.height > MAX_PIXELS
        ) {
            return NextResponse.json(
                {
                    error: "Image dimensions are too large.",
                },
                { status: 400 }
            );
        }

        // Reject animated images.
        if (metadata.pages && metadata.pages > 1) {
            return NextResponse.json(
                {
                    error: "Animated images are not allowed.",
                },
                { status: 400 }
            );
        }

        // Normalize image into WebP.
        const processedBuffer = await sharp(buffer, {
            limitInputPixels: MAX_PIXELS,
            failOn: "error",
        })
            .rotate()
            .resize(512, 512, {
                fit: "inside",
                withoutEnlargement: true,
            })
            .webp({
                quality: 85,
            })
            .toBuffer();

        const existingProfile = await prisma.profile.findUnique({
            where: {
                userId: session.user.id,
            },
            select: {
                avatarUrl: true,
            },
        });

        const oldImageUrl = existingProfile?.avatarUrl;

        // Upload to Cloudinary.
        const result = await new Promise<{
            secure_url: string;
        }>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "lost-found-bd/profiles",
                    resource_type: "image",
                    format: "webp",
                },
                (error, uploadedFile) => {
                    if (error || !uploadedFile) {
                        reject(error || new Error("Upload failed"));
                        return;
                    }

                    resolve({
                        secure_url: uploadedFile.secure_url,
                    });
                }
            );

            stream.end(processedBuffer);
        });

        uploadedImageUrl = result.secure_url;

        // Save image URL to database.
        await prisma.profile.upsert({
            where: {
                userId: session.user.id,
            },
            update: {
                avatarUrl: result.secure_url,
            },
            create: {
                userId: session.user.id,
                avatarUrl: result.secure_url,
            },
        });

        // Recheck current image before deleting old image.
        if (oldImageUrl && oldImageUrl !== result.secure_url) {
            const currentProfile = await prisma.profile.findUnique({
                where: {
                    userId: session.user.id,
                },
                select: {
                    avatarUrl: true,
                },
            });

            if (currentProfile?.avatarUrl !== oldImageUrl) {
                await deleteCloudinaryImage(oldImageUrl);
            }
        }

        return NextResponse.json({
            success: true,
            message: "Profile picture uploaded successfully.",
            imageUrl: result.secure_url,
        });

    } catch (error) {
        console.error("Profile image upload error:", error);

        // Cleanup newly uploaded image if database operation failed.
        if (uploadedImageUrl) {
            await deleteCloudinaryImage(uploadedImageUrl);
        }

        return NextResponse.json(
            {
                error: "Image upload failed. Please try again.",
            },
            { status: 500 }
        );
    }
}

// ========================================
// REMOVE PROFILE IMAGE
// ========================================

export async function DELETE(request: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return NextResponse.json(
                { error: "Please login first." },
                { status: 401 }
            );
        }

        const profile = await prisma.profile.findUnique({
            where: {
                userId: session.user.id,
            },
            select: {
                avatarUrl: true,
            },
        });

        if (!profile?.avatarUrl) {
            return NextResponse.json({
                success: true,
                message: "Profile picture already removed.",
            });
        }

        const oldImageUrl = profile.avatarUrl;

        await prisma.profile.update({
            where: {
                userId: session.user.id,
            },
            data: {
                avatarUrl: null,
            },
        });

        await deleteCloudinaryImage(oldImageUrl);

        return NextResponse.json({
            success: true,
            message: "Profile picture removed successfully.",
        });

    } catch (error) {
        console.error("Profile image removal error:", error);

        return NextResponse.json(
            {
                error: "Could not remove profile picture. Please try again.",
            },
            { status: 500 }
        );
    }
}