import {
    NextResponse,
} from "next/server";


export async function GET() {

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
                    "Akedly is not configured.",
            },
            {
                status: 500,
            }
        );

    }


    const url =
        new URL(
            "https://api.akedly.io/api/v1.2/transactions/challenge"
        );


    url.searchParams.set(
        "APIKey",
        apiKey
    );


    url.searchParams.set(
        "pipelineID",
        pipelineId
    );


    try {

        const response =
            await fetch(
                url.toString(),
                {
                    method: "GET",
                    cache: "no-store",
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
            "Akedly challenge error:",
            error
        );


        return NextResponse.json(
            {
                status: "error",
                message:
                    "Could not start mobile verification.",
            },
            {
                status: 500,
            }
        );

    }
}