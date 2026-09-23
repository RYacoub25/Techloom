import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { mux } from "@/lib/mux";


export async function POST(
    request: NextRequest
) {
    try {
        const supabase =
            await createClient();


        // ==============================================
        // AUTH
        // ==============================================

        const {
            data: { user },
        } = await supabase.auth.getUser();


        if (!user) {
            return NextResponse.json(
                {
                    error:
                        "Authentication required.",
                },
                {
                    status: 401,
                }
            );
        }


        const { data: profile } =
            await supabase
                .from("profiles")
                .select("role")
                .eq("id", user.id)
                .single();


        if (
            !profile ||
            profile.role !== "admin"
        ) {
            return NextResponse.json(
                {
                    error:
                        "Admin access required.",
                },
                {
                    status: 403,
                }
            );
        }


        // ==============================================
        // BODY
        // ==============================================

        const body =
            await request.json();

        const lessonId =
            body.lessonId as
            | string
            | undefined;


        if (!lessonId) {
            return NextResponse.json(
                {
                    error:
                        "Lesson ID is required.",
                },
                {
                    status: 400,
                }
            );
        }


        const { data: lesson } =
            await supabase
                .from("lessons")
                .select("id")
                .eq("id", lessonId)
                .maybeSingle();


        if (!lesson) {
            return NextResponse.json(
                {
                    error:
                        "Lesson not found.",
                },
                {
                    status: 404,
                }
            );
        }


        // ==============================================
        // MUX DIRECT UPLOAD
        // ==============================================

        const origin =
            request.headers.get(
                "origin"
            ) ?? "*";


        const upload =
            await mux.video.uploads.create({
                cors_origin:
                    origin,

                new_asset_settings: {
                    playback_policies: [
                        "signed",
                    ],

                    video_quality:
                        "basic",

                    passthrough:
                        lessonId,
                },
            });


        return new NextResponse(
            upload.url,
            {
                status: 201,

                headers: {
                    "Content-Type":
                        "text/plain",

                    "X-Mux-Upload-Id":
                        upload.id,
                },
            }
        );

    } catch (error) {
        console.error(
            "Could not create Mux upload:",
            error
        );


        return NextResponse.json(
            {
                error:
                    "Could not create video upload.",
            },
            {
                status: 500,
            }
        );
    }
}