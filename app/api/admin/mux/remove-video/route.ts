import {
    NextRequest,
    NextResponse,
} from "next/server";

import { createClient } from "@/lib/supabase/server";
import { deleteMuxAsset } from "@/lib/mux-assets";


export async function POST(
    request: NextRequest
) {
    try {
        const supabase =
            await createClient();


        // ==========================================
        // AUTH
        // ==========================================

        const {
            data: { user },
        } =
            await supabase.auth.getUser();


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


        // ==========================================
        // BODY
        // ==========================================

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


        // ==========================================
        // CURRENT VIDEO
        // ==========================================

        const {
            data: lessonContent,
            error: contentError,
        } = await supabase
            .from("lesson_content")
            .select(`
        video_asset_id,
        video_playback_id
      `)
            .eq(
                "lesson_id",
                lessonId
            )
            .maybeSingle();


        if (contentError) {
            console.error(
                "Could not load lesson video:",
                contentError
            );

            return NextResponse.json(
                {
                    error:
                        "Could not load the current lesson video.",
                },
                {
                    status: 500,
                }
            );
        }


        const assetId =
            lessonContent?.video_asset_id ??
            null;


        // ==========================================
        // DISCONNECT FROM TECHLOOM FIRST
        // ==========================================

        const {
            error: clearError,
        } = await supabase.rpc(
            "clear_lesson_mux_video",
            {
                p_lesson_id:
                    lessonId,
            }
        );


        if (clearError) {
            console.error(
                "Could not clear lesson video:",
                clearError
            );

            return NextResponse.json(
                {
                    error:
                        clearError.message,
                },
                {
                    status: 500,
                }
            );
        }


        // ==========================================
        // DELETE FROM MUX
        // ==========================================

        if (assetId) {
            try {
                await deleteMuxAsset(
                    assetId
                );
            } catch (error) {
                console.error(
                    "Video disconnected but Mux asset cleanup failed:",
                    error
                );

                return NextResponse.json({
                    success: true,

                    warning:
                        "Video was removed from the lesson, but the old Mux asset could not be deleted automatically.",
                });
            }
        }


        return NextResponse.json({
            success: true,
        });

    } catch (error) {
        console.error(
            "Remove lesson video error:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "Could not remove the video.",
            },
            {
                status: 500,
            }
        );
    }
}