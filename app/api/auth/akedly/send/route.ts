import {
    NextResponse,
} from "next/server";

import {
    normalizeEgyptPhone,
} from "@/lib/phone";

import {
    signOtpAttempt,
} from "@/lib/otp-attempt";

import {
    createClient,
} from "@supabase/supabase-js";

type PowSolution = {
    challengeToken: string;
    nonce: number;
};


type SendBody = {
    phoneNumber?: string;

    purpose?:
    | "signup"
    | "password_reset";

    powSolution?:
    | PowSolution
    | null;

    turnstileToken?:
    | string
    | null;
};


export async function POST(
    request: Request
) {

    const apiKey =
        process.env.AKEDLY_API_KEY;

    const pipelineId =
        process.env.AKEDLY_PIPELINE_ID;


    if (
        !apiKey ||
        !pipelineId
    ) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Mobile verification is not configured.",
            },
            {
                status: 500,
            }
        );

    }


    // =============================================
    // READ REQUEST
    // =============================================

    let body: SendBody;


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


    // =============================================
    // VALIDATE PHONE
    // =============================================

    const phoneNumber =
        normalizeEgyptPhone(
            body.phoneNumber ?? ""
        );


    if (!phoneNumber) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Enter a valid Egyptian mobile number.",
            },
            {
                status: 400,
            }
        );

    }

    // =============================================
    // VERIFICATION PURPOSE
    // =============================================

    const purpose =
        body.purpose ??
        "signup";


    if (
        purpose !== "signup" &&
        purpose !== "password_reset"
    ) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Invalid verification purpose.",
            },
            {
                status: 400,
            }
        );

    }


    // =============================================
    // PASSWORD RESET ACCOUNT CHECK
    // =============================================

    if (
        purpose ===
        "password_reset"
    ) {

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


        const {
            data: profile,
            error: profileError,
        } =
            await admin
                .from("profiles")
                .select("id")
                .eq(
                    "phone",
                    phoneNumber
                )
                .maybeSingle();


        if (profileError) {

            console.error(
                "Password reset phone lookup failed:",
                profileError
            );


            return NextResponse.json(
                {
                    status: "error",
                    message:
                        "Could not start password reset.",
                },
                {
                    status: 500,
                }
            );

        }


        if (!profile) {

            return NextResponse.json(
                {
                    status: "error",
                    message:
                        "No Techloom account exists with this mobile number.",
                },
                {
                    status: 404,
                }
            );

        }

    }
    // =============================================
    // END-USER IP
    // Akedly uses this for abuse/rate limiting.
    // =============================================

    const forwardedFor =
        request.headers.get(
            "x-forwarded-for"
        );


    const endUserIp =
        request.headers.get(
            "cf-connecting-ip"
        ) ??
        request.headers.get(
            "x-real-ip"
        ) ??
        forwardedFor
            ?.split(",")[0]
            ?.trim()
        ??
        null;


    // =============================================
    // BUILD AKEDLY REQUEST
    // =============================================

    const akedlyBody = {

        APIKey:
            apiKey,

        pipelineID:
            pipelineId,

        verificationAddress: {
            phoneNumber,
        },

        /*
         * Only include PoW when Akedly
         * said it was required.
         */
        ...(body.powSolution
            ? {
                powSolution:
                    body.powSolution,
            }
            : {}),

        /*
         * Only include Turnstile when
         * Akedly said it was required.
         */
        ...(body.turnstileToken
            ? {
                turnstileToken:
                    body.turnstileToken,
            }
            : {}),

        digits:
            6,

    };


    // =============================================
    // SEND OTP
    // =============================================

    try {

        const response =
            await fetch(
                "https://api.akedly.io/api/v1.2/transactions/send",
                {
                    method:
                        "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        ...(endUserIp
                            ? {
                                "x-end-user-ip":
                                    endUserIp,
                            }
                            : {}),
                    },

                    body:
                        JSON.stringify(
                            akedlyBody
                        ),

                    cache:
                        "no-store",
                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            data?.status !== "success"
        ) {

            return NextResponse.json(
                data,
                {
                    status:
                        response.status,
                }
            );

        }


        const transactionReqID =
            data?.data
                ?.transactionReqID;


        const expiresAt =
            data?.data
                ?.expiresAt;


        if (
            !transactionReqID ||
            !expiresAt
        ) {

            console.error(
                "Unexpected Akedly send response:",
                data
            );


            return NextResponse.json(
                {
                    status: "error",
                    message:
                        "Could not start verification.",
                },
                {
                    status: 502,
                }
            );

        }


        const otpAttemptToken =
            signOtpAttempt({
                purpose,

                phone:
                    phoneNumber,

                transactionReqID,

                expiresAt,
            });


        return NextResponse.json(
            {
                ...data,

                data: {
                    ...data.data,

                    otpAttemptToken,
                },
            },
            {
                status:
                    response.status,
            }
        );
    } catch (
    error
    ) {

        console.error(
            "Akedly send OTP error:",
            error
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not send the verification code. Please try again.",
            },
            {
                status: 500,
            }
        );

    }

}