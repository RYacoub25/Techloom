"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import MuxPlayer from "@mux/mux-player-react";
import type MuxPlayerElement from "@mux/mux-player";

import { createClient } from "@/lib/supabase/client";


type VideoTokens = {
    playback: string;
    thumbnail?: string;
    storyboard?: string;
};


type InitialProgress = {
    progressPercent: number;
    watchedSeconds: number;
    lastPositionSeconds: number;
    completed: boolean;
};


type ProgressResponse = {
    progress_percent?: number;
    watched_seconds?: number;
    last_position_seconds?: number;
    duration_seconds?: number;
    completed?: boolean;
};


export default function LessonVideo({
    playbackId,
    tokens,
    title,
    lessonId,
    trackProgress = true,
    initialProgress,
}: {
    playbackId: string;
    tokens: VideoTokens;
    title: string;
    lessonId: string;
    trackProgress?: boolean;
    initialProgress?: InitialProgress;
}) {

    /*
     * Keep one browser Supabase client for
     * the lifetime of this component.
     */
    const [supabase] =
        useState(() => createClient());


    const [
        progressPercent,
        setProgressPercent,
    ] = useState(
        initialProgress?.progressPercent ?? 0
    );


    const [
        completed,
        setCompleted,
    ] = useState(
        initialProgress?.completed ?? false
    );

    const [
        saveError,
        setSaveError,
    ] = useState<string | null>(null);


    /*
     * Real playback accumulated since
     * the previous database save.
     */
    const watchedDeltaRef =
        useRef(0);


    /*
     * Previous playhead position.
     *
     * This allows us to tell the difference
     * between normal playback and a seek.
     */
    const previousTimeRef =
        useRef<number | null>(null);


    const positionRef =
        useRef(
            initialProgress?.lastPositionSeconds ??
            0
        );


    const durationRef =
        useRef(0);


    const seekingRef =
        useRef(false);


    const savingRef =
        useRef(false);


    const resumedRef =
        useRef(false);


    // =====================================================
    // SAVE PROGRESS
    // =====================================================

    const saveProgress =
        useCallback(
            async (
                force = false
            ) => {

                if (!trackProgress) {
                    return;
                }


                const duration =
                    durationRef.current;


                if (
                    !Number.isFinite(duration) ||
                    duration <= 0
                ) {
                    return;
                }


                const delta =
                    watchedDeltaRef.current;


                /*
                 * Normal playback:
                 * save every ~10 watched seconds.
                 *
                 * Pause / seek / hidden tab:
                 * force saves even if under 10 seconds.
                 */
                if (
                    !force &&
                    delta < 10
                ) {
                    return;
                }


                if (savingRef.current) {
                    return;
                }


                savingRef.current =
                    true;


                /*
                 * Move the current delta out of
                 * the pending bucket.
                 *
                 * If the request fails, put it back.
                 */
                watchedDeltaRef.current =
                    0;


                const {
                    data,
                    error,
                } = await supabase.rpc(
                    "save_lesson_video_progress",
                    {
                        p_lesson_id:
                            lessonId,

                        p_position_seconds:
                            positionRef.current,

                        p_duration_seconds:
                            duration,

                        p_watched_delta_seconds:
                            delta,
                    }
                );


                if (error) {

                    console.error(
                        "Could not save lesson progress:",
                        {
                            code:
                                error.code,
                            message:
                                error.message,
                            details:
                                error.details,
                            hint:
                                error.hint,
                        }
                    );


                    watchedDeltaRef.current +=
                        delta;

                    setSaveError(
                        "Video progress could not be saved. Keep this page open and try again."
                    );

                    savingRef.current =
                        false;

                    return;
                }

                setSaveError(null);


                const result =
                    data as
                    | ProgressResponse
                    | null;


                if (
                    typeof result
                        ?.progress_percent ===
                    "number"
                ) {
                    setProgressPercent(
                        result.progress_percent
                    );
                }


                if (
                    result?.completed === true
                ) {
                    setCompleted(true);
                }


                savingRef.current =
                    false;

            },
            [
                lessonId,
                supabase,
                trackProgress,
            ]
        );


    // =====================================================
    // SAVE WHEN STUDENT LEAVES / HIDES TAB
    // =====================================================

    useEffect(() => {

        function handleVisibilityChange() {

            if (
                document.visibilityState ===
                "hidden"
            ) {
                void saveProgress(true);
            }

        }


        function handlePageHide() {
            void saveProgress(true);
        }


        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );


        window.addEventListener(
            "pagehide",
            handlePageHide
        );


        return () => {

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );


            window.removeEventListener(
                "pagehide",
                handlePageHide
            );

        };

    }, [saveProgress]);


    // =====================================================
    // PLAYER
    // =====================================================

    return (
        <div className="space-y-4">

            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-black">

                <MuxPlayer
                    playbackId={playbackId}

                    tokens={tokens}

                    videoTitle={title}

                    metadata={{
                        video_title: title,
                        video_id: lessonId,
                    }}

                    className="aspect-video w-full"


                    // ===============================================
                    // VIDEO METADATA + RESUME
                    // ===============================================

                    onLoadedMetadata={(event) => {

                        const player =
                            event.target as
                            MuxPlayerElement;


                        const duration =
                            Number(
                                player.duration
                            );


                        if (
                            Number.isFinite(duration) &&
                            duration > 0
                        ) {
                            durationRef.current =
                                duration;
                        }


                        /*
                         * Restore progress only once.
                         *
                         * Don't resume completed videos.
                         */
                        const resumePosition =
                            initialProgress
                                ?.lastPositionSeconds ??
                            0;


                        if (
                            !resumedRef.current &&
                            !initialProgress?.completed &&
                            resumePosition > 5 &&
                            Number.isFinite(duration) &&
                            resumePosition <
                            duration - 5
                        ) {

                            player.currentTime =
                                resumePosition;


                            positionRef.current =
                                resumePosition;

                        }


                        resumedRef.current =
                            true;


                        previousTimeRef.current =
                            Number(
                                player.currentTime
                            );

                    }}


                    // ===============================================
                    // PLAY
                    // ===============================================

                    onPlay={(event) => {

                        const player =
                            event.target as
                            MuxPlayerElement;


                        previousTimeRef.current =
                            Number(
                                player.currentTime
                            );

                    }}


                    // ===============================================
                    // SEEK START
                    // ===============================================

                    onSeeking={() => {

                        seekingRef.current =
                            true;

                    }}


                    // ===============================================
                    // SEEK COMPLETE
                    // ===============================================

                    onSeeked={(event) => {

                        const player =
                            event.target as
                            MuxPlayerElement;


                        const currentTime =
                            Number(
                                player.currentTime
                            );


                        seekingRef.current =
                            false;


                        previousTimeRef.current =
                            currentTime;


                        positionRef.current =
                            currentTime;


                        /*
                         * Save the new resume position,
                         * but seeking itself adds no watch credit.
                         */
                        void saveProgress(true);

                    }}


                    // ===============================================
                    // REAL WATCH TRACKING
                    // ===============================================

                    onTimeUpdate={(event) => {

                        const player =
                            event.target as
                            MuxPlayerElement;


                        const currentTime =
                            Number(
                                player.currentTime
                            );


                        const duration =
                            Number(
                                player.duration
                            );


                        if (
                            Number.isFinite(duration) &&
                            duration > 0
                        ) {
                            durationRef.current =
                                duration;
                        }


                        if (
                            !Number.isFinite(
                                currentTime
                            )
                        ) {
                            return;
                        }


                        positionRef.current =
                            currentTime;


                        const previous =
                            previousTimeRef.current;


                        /*
                         * Only count small forward movements.
                         *
                         * Normal playback:
                         * 20.2 -> 20.5
                         *
                         * Forward seek:
                         * 20.2 -> 500
                         *
                         * The second one receives no watch credit.
                         */
                        if (
                            !seekingRef.current &&
                            previous !== null
                        ) {

                            const delta =
                                currentTime -
                                previous;


                            if (
                                delta > 0 &&
                                delta <= 5
                            ) {
                                watchedDeltaRef.current +=
                                    delta;
                            }

                        }


                        previousTimeRef.current =
                            currentTime;


                        if (
                            watchedDeltaRef.current >=
                            10
                        ) {
                            void saveProgress();
                        }

                    }}


                    // ===============================================
                    // PAUSE
                    // ===============================================

                    onPause={(event) => {

                        const player =
                            event.target as
                            MuxPlayerElement;


                        positionRef.current =
                            Number(
                                player.currentTime
                            );


                        void saveProgress(true);

                    }}


                    // ===============================================
                    // VIDEO ENDED
                    // ===============================================

                    onEnded={(event) => {

                        const player =
                            event.target as
                            MuxPlayerElement;


                        positionRef.current =
                            Number(
                                player.duration
                            );


                        void saveProgress(true);

                    }}
                />

            </div>


            {/* =================================================
          PROGRESS DISPLAY
      ================================================= */}

            {trackProgress && (

                <div className="rounded-2xl border border-white/[0.08] bg-[#0b1020] px-5 py-4">

                    <div className="flex items-center justify-between gap-4">

                        <div>

                            <p className="text-sm font-medium text-white/65">

                                {completed
                                    ? "Lesson completed"
                                    : "Lesson progress"}

                            </p>


                            <p className="mt-1 text-xs text-white/30">

                                {completed
                                    ? "You've completed this lesson."
                                    : "Your video progress saves automatically."}

                            </p>

                        </div>


                        <span
                            className={`text-sm font-semibold ${completed
                                ? "text-[#C6FF00]"
                                : "text-[#00E5FF]"
                                }`}
                        >

                            {completed
                                ? "100%"
                                : `${progressPercent}%`}

                        </span>

                    </div>


                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">

                        <div
                            className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] transition-[width] duration-500"
                            style={{
                                width:
                                    `${completed
                                        ? 100
                                        : Math.min(
                                            100,
                                            Math.max(
                                                0,
                                                progressPercent
                                            )
                                        )
                                    }%`,
                            }}
                        />

                    </div>

                    {saveError && (
                        <p
                            role="alert"
                            className="mt-3 text-xs text-amber-200"
                        >
                            {saveError}
                        </p>
                    )}

                </div>

            )}

        </div>
    );
}