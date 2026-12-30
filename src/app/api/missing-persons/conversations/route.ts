import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE_SIZE = 30;

export async function GET(request: NextRequest) {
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
        // PAGINATION
        // =====================================

        const { searchParams } = new URL(request.url);

        const pageValue = Number(
            searchParams.get("page") || "1"
        );

        const page =
            Number.isInteger(pageValue) && pageValue > 0
                ? Math.min(pageValue, 10000)
                : 1;

        const skip = (page - 1) * PAGE_SIZE;

        // =====================================
        // FETCH CONVERSATIONS
        // =====================================

        const [conversations, total] = await Promise.all([
            prisma.missingPersonConversation.findMany({
                where: {
                    OR: [
                        { requesterId: userId },
                        { reporterId: userId },
                    ],
                },

                orderBy: {
                    updatedAt: "desc",
                },

                skip,
                take: PAGE_SIZE,

                select: {
                    id: true,
                    caseId: true,
                    requesterId: true,
                    reporterId: true,
                    createdAt: true,
                    updatedAt: true,

                    messages: {
                        orderBy: {
                            createdAt: "desc",
                        },

                        take: 1,

                        select: {
                            id: true,
                            senderId: true,
                            message: true,
                            createdAt: true,
                        },
                    },
                },
            }),

            prisma.missingPersonConversation.count({
                where: {
                    OR: [
                        { requesterId: userId },
                        { reporterId: userId },
                    ],
                },
            }),
        ]);

        // =====================================
        // SAFE RESPONSE
        // =====================================

        const result = conversations.map((conversation) => {
            const otherUserId =
                conversation.requesterId === userId
                    ? conversation.reporterId
                    : conversation.requesterId;

            const lastMessage =
                conversation.messages[0] || null;

            return {
                id: conversation.id,

                caseId: conversation.caseId,

                otherUserId,

                myRole:
                    conversation.requesterId === userId
                        ? "REQUESTER"
                        : "REPORTER",

                lastMessage: lastMessage
                    ? {
                        id: lastMessage.id,
                        senderId: lastMessage.senderId,
                        message: lastMessage.message,
                        createdAt: lastMessage.createdAt,
                    }
                    : null,

                createdAt: conversation.createdAt,
                updatedAt: conversation.updatedAt,
            };
        });

        return NextResponse.json(
            {
                success: true,

                conversations: result,

                pagination: {
                    page,
                    pageSize: PAGE_SIZE,
                    total,

                    totalPages: Math.ceil(
                        total / PAGE_SIZE
                    ),

                    hasNextPage:
                        skip + conversations.length < total,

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
            "MISSING_PERSON_CONVERSATIONS_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "Conversation লোড করা যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}