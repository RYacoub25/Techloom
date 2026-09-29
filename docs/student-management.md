# Unified Admin Students page

## One destination

Admin → Students (/admin/students) now combines the former Students management and
Analytics → Students views. Search/select an account and review everything on the
same page; the selected UUID is stored in the student query parameter.

Included:
- paginated search by full/partial name and local/international mobile
- account, guardian, school, location, contact email, and onboarding information
- all eight learning/homework/quiz summary metrics from Student Analytics
- lesson access/progress/watch time, submission/attempt counts, and best scores
- homework and quiz histories with links to existing grading/review pages

The duplicate Analytics Students tab, its client component/state, and the unnecessary
student-list query on /admin/analytics have been removed. Analytics retains Overview,
Lessons, and Payments & Access. Desktop/mobile navigation already links to Students.

Old /admin/students/[studentId] bookmarks redirect to the selected account on the
unified page, preserving search/page state. They no longer render a separate detail UI.

## Files for this consolidation

- app/admin/students/page.tsx
- app/admin/students/student-details.tsx (new embedded account/activity loader)
- app/admin/students/types.ts (RPC contract moved from deleted analytics component)
- app/admin/students/student-activity.tsx
- app/admin/students/search.ts
- app/admin/students/[studentId]/page.tsx (redirect only)
- app/admin/analytics/page.tsx
- app/admin/analytics/analytics-dashboard.tsx
- app/admin/analytics/student-analytics.tsx (deleted)
- scripts/test-student-management.mjs
- docs/student-management.md
- PROJECT_CONTEXT.md

## SQL and security

No SQL or new dependencies are required. The page reuses public.profiles and
get_admin_student_analytics(p_student_id). No Auth, RLS, or access-rule changes.
The list and selected account are fetched only after server-side admin authorization,
using the caller's Supabase session. Hidden Auth emails remain suppressed.
The RPC's live definition/policies still need independent verification.

Malformed/missing/nonstudent selections show an error beside the usable student list.
Failed queries are displayed as errors, not empty activity or zero results.
No CSV export or student-account write actions are introduced.

## Automated checks

```powershell
node --test scripts/test-student-management.mjs
npx.cmd --no-install eslint app/admin/students app/admin/analytics/page.tsx app/admin/analytics/analytics-dashboard.tsx scripts/test-student-management.mjs
npm.cmd run build
```

## Manual test

1. Run npm run dev and log in as an admin. Open Students.
2. Search an existing student by name, partial name, 01... mobile, and +201... mobile.
   Select a result: the address stays /admin/students?student=... and the account,
   summaries, lesson activity, homework, and quizzes appear on this page.
3. Switch students quickly. Confirm name/mobile and all activity belong to the
   selected account; browser Back/Forward and a full reload preserve the selection.
4. With over 25 matches, change pages or search while a student is selected.
   The selected account stays visible. Clear removes only the search; Clear selection
   removes only the selected account.
5. Expand Account & guardian information. Confirm all previous account fields remain
   available and no @dev.techloom.local address is shown.
6. Check eight summary cards: unlocked, started, completed, average progress,
   homework submitted/graded, quiz attempts, and passed quizzes.
7. In the lesson table, check access, progress, watched time, homework counts/best
   score, and quiz attempts/best percentage. Follow homework and quiz grading links.
8. Open Analytics: only Overview, Lessons, and Payments & Access should be tabs.
   Verify those three views still work. Individual student insights are under Students.
9. Open an old /admin/students/STUDENT_UUID?q=NAME&page=2 bookmark: it should redirect
   to the unified page with the account and filters retained.
10. Check an empty search, a student with no activity, ?student=invalid, and an admin
    or nonexistent UUID. Errors/empty states must be clear and search must stay usable.
11. Check mobile width: the searchable list sits above the selected account, results
    scroll within the list, and wide lesson tables scroll without widening the page.
12. Sign out: the page redirects to login. Sign in as a student: the page must redirect
    to /programming and never reveal another student's information.

Live account/data scenarios and visual browser checks need actual test sessions.
