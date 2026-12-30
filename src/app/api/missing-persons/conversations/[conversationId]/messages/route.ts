import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
    params: Promise<{
        conversationId: string;
    }>;
};

const MAX_MESSAGE_LENGTH = 2000;
const PAGE_SIZE = 30;

// =====================================
// GET MESSAGES
// =====================================

export async function GET(
    request: NextRequest,
    context: RouteContext
) {
    try {
        // Authentication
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

        const { conversationId } = await context.params;

        if (!conversationId || conversationId.length > 100) {
            return NextResponse.json(
                { error: "Conversation ID সঠিক নয়।" },
                { status: 400 }
            );
        }

        // Pagination
        const { searchParams } = new URL(request.url);

        const pageValue = Number(
            searchParams.get("page") || "1"
        );

        const page =
            Number.isInteger(pageValue) && pageValue > 0
                ? Math.min(pageValue, 10000)
                : 1;

        const skip = (page - 1) * PAGE_SIZE;

        // Verify conversation membership
        const conversation =
            await prisma.missingPersonConversation.findFirst({
                where: {
                    id: conversationId,
                    OR: [
                        { requesterId: userId },
                        { reporterId: userId },
                    ],
                },
                select: {
                    id: true,
                },
            });

        if (!conversation) {
            return NextResponse.json(
                {
                    error:
                        "Conversation পাওয়া যায়নি অথবা আপনার অনুমতি নেই।",
                },
                { status: 404 }
            );
        }

        // Fetch messages
        const [messages, total] = await Promise.all([
            prisma.missingPersonMessage.findMany({
                where: {
                    conversationId,
                },

                orderBy: {
                    createdAt: "desc",
                },

                skip,
                take: PAGE_SIZE,

                select: {
                    id: true,
                    senderId: true,
                    message: true,
                    isRead: true,
                    createdAt: true,
                },
            }),

            prisma.missingPersonMessage.count({
                where: {
                    conversationId,
                },
            }),
        ]);

        // Mark received messages as read
        const unreadMessageIds = messages
            .filter(
                (message) =>
                    message.senderId !== userId &&
                    !message.isRead
            )
            .map((message) => message.id);

        if (unreadMessageIds.length > 0) {
            await prisma.missingPersonMessage.updateMany({
                where: {
                    id: {
                        in: unreadMessageIds,
                    },
                    conversationId,
                    isRead: false,
                    senderId: {
                        not: userId,
                    },
                },
                data: {
                    isRead: true,
                },
            });
        }

        // Return chronological order
        const formattedMessages = [...messages]
            .reverse()
            .map((message) => ({
                ...message,
                isRead:
                    message.senderId !== userId
                        ? true
                        : message.isRead,
            }));

        return NextResponse.json(
            {
                success: true,

                messages: formattedMessages,

                pagination: {
                    page,
                    pageSize: PAGE_SIZE,
                    total,

                    totalPages: Math.ceil(
                        total / PAGE_SIZE
                    ),

                    hasNextPage:
                        skip + messages.length < total,

                    hasPreviousPage: page > 1,
                },
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );
    } catch (error) {
        console.error(
            "MISSING_PERSON_GET_MESSAGES_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "Message লোড করা যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}

// =====================================
// SEND MESSAGE
// =====================================

export async function POST(
    request: NextRequest,
    context: RouteContext
) {
    try {
        // Authentication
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

        const { conversationId } = await context.params;

        if (!conversationId || conversationId.length > 100) {
            return NextResponse.json(
                { error: "Conversation ID সঠিক নয়।" },
                { status: 400 }
            );
        }

        // Request body
        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Message data সঠিক নয়।" },
                { status: 400 }
            );
        }

        if (
            typeof body !== "object" ||
            body === null ||
            Array.isArray(body)
        ) {
            return NextResponse.json(
                { error: "Message data সঠিক নয়।" },
                { status: 400 }
            );
        }

        const message =
            typeof (body as Record<string, unknown>).message === "string"
                ? (body as Record<string, string>).message.trim()
                : "";

        if (
            !message ||
            message.length > MAX_MESSAGE_LENGTH
        ) {
            return NextResponse.json(
                {
                    error:
                        "Message ১ থেকে ২০০০ অক্ষরের মধ্যে হতে হবে।",
                },
                { status: 400 }
            );
        }

        // Verify conversation membership
        const conversation =
            await prisma.missingPersonConversation.findFirst({
                where: {
                    id: conversationId,
                    OR: [
                        { requesterId: userId },
                        { reporterId: userId },
                    ],
                },
                select: {
                    id: true,
                },
            });

        if (!conversation) {
            return NextResponse.json(
                {
                    error:
                        "Conversation পাওয়া যায়নি অথবা আপনার অনুমতি নেই।",
                },
                { status: 404 }
            );
        }

        // Create message
        const result = await prisma.$transaction(
            async (tx) => {
                const newMessage =
                    await tx.missingPersonMessage.create({
                        data: {
                            conversationId,
                            senderId: userId,
                            message,
                        },

                        select: {
                            id: true,
                            conversationId: true,
                            senderId: true,
                            message: true,
                            isRead: true,
                            createdAt: true,
                        },
                    });

                await tx.missingPersonConversation.update({
                    where: {
                        id: conversationId,
                    },
                    data: {
                        updatedAt: new Date(),
                    },
                });

                return newMessage;
            }
        );

        return NextResponse.json(
            {
                success: true,
                message: "Message সফলভাবে পাঠানো হয়েছে।",
                data: result,
            },
            {
                status: 201,
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );
    } catch (error) {
        console.error(
            "MISSING_PERSON_SEND_MESSAGE_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "Message পাঠানো যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}