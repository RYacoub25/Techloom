-- Run as the database owner in the Supabase SQL Editor.
-- Requires public.profiles and the existing private.is_admin() helper.
-- Preserves existing RLS policies and the auth.users signup trigger.
begin;

do $$
begin
    if to_regprocedure('private.is_admin()') is null then
        raise exception 'Required helper private.is_admin() is missing';
    end if;
end;
$$;

-- Guard role writes even when an existing policy allows editing one's profile.
create or replace function private.guard_profile_admin_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if TG_OP = 'INSERT' then
        -- User-supplied signup metadata must never set the initial role.
        new.role := 'student';
    elsif new.role is distinct from old.role then
        if auth.uid() is null
            or (auth.uid() = old.id and old.role::text <> 'admin')
            or private.is_admin() is not true then
            raise exception using errcode = '42501',
                message = 'Only an existing administrator can change account roles.';
        end if;
    end if;

    if TG_OP = 'UPDATE' and new.id is distinct from old.id then
        raise exception using errcode = '42501',
            message = 'Account identity cannot be changed.';
    end if;

    return new;
end;
$$;

revoke all on function private.guard_profile_admin_role() from public, anon, authenticated;

drop trigger if exists guard_profile_admin_role on public.profiles;
create trigger guard_profile_admin_role
before insert or update on public.profiles
for each row execute function private.guard_profile_admin_role();

-- Additional restrictions intersect with existing permissive RLS policies.
alter table public.profiles enable row level security;
drop policy if exists admin_management_student_insert on public.profiles;
create policy admin_management_student_insert on public.profiles
as restrictive for insert to anon, authenticated
with check (role::text = 'student' and id = (select auth.uid()));

-- Prevent deletion/recreation from being used to replace an admin identity.
drop policy if exists admin_management_profile_delete on public.profiles;
create policy admin_management_profile_delete on public.profiles
as restrictive for delete to anon, authenticated
using (false);

-- These signatures match the existing Admins UI.
-- No CASCADE: incompatible dependencies must be reviewed, not removed.
drop function if exists public.get_admin_users();
create function public.get_admin_users()
returns table (
    id uuid,
    full_name text,
    phone text,
    contact_email text,
    created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
    if auth.uid() is null or private.is_admin() is not true then
        raise exception using errcode = '42501', message = 'Administrator access required.';
    end if;

    return query
    select p.id, p.full_name::text, p.phone::text, p.contact_email::text,
        p.created_at::timestamptz
    from public.profiles as p
    where p.role::text = 'admin'
    order by p.created_at, p.id;
end;
$$;

drop function if exists public.promote_user_to_admin(text);
create function public.promote_user_to_admin(p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    normalized_phone text;
    target public.profiles%rowtype;
begin
    -- Authorize before lookup so unauthorized callers cannot probe accounts.
    if auth.uid() is null or private.is_admin() is not true then
        raise exception using errcode = '42501', message = 'Administrator access required.';
    end if;

    normalized_phone := regexp_replace(btrim(p_phone), '[[:space:]()-]', '', 'g');
    if normalized_phone ~ '^01[0125][0-9]{8}$' then
        normalized_phone := '+2' || normalized_phone;
    elsif normalized_phone ~ '^201[0125][0-9]{8}$' then
        normalized_phone := '+' || normalized_phone;
    end if;

    if normalized_phone is null or normalized_phone !~ '^\+201[0125][0-9]{8}$' then
        raise exception using errcode = '22023', message = 'Invalid Egyptian mobile number.';
    end if;

    -- STRICT refuses ambiguous phones; the row lock serializes promotions.
    begin
        select p.* into strict target
        from public.profiles as p
        where p.phone = normalized_phone
        for update;
    exception
        when no_data_found then
            raise exception using errcode = 'P0002', message = 'No account found for this mobile number.';
        when too_many_rows then
            raise exception using errcode = '21000', message = 'Multiple accounts have this mobile number.';
    end;

    if target.role::text = 'admin' then
        return jsonb_build_object('status', 'already_admin', 'id', target.id,
            'full_name', target.full_name);
    end if;

    if target.role::text is distinct from 'student' then
        raise exception using errcode = '22000', message = 'Only student accounts can be promoted.';
    end if;

    -- Only role changes: no Auth API call, account recreation, or password reset.
    update public.profiles set role = 'admin' where profiles.id = target.id;

    return jsonb_build_object('status', 'promoted', 'id', target.id,
        'full_name', target.full_name);
end;
$$;

revoke all on function public.get_admin_users() from public, anon, authenticated;
revoke all on function public.promote_user_to_admin(text) from public, anon, authenticated;
grant execute on function public.get_admin_users() to authenticated;
grant execute on function public.promote_user_to_admin(text) to authenticated;

commit;
