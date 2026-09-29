import {
    NextResponse,
} from "next/server";

import {
    createClient,
} from "@supabase/supabase-js";

import {
    normalizeEgyptPhone,
} from "@/lib/phone";


export async function POST(
    request: Request
) {

    try {

        const body =
            await request.json();


        const phone =
            normalizeEgyptPhone(
                String(
                    body.phone ?? ""
                )
            );


        const otp =
            String(
                body.otp ?? ""
            );


        const password =
            String(
                body.password ?? ""
            );


        if (!phone) {

            return NextResponse.json(
                {
                    error:
                        "Enter a valid Egyptian mobile number.",
                },
                {
                    status: 400,
                }
            );

        }


        /*
         * DEVELOPMENT ONLY
         */

        if (
            otp !== "1234"
        ) {

            return NextResponse.json(
                {
                    error:
                        "Incorrect verification code.",
                },
                {
                    status: 400,
                }
            );

        }


        if (
            password.length < 8
        ) {

            return NextResponse.json(
                {
                    error:
                        "Password must be at least 8 characters.",
                },
                {
                    status: 400,
                }
            );

        }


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

            console.error(
                "Missing Supabase environment variables"
            );


            return NextResponse.json(
                {
                    error:
                        "Server configuration error.",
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
            error:
            profileError,
        } = await admin
            .from("profiles")
            .select("id, phone")
            .eq(
                "phone",
                phone
            )
            .maybeSingle();


        if (
            profileError
        ) {

            console.error(
                "Profile lookup error:",
                profileError
            );


            return NextResponse.json(
                {
                    error:
                        "Could not reset password.",
                },
                {
                    status: 500,
                }
            );

        }


        if (!profile) {

            return NextResponse.json(
                {
                    error:
                        "No Techloom account was found with this mobile number.",
                },
                {
                    status: 404,
                }
            );

        }


        const {
            error:
            updateError,
        } =
            await admin.auth.admin
                .updateUserById(
                    profile.id,
                    {
                        password,
                    }
                );


        if (
            updateError
        ) {

            console.error(
                "Auth password update error:",
                updateError
            );


            return NextResponse.json(
                {
                    error:
                        "Could not reset password.",
                },
                {
                    status: 500,
                }
            );

        }


        return NextResponse.json({
            success: true,
        });

    } catch (
    error
    ) {

        console.error(
            "Password reset API error:",
            error
        );


        return NextResponse.json(
            {
                error:
                    "Something went wrong.",
            },
            {
                status: 500,
            }
        );

    }

}