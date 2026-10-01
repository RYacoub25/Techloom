import {
    NextResponse,
} from "next/server";


type VerifyBody = {
    transactionReqID?: string;
    otp?: string;
};


export async function POST(
    request: Request
) {

    let body: VerifyBody;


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


    const transactionReqID =
        body.transactionReqID
            ?.trim();

    const otp =
        body.otp
            ?.trim();


    if (!transactionReqID) {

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


    try {

        const response =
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


        const data =
            await response.json();


        return NextResponse.json(
            data,
            {
                status:
                    response.status,
            }
        );

    } catch (
    error
    ) {

        console.error(
            "Akedly verify OTP error:",
            error
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not verify the code. Please try again.",
            },
            {
                status: 500,
            }
        );

    }

}