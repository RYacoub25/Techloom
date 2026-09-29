import {
    createClient,
} from "@supabase/supabase-js";


const supabaseUrl =
    process.env
        .NEXT_PUBLIC_SUPABASE_URL;


const serviceRoleKey =
    process.env
        .SUPABASE_SERVICE_ROLE_KEY;


if (
    !supabaseUrl ||
    !serviceRoleKey
) {

    throw new Error(
        "Missing Supabase environment variables."
    );

}


const admin =
    createClient(
        supabaseUrl,
        serviceRoleKey,
        {
            auth: {
                autoRefreshToken:
                    false,

                persistSession:
                    false,
            },
        }
    );


function normalizeEgyptPhone(
    value
) {

    if (!value) {
        return null;
    }


    const phone =
        String(value)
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


function phoneToDevEmail(
    phone
) {

    const digits =
        phone.replace(
            /\D/g,
            ""
        );


    return (
        `phone_${digits}@dev.techloom.local`
    );
}


function isDevPhoneEmail(
    email
) {

    return (
        typeof email === "string" &&
        /^phone_\d+@dev\.techloom\.local$/i.test(
            email
        )
    );
}


// =====================================================
// LOAD ALL PROFILES
// =====================================================

const {
    data: profiles,
    error: profilesError,
} =
    await admin
        .from("profiles")
        .select(`
      id,
      phone,
      contact_email,
      role
    `);


if (profilesError) {

    console.error(
        "Could not load profiles:",
        profilesError
    );

    process.exit(1);

}


console.log(
    `Found ${profiles.length} profiles.`
);


// =====================================================
// LOAD AUTH USERS
// =====================================================

const authUsers = [];

let page = 1;

const perPage = 1000;


while (true) {

    const {
        data,
        error,
    } =
        await admin.auth.admin
            .listUsers({
                page,
                perPage,
            });


    if (error) {

        console.error(
            "Could not load Auth users:",
            error
        );

        process.exit(1);

    }


    authUsers.push(
        ...data.users
    );


    if (
        data.users.length <
        perPage
    ) {
        break;
    }


    page += 1;
}


console.log(
    `Found ${authUsers.length} Auth users.`
);


const authUserById =
    new Map(
        authUsers.map(
            (user) => [
                user.id,
                user,
            ]
        )
    );


// =====================================================
// CHECK FOR DUPLICATE PHONES FIRST
// =====================================================

const phoneOwners =
    new Map();


for (
    const profile
    of profiles
) {

    const normalized =
        normalizeEgyptPhone(
            profile.phone
        );


    if (!normalized) {
        continue;
    }


    const existing =
        phoneOwners.get(
            normalized
        );


    if (existing) {

        console.error(
            "\n❌ DUPLICATE PHONE FOUND"
        );

        console.error(
            normalized
        );

        console.error(
            "Profile 1:",
            existing
        );

        console.error(
            "Profile 2:",
            profile.id
        );


        console.error(
            "\nMigration cancelled. Fix duplicate phones first."
        );


        process.exit(1);

    }


    phoneOwners.set(
        normalized,
        profile.id
    );

}


// =====================================================
// MIGRATE
// =====================================================

let migrated = 0;
let alreadyMigrated = 0;
let skippedNoPhone = 0;
let skippedMissingAuth = 0;
let failed = 0;


for (
    const profile
    of profiles
) {

    console.log(
        "\n---------------------------------------"
    );


    console.log(
        "Profile:",
        profile.id
    );


    const normalizedPhone =
        normalizeEgyptPhone(
            profile.phone
        );


    if (
        !normalizedPhone
    ) {

        console.log(
            "⏭ Skipped: no valid Egyptian phone."
        );

        skippedNoPhone += 1;

        continue;

    }


    const authUser =
        authUserById.get(
            profile.id
        );


    if (!authUser) {

        console.log(
            "⚠️ Skipped: no matching Auth user."
        );

        skippedMissingAuth += 1;

        continue;

    }


    const hiddenEmail =
        phoneToDevEmail(
            normalizedPhone
        );


    const currentAuthEmail =
        authUser.email ??
        null;


    console.log(
        "Phone:",
        normalizedPhone
    );


    console.log(
        "Current Auth email:",
        currentAuthEmail
    );


    console.log(
        "Target Auth email:",
        hiddenEmail
    );


    // ================================================
    // ALREADY MIGRATED
    // ================================================

    if (
        currentAuthEmail
            ?.toLowerCase() ===
        hiddenEmail.toLowerCase()
    ) {

        console.log(
            "✅ Already migrated."
        );


        alreadyMigrated += 1;

        continue;

    }


    // ================================================
    // PRESERVE REAL EMAIL
    // ================================================

    if (
        !profile.contact_email &&
        currentAuthEmail &&
        !isDevPhoneEmail(
            currentAuthEmail
        )
    ) {

        console.log(
            "Saving old Auth email as contact email..."
        );


        const {
            error:
            contactEmailError,
        } =
            await admin
                .from("profiles")
                .update({
                    contact_email:
                        currentAuthEmail
                            .trim()
                            .toLowerCase(),
                })
                .eq(
                    "id",
                    profile.id
                );


        if (
            contactEmailError
        ) {

            console.error(
                "❌ Could not preserve contact email:",
                contactEmailError
            );

            failed += 1;

            continue;

        }


        console.log(
            "✅ Contact email preserved."
        );

    }


    // ================================================
    // UPDATE AUTH EMAIL
    // ================================================

    const {
        error:
        authUpdateError,
    } =
        await admin.auth.admin
            .updateUserById(
                profile.id,
                {
                    email:
                        hiddenEmail,

                    email_confirm:
                        true,

                    user_metadata: {
                        ...authUser.user_metadata,

                        signup_phone:
                            normalizedPhone,

                        auth_mode:
                            "fake_phone_dev",
                    },
                }
            );


    if (
        authUpdateError
    ) {

        console.error(
            "❌ Auth migration failed:",
            authUpdateError
        );

        failed += 1;

        continue;

    }


    // ================================================
    // NORMALIZE PROFILE PHONE
    // ================================================

    const {
        error:
        phoneUpdateError,
    } =
        await admin
            .from("profiles")
            .update({
                phone:
                    normalizedPhone,

                updated_at:
                    new Date()
                        .toISOString(),
            })
            .eq(
                "id",
                profile.id
            );


    if (
        phoneUpdateError
    ) {

        console.error(
            "⚠️ Auth email migrated, but profile phone normalization failed:",
            phoneUpdateError
        );

    }


    migrated += 1;


    console.log(
        "✅ Migration successful."
    );

}


// =====================================================
// SUMMARY
// =====================================================

console.log(
    "\n======================================="
);

console.log(
    "TECHLOOM PHONE AUTH MIGRATION COMPLETE"
);

console.log(
    "=======================================\n"
);


console.log(
    "Migrated:",
    migrated
);


console.log(
    "Already migrated:",
    alreadyMigrated
);


console.log(
    "Skipped — invalid/no phone:",
    skippedNoPhone
);


console.log(
    "Skipped — missing Auth user:",
    skippedMissingAuth
);


console.log(
    "Failed:",
    failed
);


console.log(
    "\nDone."
);