# Admin Management by mobile

## Auth inspection

Read PROJECT_CONTEXT.md completely and inspected the active signup, login, onboarding,
profile, reset, proxy, and admin files before editing.

The active implementation matches the documented phone-first development architecture:
normalizeEgyptPhone ? phoneToDevEmail ? Supabase email/password auth; OTP 1234;
the +2 prefix; shared admin/student login and role-based destinations; contact_email
for profile editing; no phone-change verification during onboarding; service key only
in server code and the migration script.

The repository was already ahead of the handoff: /admin/admins and both Admins
navigation links existed. Their SQL was not checked in. Existing work was retained.

Local source cannot establish the installed RLS policies, private.is_admin() body,
signup trigger, or whether legacy account migration was applied. No live database
changes or account migration were performed.

The public dev password-reset API currently accepts 1234 for any account, including
admins. This is the documented fake-auth flow, but it permits admin account takeover
if exposed to untrusted users. This task preserves that architecture; the new database
authorization does not make fake OTP suitable for production.

## SQL to run

In the Supabase SQL Editor, run the entire file:

supabase/migrations/202609260001_admin_management.sql

Run it as the database owner, before using the updated Admins page. It requires the
existing public.profiles columns id, role, phone, full_name, contact_email, created_at,
and private.is_admin(). Existing admins are preserved; at least one must already exist.

The transaction creates/replaces get_admin_users() and promote_user_to_admin(text),
locks down execution, enables profiles RLS, and adds a role/identity guard trigger.
It forces new profiles to student even if signup metadata supplies admin, restricts
role changes to a signed-in existing admin, and prevents changing the profile UUID.
Additional restrictive policies prevent client deletion/recreation of profiles and
require direct inserts to use the caller's UUID and student role. Existing permissive
policies are preserved. Normal profile fields and onboarding RPCs remain supported.

All profile inserts, including privileged imports, start as students. Role changes
without an authenticated admin context are rejected; this is intentional. This task
does not introduce a bootstrap or account-deletion UI. Admin removal is described below.

Promotion normalizes and validates phones inside PostgreSQL, refuses unknown or
ambiguous phones, and changes only profiles.role. It does not call the Auth API or
write an Auth email, password, phone, or UUID. Existing database update triggers
may still maintain fields such as updated_at.

Functions use fixed empty search paths and explicit grants following
[Supabase database function guidance](https://supabase.com/docs/guides/database/functions).

The migration can be rerun. It deliberately avoids CASCADE: an incompatible existing
function dependency makes the transaction fail so it can be inspected first.

## Automated verification

Run the app build:

```powershell
npm.cmd run build
```

The security tests use a disposable in-memory PostgreSQL instance with synthetic
profiles, deliberately permissive existing RLS, and representative auth.uid() and
private.is_admin() helpers. They run against both text and enum role columns.
They do not connect to your Supabase project or modify project dependencies:

```powershell
npm.cmd install --prefix "$env:TEMP/techloom-admin-db-tests" --no-save --package-lock=false @electric-sql/pglite@0.5.3
node scripts/test-admin-management.mjs "$env:TEMP/techloom-admin-db-tests/node_modules/@electric-sql/pglite/dist/index.js"
```

These checks cover anonymous/missing-user/student rejection, direct self-promotion,
bulk role edits, UUID reassignment, admin deletion, malicious signup role values,
ordinary profile edits, phone validation/normalization, duplicate/unknown phones,
idempotent promotion, immediate promoted-user access, migration reruns, and unchanged
Auth credentials. They cannot verify the live project's existing triggers/policies.

## Browser test

1. Apply the migration. Start the app with npm.cmd run dev.
2. Sign up a new test account using an Egyptian mobile, password, and OTP 1234.
   Confirm its profiles.role is student in Supabase. Complete onboarding.
3. Sign in as an existing admin using mobile/password. Open Admin ? Admins.
   Check the link on desktop and in the mobile menu. Existing admins should appear
   with mobile/contact email; hidden Auth emails should never be displayed.
4. Enter the test account's normal 01... number and click Make Administrator.
   Expect a success message and the account in the refreshed list.
5. Repeat the same number: expect ?already an administrator.? Try an invalid phone
   and a valid but unregistered number: expect an error and no account creation.
6. In Supabase, confirm the promoted profile retained its UUID, phone, contact email,
   and linked data. Only role should change (plus any existing timestamp trigger).
7. Sign out and sign in as the promoted account with its original mobile/password.
   It must land on /admin. No password reset or new Auth account is involved.
8. Use a separate unpromoted student account. Visiting /admin/admins must redirect
   away; signing out and visiting it must lead to login.
9. Verify the student can still edit contact email/profile fields and complete
   onboarding, while the mobile remains read-only.

## Verify live API authorization without relying on the page

In browser DevTools on the student session, obtain the existing Supabase access token
from the app's Supabase session storage (sb-...-auth-token; use its access_token).
Keep this token private. Using the project URL/publishable key from local environment
configuration, run the following in DevTools with placeholder values replaced:

```js
const projectUrl = "YOUR_SUPABASE_URL";
const apiKey = "YOUR_PUBLISHABLE_KEY";
const token = "STUDENT_ACCESS_TOKEN";
const studentId = "STUDENT_PROFILE_UUID";
const headers = {
  apikey: apiKey,
  Authorization: "Bearer " + token,
  "Content-Type": "application/json"
};
for (const [name, body] of [
  ["get_admin_users", {}],
  ["promote_user_to_admin", { p_phone: "STUDENT_MOBILE" }]
]) {
  const response = await fetch(projectUrl + "/rest/v1/rpc/" + name, {
    method: "POST", headers, body: JSON.stringify(body)
  });
  console.log(name, response.status, await response.json());
}
const update = await fetch(projectUrl + "/rest/v1/profiles?id=eq." + studentId, {
  method: "PATCH", headers, body: JSON.stringify({ role: "admin" })
});
console.log("Direct role update", update.status, await update.text());
```

Both RPCs must return 403/42501. A direct role update must be denied by a trigger or
existing privileges/RLS, and the role must remain student. Some RLS policies silently
filter updates, so verify the unchanged role in Supabase as well as the HTTP result.
For an anonymous check, remove Authorization and repeat the RPC requests: they must
fail. Never use a service-role key for these tests.

Because this project uses @supabase/ssr, sessions may be stored in cookies instead of
local storage. In that case use the Authorization bearer token from an existing
Supabase request in DevTools Network; do not paste a refresh token or cookie string.

## Remove administrator access

Apply supabase/migrations/202609260002_remove_admin_access.sql after the original
202609260001_admin_management.sql migration. Both run in Supabase SQL Editor as the
database owner. If reapplying migrations, always run them in this order.

The Remove admin button opens a confirmation identifying the account. Confirmation
changes only profiles.role from admin to student; Auth credentials, mobile, UUID,
purchases, and learning data remain attached. Existing timestamp triggers may still run.
Your own account is labelled "Your account" and cannot be removed through this action.

If the page reports that the administrator-removal database migration is not available,
the `remove_admin_access(uuid)` function is missing from the live project's PostgREST
schema. Run the complete `supabase/migrations/202609260002_remove_admin_access.sql`
file after `202609260001_admin_management.sql`, then refresh the page. If the function
was just created and the error persists, wait briefly for the Supabase API schema cache
to refresh before retrying.

remove_admin_access(uuid) independently checks private.is_admin(), rejects anonymous
and student callers, and returns a safe already_student result for repeated removal.
The profile guard also rejects direct self-demotion and removing the final admin.
A shared transaction advisory lock serializes role changes and rechecks authorization
after waiting, so a demoted caller cannot keep using admin access with an existing session.

Manual test:
1. Apply the two migrations in order, then run npm run dev.
2. Sign in as admin A, with a second test admin B in the list.
3. Click Remove admin beside B. Cancel: B must remain an admin.
4. Open it again and confirm: B disappears from Admins and appears under Students.
5. Check B's UUID, mobile, contact email, and linked records remain intact.
6. In B's existing session, refresh /admin/admins: it must redirect away. Logging in
   with the same mobile/password must now use the student/onboarding destination.
7. A remains protected as "Your account." Direct RPC/table self-demotion must fail;
   with A as the only admin, the final-admin check must fail as well.
8. Student/anonymous calls to remove_admin_access must fail. After removal, B must
   also fail when calling get_admin_users, promotion, or removal RPCs directly.
9. Promote B again by mobile: the same account must regain admin access.
10. Check the confirmation and buttons at mobile width.

The isolated SQL regression script covers the removal cases for text and enum roles.
It does not emulate concurrent PostgreSQL connections or audit the live database.
