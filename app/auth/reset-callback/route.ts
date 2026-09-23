import { NextResponse } from "next/server";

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


    if (!code) {
        return NextResponse.redirect(
            `${requestUrl.origin}/auth/forgot-password?error=invalid-link`
        );
    }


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


    if (error) {
        console.error(
            "Password reset callback failed:",
            error
        );

        return NextResponse.redirect(
            `${requestUrl.origin}/auth/forgot-password?error=invalid-link`
        );
    }


    const forwardedHost =
        request.headers.get(
            "x-forwarded-host"
        );


    const isLocal =
        process.env.NODE_ENV ===
        "development";


    if (isLocal) {
        return NextResponse.redirect(
            `${requestUrl.origin}/auth/reset-password`
        );
    }


    if (forwardedHost) {
        return NextResponse.redirect(
            `https://${forwardedHost}/auth/reset-password`
        );
    }


    return NextResponse.redirect(
        `${requestUrl.origin}/auth/reset-password`
    );
}