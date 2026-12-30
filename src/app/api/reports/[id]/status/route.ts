import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

const ALLOWED_STATUSES = [
    "ACTIVE",
    "RESOLVED",
    "CLOSED",
] as const;

export async function PATCH(
    request: NextRequest,
    { params }: RouteContext,
) {
    try {
        // 1. Check login session
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return NextResponse.json(
                {
                    success: false,
                    error: "লগইন করা প্রয়োজন।",
                },
                { status: 401 },
            );
        }

        // 2. Get report ID
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                {
                    success: false,
                    error: "রিপোর্ট আইডি পাওয়া যায়নি।",
                },
                { status: 400 },
            );
        }

        // 3. Find report
        const report = await prisma.report.findUnique({
            where: {
                id,
            },
            select: {
                id: true,
                userId: true,
                status: true,
            },
        });

        if (!report) {
            return NextResponse.json(
                {
                    success: false,
                    error: "রিপোর্ট পাওয়া যায়নি।",
                },
                { status: 404 },
            );
        }

        // 4. Check report ownership
        if (report.userId !== session.user.id) {
            return NextResponse.json(
                {
                    success: false,
                    error: "আপনি এই রিপোর্টের Status পরিবর্তন করতে পারবেন না।",
                },
                { status: 403 },
            );
        }

        // 5. Read request body
        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                {
                    success: false,
                    error: "সঠিক JSON তথ্য পাঠান।",
                },
                { status: 400 },
            );
        }

        if (
            typeof body !== "object" ||
            body === null ||
            !("status" in body)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Status দেওয়া প্রয়োজন।",
                },
                { status: 400 },
            );
        }

        const newStatus = body.status;

        // 6. Validate status
        if (
            typeof newStatus !== "string" ||
            !ALLOWED_STATUSES.includes(
                newStatus as (typeof ALLOWED_STATUSES)[number],
            )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "সঠিক Status নির্বাচন করুন।",
                },
                { status: 400 },
            );
        }

        // 7. Update report status
        const updatedReport = await prisma.report.update({
            where: {
                id: report.id,
            },
            data: {
                status: newStatus as (typeof ALLOWED_STATUSES)[number],
            },
            select: {
                id: true,
                status: true,
                updatedAt: true,
            },
        });

        return NextResponse.json({
            success: true,
            message: "রিপোর্টের Status সফলভাবে পরিবর্তন হয়েছে।",
            report: updatedReport,
        });

    } catch (error) {
        console.error("REPORT STATUS UPDATE ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                error: "Status পরিবর্তন করতে সমস্যা হয়েছে।",
            },
            { status: 500 },
        );
    }
}