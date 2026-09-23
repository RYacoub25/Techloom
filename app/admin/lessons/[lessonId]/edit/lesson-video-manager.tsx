"use client";

import {
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import MuxUploader from "@mux/mux-uploader-react";


type VideoStatus =
    | "idle"
    | "uploading"
    | "processing"
    | "ready"
    | "error";


export default function LessonVideoManager({
    lessonId,
    currentAssetId,
    currentPlaybackId,
}: {
    lessonId: string;

    currentAssetId:
    | string
    | null;

    currentPlaybackId:
    | string
    | null;
}) {
    const router =
        useRouter();


    const [uploadId, setUploadId] =
        useState<string | null>(
            null
        );


    const [status, setStatus] =
        useState<VideoStatus>(
            currentPlaybackId
                ? "ready"
                : "idle"
        );


    const [error, setError] =
        useState("");
    const [
        showUploader,
        setShowUploader,
    ] = useState(
        !currentPlaybackId
    );

    const [
        removing,
        setRemoving,
    ] = useState(false);

    const [
        warning,
        setWarning,
    ] = useState("");

    // ================================================
    // CREATE DIRECT UPLOAD
    // ================================================

    async function createUploadUrl() {
        setError("");
        setStatus("uploading");

        const response =
            await fetch(
                "/api/admin/mux/create-upload",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        lessonId,
                    }),
                }
            );

        // Read as TEXT first.
        // This prevents the "<!DOCTYPE..." JSON error.
        const responseText =
            await response.text();

        if (!response.ok) {
            console.error(
                "Create Mux upload failed:",
                response.status,
                responseText
            );

            setStatus("error");

            const message =
                `Could not create Mux upload (${response.status}).`;

            setError(message);

            throw new Error(
                `${message} Server response: ${responseText.slice(
                    0,
                    300
                )}`
            );
        }

        const id =
            response.headers.get(
                "X-Mux-Upload-Id"
            );

        if (!id) {
            setStatus("error");

            setError(
                "Mux upload ID was missing."
            );

            throw new Error(
                "Mux upload ID was missing."
            );
        }

        if (
            !responseText.startsWith(
                "https://"
            )
        ) {
            setStatus("error");

            setError(
                "The server did not return a valid Mux upload URL."
            );

            throw new Error(
                `Invalid upload URL: ${responseText.slice(
                    0,
                    300
                )}`
            );
        }

        setUploadId(id);

        return responseText.trim();
    }

    // ================================================
    // POLL UNTIL VIDEO READY
    // ================================================

    async function waitForVideo(
        id: string
    ) {
        setStatus(
            "processing"
        );


        // Roughly 10 minutes max.
        // Usually it should finish
        // much sooner.

        for (
            let attempt = 0;
            attempt < 120;
            attempt++
        ) {
            await new Promise(
                (resolve) =>
                    setTimeout(
                        resolve,
                        5000
                    )
            );

            const response =
                await fetch(
                    `/api/admin/mux/upload-status?uploadId=${encodeURIComponent(
                        id
                    )}&lessonId=${encodeURIComponent(
                        lessonId
                    )}`,
                    {
                        cache: "no-store",
                    }
                );


            const text =
                await response.text();


            let data: {
                status?: string;
                phase?: string;
                error?: string;
                warning?: string;
            };

            try {
                data =
                    JSON.parse(text);
            } catch {
                console.error(
                    "Invalid upload-status response:",
                    response.status,
                    text
                );

                /*
                 * Don't stop processing because of
                 * one temporary bad server response.
                 */
                continue;
            }


            if (!response.ok) {
                console.error(
                    "Upload-status request failed:",
                    response.status,
                    data
                );

                setStatus("error");

                setError(
                    data.error ??
                    `Could not check video status (${response.status}).`
                );

                return;
            }


            if (
                data.status ===
                "ready"
            ) {
                setStatus(
                    "ready"
                );


                if (data.warning) {
                    setWarning(
                        data.warning
                    );
                }


                setShowUploader(
                    false
                );


                router.refresh();

                return;
            }


            if (
                data.status ===
                "errored" ||
                data.status ===
                "cancelled" ||
                data.status ===
                "timed_out"
            ) {
                setStatus(
                    "error"
                );

                setError(
                    data.error ??
                    "Video processing failed."
                );

                return;
            }
        }


        setStatus(
            "error"
        );

        setError(
            "The upload completed, but video processing is taking longer than expected. Refresh the page in a few minutes."
        );
    }


    // ================================================
    // UPLOAD COMPLETE
    // ================================================

    async function handleSuccess() {
        if (!uploadId) {
            setStatus(
                "error"
            );

            setError(
                "Upload completed but the upload ID was lost."
            );

            return;
        }


        await waitForVideo(
            uploadId
        );
    }

    async function removeVideo() {
        if (
            !window.confirm(
                "Remove this video from the lesson? The Mux video asset will also be permanently deleted."
            )
        ) {
            return;
        }


        setRemoving(true);
        setError("");
        setWarning("");


        try {
            const response =
                await fetch(
                    "/api/admin/mux/remove-video",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",
                        },

                        body:
                            JSON.stringify({
                                lessonId,
                            }),
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {
                setError(
                    data.error ??
                    "Could not remove video."
                );

                return;
            }


            if (data.warning) {
                setWarning(
                    data.warning
                );
            }


            setStatus("idle");
            setShowUploader(true);

            router.refresh();

        } catch (error) {
            console.error(
                "Remove video failed:",
                error
            );

            setError(
                "Could not remove the video."
            );

        } finally {
            setRemoving(false);
        }
    }

    return (
        <section className="rounded-[28px] border border-white/10 bg-[#0b1020] p-6 sm:p-7">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

                <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                        VIDEO LESSON
                    </p>

                    <h2 className="mt-2 text-xl font-semibold">
                        Lesson video
                    </h2>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-white/35">
                        Upload the lesson directly to Mux.
                        Students will receive protected signed playback only after gaining lesson access.
                    </p>
                </div>


                {currentPlaybackId && (
                    <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-xs font-semibold text-[#C6FF00]">
                        VIDEO READY
                    </span>
                )}

            </div>


            {/* =========================================
          CURRENT VIDEO
      ========================================== */}

            {currentPlaybackId &&
                !showUploader && (
                    <div className="mt-6 rounded-[24px] border border-[#C6FF00]/15 bg-[#C6FF00]/5 p-5">

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                            <div className="flex items-center gap-4">

                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-lg text-[#C6FF00]">
                                    ✓
                                </div>


                                <div>
                                    <p className="font-semibold">
                                        Video ready
                                    </p>

                                    <p className="mt-1 text-sm text-white/35">
                                        This protected Mux video
                                        is currently attached to
                                        the lesson.
                                    </p>

                                    {currentAssetId && (
                                        <p className="mt-2 max-w-md truncate font-mono text-[11px] text-white/20">
                                            {currentAssetId}
                                        </p>
                                    )}
                                </div>

                            </div>


                            <div className="flex flex-wrap gap-2">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowUploader(
                                            true
                                        );

                                        setError("");
                                        setWarning("");
                                    }}
                                    className="rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2.5 text-sm font-medium text-[#00E5FF]"
                                >
                                    Replace Video
                                </button>


                                <button
                                    type="button"
                                    disabled={removing}
                                    onClick={
                                        removeVideo
                                    }
                                    className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-2.5 text-sm font-medium text-red-300 disabled:opacity-50"
                                >
                                    {removing
                                        ? "Removing..."
                                        : "Remove Video"}
                                </button>

                            </div>

                        </div>

                    </div>
                )}


            {/* =========================================
          UPLOADER
      ========================================== */}

            {showUploader && (
                <div className="mt-6">

                    {currentPlaybackId && (
                        <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 p-4">

                            <div>
                                <p className="text-sm font-medium text-[#00E5FF]">
                                    Replace lesson video
                                </p>

                                <p className="mt-1 text-xs text-white/35">
                                    Your current video will stay active until the new upload is completely ready.
                                </p>
                            </div>


                            <button
                                type="button"
                                onClick={() =>
                                    setShowUploader(
                                        false
                                    )
                                }
                                className="text-sm text-white/40 hover:text-white"
                            >
                                Cancel
                            </button>

                        </div>
                    )}


                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050914] p-5">

                        <MuxUploader
                            endpoint={
                                createUploadUrl
                            }

                            pausable

                            dynamicChunkSize

                            onUploadStart={() => {
                                setStatus(
                                    "uploading"
                                );

                                setError("");
                                setWarning("");
                            }}

                            onSuccess={
                                handleSuccess
                            }

                            onUploadError={() => {
                                setStatus(
                                    "error"
                                );

                                setError(
                                    "The video upload failed. Please try again."
                                );
                            }}
                        />

                    </div>

                </div>
            )}

            {/* =========================================
          STATUS
      ========================================== */}

            {status ===
                "uploading" && (
                    <div className="mt-5 rounded-2xl border border-[#7A5CFF]/15 bg-[#7A5CFF]/5 p-4">

                        <p className="font-medium text-[#A99AFF]">
                            Uploading video...
                        </p>

                        <p className="mt-1 text-sm text-white/35">
                            Keep this page open until the upload finishes.
                        </p>

                    </div>
                )}


            {status ===
                "processing" && (
                    <div className="mt-5 rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 p-4">

                        <p className="font-medium text-[#00E5FF]">
                            Upload complete. Preparing your video...
                        </p>

                        <p className="mt-1 text-sm text-white/35">
                            Mux is encoding the lesson for secure adaptive playback.
                            This can take a few moments for larger videos.
                        </p>

                        <p className="mt-1 text-sm text-white/35">
                            Techloom will connect it to the lesson automatically when it is ready.
                        </p>

                    </div>
                )}


            {status ===
                "ready" && (
                    <div className="mt-5 rounded-2xl border border-[#C6FF00]/15 bg-[#C6FF00]/5 p-4">

                        <p className="font-medium text-[#C6FF00]">
                            ✓ Video ready
                        </p>

                        <p className="mt-1 text-sm text-white/35">
                            The protected video is now connected to this lesson.
                        </p>

                    </div>
                )}


            {error && (
                <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}
            {warning && (
                <div className="mt-5 rounded-2xl border border-yellow-300/20 bg-yellow-300/5 p-4 text-sm text-yellow-100/80">

                    <p className="font-medium">
                        Video updated
                    </p>

                    <p className="mt-1 text-xs leading-5 text-white/40">
                        {warning}
                    </p>

                </div>
            )}

        </section>
    );
}