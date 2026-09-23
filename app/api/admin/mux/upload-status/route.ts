import {
    NextRequest,
    NextResponse,
} from "next/server";

import { createClient } from "@/lib/supabase/server";
import { mux } from "@/lib/mux";
import { deleteMuxAsset } from "@/lib/mux-assets";


export async function GET(
    request: NextRequest
) {
    const supabase =
        await createClient();

    try {
        // =====================================================
        // AUTH
        // =====================================================

        const {
            data: { user },
        } =
            await supabase.auth.getUser();


        if (!user) {
            return NextResponse.json(
                {
                    status: "errored",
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
                    status: "errored",
                    error:
                        "Admin access required.",
                },
                {
                    status: 403,
                }
            );
        }


        // =====================================================
        // PARAMETERS
        // =====================================================

        const uploadId =
            request.nextUrl.searchParams.get(
                "uploadId"
            );

        const lessonId =
            request.nextUrl.searchParams.get(
                "lessonId"
            );


        if (
            !uploadId ||
            !lessonId
        ) {
            return NextResponse.json(
                {
                    status: "errored",
                    error:
                        "Missing upload ID or lesson ID.",
                },
                {
                    status: 400,
                }
            );
        }


        // =====================================================
        // DIRECT UPLOAD
        // =====================================================

        let upload;

        try {
            upload =
                await mux.video.uploads.retrieve(
                    uploadId
                );
        } catch (error) {
            console.error(
                "Could not retrieve Mux direct upload:",
                error
            );

            /*
             * Don't immediately kill the UI.
             * The upload completed in the browser and
             * Mux may still be synchronizing its state.
             */
            return NextResponse.json({
                status: "processing",
                phase: "upload_sync",
            });
        }


        console.log(
            "Mux upload status:",
            upload.status,
            "asset:",
            upload.asset_id
        );


        // Browser uploaded the file but Mux has
        // not created the Asset yet.
        if (
            upload.status === "waiting"
        ) {
            return NextResponse.json({
                status: "processing",
                phase: "creating_asset",
            });
        }


        if (
            upload.status === "errored"
        ) {
            return NextResponse.json({
                status: "errored",

                error:
                    upload.error?.message ??
                    "Mux could not create the video asset.",
            });
        }


        if (
            upload.status ===
            "cancelled" ||
            upload.status ===
            "timed_out"
        ) {
            return NextResponse.json({
                status:
                    upload.status,

                error:
                    upload.status ===
                        "cancelled"
                        ? "The upload was cancelled."
                        : "The upload timed out.",
            });
        }


        if (
            upload.status !==
            "asset_created" ||
            !upload.asset_id
        ) {
            return NextResponse.json({
                status: "processing",
                phase: "creating_asset",
            });
        }


        // =====================================================
        // ASSET
        // =====================================================

        let asset;

        try {
            asset =
                await mux.video.assets.retrieve(
                    upload.asset_id
                );
        } catch (error) {
            console.error(
                "Mux asset exists but could not be retrieved yet:",
                error
            );

            /*
             * Important:
             *
             * asset_created can be visible on the upload
             * before our next asset retrieval succeeds.
             *
             * Treat that as processing, not failure.
             */
            return NextResponse.json({
                status: "processing",
                phase: "asset_sync",
                assetId:
                    upload.asset_id,
            });
        }


        console.log(
            "Mux asset status:",
            asset.status,
            "asset:",
            asset.id
        );


        if (
            asset.status === "errored"
        ) {
            console.error(
                "Mux asset processing error:",
                asset.errors
            );

            return NextResponse.json({
                status: "errored",
                error:
                    "Mux could not process this video.",
            });
        }


        if (
            asset.status !== "ready"
        ) {
            return NextResponse.json({
                status: "processing",
                phase: "encoding",
                assetId:
                    asset.id,
            });
        }


        // =====================================================
        // SIGNED PLAYBACK ID
        // =====================================================

        const playback =
            asset.playback_ids?.find(
                (item) =>
                    item.policy === "signed"
            ) ??
            asset.playback_ids?.[0];


        const playbackId =
            playback?.id;


        if (!playbackId) {
            console.error(
                "Ready Mux asset has no playback ID:",
                asset.id,
                asset.playback_ids
            );

            return NextResponse.json(
                {
                    status: "errored",

                    error:
                        "Video is ready but no playback ID was created.",
                },
                {
                    status: 500,
                }
            );
        }


        // =====================================================
        // CURRENT LESSON VIDEO
        // Remember the existing asset before replacing it.
        // =====================================================

        const {
            data: previousContent,
            error: previousError,
        } =
            await supabase
                .from("lesson_content")
                .select(`
          video_asset_id
        `)
                .eq(
                    "lesson_id",
                    lessonId
                )
                .maybeSingle();


        if (previousError) {
            console.error(
                "Could not read current lesson video:",
                previousError
            );

            return NextResponse.json(
                {
                    status: "errored",

                    error:
                        "Video processed successfully, but Techloom could not read the current lesson video.",
                },
                {
                    status: 500,
                }
            );
        }


        const previousAssetId =
            previousContent
                ?.video_asset_id ??
            null;


        // =====================================================
        // SAVE NEW VIDEO
        // =====================================================

        const {
            error: saveError,
        } = await supabase.rpc(
            "set_lesson_mux_video",
            {
                p_lesson_id:
                    lessonId,

                p_asset_id:
                    asset.id,

                p_playback_id:
                    playbackId,
            }
        );


        if (saveError) {
            console.error(
                "Could not save Mux video to lesson:",
                saveError
            );

            return NextResponse.json(
                {
                    status: "errored",

                    error:
                        `Mux video is ready, but Techloom could not save it: ${saveError.message}`,
                },
                {
                    status: 500,
                }
            );
        }


        // =====================================================
        // DELETE PREVIOUS ASSET
        // Only AFTER the new video is safely stored.
        // =====================================================

        let warning:
            | string
            | null = null;


        if (
            previousAssetId &&
            previousAssetId !==
            asset.id
        ) {
            try {
                await deleteMuxAsset(
                    previousAssetId
                );
            } catch (error) {
                console.error(
                    "New video connected, but old Mux asset cleanup failed:",
                    error
                );

                warning =
                    "The new video is connected, but the old Mux video could not be deleted automatically.";
            }
        }


        // =====================================================
        // DONE
        // =====================================================

        return NextResponse.json({
            status: "ready",

            assetId:
                asset.id,

            playbackId,

            warning,
        });

    } catch (error) {
        console.error(
            "Unexpected Mux status route error:",
            error
        );


        return NextResponse.json(
            {
                status: "errored",

                error:
                    error instanceof Error
                        ? error.message
                        : "Could not check video status.",
            },
            {
                status: 500,
            }
        );
    }
}