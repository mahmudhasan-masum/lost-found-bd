import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

const MAX_MESSAGE_LENGTH = 1000;

function normalizePhone(phone: string) {
    return phone.replace(/[\s-]/g, "");
}

function isValidBangladeshPhone(phone: string) {
    return /^(\+8801|8801|01)[3-9]\d{8}$/.test(phone);
}

export async function POST(
    request: NextRequest,
    context: RouteContext
) {
    try {
        // =====================================
        // AUTHENTICATION
        // =====================================

        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                {
                    error: "যোগাযোগের অনুরোধ পাঠাতে Login করুন।",
                },
                { status: 401 }
            );
        }

        const userId = session.user.id;

        // =====================================
        // GET CASE ID
        // =====================================

        const { id } = await context.params;

        if (!id || id.length > 100) {
            return NextResponse.json(
                { error: "রিপোর্ট ID সঠিক নয়।" },
                { status: 400 }
            );
        }

        // =====================================
        // READ REQUEST BODY
        // =====================================

        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Request data সঠিক নয়।" },
                { status: 400 }
            );
        }

        if (
            typeof body !== "object" ||
            body === null ||
            Array.isArray(body)
        ) {
            return NextResponse.json(
                { error: "Request data সঠিক নয়।" },
                { status: 400 }
            );
        }

        const data = body as Record<string, unknown>;

        const message =
            typeof data.message === "string"
                ? data.message.trim()
                : "";

        const contactPhone =
            typeof data.contactPhone === "string"
                ? normalizePhone(data.contactPhone.trim())
                : "";

        if (
            !message ||
            message.length > MAX_MESSAGE_LENGTH
        ) {
            return NextResponse.json(
                {
                    error:
                        "অনুগ্রহ করে ১ থেকে ১০০০ অক্ষরের মধ্যে বার্তা লিখুন।",
                },
                { status: 400 }
            );
        }

        if (
            !contactPhone ||
            !isValidBangladeshPhone(contactPhone)
        ) {
            return NextResponse.json(
                {
                    error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন।",
                },
                { status: 400 }
            );
        }

        // =====================================
        // FIND PUBLIC CASE
        // =====================================

        const missingPerson =
            await prisma.missingPersonCase.findFirst({
                where: {
                    id,

                    status: {
                        in: ["VERIFIED", "FOUND"],
                    },

                    consentToPublish: true,
                    privacyReviewed: true,
                },

                select: {
                    id: true,
                    userId: true,
                },
            });

        if (!missingPerson) {
            return NextResponse.json(
                {
                    error:
                        "রিপোর্টটি পাওয়া যায়নি অথবা যোগাযোগের অনুমতি নেই।",
                },
                { status: 404 }
            );
        }

        // =====================================
        // PREVENT SELF REQUEST
        // =====================================

        if (missingPerson.userId === userId) {
            return NextResponse.json(
                {
                    error:
                        "নিজের রিপোর্টে যোগাযোগের অনুরোধ পাঠানো যাবে না।",
                },
                { status: 403 }
            );
        }

        // =====================================
        // PREVENT DUPLICATE PENDING REQUEST
        // =====================================

        const existingRequest =
            await prisma.missingPersonContactRequest.findFirst({
                where: {
                    caseId: id,
                    requesterId: userId,
                    status: "PENDING",
                },

                select: {
                    id: true,
                },
            });

        if (existingRequest) {
            return NextResponse.json(
                {
                    error:
                        "এই রিপোর্টে আপনার একটি অনুরোধ ইতোমধ্যে Pending রয়েছে।",
                },
                { status: 409 }
            );
        }

        // =====================================
        // CREATE CONTACT REQUEST
        // =====================================

        const contactRequest =
            await prisma.missingPersonContactRequest.create({
                data: {
                    message,
                    contactPhone,

                    status: "PENDING",

                    caseId: id,
                    requesterId: userId,
                },

                select: {
                    id: true,
                    status: true,
                    createdAt: true,
                },
            });

        // =====================================
        // SAFE RESPONSE
        // =====================================

        return NextResponse.json(
            {
                success: true,

                message:
                    "আপনার যোগাযোগের অনুরোধ সফলভাবে পাঠানো হয়েছে।",

                request: {
                    id: contactRequest.id,
                    status: contactRequest.status,
                    createdAt: contactRequest.createdAt,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error(
            "MISSING_PERSON_CONTACT_REQUEST_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "যোগাযোগের অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}