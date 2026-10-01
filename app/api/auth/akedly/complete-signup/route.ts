import {
    NextResponse,
} from "next/server";

import {
    createClient,
} from "@supabase/supabase-js";

import {
    normalizeEgyptPhone,
    phoneToDevEmail,
} from "@/lib/phone";

import {
    verifyOtpAttempt,
} from "@/lib/otp-attempt";

type RequestBody = {
    password?: string;
    otp?: string;
    signupAttemptToken?: string;
};


export async function POST(
    request: Request
) {

    // =============================================
    // ENVIRONMENT
    // =============================================

    const supabaseUrl =
        process.env.NEXT_PUBLIC_SUPABASE_URL;

    const serviceRoleKey =
        process.env.SUPABASE_SERVICE_ROLE_KEY;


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


    // =============================================
    // REQUEST BODY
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


    const password =
        body.password ?? "";

    const otp =
        body.otp
            ?.trim();

    const signupAttemptToken =
        body.signupAttemptToken
            ?.trim();


    if (!signupAttemptToken) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Verification session is missing.",
            },
            {
                status: 400,
            }
        );

    }


    const attempt =
        verifyOtpAttempt(
            signupAttemptToken
        );


    if (!attempt) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Verification session expired. Please request a new code.",
            },
            {
                status: 400,
            }
        );

    }


    const phone =
        normalizeEgyptPhone(
            attempt.phone
        );


    if (!phone) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Invalid verification session.",
            },
            {
                status: 400,
            }
        );

    }


    const transactionReqID =
        attempt.transactionReqID;




    if (
        password.length < 8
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


    if (
        !transactionReqID ||
        !otp ||
        otp.length !== 6 ||
        !/^\d{6}$/.test(otp)
    ) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "Enter the verification code.",
            },
            {
                status: 400,
            }
        );

    }


    // =============================================
    // VERIFY WITH AKEDLY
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
                            transactionReqID,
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
            "Akedly verification error:",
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
    // DUPLICATE PHONE CHECK
    // =============================================

    const {
        data: existingProfile,
        error: profileCheckError,
    } =
        await admin
            .from("profiles")
            .select("id")
            .eq(
                "phone",
                phone
            )
            .maybeSingle();


    if (profileCheckError) {

        console.error(
            "Phone duplicate check failed:",
            profileCheckError
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not create the account.",
            },
            {
                status: 500,
            }
        );

    }


    if (existingProfile) {

        return NextResponse.json(
            {
                status: "error",
                message:
                    "This mobile number already has a Techloom account.",
            },
            {
                status: 409,
            }
        );

    }


    // =============================================
    // CREATE SUPABASE AUTH USER
    //
    // Keep our existing hidden-email login
    // architecture for now.
    // =============================================

    const internalEmail =
        phoneToDevEmail(
            phone
        );


    const {
        data: createdUser,
        error: createError,
    } =
        await admin.auth.admin.createUser({
            email:
                internalEmail,

            password,

            email_confirm:
                true,

            user_metadata: {
                signup_phone:
                    phone,

                auth_mode:
                    "akedly_phone",
            },
        });


    if (
        createError ||
        !createdUser.user
    ) {

        console.error(
            "Supabase account creation error:",
            createError
        );


        if (
            createError?.message
                ?.toLowerCase()
                .includes(
                    "already"
                )
        ) {

            return NextResponse.json(
                {
                    status: "error",
                    message:
                        "This mobile number already has a Techloom account.",
                },
                {
                    status: 409,
                }
            );

        }


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not create your account.",
            },
            {
                status: 500,
            }
        );

    }


    const userId =
        createdUser.user.id;


    // =============================================
    // MARK PHONE AS GENUINELY VERIFIED
    // =============================================

    const {
        error: updateError,
    } =
        await admin
            .from("profiles")
            .update({
                phone,

                phone_verified_at:
                    new Date()
                        .toISOString(),

                updated_at:
                    new Date()
                        .toISOString(),
            })
            .eq(
                "id",
                userId
            );


    if (updateError) {

        console.error(
            "Profile update error:",
            updateError
        );


        /*
         * Avoid leaving an incomplete account.
         */
        await admin.auth.admin.deleteUser(
            userId
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not finish creating your account.",
            },
            {
                status: 500,
            }
        );

    }


    return NextResponse.json({
        status:
            "success",

        message:
            "Account created successfully.",

        data: {
            email:
                internalEmail,
        },
    });

}