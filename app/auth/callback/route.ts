import {
    NextResponse,
} from "next/server";

import { createClient } from "@/lib/supabase/server";


export async function GET(
    request: Request
) {
    const requestUrl =
        new URL(request.url);

    const code =
        requestUrl.searchParams.get(
            "code"
        );


    let next =
        requestUrl.searchParams.get(
            "next"
        ) ?? "/programming";


    // Prevent open redirects.
    if (!next.startsWith("/")) {
        next = "/programming";
    }


    if (code) {
        const supabase =
            await createClient();


        const flowId =
            requestUrl.searchParams.get(
                "sb_flow_id"
            );


        const { error } =
            await supabase.auth
                .exchangeCodeForSession(
                    code,
                    flowId
                        ? { flowId }
                        : undefined
                );


        if (!error) {

            const forwardedHost =
                request.headers.get(
                    "x-forwarded-host"
                );


            const isLocal =
                process.env.NODE_ENV ===
                "development";


            if (isLocal) {
                return NextResponse.redirect(
                    `${requestUrl.origin}${next}`
                );
            }


            if (forwardedHost) {
                return NextResponse.redirect(
                    `https://${forwardedHost}${next}`
                );
            }


            return NextResponse.redirect(
                `${requestUrl.origin}${next}`
            );
        }


        console.error(
            "Auth callback failed:",
            error
        );
    }


    return NextResponse.redirect(
        `${requestUrl.origin}/auth/login?error=invalid-link`
    );
}