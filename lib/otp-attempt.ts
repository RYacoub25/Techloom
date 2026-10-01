import {
    createHmac,
    timingSafeEqual,
} from "crypto";


export type OtpAttemptPurpose =
    | "signup"
    | "password_reset"
    | "phone_verification";


export type OtpAttemptPayload = {
    purpose: OtpAttemptPurpose;
    phone: string;
    transactionReqID: string;
    expiresAt: string;
};

function getSecret() {
    const secret =
        process.env.OTP_ATTEMPT_SECRET;

    if (!secret) {
        throw new Error(
            "OTP_ATTEMPT_SECRET is not configured."
        );
    }

    return secret;
}


export function signOtpAttempt(
    payload: OtpAttemptPayload
) {

    const encodedPayload =
        Buffer.from(
            JSON.stringify(payload),
            "utf8"
        ).toString("base64url");


    const signature =
        createHmac(
            "sha256",
            getSecret()
        )
            .update(encodedPayload)
            .digest("base64url");


    return `${encodedPayload}.${signature}`;
}


export function verifyOtpAttempt(
    token: string
): OtpAttemptPayload | null {

    try {

        const parts =
            token.split(".");


        if (parts.length !== 2) {
            return null;
        }


        const [
            encodedPayload,
            signature,
        ] = parts;


        const expectedSignature =
            createHmac(
                "sha256",
                getSecret()
            )
                .update(encodedPayload)
                .digest();


        const actualSignature =
            Buffer.from(
                signature,
                "base64url"
            );


        if (
            expectedSignature.length !==
            actualSignature.length
        ) {
            return null;
        }


        if (
            !timingSafeEqual(
                expectedSignature,
                actualSignature
            )
        ) {
            return null;
        }


        const payload =
            JSON.parse(
                Buffer.from(
                    encodedPayload,
                    "base64url"
                ).toString("utf8")
            ) as OtpAttemptPayload;

        const validPurposes:
            OtpAttemptPurpose[] = [
                "signup",
                "password_reset",
                "phone_verification",
            ];


        if (
            !validPurposes.includes(
                payload.purpose
            ) ||
            !payload.phone ||
            !payload.transactionReqID ||
            !payload.expiresAt
        ) {
            return null;
        }

        const expiry =
            Date.parse(
                payload.expiresAt
            );


        if (
            Number.isNaN(expiry) ||
            expiry <= Date.now()
        ) {
            return null;
        }


        return payload;

    } catch {

        return null;

    }

}