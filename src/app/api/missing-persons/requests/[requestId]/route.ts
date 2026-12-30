import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
    params: Promise<{
        requestId: string;
    }>;
};

export async function PATCH(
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
                { error: "প্রথমে Login করুন।" },
                { status: 401 }
            );
        }

        const userId = session.user.id;

        // =====================================
        // REQUEST ID
        // =====================================

        const { requestId } = await context.params;

        if (!requestId || requestId.length > 100) {
            return NextResponse.json(
                { error: "Request ID সঠিক নয়।" },
                { status: 400 }
            );
        }

        // =====================================
        // BODY VALIDATION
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

        const action = (body as Record<string, unknown>).action;

        if (
            action !== "ACCEPT" &&
            action !== "REJECT"
        ) {
            return NextResponse.json(
                {
                    error: "সঠিক Action নির্বাচন করুন।",
                },
                { status: 400 }
            );
        }

        // =====================================
        // FIND CONTACT REQUEST
        // =====================================

        const contactRequest =
            await prisma.missingPersonContactRequest.findUnique({
                where: {
                    id: requestId,
                },

                select: {
                    id: true,
                    status: true,
                    caseId: true,
                    requesterId: true,

                    missingPersonCase: {
                        select: {
                            id: true,
                            userId: true,
                        },
                    },
                },
            });

        if (!contactRequest) {
            return NextResponse.json(
                { error: "Contact Request পাওয়া যায়নি।" },
                { status: 404 }
            );
        }

        // =====================================
        // OWNER PERMISSION
        // =====================================

        if (
            contactRequest.missingPersonCase.userId !== userId
        ) {
            return NextResponse.json(
                {
                    error:
                        "এই Request পরিচালনার অনুমতি আপনার নেই।",
                },
                { status: 403 }
            );
        }

        // =====================================
        // REQUEST STATUS
        // =====================================

        if (contactRequest.status !== "PENDING") {
            return NextResponse.json(
                {
                    error:
                        "এই Request ইতোমধ্যে Process করা হয়েছে।",
                },
                { status: 409 }
            );
        }

        // =====================================
        // ACCEPT REQUEST
        // =====================================

        if (action === "ACCEPT") {
            const result = await prisma.$transaction(
                async (tx) => {
                    const updated =
                        await tx.missingPersonContactRequest.updateMany({
                            where: {
                                id: requestId,
                                status: "PENDING",
                            },

                            data: {
                                status: "ACCEPTED",
                            },
                        });

                    if (updated.count === 0) {
                        throw new Error("REQUEST_ALREADY_PROCESSED");
                    }

                    // Create or reuse conversation
                    const conversation =
                        await tx.missingPersonConversation.upsert({
                            where: {
                                caseId_requesterId: {
                                    caseId: contactRequest.caseId,
                                    requesterId: contactRequest.requesterId,
                                },
                            },

                            create: {
                                caseId: contactRequest.caseId,
                                requesterId: contactRequest.requesterId,
                                reporterId: userId,
                            },

                            update: {},

                            select: {
                                id: true,
                                createdAt: true,
                            },
                        });

                    // Audit log
                    await tx.missingPersonAuditLog.create({
                        data: {
                            caseId: contactRequest.caseId,
                            actorId: userId,
                            action: "CONTACT_REQUEST_ACCEPTED",
                            details: `Contact request ${requestId} accepted.`,
                        },
                    });

                    return conversation;
                }
            );

            return NextResponse.json(
                {
                    success: true,
                    message: "যোগাযোগের অনুরোধ গ্রহণ করা হয়েছে।",
                    conversation: result,
                },
                { status: 200 }
            );
        }

        // =====================================
        // REJECT REQUEST
        // =====================================

        const rejected = await prisma.$transaction(
            async (tx) => {
                const updated =
                    await tx.missingPersonContactRequest.updateMany({
                        where: {
                            id: requestId,
                            status: "PENDING",
                        },

                        data: {
                            status: "REJECTED",
                        },
                    });

                if (updated.count === 0) {
                    throw new Error("REQUEST_ALREADY_PROCESSED");
                }

                await tx.missingPersonAuditLog.create({
                    data: {
                        caseId: contactRequest.caseId,
                        actorId: userId,
                        action: "CONTACT_REQUEST_REJECTED",
                        details: `Contact request ${requestId} rejected.`,
                    },
                });

                return true;
            }
        );

        return NextResponse.json(
            {
                success: rejected,
                message: "যোগাযোগের অনুরোধ Reject করা হয়েছে।",
            },
            { status: 200 }
        );
    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "REQUEST_ALREADY_PROCESSED"
        ) {
            return NextResponse.json(
                {
                    error:
                        "এই Request ইতোমধ্যে Process করা হয়েছে।",
                },
                { status: 409 }
            );
        }

        console.error(
            "MISSING_PERSON_CONTACT_ACTION_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "Request Process করা যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}