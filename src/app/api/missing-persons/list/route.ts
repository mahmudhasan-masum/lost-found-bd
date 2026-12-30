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

export async function GET(request: NextRequest) {
    try {
        // =====================================
        // AUTHENTICATION
        // =====================================

        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user?.id) {
            return NextResponse.json(
                {
                    success: false,
                    error: "রিপোর্ট দেখতে লগইন করুন।",
                },
                { status: 401 }
            );
        }

        const userId = session.user.id;

        // =====================================
        // QUERY PARAMETERS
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

        const caseType = searchParams.get("type") || "";

        const query = (
            searchParams.get("q") || ""
        ).trim();

        if (
            caseType &&
            !CASE_TYPES.includes(
                caseType as (typeof CASE_TYPES)[number]
            )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "রিপোর্টের ধরন সঠিক নয়।",
                },
                { status: 400 }
            );
        }

        if (query.length > 100) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Search তথ্য অনেক বড় হয়েছে।",
                },
                { status: 400 }
            );
        }

        // =====================================
        // OWNER-ONLY FILTER
        // =====================================

        const where: Prisma.MissingPersonCaseWhereInput = {
            userId,

            ...(caseType
                ? {
                    caseType:
                        caseType as (typeof CASE_TYPES)[number],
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
                    ],
                }
                : {}),
        };

        // =====================================
        // DATABASE QUERY
        // =====================================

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

                    createdAt: true,
                    updatedAt: true,
                },
            }),

            prisma.missingPersonCase.count({
                where,
            }),
        ]);

        // =====================================
        // SAFE RESPONSE
        // =====================================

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
            },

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

                    totalPages: Math.ceil(
                        total / PAGE_SIZE
                    ),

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
            "MY_MISSING_PERSON_REPORTS_ERROR:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                error: "তোমার রিপোর্টগুলো লোড করা যায়নি।",
            },
            { status: 500 }
        );
    }
}