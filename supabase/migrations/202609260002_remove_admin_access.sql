-- Apply after 202609260001_admin_management.sql as the database owner.
begin;

do $$
begin
    if to_regprocedure('private.guard_profile_admin_role()') is null
        or not exists (
            select 1 from pg_catalog.pg_trigger
            where tgrelid = 'public.profiles'::regclass
                and tgname = 'guard_profile_admin_role' and not tgisinternal
        ) then
        raise exception 'Apply 202609260001_admin_management.sql first';
    end if;
end;
$$;

create or replace function private.guard_profile_admin_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if TG_OP = 'INSERT' then
        new.role := 'student';
    elsif new.role is distinct from old.role then
        if auth.uid() is null
            or (auth.uid() = old.id and old.role::text <> 'admin')
            or private.is_admin() is not true then
            raise exception using errcode = '42501',
                message = 'Only an existing administrator can change account roles.';
        end if;

        -- Shared transaction lock for role changes, including direct API updates.
        perform pg_catalog.pg_advisory_xact_lock(8675309, 1);
        -- Lock the caller too: a concurrent removal must not invalidate the
        -- authorization check, even under a stronger transaction isolation level.
        perform p.id from public.profiles as p
        where p.id = auth.uid() and p.role::text = 'admin' for share;
        if not found or private.is_admin() is not true then
            raise exception using errcode = '42501', message = 'Administrator access required.';
        end if;

        if old.role::text = 'admin' and new.role::text is distinct from 'admin' then
            if not exists (
                select 1 from public.profiles as p
                where p.role::text = 'admin' and p.id <> old.id
            ) then
                raise exception using errcode = '23514',
                    message = 'At least one administrator must remain.';
            end if;
            if old.id = auth.uid() then
                raise exception using errcode = '22023',
                    message = 'You cannot remove your own administrator access.';
            end if;
        end if;
    end if;

    if TG_OP = 'UPDATE' and new.id is distinct from old.id then
        raise exception using errcode = '42501', message = 'Account identity cannot be changed.';
    end if;

    return new;
end;
$$;

revoke all on function private.guard_profile_admin_role() from public, anon, authenticated;

create or replace function public.remove_admin_access(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    target public.profiles%rowtype;
begin
    if auth.uid() is null or private.is_admin() is not true then
        raise exception using errcode = '42501', message = 'Administrator access required.';
    end if;

    perform pg_catalog.pg_advisory_xact_lock(8675309, 1);
    perform p.id from public.profiles as p
    where p.id = auth.uid() and p.role::text = 'admin' for share;
    if not found or private.is_admin() is not true then
        raise exception using errcode = '42501', message = 'Administrator access required.';
    end if;

    if p_user_id is null then
        raise exception using errcode = '22023', message = 'An account is required.';
    end if;

    select p.* into target from public.profiles as p
    where p.id = p_user_id for update;

    if not found then
        raise exception using errcode = 'P0002', message = 'Account not found.';
    end if;

    if target.role::text = 'student' then
        return jsonb_build_object('status', 'already_student', 'id', target.id);
    end if;

    if target.role::text is distinct from 'admin' then
        raise exception using errcode = '22023', message = 'This account is not an administrator.';
    end if;

    -- The guard enforces self-removal/last-admin checks for this and direct writes.
    update public.profiles set role = 'student' where id = target.id;

    return jsonb_build_object('status', 'removed', 'id', target.id);
end;
$$;

revoke all on function public.remove_admin_access(uuid) from public, anon, authenticated;
grant execute on function public.remove_admin_access(uuid) to authenticated;

commit;
