// Isolated PostgreSQL regression tests; never connects to Supabase.
// Usage: node scripts/test-admin-management.mjs <path-to-pglite/dist/index.js>
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { PGlite } = await import(
    process.argv[2] ? pathToFileURL(resolve(process.argv[2])).href : "@electric-sql/pglite"
);
const migration = await readFile(
    new URL("../supabase/migrations/202609260001_admin_management.sql", import.meta.url),
    "utf8"
);
const removalMigration = await readFile(new URL("../supabase/migrations/202609260002_remove_admin_access.sql", import.meta.url), "utf8");
const adminId = "00000000-0000-0000-0000-000000000001";
const studentId = "00000000-0000-0000-0000-000000000002";
const targetId = "00000000-0000-0000-0000-000000000003";
let checks = 0;

for (const roleType of ["text", "account_role"]) {
    const db = new PGlite();
    try {
        await db.exec(`
            create role anon;
            create role authenticated;
            create schema auth;
            create schema private;
            create type public.account_role as enum ('student', 'admin');
            create table auth.users (
                id uuid primary key, email text, encrypted_password text
            );
            create table public.profiles (
                id uuid primary key references auth.users(id),
                role ${roleType} not null default 'student',
                phone text,
                full_name text,
                contact_email text,
                created_at timestamptz not null default now()
            );
            create function auth.uid() returns uuid language sql stable as $$
                select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
            $$;
            create function private.is_admin() returns boolean
            language sql stable security definer set search_path = '' as $$
                select exists(select 1 from public.profiles
                    where id = auth.uid() and role::text = 'admin');
            $$;
            grant usage on schema auth, private to anon, authenticated;
            grant all on public.profiles to anon, authenticated;
            -- Intentionally permissive policies: role safety must survive them.
            create policy existing_profile_access on public.profiles
                for all to anon, authenticated using (true) with check (true);
            insert into auth.users values
                ('${adminId}', 'phone_201000000001@dev.techloom.local', 'admin-password-hash'),
                ('${studentId}', 'phone_201000000002@dev.techloom.local', 'student-password-hash'),
                ('${targetId}', 'phone_201000000003@dev.techloom.local', 'target-password-hash'),
                ('00000000-0000-0000-0000-000000000004', 'phone_201000000004@dev.techloom.local', 'signup-password-hash'),
                ('00000000-0000-0000-0000-000000000005', 'phone_201000000005@dev.techloom.local', 'duplicate-password-hash');
            insert into public.profiles (id, role, phone, full_name, contact_email) values
                ('${adminId}', 'admin', '+201000000001', 'Existing Admin', 'admin@example.com'),
                ('${studentId}', 'student', '+201000000002', 'Student', 'student@example.com'),
                ('${targetId}', 'student', '+201000000003', 'Target', 'target@example.com');
        `);
        const authBefore = await db.query("select * from auth.users order by id");
        await db.exec(migration);
        await db.exec(migration); // Re-running is safe.
        await db.exec(removalMigration);
        await db.exec(removalMigration);
        checks++;

        async function caller(role, id = "") {
            await db.exec("reset role");
            await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
            await db.exec("set role " + role);
        }
        async function denied(sql, params = [], code = "42501") {
            await assert.rejects(db.query(sql, params), { code });
            checks++;
        }
        async function promote(phone) {
            const result = await db.query(
                "select public.promote_user_to_admin($1) as result", [phone]
            );
            return result.rows[0].result;
        }

        await caller("anon");
        await denied("select * from public.get_admin_users()");
        await denied("select public.promote_user_to_admin($1)", ["01000000003"]);
        await denied("update public.profiles set role = 'admin' where id = $1", [studentId]);

        await caller("authenticated"); // Missing UID must fail closed.
        await denied("select * from public.get_admin_users()");
        await denied("select public.promote_user_to_admin($1)", ["01000000003"]);

        await caller("authenticated", studentId);
        await denied("select * from public.get_admin_users()");
        await denied("select public.promote_user_to_admin($1)", ["01000000002"]);
        await denied("select public.promote_user_to_admin($1)", ["bad-phone"]);
        await denied("update public.profiles set role = 'admin' where id = $1", [studentId]);
        await denied("update public.profiles set role = 'admin' where role = 'student'");
        await denied("update public.profiles set id = '00000000-0000-0000-0000-000000000099' where id = $1", [studentId]);
        await denied("update public.profiles set role = 'student' where id = $1", [adminId]);
        const removed = await db.query("delete from public.profiles where id = $1 returning id", [adminId]);
        assert.equal(removed.rows.length, 0);
        checks++;
        await db.query(
            "update public.profiles set full_name = 'Edited Student', contact_email = 'edited@example.com' where id = $1",
            [studentId]
        );
        const edited = await db.query("select role, contact_email from public.profiles where id = $1", [studentId]);
        assert.deepEqual(edited.rows[0], { role: "student", contact_email: "edited@example.com" });
        checks++;

        await caller("authenticated", "00000000-0000-0000-0000-000000000004");
        const signup = await db.query(`
            insert into public.profiles (id, role, phone)
            values (auth.uid(), 'admin', '+201000000004') returning role
        `);
        assert.equal(signup.rows[0].role, "student");
        checks++;
        await denied(`
            insert into public.profiles (id, role, phone)
            values ('00000000-0000-0000-0000-000000000005', 'admin', '+201000000005')
        `);

        await caller("authenticated", adminId);
        const list = await db.query("select * from public.get_admin_users()");
        assert.deepEqual(list.rows.map(row => row.id), [adminId]);
        assert.deepEqual(Object.keys(list.rows[0]).sort(),
            ["id", "full_name", "phone", "contact_email", "created_at"].sort());
        checks++;
        for (const value of [null, "", "bad-phone", "0111", "+201300000003"]) {
            await denied("select public.promote_user_to_admin($1)", [value], "22023");
        }
        await denied("select public.promote_user_to_admin($1)", ["01599999999"], "P0002");

        const before = (await db.query("select * from public.profiles where id = $1", [targetId])).rows[0];
        assert.deepEqual(await promote("01000000003"),
            { status: "promoted", id: targetId, full_name: "Target" });
        const after = (await db.query("select * from public.profiles where id = $1", [targetId])).rows[0];
        assert.deepEqual(after, { ...before, role: "admin" });
        checks++;
        for (const phone of ["+201000000003", "201000000003", " (010) 0000-0003 "]) {
            assert.equal((await promote(phone)).status, "already_admin");
            checks++;
        }
        assert.equal((await db.query("select * from public.get_admin_users()")).rows.length, 2);
        checks++;
        assert.equal((await promote("01000000001")).status, "already_admin");
        checks++;

        // A promoted account immediately receives DB authorization with its same UUID.
        await caller("authenticated", targetId);
        assert.equal((await db.query("select * from public.get_admin_users()")).rows.length, 2);
        checks++;

        // Ambiguous phone data must fail without promoting either account.
        await db.exec("reset role");
        await db.exec(`
            insert into public.profiles (id, phone)
            values ('00000000-0000-0000-0000-000000000005', '+201000000002');
        `);
        await caller("authenticated", adminId);
        await denied("select public.promote_user_to_admin($1)", ["01000000002"], "21000");
        assert.equal((await db.query("select role from public.profiles where id = $1", [studentId])).rows[0].role, "student");
        checks++;


        // Removal uses the same session and must never recreate/delete an account.
        await caller("anon");
        await denied("select public.remove_admin_access($1)", [targetId]);
        await caller("authenticated");
        await denied("select public.remove_admin_access($1)", [targetId]);
        await caller("authenticated", studentId);
        await denied("select public.remove_admin_access($1)", [adminId]);

        await caller("authenticated", adminId);
        await denied("select public.remove_admin_access($1)", [null], "22023");
        await denied("select public.remove_admin_access($1)",
            ["00000000-0000-0000-0000-000000000099"], "P0002");
        await denied("select public.remove_admin_access($1)", [adminId], "22023");
        await denied("update public.profiles set role = 'student' where id = $1",
            [adminId], "22023");
        await denied("update public.profiles set role = 'student' where role = 'admin'",
            [], "22023");
        assert.equal((await db.query("select * from public.get_admin_users()")).rows.length, 2);
        checks++;

        const targetBeforeRemoval = (await db.query(
            "select * from public.profiles where id = $1", [targetId]
        )).rows[0];
        const removedAdmin = await db.query("select public.remove_admin_access($1) as result", [targetId]);
        assert.deepEqual(removedAdmin.rows[0].result, { status: "removed", id: targetId });
        assert.deepEqual((await db.query("select * from public.profiles where id = $1", [targetId])).rows[0],
            { ...targetBeforeRemoval, role: "student" });
        checks++;
        assert.deepEqual((await db.query("select * from public.get_admin_users()")).rows.map(row => row.id), [adminId]);
        checks++;

        await caller("authenticated", targetId);
        await denied("select * from public.get_admin_users()");
        await denied("select public.remove_admin_access($1)", [adminId]);
        await denied("select public.promote_user_to_admin($1)", ["01000000003"]);
        await denied("update public.profiles set role = 'admin' where id = $1", [targetId]);

        await caller("authenticated", adminId);
        assert.equal((await db.query("select public.remove_admin_access($1) as result", [targetId])).rows[0].result.status, "already_student");
        checks++;
        await denied("select public.remove_admin_access($1)", [adminId], "23514");
        await denied("update public.profiles set role = 'student' where id = $1",
            [adminId], "23514");
        assert.equal((await db.query("select * from public.get_admin_users()")).rows.length, 1);
        checks++;

        // Re-promotion still works for the same UUID and credentials.
        assert.equal((await promote("01000000003")).status, "promoted");
        checks++;

        await db.exec("reset role");
        assert.deepEqual(await db.query("select * from auth.users order by id"), authBefore);
        checks++;
        console.log("PASS: authorization, role guards, promotion/removal, and account preservation (" + roleType + ")");
    } finally {
        await db.close();
    }
}
console.log("Passed " + checks + " PostgreSQL security checks.");
