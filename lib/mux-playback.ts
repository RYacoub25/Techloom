import "server-only";

import { mux } from "@/lib/mux";


export async function createMuxVideoTokens(
    playbackId: string
) {
    const [
        playback,
        thumbnail,
        storyboard,
    ] = await Promise.all([

        mux.jwt.signPlaybackId(
            playbackId,
            {
                type: "video",
                expiration: "6h",
            }
        ),

        mux.jwt.signPlaybackId(
            playbackId,
            {
                type: "thumbnail",
                expiration: "6h",
            }
        ),

        mux.jwt.signPlaybackId(
            playbackId,
            {
                type: "storyboard",
                expiration: "6h",
            }
        ),

    ]);


    return {
        playback,
        thumbnail,
        storyboard,
    };
}