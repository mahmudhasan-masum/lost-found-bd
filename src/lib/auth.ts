import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins";
import { Resend } from "resend";

import { prisma } from "./prisma";

const resend = new Resend(process.env.RESEND_API_KEY);

export const auth = betterAuth({
    appName: "Lost & Found BD",

    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),

    // User Configuration
    user: {
        additionalFields: {
            phoneNumber: {
                type: "string",
                required: true,
                input: true,
            },

            phoneNumberVerified: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false,
            },
        },
    },

    // Admin Plugin
    plugins: [
        admin({
            defaultRole: "user",
            adminRoles: ["admin"],
        }),
    ],

    // Database Hooks
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const phoneNumber = user.phoneNumber;

                    if (
                        typeof phoneNumber !== "string" ||
                        !/^01[3-9]\d{8}$/.test(phoneNumber)
                    ) {
                        throw new APIError("BAD_REQUEST", {
                            message:
                                "Please enter a valid Bangladeshi phone number.",
                        });
                    }

                    return {
                        data: user,
                    };
                },

                after: async (user) => {
                    await prisma.profile.create({
                        data: {
                            userId: user.id,
                        },
                    });
                },
            },
        },
    },

    // Email and Password
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: false,

        sendResetPassword: async ({ user, url }) => {
            const { error } = await resend.emails.send({
                from: "Lost & Found BD <onboarding@resend.dev>",
                to: user.email,
                subject: "Reset Your Password - Lost & Found BD",

                html: `
                    <h2>Password Reset</h2>

                    <p>You requested to reset your password.</p>

                    <p>
                        <a href="${url}">
                            Reset Your Password
                        </a>
                    </p>

                    <p>
                        If you did not request this,
                        ignore this email.
                    </p>
                `,
            });

            if (error) {
                console.error(
                    "Password reset email failed:",
                    error
                );
            }
        },
    },
});