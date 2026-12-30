
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

const CASE_TYPES = [
    "MISSING_PERSON",
    "FOUND_PERSON",
] as const;

const STATUSES = [
    "PENDING",
    "UNDER_REVIEW",
    "VERIFIED",
    "FOUND",
    "CLOSED",
    "REJECTED",
] as const;

export async function GET(request: NextRequest) {
    try {
        // Authentication
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user?.id) {
            return NextResponse.json(
                {
                    success: false,
                    error: "প্রথমে Login করুন।",
                },
                { status: 401 }
            );
        }

        // Admin authorization
        if (session.user.role !== "admin") {
            return NextResponse.json(
                {
                    success: false,
                    error: "এই তথ্য দেখার অনুমতি আপনার নেই।",
                },
                { status: 403 }
            );
        }

        // Query parameters
        const { searchParams } = new URL(request.url);

        const pageValue = Number(
            searchParams.get("page") || "1"
        );

        const page =
            Number.isInteger(pageValue) && pageValue > 0
                ? Math.min(pageValue, 10000)
                : 1;

        const skip = (page - 1) * PAGE_SIZE;

        const type = searchParams.get("type") || "";
        const status = searchParams.get("status") || "";
        const query = (searchParams.get("q") || "").trim();

        if (
            type &&
            !CASE_TYPES.includes(
                type as (typeof CASE_TYPES)[number]
            )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Invalid report type.",
                },
                { status: 400 }
            );
        }

        if (
            status &&
            !STATUSES.includes(
                status as (typeof STATUSES)[number]
            )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Invalid report status.",
                },
                { status: 400 }
            );
        }

        if (query.length > 100) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Search text is too long.",
                },
                { status: 400 }
            );
        }

        // Admin report filters
        const where: Prisma.MissingPersonCaseWhereInput = {
            ...(type
                ? {
                    caseType:
                        type as (typeof CASE_TYPES)[number],
                }
                : {}),

            ...(status
                ? {
                    status:
                        status as (typeof STATUSES)[number],
                }
                : {}),

            ...(query
                ? {
                    OR: [
                        {
                            personName: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            publicName: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            nickname: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            district: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            upazila: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            reporterName: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                    ],
                }
                : {}),
        };

        // Database query
        const [cases, total] = await Promise.all([
            prisma.missingPersonCase.findMany({
                where,

                orderBy: {
                    createdAt: "desc",
                },

                skip,
                take: PAGE_SIZE,

                select: {
                    id: true,
                    caseType: true,
                    status: true,

                    personName: true,
                    publicName: true,
                    nickname: true,

                    age: true,
                    ageIsApproximate: true,
                    gender: true,

                    division: true,
                    district: true,
                    upazila: true,

                    incidentDate: true,
                    lastSeenArea: true,

                    reporterName: true,
                    reporterRelationship: true,

                    consentToPublish: true,
                    privacyReviewed: true,

                    createdAt: true,
                    updatedAt: true,
                },
            }),

            prisma.missingPersonCase.count({
                where,
            }),
        ]);

        // Safe admin listing response
        const reports = cases.map((item) => ({
            id: item.id,

            caseType: item.caseType,
            status: item.status,

            personName:
                item.publicName ||
                item.nickname ||
                item.personName ||
                "নাম দেওয়া হয়নি",

            age: item.age,
            ageIsApproximate: item.ageIsApproximate,
            gender: item.gender,

            location: {
                division: item.division,
                district: item.district,
                upazila: item.upazila,
                lastSeenArea: item.lastSeenArea,
            },

            reporter: {
                name: item.reporterName,
                relationship: item.reporterRelationship,
            },

            consentToPublish: item.consentToPublish,
            privacyReviewed: item.privacyReviewed,

            incidentDate: item.incidentDate,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
        }));

        return NextResponse.json(
            {
                success: true,

                reports,

                pagination: {
                    page,
                    pageSize: PAGE_SIZE,
                    total,
                    totalPages: Math.ceil(total / PAGE_SIZE),

                    hasNextPage:
                        skip + cases.length < total,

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
            "ADMIN_MISSING_PERSON_LIST_ERROR:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                error: "Missing Person reports load করা যায়নি।",
            },
            { status: 500 }
        );
    }
}
