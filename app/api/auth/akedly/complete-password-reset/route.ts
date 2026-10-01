import {
    NextResponse,
} from "next/server";

import {
    createClient,
} from "@supabase/supabase-js";

import {
    verifyOtpAttempt,
} from "@/lib/otp-attempt";


type RequestBody = {
    otp?: string;
    newPassword?: string;
    otpAttemptToken?: string;
};


export async function POST(
    request: Request
) {

    // =============================================
    // READ REQUEST
    // =============================================

    let body: RequestBody;


    try {

        body =
            await request.json();

    } catch {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Invalid request.",
            },
            {
                status: 400,
            }
        );

    }


    const otp =
        body.otp
            ?.trim();

    const newPassword =
        body.newPassword ?? "";

    const otpAttemptToken =
        body.otpAttemptToken
            ?.trim();


    // =============================================
    // VALIDATE INPUT
    // =============================================

    if (!otpAttemptToken) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Password reset session is missing.",
            },
            {
                status: 400,
            }
        );

    }


    if (
        !otp ||
        !/^\d{6}$/.test(otp)
    ) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Enter the 6-digit verification code.",
            },
            {
                status: 400,
            }
        );

    }


    if (
        newPassword.length < 8
    ) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Password must be at least 8 characters.",
            },
            {
                status: 400,
            }
        );

    }


    // =============================================
    // VERIFY SIGNED TECHLOOM OTP SESSION
    // =============================================

    const attempt =
        verifyOtpAttempt(
            otpAttemptToken
        );


    if (!attempt) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Password reset session expired. Request a new code.",
            },
            {
                status: 400,
            }
        );

    }


    if (
        attempt.purpose !==
        "password_reset"
    ) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Invalid password reset session.",
            },
            {
                status: 400,
            }
        );

    }


    // =============================================
    // VERIFY OTP WITH AKEDLY
    // =============================================

    try {

        const verifyResponse =
            await fetch(
                "https://api.akedly.io/api/v1.2/transactions/verify",
                {
                    method:
                        "POST",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body:
                        JSON.stringify({
                            transactionReqID:
                                attempt.transactionReqID,

                            otp,
                        }),

                    cache:
                        "no-store",
                }
            );


        const verifyData =
            await verifyResponse.json();


        if (
            !verifyResponse.ok ||
            verifyData?.data?.verified !== true
        ) {

            return NextResponse.json(
                {
                    status: "error",
                    message:
                        verifyData?.message ??
                        "The verification code is incorrect or expired.",
                },
                {
                    status:
                        verifyResponse.status,
                }
            );

        }

    } catch (
    error
    ) {

        console.error(
            "Akedly password reset verification error:",
            error
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not verify the code.",
            },
            {
                status: 500,
            }
        );

    }


    // =============================================
    // SUPABASE ADMIN CLIENT
    // =============================================

    const supabaseUrl =
        process.env
            .NEXT_PUBLIC_SUPABASE_URL;

    const serviceRoleKey =
        process.env
            .SUPABASE_SERVICE_ROLE_KEY;


    if (
        !supabaseUrl ||
        !serviceRoleKey
    ) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Authentication is not configured.",
            },
            {
                status: 500,
            }
        );

    }


    const admin =
        createClient(
            supabaseUrl,
            serviceRoleKey,
            {
                auth: {
                    autoRefreshToken:
                        false,

                    persistSession:
                        false,
                },
            }
        );


    // =============================================
    // FIND USER FROM VERIFIED PHONE
    // =============================================

    const {
        data: profile,
        error: profileError,
    } =
        await admin
            .from("profiles")
            .select("id")
            .eq(
                "phone",
                attempt.phone
            )
            .maybeSingle();


    if (
        profileError ||
        !profile
    ) {

        console.error(
            "Password reset profile lookup error:",
            profileError
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not find this Techloom account.",
            },
            {
                status: 404,
            }
        );

    }


    // =============================================
    // CHANGE PASSWORD
    // =============================================

    const {
        error: updateError,
    } =
        await admin
            .auth
            .admin
            .updateUserById(
                profile.id,
                {
                    password:
                        newPassword,
                }
            );


    if (updateError) {

        console.error(
            "Password update error:",
            updateError
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not update your password.",
            },
            {
                status: 500,
            }
        );

    }


    // =============================================
    // SUCCESS
    // =============================================

    return NextResponse.json({
        status:
            "success",

        message:
            "Password updated successfully.",
    });

}