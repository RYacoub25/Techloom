export function normalizeEgyptPhone(
    value: string
): string | null {

    const phone =
        value
            .trim()
            .replace(
                /[\s()-]/g,
                ""
            );


    if (
        /^01[0125]\d{8}$/.test(
            phone
        )
    ) {

        return (
            "+20" +
            phone.slice(1)
        );

    }


    if (
        /^201[0125]\d{8}$/.test(
            phone
        )
    ) {

        return (
            "+" +
            phone
        );

    }


    if (
        /^\+201[0125]\d{8}$/.test(
            phone
        )
    ) {

        return phone;

    }


    return null;
}


export function formatEgyptPhone(
    phone: string
) {

    if (
        phone.startsWith(
            "+2"
        )
    ) {

        return (
            "0" +
            phone.slice(3)
        );

    }


    return phone;
}
export function phoneToDevEmail(
    phone: string
) {

    const digits =
        phone.replace(
            /\D/g,
            ""
        );


    return `phone_${digits}@dev.techloom.local`;
}

