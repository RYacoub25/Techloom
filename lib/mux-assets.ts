import "server-only";

export async function deleteMuxAsset(
    assetId: string
) {
    const tokenId =
        process.env.MUX_TOKEN_ID;

    const tokenSecret =
        process.env.MUX_TOKEN_SECRET;

    if (!tokenId || !tokenSecret) {
        throw new Error(
            "Missing Mux API credentials."
        );
    }

    const credentials =
        Buffer.from(
            `${tokenId}:${tokenSecret}`
        ).toString("base64");

    const response =
        await fetch(
            `https://api.mux.com/video/v1/assets/${encodeURIComponent(
                assetId
            )}`,
            {
                method: "DELETE",

                headers: {
                    Authorization:
                        `Basic ${credentials}`,
                },

                cache: "no-store",
            }
        );

    // If it is already gone, that's fine.
    if (
        !response.ok &&
        response.status !== 404
    ) {
        const body =
            await response.text();

        throw new Error(
            `Mux asset deletion failed (${response.status}): ${body}`
        );
    }
}