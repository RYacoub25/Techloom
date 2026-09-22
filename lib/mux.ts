import "server-only";

import Mux from "@mux/mux-node";


if (
    !process.env.MUX_TOKEN_ID ||
    !process.env.MUX_TOKEN_SECRET ||
    !process.env.MUX_SIGNING_KEY_ID ||
    !process.env.MUX_PRIVATE_KEY
) {
    throw new Error(
        "Missing Mux environment variables."
    );
}


export const mux = new Mux({
    tokenId:
        process.env.MUX_TOKEN_ID,

    tokenSecret:
        process.env.MUX_TOKEN_SECRET,

    jwtSigningKey:
        process.env.MUX_SIGNING_KEY_ID,

    jwtPrivateKey:
        process.env.MUX_PRIVATE_KEY,
});