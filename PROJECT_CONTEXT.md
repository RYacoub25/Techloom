# Techloom / Hakim Magdy Platform
# Master Project Context + Roadmap

Last updated: September 2026

---

# 1. CODEX INSTRUCTIONS

This file is the architectural source of truth for the Techloom project.

Before changing anything:

1. Read this entire file.
2. Inspect the actual repository.
3. Treat the current code as the source of truth for what is already implemented.
4. Treat this document as the source of truth for product decisions and intended architecture.
5. If this file and the current code conflict, identify the conflict before changing architecture.
6. Do not resurrect older approaches that were intentionally abandoned.
7. Avoid unrelated refactors.
8. Preserve the existing Techloom design language.
9. Prefer small, testable changes.
10. After each task:
   - explain what changed
   - list files changed
   - provide any required Supabase SQL separately
   - run/check `npm run build`
   - explain exactly how to test the feature
   - mention any remaining risks/issues

Do not introduce paid services unless explicitly requested.

Do not add CSV exports unless explicitly requested.

---

# 2. PRODUCT OVERVIEW

Techloom is an educational platform being built for Engineer Hakim Magdy.

Target students:

- Egyptian Baccalaureate
- Second Secondary
- Programming and Artificial Intelligence curriculum

The platform is currently designed around one main course, but the database should remain flexible enough for future courses.

Students can purchase/unlock lessons individually.

Primary student flow:

signup
→ verification
→ onboarding
→ dashboard
→ programming course
→ unlock lesson
→ watch video
→ access lesson material
→ complete homework
→ receive grading/results
→ take quizzes
→ track progress

Primary admin flow:

login
→ admin dashboard
→ manage lessons
→ manage access/payments
→ manage homework
→ grading
→ quizzes
→ students
→ analytics

---

# 3. STACK

Frontend:

- Next.js 16.3.5
- React
- TypeScript
- Tailwind CSS
- Turbopack

Backend/data:

- Supabase
- Supabase Auth
- PostgreSQL
- Row Level Security

Video:

- Mux
- signed/private playback

Hosting:

- Vercel

Source control:

- GitHub
- repository:
  `RYacoub25/Hakim-Magdy-Platform`

Local project path:

`E:\Projects\Techloom\hakim-magdy`

Recommended runtime:

- Node.js 22+

---

# 4. ENVIRONMENT VARIABLES

Current relevant environment variables include:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=

MUX_TOKEN_ID=
MUX_TOKEN_SECRET=
MUX_SIGNING_KEY_ID=
MUX_PRIVATE_KEY=
```

IMPORTANT:

`SUPABASE_SERVICE_ROLE_KEY` is server-only.

It must NEVER be:

- prefixed with `NEXT_PUBLIC_`
- imported into client components
- returned to the browser
- logged

---

# 5. BRANDING / DESIGN SYSTEM

Brand:

Techloom

Tagline:

"Where tech meets creativity."

Main visual style:

- near-black / dark navy background
- clean modern educational tech interface
- subtle gradients
- premium but youthful

Colors:

```text
Lime:
#C6FF00

Cyan:
#00E5FF

Violet:
#7A5CFF

Deep navy:
#141826

Main background:
approximately #050914
```

Existing reusable logo:

```text
components/techloom-logo.tsx
```

Logo image:

```text
/public/white-logo.png
```

Maintain this design language for new pages.

---

# 6. AUTHENTICATION — CRITICAL ARCHITECTURE

## Current development architecture

The final product is intended to use phone-first authentication.

Real SMS OTP is intentionally postponed during development.

Current development authentication uses:

```text
mobile + password
```

with fake verification code:

```text
1234
```

Supabase Phone Auth is NOT currently used.

Instead, Supabase email/password Auth is used internally with a generated hidden email.

Example:

Student enters:

```text
01288226853
```

Normalize:

```text
+201288226853
```

Internal Supabase Auth email:

```text
phone_201288226853@dev.techloom.local
```

The hidden email is an implementation detail.

It must NEVER be shown to users.

---

# 7. PHONE FORMAT

Canonical database format:

```text
+201xxxxxxxxx
```

User-facing input intentionally looks like:

```text
🇪🇬 +2 | 012xxxxxxxxx
```

IMPORTANT:

Do NOT automatically change the UI prefix from `+2` to `+20`.

The current UX intentionally lets Egyptian students type their normal local number including the leading zero:

```text
01288226853
```

and visually:

```text
+2 + 01288226853
```

corresponds to:

```text
+201288226853
```

---

# 8. PHONE UTILITIES

Main helper:

```text
lib/phone.ts
```

Expected helpers:

```ts
normalizeEgyptPhone()
formatEgyptPhone()
phoneToDevEmail()
```

Do NOT reintroduce:

```ts
legacyPhoneToDevEmail()
```

Expected internal mapping:

```text
+201288226853

→

phone_201288226853@dev.techloom.local
```

---

# 9. ACCOUNT MODEL

The phone number is the primary immutable account identifier.

Correct account structure:

```text
profiles.phone
= primary account/mobile identifier
= immutable after signup

profiles.contact_email
= real user email
= secondary contact method
= editable

auth.users.email
= hidden development Auth identifier
= phone_<digits>@dev.techloom.local
```

Example:

```text
profiles.phone
+201288226853

profiles.contact_email
student@gmail.com

auth.users.email
phone_201288226853@dev.techloom.local
```

Never treat the hidden Auth email as the student's contact email.

---

# 10. STUDENTS AND ADMINS USE THE SAME LOGIN SYSTEM

Do NOT create a separate admin email/password login architecture.

Both:

- students
- admins

use:

```text
mobile + password
```

After authentication, inspect:

```text
profiles.role
```

Routing:

```text
role = admin
→ /admin

role = student
AND onboarding_completed = false
→ /auth/onboarding

role = student
AND onboarding_completed = true
→ /dashboard
```

Public signup must NEVER allow the user to choose `admin`.

Public signup always creates:

```text
role = student
```

Admin privileges are granted separately by an existing administrator.

---

# 11. SIGNUP FLOW

Desired development signup flow:

```text
mobile
→ password
→ check duplicate phone
→ fake OTP 1234
→ create hidden Supabase Auth email
→ save normalized phone
→ onboarding
```

Duplicate phone validation should happen BEFORE the OTP step.

Expected hidden email:

```text
phone_<normalized digits>@dev.techloom.local
```

Auth metadata may contain:

```text
signup_phone
auth_mode = fake_phone_dev
```

Phone must be saved securely.

Do not weaken RLS just to allow profile updates.

Prefer security-definer RPCs for sensitive signup/profile operations.

---

# 12. LOGIN FLOW

Student/admin enters:

```text
mobile
password
```

System:

```text
normalize phone
→ generate hidden email
→ supabase.auth.signInWithPassword()
→ fetch profile role/onboarding status
→ redirect appropriately
```

Desired redirect logic:

```text
admin
→ /admin

student + incomplete onboarding
→ /auth/onboarding

student + completed onboarding
→ /dashboard
```

---

# 13. PASSWORD RESET

Production reset flow:

```text
mobile number
→ Akedly verification code
→ new password
→ server-side Admin API update
→ login
```

Current reset API:

```text
app/api/auth/akedly/complete-password-reset/route.ts
```

It uses:

```text
SUPABASE_SERVICE_ROLE_KEY
```

server-side.

It should identify the user through:

```text
profiles.phone
→ profiles.id
→ auth.admin.updateUserById()
```

The reset API must return JSON and must remain accessible while logged out.

Auth middleware/proxy must NOT redirect this API to `/auth/login`.

---

# 14. LEGACY ACCOUNT MIGRATION

Existing email-based Supabase Auth accounts were migrated to the phone-based development identity.

Migration script:

```text
scripts/migrate-dev-phone-auth.mjs
```

Migration must preserve:

```text
auth user UUID
```

because the UUID is referenced by:

- profiles
- purchases
- lesson progress
- submissions
- quiz attempts
- notifications
- other student data

Example migration:

Before:

```text
auth.users.email
student@gmail.com
```

After:

```text
auth.users.email
phone_201xxxxxxxxx@dev.techloom.local
```

while preserving:

```text
profiles.contact_email
student@gmail.com
```

Admins should ALSO use this phone-auth model.

Do not skip admins merely because they are admins.

---

# 15. OLD AUTH FLOWS THAT MUST NOT RETURN

The following approaches were previously explored and intentionally abandoned.

Do NOT reintroduce them:

```text
email-first student login
separate admin email login
Supabase real phone OTP during development
phone_change verification during onboarding
sync_verified_phone
legacyPhoneToDevEmail
resetPasswordForEmail for students
displaying user.email to students
second phone verification during onboarding
```

Also never expose:

```text
@dev.techloom.local
```

in the UI.

---

# 16. ONBOARDING

Phone verification happens before onboarding.

Onboarding must NOT ask the user to verify their phone again.

Onboarding fields:

- full name
- real contact email
- school name
- governorate
- city
- guardian name
- guardian phone
- referral source

Account mobile should be shown read-only.

Use:

```text
profiles.contact_email
```

for the visible/editable email.

Do not use:

```text
user.email
```

because that is now the hidden Auth identifier.

When complete:

```text
complete_onboarding()
```

then:

```text
/dashboard
```

Admins should not be forced through student onboarding.

---

# 17. STUDENT PROFILE

Route:

```text
/profile
```

Phone:

```text
read-only
immutable
```

Editable:

- full name
- contact email
- school
- governorate
- city
- guardian information
- referral source

The update RPC/function must not expose the ability to change `phone`.

---

# 18. PROFILE PHONE SECURITY

Desired database guarantees:

```text
phone normalized to +201xxxxxxxxx
phone unique
existing phone cannot be modified by student
```

Phone uniqueness should be enforced at DB level.

Account mobile should not rely only on a disabled input field for security.

---

# 19. ROLE SECURITY

Roles:

```text
student
admin
```

Students must NEVER be able to:

- set their own role
- update themselves to admin
- invoke insecure role-changing endpoints

Admin promotion must be protected by:

```text
private.is_admin()
```

or equivalent server/database-side authorization.

Client-side role checks alone are not sufficient.

---

# 20. ADMIN MANAGEMENT — CURRENT NEXT FEATURE

Create admin management using existing phone-based accounts.

Desired flow:

```text
Person signs up normally
→ account role = student

Existing admin
→ /admin/admins
→ enters person's mobile number
→ securely promote account to admin
```

No new Auth account should be created.

No password should be changed.

Only:

```text
profiles.role
```

changes.

Required functionality:

```text
secure promote_user_to_admin RPC
secure get_admin_users RPC
/admin/admins page
list existing admins
promote existing account by mobile
Admins navigation item
```

Admin RPCs must verify:

```text
private.is_admin()
```

Public/student users must not be able to promote themselves.

This is the immediate next task unless already implemented.

---

# 21. ADMIN AREA

Existing admin structure includes functionality around:

```text
/admin
/admin/lessons
/admin/access
/admin/grading
/admin/quizzes
/admin/analytics
```

Admin layout should independently verify:

```text
profile.role === admin
```

Even though login also redirects based on role.

Defense in depth is intentional.

---

# 22. ADMIN NAVIGATION

Desired major admin navigation:

```text
Dashboard
Lessons
Students
Quizzes
Analytics
Payments & Access
Grading
Admins
```

Keep mobile navigation usable.

Avoid creating duplicate competing admin pages for the same feature unless needed.

---

# 23. STUDENTS MANAGEMENT — NEXT MAJOR FEATURE

After Admin Management is complete, build/improve:

```text
/admin/students
```

Requirements:

Search students using:

```text
full name
mobile number
```

Student list should show useful summary information without becoming cluttered.

Selecting a student shows account details and analytics on the same page:

```text
/admin/students?student=<studentId>
```

Old /admin/students/[studentId] URLs redirect here; they have no separate detail UI.
There is no separate Students tab under Analytics.

The combined page shows:

```text
Account information
Unlocked lessons
Lesson progress
Homework submissions
Homework grades
Quiz attempts/results
Recent activity
```

Phone should be clearly visible as the primary account ID.

No CSV export is required.

---

# 24. COURSE / LESSON MODEL

There is currently one main Programming and Artificial Intelligence course.

Database remains course-aware for future expansion.

Lessons are sold/unlocked individually.

Relevant tables include:

```text
courses
lessons
lesson_content
```

Lesson fields include concepts such as:

```text
course_id
title
slug
description
lesson_number
unit_number
unit_title
curriculum_code
estimated_duration_minutes
price_piasters
is_free
is_published
```

---

# 25. CURRICULUM

There are 23 curriculum lessons across Units 1–7.

Official lesson names came from Ministry curriculum PDFs.

Lesson naming convention:

```text
Unit X Lesson Y
```

Lesson description:

```text
official lesson title
```

Slug:

```text
unit-X-lesson-Y
```

Do not invent curriculum content unless explicitly asked.

---

# 26. LESSON ADMIN

Existing/admin target structure:

```text
app/admin/lessons/
    page.tsx
    lesson-actions.tsx
    lesson-form.tsx
    new/page.tsx
    [lessonId]/edit/page.tsx
```

Admin functionality should support:

```text
create lesson
edit lesson
publish/unpublish
set free/paid
set price
set duration
manage lesson content
manage video
manage homework
```

---

# 27. STUDENT PROGRAMMING PAGE

Main course route:

```text
/programming
```

Desired behavior:

- group lessons by unit
- show published lessons only
- show access status
- show progress
- show appropriate CTA

Possible states:

```text
Free
Unlocked
Locked / Buy
In progress
Completed
```

Admins may use this page as a student-view preview where appropriate.

---

# 28. LESSON PAGE

Student lesson route:

```text
/lessons/[slug]
```

Lesson page can include:

```text
video
lesson text/content
downloadable resources
progress
homework
```

Secure paid content must not be exposed just because a route is known.

---

# 29. ACCESS / PURCHASE MODEL

Relevant tables:

```text
orders
purchases
```

Current development/payment approach supports manual access.

Existing manual access flow includes:

```text
grant_manual_lesson_access(...)
revoke_manual_lesson_access(...)
```

Supported manual methods:

```text
Instapay
Vodafone Cash
cash
bank transfer
complimentary
other
```

Admin route:

```text
/admin/access
```

Goal:

Admin can manually give a student access to a lesson without directly editing DB rows.

---

# 30. PAYMENT ROADMAP

## Development phase

Keep:

```text
manual payment/access
fake/dev purchase flow if useful
```

## Production phase

Later integrate a real payment provider such as Paymob.

Do not implement paid payment integrations until explicitly requested.

Future production payment flow may be:

```text
student clicks Buy
→ payment checkout
→ provider callback/webhook
→ verify payment server-side
→ create paid order
→ create purchase/access
→ notify student
```

Never trust a client-side "payment successful" state alone.

---

# 31. MUX VIDEO

Mux is the planned/current protected video provider.

Relevant environment variables:

```text
MUX_TOKEN_ID
MUX_TOKEN_SECRET
MUX_SIGNING_KEY_ID
MUX_PRIVATE_KEY
```

Admin upload API routes exist/are planned around:

```text
app/api/admin/mux/create-upload/route.ts
app/api/admin/mux/upload-status/route.ts
```

Playback should be signed/private for paid lessons.

Never expose video signing private keys client-side.

---

# 32. VIDEO PROGRESS

Progress is based on actual watched time.

Relevant fields include concepts like:

```text
watched_seconds
last_position_seconds
duration_seconds
```

Required behavior:

```text
resume where student stopped
periodic save
save on pause
save when tab becomes hidden
save before leaving
```

Do NOT award progress merely because the student seeks forward.

Completion rule currently targeted around:

```text
>= 90% actual watched
→ 100% complete
```

Avoid old page-open upserts that accidentally reset progress.

---

# 33. HOMEWORK SYSTEM

Homework is lesson-specific.

Existing question types:

```text
MCQ
True/False
Short Answer
Long Answer
Code
File Upload
```

Relevant tables include:

```text
homeworks
homework_questions
homework_question_options
homework_submissions
homework_answers
```

Secure answer key:

```text
private.homework_answer_keys
```

Relevant RPCs already exist or are intended around:

```text
save_homework_builder
get_homework_builder
start_homework_attempt
save_homework_answer
submit_homework_attempt
get_submission_for_grading
grade_homework_submission
get_student_graded_homework
```

---

# 34. HOMEWORK ADMIN

Admin homework flow:

```text
lesson
→ create homework
→ add questions
→ edit/reorder/remove
→ publish
```

All manually graded/answer-key-dependent fields should be validated before publishing.

Homework builder should remain editable until publish.

---

# 35. HOMEWORK FILE UPLOAD

File-upload homework may still be incomplete/placeholder.

Roadmap:

```text
Supabase Storage bucket
→ secure upload
→ submission ownership validation
→ admin download/view
→ grading
```

Storage policies must prevent students from reading other students' uploads.

This needs a security review when implemented.

---

# 36. HOMEWORK GRADING

Admin grading routes include:

```text
/admin/grading
/admin/grading/[submissionId]
```

Admin should see:

```text
student
lesson/homework
question
student answer
correct answer where applicable
score controls
feedback
```

Publishing a grade should trigger a notification.

---

# 37. NOTIFICATIONS

Notifications table exists.

Current/future notification types include:

```text
Homework graded
Quiz graded
Lesson unlocked
Payment/access confirmed
```

Existing student surfaces include:

```text
components/notification-bell.tsx
/notifications
```

Support:

```text
mark read
mark all read
```

Avoid excessive noisy notifications.

---

# 38. QUIZZES

Quizzes are separate from Homework.

Relevant tables:

```text
quizzes
quiz_questions
quiz_question_options
quiz_attempts
quiz_answers
```

Secure answer keys:

```text
private.quiz_answer_keys
```

Question types currently include:

```text
MCQ
True/False
Short Answer
Code
```

---

# 39. QUIZ ADMIN

Routes include:

```text
/admin/quizzes
/admin/quizzes/new
/admin/quizzes/[quizId]/edit
```

Builder supports:

```text
draft
publish
attempt limits
timer
question creation
correct answers
```

---

# 40. QUIZ STUDENT FLOW

Routes include:

```text
/quizzes
/quizzes/[quizId]
/quizzes/[quizId]/attempt/[attemptId]
/quizzes/[quizId]/results/[attemptId]
```

Features:

```text
start attempt
autosave answers
timer
submit
automatic scoring where possible
manual grading where needed
results
```

Review Answers should only appear according to configured attempt rules.

Current rule:

```text
Review Answers becomes available after all allowed attempts are used
```

Server/RPC must enforce this, not just UI.

---

# 41. QUIZ HARDENING TASKS

Future audit:

Expired `in_progress` attempts should not remain resumable indefinitely.

Ensure:

```text
expires_at
```

is enforced server-side.

Also verify timer behavior if client clock is manipulated.

Server/database should remain authoritative.

---

# 42. STUDENT DASHBOARD

Route:

```text
/dashboard
```

Desired sections:

```text
Welcome
Continue learning
Overall progress
Recent/incomplete lesson
Homework status
Quiz status
Notifications
```

Keep it useful but not overloaded.

Student dashboard should lead back naturally into the course.

---

# 43. LESSON PROGRESS

Relevant table:

```text
lesson_progress
```

Progress should eventually combine:

```text
video watching
lesson completion
homework status
```

but avoid overcomplicating the first release.

Video progress is currently the strongest progress signal.

---

# 44. ANALYTICS

Main route:

```text
/admin/analytics
```

Central analytics approach is preferred instead of many disconnected analytics pages.

Individual student accounts and analytics are consolidated under /admin/students.

Current tabs:

```text
Overview
Lessons
Payments & Access
```

Relevant RPCs include:

```text
get_admin_analytics_overview()
get_admin_lesson_analytics(...)
get_admin_student_analytics(...)
get_admin_payment_analytics()
```

No CSV exports.

---

# 45. OVERVIEW ANALYTICS

Useful metrics:

```text
total students
active students
published lessons
lesson access counts
homework submissions
quiz attempts
payments/access
completion/progress
```

Do not add vanity metrics without purpose.

---

# 46. LESSON ANALYTICS

For a selected lesson, useful data:

```text
students with access
students who opened lesson
video progress
completion
homework submitted/not submitted
grades
```

---

# 47. STUDENT ANALYTICS

Student analytics is part of the single Admin Students page at /admin/students.
Search/select by name or mobile, then view account/guardian information, all eight
summary metrics, unlocked lessons, progress, per-lesson homework/quiz performance,
and complete homework/quiz histories with grading links.

Use get_admin_student_analytics(p_student_id) for the selected account.
Do not recreate a separate Analytics Students tab or competing student detail page.

---

# 48. PAYMENT ANALYTICS

Useful filters:

```text
date
status
payment method
lesson
```

Currency:

```text
EGP
```

Avoid CSV export unless explicitly requested later.

---

# 49. DATABASE / SECURITY SCHEMA

Important tables currently include:

```text
profiles
courses
lessons
lesson_content
orders
purchases
homeworks
homework_questions
homework_question_options
homework_submissions
homework_answers
lesson_progress
notifications
quizzes
quiz_questions
quiz_question_options
quiz_attempts
quiz_answers
```

Private schema includes secure data such as:

```text
private.homework_answer_keys
private.quiz_answer_keys
```

---

# 50. CRITICAL SECURITY AUDIT — BEFORE PRODUCTION

There is a known concern around:

```text
private.has_lesson_access(p_lesson_id)
```

Historically it may have allowed something like:

```text
admin
OR published/free
OR purchase
```

This MUST be audited.

Publishing a paid lesson must NOT automatically give every authenticated student access to its private lesson content.

Desired conceptual access rule:

```text
admin
OR lesson is genuinely free
OR valid purchase/access exists
```

`is_published` means visible/available for sale, NOT automatically purchased.

Audit:

```text
lesson_content RLS
lesson_progress RLS
homework RLS
Mux playback token generation
lesson route access
```

Do not declare the platform production-secure until this audit is done.

---

# 51. RLS PRINCIPLES

Students:

```text
read/update own profile where allowed
read own progress
read own submissions
read own quiz attempts
read only content they are authorized to access
```

Admins:

```text
broader access through explicit admin policies/functions
```

Sensitive operations should preferably go through:

```text
security definer RPC
+
private.is_admin()
```

when appropriate.

Never solve permission issues by casually disabling RLS.

---

# 52. SERVICE ROLE PRINCIPLES

Service-role usage is allowed only in trusted server code.

Current examples:

```text
dev password reset
possible maintenance/migration scripts
secure admin API routes
```

Never expose service-role-backed generic endpoints where users can provide arbitrary IDs/actions.

Every server endpoint must independently validate authorization and inputs.

---

# 53. LOADING / NAVIGATION

Reusable loader:

```text
components/techloom-loader.tsx
```

Use route loading states for slower dynamic pages.

Student header components include concepts like:

```text
student-header.tsx
student-nav-links.tsx
```

Desired student navigation:

```text
Home
Programming
Quizzes
My Profile
```

Programming should remain active on lesson routes where reasonable.

---

# 54. ADMIN HEADER

Admin navigation should remain clean on desktop and mobile.

Do not use fragile absolute-position mobile menus.

Use normal responsive layout/overlay patterns.

---

# 55. RESPONSIVE DESIGN

Primary audiences will often use phones.

All major flows must work properly on mobile:

```text
signup
login
onboarding
dashboard
lesson page
video
homework
quiz
profile
notifications
```

Admin is likely desktop-heavy but must remain usable on tablets/mobile.

---

# 56. ERROR HANDLING

User-facing errors should:

```text
be understandable
not expose Supabase internals unnecessarily
not expose hidden Auth email
not expose stack traces
```

Examples:

Bad login:

```text
Incorrect mobile number or password.
```

Duplicate signup:

```text
This mobile number already has a Techloom account.
```

Avoid displaying raw database constraint names.

---

# 57. OBSERVABILITY / LOGGING

During development:

Useful server logs are acceptable.

Before production:

Avoid logging:

```text
passwords
OTP codes
service-role key
Mux private key
sensitive student data
```

Consider adding centralized error monitoring later if needed.

---

# 58. PRODUCTION PHONE AUTH / OTP STRATEGY

Production authentication uses mobile + password for normal login. OTP is
required only for signup and password recovery through the configured Akedly
provider. Onboarding does not request or repeat phone verification.

For production, Techloom should continue using:

```text
mobile + password
```

for normal login.

OTP should NOT be required on every login because that would:

- increase messaging costs
- slow down login
- make the platform dependent on message delivery for every session
- create unnecessary friction for students

Production OTP should primarily be used for:

```text
signup / initial mobile verification
forgot password
future mobile-number change
sensitive account recovery if needed
```

Normal login should remain:

```text
mobile
+
password
→ login
```

with no OTP message sent.

---

## Production OTP Preferred Channel

Preferred primary channel:

```text
WhatsApp OTP
```

Reason:

WhatsApp authentication messages can be significantly cheaper than international SMS delivery to Egypt.

Preferred architecture:

```text
Student
   ↓
Techloom
   ↓
Supabase Auth
   ↓
Supabase generates OTP
   ↓
Custom Send SMS/Auth Hook
   ↓
Server / Supabase Edge Function
   ↓
WhatsApp provider
   ↓
Student receives OTP
```

Supabase should remain responsible for:

```text
OTP generation
OTP verification
authentication state
user/session management
```

Techloom should NOT build a custom OTP generator/verification database unless absolutely necessary.

---

## Provider Strategy

Preferred production approach:

```text
PRIMARY
WhatsApp authentication OTP

FALLBACK
SMS
```

Potential WhatsApp/SMS providers can include:

```text
Bird
CEQUENS
other reliable Egyptian/MENA messaging provider
```

Provider selection should be made close to production launch based on:

```text
actual Egypt pricing
WhatsApp authentication pricing
SMS pricing
delivery reliability in Egypt
WhatsApp template approval requirements
API quality
Supabase integration compatibility
support quality
volume discounts
```

Do not hardcode the architecture around one provider unless necessary.

Use a provider abstraction so the delivery provider can be changed later without rewriting the entire authentication flow.

Conceptually:

```text
sendOtp(phone, code)
```

should be separate from:

```text
Supabase authentication logic
```

---

## Supabase Integration

Preferred production integration:

```text
Supabase Phone Auth
+
Supabase Send SMS/Auth Hook
+
server-side provider integration
```

Possible implementation:

```text
Supabase requests OTP delivery
        ↓
Send SMS/Auth Hook
        ↓
Supabase Edge Function
        ↓
WhatsApp provider API
        ↓
OTP message delivered
```

The provider API secret must remain server-side.

Never expose:

```text
WhatsApp API secret
SMS API secret
provider authentication token
service-role key
```

to the browser.

---

## Signup Flow — Production

Desired production signup:

```text
Student enters mobile
        ↓
normalize Egyptian mobile
        ↓
check whether mobile already exists
        ↓
student chooses password
        ↓
request OTP
        ↓
WhatsApp OTP sent
        ↓
student enters OTP
        ↓
Supabase verifies OTP
        ↓
account becomes verified
        ↓
onboarding
```

Do not allow duplicate mobile numbers.

The mobile remains the primary account identity.

---

## Login Flow — Production

Normal login should NOT send OTP.

Desired flow:

```text
mobile
+
password
        ↓
authenticate
        ↓
read profiles.role
        ↓

admin
→ /admin

student + onboarding incomplete
→ /auth/onboarding

student + onboarding complete
→ /dashboard
```

This keeps messaging cost close to zero for normal daily platform usage.

---

## Forgot Password Flow — Production

Desired production reset flow:

```text
student enters mobile
        ↓
request OTP
        ↓
WhatsApp OTP
        ↓
verify OTP
        ↓
choose new password
        ↓
login
```

Do not use email password reset for normal student accounts.

The real contact email remains secondary account/contact information.

---

## Phone Change — Future

Students should NOT be able to directly edit their account mobile number from `/profile`.

Future controlled mobile-change flow:

```text
current authenticated account
        ↓
request mobile change
        ↓
verify new mobile with OTP
        ↓
server-side account update
```

Potentially require:

```text
current password
or
admin/support approval
```

because the mobile number is the primary account identity.

---

## OTP Cost-Control Measures

Production OTP must include abuse protection.

Implement:

```text
resend cooldown
rate limiting per mobile
rate limiting per IP/device where practical
OTP expiration
maximum verification attempts
maximum resend attempts
CAPTCHA / bot protection where appropriate
logging of suspicious activity
```

Recommended UX:

```text
Send code
↓
60-second resend cooldown
↓
Resend available
```

Do not allow unlimited OTP requests.

---

## WhatsApp Failure / SMS Fallback

Eventually support:

```text
Try WhatsApp OTP
        ↓
delivery unavailable / unsupported
        ↓
offer SMS OTP
```

Do not automatically send both WhatsApp and SMS because that doubles messaging cost.

Fallback should be controlled.

Example UX:

```text
We sent your code on WhatsApp.

Didn't receive it?

Resend on WhatsApp
or
Send by SMS
```

---

## Migration From Development Auth

Current development users may internally use:

```text
phone_201xxxxxxxxx@dev.techloom.local
```

When moving to real phone authentication:

DO NOT simply delete and recreate users.

Preserve existing user IDs wherever possible because they are referenced by:

```text
profiles
purchases
orders
lesson_progress
homework submissions
quiz attempts
notifications
other student data
```

Production migration requires a dedicated migration plan.

Before switching authentication:

```text
1. back up the database
2. audit existing Auth users
3. map every account to profiles.phone
4. preserve UUIDs wherever possible
5. test on staging
6. migrate a small sample first
7. verify purchases/progress/submissions
8. only then migrate production
```

Do not perform this migration automatically as part of another feature.

---

# 59. OTP COST STRATEGY

Techloom should optimize OTP cost by avoiding OTP for normal login.

Expected OTP frequency per student should be low.

Typical student lifecycle:

```text
Signup
→ approximately 1 OTP

Normal daily logins
→ 0 OTPs

Forgot password
→ occasional OTP

Phone change
→ rare OTP
```

Therefore the messaging cost should scale mainly with:

```text
new registrations
+
password recovery
```

rather than:

```text
number of logins
```

Preferred cost strategy:

```text
1. WhatsApp authentication message as primary OTP channel
2. SMS only as fallback
3. OTP only when identity verification is necessary
4. password for normal authentication
5. aggressive resend/rate-limit protection
```

Before production, obtain current pricing from:

```text
Bird
CEQUENS
at least one Egyptian/MENA messaging provider
```

Compare the real cost for Egyptian numbers rather than assuming international SMS providers are cheapest.

Provider pricing can change, so exact message prices should NOT be hardcoded into the architecture documentation.

The implementation should allow changing provider without changing the student authentication UX.

---

# 60. PRODUCTION OTP

```text
Akedly provider configured
signup OTP
password-recovery OTP
mobile + password normal login
no onboarding OTP
rate limiting
resend cooldown
```

The old development-only `1234` reset endpoint has been removed and must not
be reintroduced. Production deployment must provide the Akedly credentials,
Supabase URL, publishable key, and server-only service-role key.

---

# 60. PRODUCTION PAYMENTS — LATER

Payment remains manual for the initial production release. Students receive
InstaPay and WhatsApp instructions, and admins verify the submitted
transaction before granting lesson access.

Automated payment integration can be implemented later:

```text
Paymob or selected provider
server verification
webhook handling
idempotency
failed payment handling
refund states
purchase granting
admin reconciliation
```

Manual access should remain available to admins.

---

# 61. PRODUCTION VIDEO CHECKLIST

Before launch:

```text
signed playback only for protected lessons
no public playback IDs where inappropriate
token expiry
authorized lesson access before token generation
upload processing states
graceful Mux failure UI
```

---

# 62. ACCOUNT MANAGEMENT FUTURE WORK

Possible later features:

```text
change password while logged in
logout all sessions
account deactivation
admin account disable
phone change through support/admin
guardian account/contact enhancements
```

Phone should remain immutable through normal student profile editing.

---

# 63. ADMIN STUDENT ACTIONS — FUTURE

Potential later admin actions:

```text
view student
grant/revoke lesson
reset onboarding if necessary
disable account
help update contact information
review activity
```

Do not allow destructive actions without confirmation.

---

# 64. SEARCH

Admin student search should prioritize:

```text
full name
phone number
```

Phone is the primary account identifier.

Search should handle:

```text
012xxxxxxxxx
+201xxxxxxxxx
```

through normalization where useful.

---

# 65. ACCESSIBILITY

Before production:

Audit:

```text
keyboard navigation
labels
button states
focus states
contrast
screen-reader semantics
form errors
video controls
```

Do not rely only on color to communicate status.

---

# 66. DATA VALIDATION

Validate both client-side and server/database-side.

Examples:

```text
Egyptian phone format
price >= 0
lesson number valid
quiz attempt rules
grade bounds
admin-only operations
email formatting
required onboarding fields
```

Client validation is for UX.

Server/database validation is for security.

---

# 67. DATABASE MIGRATIONS

As the project stabilizes, SQL changes should be stored in reproducible migration files instead of existing only in Supabase SQL Editor history.

Potential structure:

```text
supabase/migrations/
```

Do not blindly rewrite the current database.

First inspect what migrations already exist.

---

# 68. TESTING STRATEGY

Before launch, create coverage for critical user flows.

At minimum manually verify:

```text
new student signup
duplicate mobile
fake OTP
onboarding
student login
admin login through same mobile screen
forgot password
profile editing
phone immutability
lesson access
manual access grant/revoke
video playback
video progress
homework submission
homework grading
notifications
quiz attempt
quiz timer
quiz grading
analytics
student search
admin promotion
```

---

# 69. AUTH TEST MATRIX

Important test scenarios:

```text
new student
existing migrated student
admin
wrong password
unknown mobile
duplicate mobile signup
forgot password
mobile entered as 01...
mobile entered as +20...
mobile entered as 20...
incomplete onboarding
completed onboarding
```

Expected identity should always normalize consistently.

---

# 70. AUTHORIZATION TEST MATRIX

Verify:

```text
student cannot open /admin
student cannot call admin RPCs
student cannot promote themselves
student cannot read other students' data
student cannot open paid lesson content without access
student cannot read answer keys
student cannot read other submissions
admin can access expected admin tools
```

---

# 71. BUILD / DEPLOY WORKFLOW

Before pushing:

```bash
npm run build
```

Then:

```bash
git status
git add .
git commit -m "..."
git push
```

Vercel deploys from GitHub.

Ensure required environment variables exist in Vercel before relying on them.

---

# 72. DEPLOYMENT ENVIRONMENTS

Eventually distinguish:

```text
local development
preview/staging
production
```

Fake OTP/dev hidden-email behavior should never accidentally remain enabled in production once real phone Auth is launched.

Consider a clear environment flag later.

Example concept:

```text
AUTH_MODE=development_fake_phone
```

but only introduce it when useful.

---

# 73. CLEANUP BEFORE LAUNCH

Remove dead code:

```text
old Supabase starter auth components
unused email reset flows
unused onboarding phone OTP flows
legacy phone helpers
unused imports
old debugging logs
temporary migration scripts if no longer required
```

Do not remove migration scripts until existing accounts are safely migrated and deployment is verified.

---

# 74. DOCUMENTATION

Maintain:

```text
README.md
PROJECT_CONTEXT.md
```

README should eventually include:

```text
setup
environment variables
local run
Supabase requirements
Mux requirements
deployment
```

`PROJECT_CONTEXT.md` should hold product/architecture decisions.

---

# 75. ROADMAP ORDER FROM NOW

Follow this order unless the user explicitly changes priorities.

## PHASE 1 — FINISH ACCOUNT FOUNDATION

Status: mostly implemented / needs verification.

Complete:

```text
phone-first login
fake signup OTP
forgot password
account migration
phone uniqueness
phone immutability
role-based redirect
remove old email-auth remnants
```

Verify everything with `npm run build`.

---

## PHASE 2 — ADMIN MANAGEMENT

CURRENT NEXT.

Implement:

```text
/admin/admins
list admins
promote existing account using mobile
secure RPC
Admins navigation link
```

Both student and admin still use the same phone/password login.

Do not create separate admin authentication.

---

## PHASE 3 — ADMIN STUDENTS

Implement:

```text
/admin/students
search by name/mobile
student detail
account info
lesson access
progress
homework
quiz history
```

Do not add CSV export.

---

## PHASE 4 — LESSON MANAGEMENT POLISH

Verify/admin-polish:

```text
lesson creation
lesson editing
pricing
publish state
lesson ordering
curriculum grouping
lesson content
Mux video assignment
```

---

## PHASE 5 — VIDEO COMPLETE

Ensure:

```text
upload works
processing feedback works
signed playback works
paid access enforced
resume works
actual-watch progress works
completion works
```

This is essential before launch.

---

## PHASE 6 — MANUAL ACCESS / PAYMENTS POLISH

Verify:

```text
grant access
revoke access
payment note
payment method
order history
student access updates immediately
```

Real payment integration remains postponed.

---

## PHASE 7 — HOMEWORK COMPLETE

Finish/verify:

```text
builder
question validation
student submission
autosave if appropriate
grading
feedback
results
file upload
notifications
```

File upload still needs special attention if incomplete.

---

## PHASE 8 — QUIZZES COMPLETE

Verify:

```text
builder
publish
attempt limits
timer
autosave
auto-grading
manual grading
result security
answer review rules
expired attempts
```

---

## PHASE 9 — STUDENT EXPERIENCE POLISH

Improve:

```text
dashboard
continue learning
programming page
lesson cards
progress states
homework status
quiz status
notifications
profile
mobile experience
```

Phase 9 progress update:
- The dashboard now includes recent quiz activity alongside homework activity, with
  direct links back to the relevant quiz and explicit empty states.
- Dashboard profile, lesson, progress, homework, notification, and quiz reads now
  surface database failures instead of silently converting them to empty progress.
- The Programming curriculum now surfaces profile, course, lesson, purchase, and
  progress query failures explicitly.
- `/my-learning` now routes students to the unified dashboard instead of rendering a
  placeholder page.
- Notifications now surface profile and notification-query failures explicitly, and
  profile loading no longer hides database failures behind a dashboard redirect.
- Student header source cleanup removes an unused image dependency.
- Student navigation now exposes Home, Programming, Profile, and Quizzes in a
  horizontally scrollable mobile navigation row instead of hiding all primary links
  below the desktop breakpoint.
- Notification read and mark-all actions now show an inline error when their RPC fails,
  while the unread-count query logs failures for diagnostics.
- Profile updates now validate city, guardian name, and Egyptian guardian mobile format
  before calling the RPC, normalize the guardian phone value, expose save messages to
  assistive technology, and use autocomplete hints for mobile-friendly forms.
- Lesson pages now distinguish lesson/profile/access/progress database failures from
  genuine missing records, and student homework cards display configured due dates
  alongside their existing not-started, in-progress, submitted, and graded states.
- Legacy `/lessons` and `/courses` placeholders now route to the unified Programming
  curriculum instead of exposing incomplete pages.
- Video progress save failures now appear inside the lesson player while preserving the
  pending watch delta for a later retry.
- Lesson-content query failures now surface as explicit server errors, while Mux token
  failures render a playback-unavailable state instead of incorrectly presenting the
  lesson as if no video had been configured.
- The root route now enters the authenticated student experience through `/dashboard`
  instead of sending authenticated users back to the login page; unauthenticated access
  continues to be handled by the existing middleware.
- Onboarding now shares Profile's Egyptian guardian-phone normalization and validation,
  validates city and guardian name before saving, adds mobile autocomplete hints, and
  exposes validation errors through an accessible alert.
- Onboarding profile database failures now preserve their structured diagnostics and
  render as real server errors instead of redirecting the student to login.
- The starter `/protected` route now redirects into the dashboard instead of exposing
  the unused template page, and the auth error page provides a direct Return to login
  action for recovery.
- Targeted Phase 9 lint and production build pass locally.

---

## PHASE 10 — ADMIN ANALYTICS POLISH

Verify:

```text
overview
lesson analytics
student analytics
payment/access analytics
filters
empty states
loading states
```

No CSV exports.

---

## PHASE 11 — SECURITY AUDIT

Mandatory before production.

Audit:

```text
private.has_lesson_access
lesson_content RLS
lesson_progress RLS
purchase/access checks
homework RLS
quiz RLS
answer key privacy
storage policies
Mux signing endpoint
admin RPCs
service-role API routes
role escalation
cross-student data access
```

Fix every critical finding before launch.

---

## PHASE 12 — UX / QA

Polish:

```text
loading
errors
empty states
responsive layouts
form validation
navigation
accessibility
browser testing
mobile testing
```

Run complete regression test matrix.

---

## PHASE 13 — PRODUCTION AUTHENTICATION

Signup and password recovery use Akedly OTP. Normal login remains mobile +
password, and onboarding does not perform another phone verification.

Before deployment, configure and verify the Akedly credentials, Supabase
server credentials, rate limits, resend cooldowns, and existing-user
login/recovery behavior in the production environment.

---

## PHASE 14 — REAL PAYMENTS

Only when explicitly requested.

Implement selected provider, likely Paymob or equivalent.

Include:

```text
webhooks
verification
idempotency
refund handling
failed payments
access granting
```

Phase 10 progress update:
- Admin analytics overview and lesson-list query failures now remain visible in the
  analytics page instead of being silently rendered as empty results.
- Analytics diagnostics preserve structured Supabase error fields in server logs,
  while the admin UI receives a readable failure message.
- Lesson analytics now shows an explicit empty state when no published lessons are
  available, and payment analytics distinguishes an empty lesson-sales dataset from
  a failed query.
- Lesson and payment analytics failures now include local Try again actions, allowing
  admins to recover from transient RPC errors without leaving the analytics page or
  losing the selected lesson.
- Overview analytics failures now include a page-refresh recovery action, and lesson
  analytics ignores stale responses when admins switch lessons quickly.
- Lesson and payment analytics RPC responses are now shape-checked before entering
  the UI, so malformed backend payloads produce explicit recovery errors instead of
  causing invalid cards, tables, or client rendering failures.
- Server-loaded overview analytics and published-lesson options are now validated
  before being passed to the client, preventing malformed or incomplete query results
  from appearing as trustworthy analytics.
- Overview numeric values are normalized from either PostgreSQL numbers or numeric
  strings before validation, preserving compatibility with Supabase numeric responses
  without allowing non-finite values into the analytics UI.
- Analytics tabs are now represented in the URL, with the selected lesson preserved
  for the lesson tab; admins can bookmark, refresh, or share a specific analytics
  view without losing context.
- Payment and access filters are also preserved in the URL, so lesson, status, and
  payment-method transaction filters survive navigation, refreshes, and bookmarks.
- Payment analytics now shows the filtered transaction count, active lesson context,
  active-filter count, and a one-click Clear filters action.
- Payment filters from stale or manually edited URLs are now validated against the
  loaded lessons, supported statuses, and available methods, then normalized back to
  an all-values view instead of showing misleading zero results.
- The analytics hardening slice passes targeted ESLint, `git diff --check`, and the
  production build.

Phase 9 public-entry update:
- The root `/` route is now a public student-facing course homepage rather than an
  immediate login redirect.
- Unauthenticated visitors can browse published lesson previews, but lesson cards
  send them to login before any protected lesson content, video, homework, purchase,
  or progress data is exposed.
- Authenticated visitors can open the protected lesson route or continue to their
  dashboard from the homepage; middleware still protects all non-public routes.

Phase 11 security audit:
- A read-only audit found no high-confidence vulnerabilities in the reviewed
  application changes.
- The repository does not contain the baseline schema, RLS policies, or definitions
  for many security-critical RPCs, so ownership, answer-key privacy, Storage policy,
  Mux authorization, admin RPC authorization, and cross-student isolation remain
  deployment-level verification requirements rather than claims of confirmed safety.

Phase 12 UX / QA:
- Shared logout failures now show an inline accessible recovery message instead of
  being console-only.
- Public homepage lesson previews, analytics recovery states, URL filters, tab
  semantics, and student-management regression behavior passed targeted validation.
- Targeted ESLint, `git diff --check`, the student-management regression suite (9/9),
  and production builds pass locally.

Phase 13 status:
- Real OTP migration remains intentionally blocked. The application-side change was
  not applied because the required Supabase Phone Auth/Auth Hook configuration,
  WhatsApp-primary/SMS-fallback provider, rate limiting, and live existing-user
  migration verification are not available in this repository.
- The current mobile + password login and development signup/reset flow remain
  unchanged until that deployment configuration and migration plan are approved.

---

## PHASE 15 — PRODUCTION LAUNCH

Production checklist:

```text
real Auth
real payments if required
Mux secured
RLS audited
environment variables correct
domain
email/contact setup
error monitoring
backup strategy
privacy/legal pages if needed
analytics
full regression test
production build
```

---

# 76. WHAT NOT TO BUILD YET

Unless explicitly requested:

```text
multiple courses UI
complex subscriptions
certificates
student chat
forums
leaderboards
gamification
mobile native app
AI tutor
live classes
CSV exports
advanced financial reporting
```

Finish the core learning platform first.

---

# 77. CURRENT PRIORITY PRINCIPLE

The project should prioritize:

```text
secure essential functionality
>
polished essential functionality
>
nice-to-have features
```

Main launch-critical path:

```text
Auth
→ Admin management
→ Students
→ Lessons
→ Secure access
→ Video
→ Homework
→ Quizzes
→ Progress
→ Analytics
→ Security audit
→ QA
→ production integrations
```

---

# 78. CODEX WORKING MODE

When continuing work, do not attempt the entire roadmap at once.

Work one milestone at a time.

For each milestone:

```text
1. inspect existing implementation
2. describe expected changes briefly
3. implement
4. run build
5. fix build/type errors
6. provide required SQL
7. provide exact test procedure
8. stop and wait for NEXT
```

The user typically says:

```text
NEXT
```

when ready for the next milestone.

---

# 79. IMMEDIATE TASK FOR CODEX

First inspect whether Admin Management already exists.

If it does not:

Implement:

```text
/admin/admins
```

with:

```text
list administrators
mobile input
normalize mobile
promote existing account
secure DB/RPC authorization
admin navigation entry
success/error handling
responsive Techloom design
```

Promotion must:

```text
keep same user UUID
keep same password
keep same mobile
keep same purchases/progress
only change profiles.role → admin
```

Then run:

```bash
npm run build
```

and provide exact manual test instructions.

After that, wait for:

```text
NEXT
```

before beginning Admin Students management.


---

# 80. IMPLEMENTATION CHECKPOINT — 2026-09-26

This checkpoint updates the implementation status described in sections 20, 23, 75,
and 79; the architectural decisions above are unchanged.

Phase 2 — Admin Management:
- Admin listing/promotion code and navigation are implemented.
- SQL: supabase/migrations/202609260001_admin_management.sql.
- Live application of that migration and existing policies remains unverified.
- Setup/tests: docs/admin-management.md.

Phase 3 — Admin Students:
- /admin/students combines student management and individual analytics on one page.
- /admin/students/[studentId] is a compatibility redirect only.
- Includes server-authorized name/mobile search, pagination, account information,
  lesson access/progress, homework, quiz history, and grading/review links.
- Reuses profiles and get_admin_student_analytics(p_student_id); no new SQL.
- Auth architecture, passwords, mobile identity, and access rules are unchanged.
- Tests and manual verification steps: docs/student-management.md.
- Live account/data scenarios still need verification; build/tests are local checks.

On the next NEXT, continue with Phase 4 — Lesson Management Polish.


Admin Management update: confirmed Remove admin action now demotes an existing admin
to student while preserving identity and data. Self-removal and removing the last admin
are blocked in the database. Apply supabase/migrations/202609260002_remove_admin_access.sql
after the original Admin Management migration. Live application remains unverified.


Student consolidation update: the single /admin/students page combines paginated
search/account details with all Student Analytics metrics and history. The duplicate
Analytics Students tab/component and redundant student-directory query were removed.
Existing detail URLs redirect to the same page. No SQL/auth/access changes.

Phase 4 — Lesson Management Polish update:
- Admin lesson creation/editing now manages curriculum code, unit number, and unit title.
- Admin lesson lists are ordered by unit and lesson number and show curriculum grouping.
- Existing pricing, publish state, lesson content, homework, and Mux video controls remain
  available in the same lesson-management flow.
- The targeted lesson lint pass and production build pass locally.

Phase 5 — Video Complete update:
- Student lesson routes now hide unpublished lessons from non-admin users, even when a
  draft slug is known.
- The programming curriculum now reads stored video progress and shows in-progress,
  completed, and continue/review states on lesson cards.
- Existing Mux direct upload, processing polling, signed playback tokens, paid-access
  checks, resume position, actual-watch accumulation, and completion RPC flow remain wired.
- Targeted video lint and production build pass locally.

Phase 6 — Manual Access / Payments Polish update:
- Existing manual grant/revoke access flow supports individual lesson access, payment
  method, amount, payment notes, and manual-access history.
- Access-page database read failures now render an explicit error instead of appearing as
  empty records.
- Grant validation rejects non-finite amounts and non-complimentary zero-value payments.
- Duplicate grants and grant/revoke RPC failures now surface clearer user-facing errors
  while retaining detailed browser diagnostics.
- Lesson selection is ordered by curriculum unit and lesson number.
- Targeted access lint and production build pass locally.
Phase 7 — Homework Complete progress update:
- Student submission now blocks locally when a required question is unanswered, before
  creating or submitting an attempt.
- File-upload questions remain explicitly unsupported; published homework can no longer
  contain them, while drafts may still be used for future implementation work.
- Grading now rejects non-finite or out-of-range manual scores and refuses to publish a
  submission that is no longer in the submitted state.
- Student homework loading now surfaces database/RPC failures instead of silently showing
  an empty question set, missing choices, or incomplete saved answers.
- Final submission now stops if any written answer fails to save, preventing a submitted
  attempt from being missing the latest text or code response.
- Student submission now validates attempt IDs and final RPC response shapes and ignores
  duplicate submit clicks while a submission is already being processed.
- Grading now creates a duplicate-safe student notification linking to the graded
  homework result after a successful grade publication; notification failures are
  surfaced without hiding the published grade.
- The student dashboard now surfaces homework submission, homework, and related lesson
  query failures instead of silently hiding recent homework activity.
- Homework builder saves now reject non-finite, non-positive question points and invalid
  positive total scores while still allowing an empty draft to be saved.
- Homework builder saves now validate malformed due dates before converting them to
  database timestamps; point validation applies to drafts as well as published work.
- Admin homework-management and edit pages now surface lesson/homework query failures
  instead of rendering an empty assignment list or treating a database outage as
  "no homework."
- The admin grading queue now fails explicitly when submissions or their student,
  homework, lesson, or quiz records cannot be loaded, preventing incomplete grading
  rows from appearing as valid work.
- Individual grading pages now distinguish a missing submission from an RPC,
  authorization, or database failure instead of converting every failure to a 404.
- Targeted homework lint, diff checks, and production build pass locally.
- Phase 7 is complete for the current development architecture. File-upload questions
  remain intentionally deferred until Supabase Storage upload, ownership validation, and
  admin download/view flows are designed and implemented.
- Notification delivery has been implemented in
  supabase/migrations/202609290004_homework_grade_notifications.sql and verified by the
  user in the live application.
The next roadmap milestone is Phase 8 — Quizzes Complete.

Phase 8 — Quizzes Complete progress update:
- Quiz answer autosave failures are now treated as submission-blocking failures; the
  student receives an explicit error instead of submitting with potentially stale
  written/code answers.
- Quiz submission now validates the RPC response shape before treating the attempt as
  submitted.
- Quiz builder validation now rejects invalid time limits, maximum-attempt values,
  passing percentages, non-finite or non-positive question points, malformed MCQ
  correctness, and missing True/False correctness.
- Quiz result access now respects `show_results_immediately` for ungraded attempts, and
  hidden correct answers no longer reveal correctness through MCQ styling.
- Quiz attempt loading now distinguishes RPC/database failures from missing attempts,
  validates the returned attempt/question payload, and still rejects attempts belonging
  to a different quiz.
- Quiz grading pages now surface RPC/database failures instead of converting them to
  404 responses, validate grading payloads, and reject invalid automatic scores before
  publishing manual grades.
- Quiz timeout handling now submits once when the timer reaches zero, clearly tells the
  student that time expired, and continues with the last successfully saved answers if a
  final text/code autosave fails during automatic submission. Manual submission still
  blocks when answer persistence fails.
- The student quiz landing page now surfaces published-quiz and attempt-query failures
  explicitly and validates the attempt response before calculating remaining attempts,
  preventing database failures from appearing as an empty quiz history.
- Student and admin quiz list pages now surface profile/query failures instead of
  rendering incomplete empty states.
- Quiz result loading now distinguishes RPC/database failures from missing results and
  validates the result payload before rendering.
- Expired in-progress attempts no longer create a client-side "Continue Quiz" loop; the
  landing page shows that finalization is pending and offers a refresh action.
- Phase 8 is complete for the current repository architecture: builder validation,
  publishing, attempt UI, timer behavior, autosave, automatic grading surfaces, manual
  grading validation, result security presentation, answer review rules, and timeout
  handling have been audited and hardened.
- The server-side Supabase RPC implementations for attempt limits, ownership,
  `expires_at` enforcement, and result authorization are not present in the checked-in
  migrations, so their live enforcement remains an operational verification item rather
  than a locally testable code path.
- Targeted quiz lint and production build pass locally; the existing timer effect
  dependency warning remains.
