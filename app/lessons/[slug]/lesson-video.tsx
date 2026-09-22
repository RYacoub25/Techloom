"use client";

import MuxPlayer from "@mux/mux-player-react";


type VideoTokens = {
    playback: string;
    thumbnail: string;
    storyboard: string;
};


export default function LessonVideo({
    playbackId,
    tokens,
    title,
}: {
    playbackId: string;
    tokens: VideoTokens;
    title: string;
}) {
    return (
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-black">

            <MuxPlayer
                playbackId={playbackId}

                tokens={{
                    playback:
                        tokens.playback,

                    thumbnail:
                        tokens.thumbnail,

                    storyboard:
                        tokens.storyboard,
                }}

                metadata={{
                    video_title:
                        title,
                }}

                style={{
                    width: "100%",
                    aspectRatio: "16 / 9",
                }}
            />

        </div>
    );
}