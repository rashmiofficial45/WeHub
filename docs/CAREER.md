# WeHub demo and interview guide

**Résumé title** · WeHub, Full-Stack Learning Management Platform

**One line** · Connects a published course catalog to enrollment, a private classroom and persistent progress.

**Stack** · Next.js, React, TypeScript, Tailwind CSS, Sanity, Clerk, Stripe Sandbox and Vercel.

## Résumé bullets

- Built a course platform with published content in Sanity Studio, Clerk-backed enrollment gates and a classroom that saves lesson completion.
- Implemented signed Stripe Sandbox fulfillment with deterministic enrollment IDs so repeated delivery of a Checkout Session converges on one record.
- Streamed catalog sections, rendered lesson notes on the server and deferred video player initialization. A signed-out mobile homepage audit measured median LCP of 1.48 s, down from 3.32 s across three cold runs per version.
- Added local tests for price boundaries, syllabus-order progress and Sandbox URL handling, backed by static checks in CI.

## 60–90 second demonstration script

- **0–15 s** · Open the public catalog, filter by topic and open a course with a syllabus.
- **15–35 s** · Open the sample classroom, show notes and video, then mark a lesson complete. Label the public Student and Admin tabs as previews.
- **35–60 s** · In an approved Sandbox account, open paid checkout and explain the signed webhook and idempotent record. Verify delivery and course access when a Sandbox purchase is actually performed.
- **60–80 s** · Show the deployment diagram and measured homepage LCP, then explain how server-side course access and authoring permissions differ.

The public catalog and sample lesson work before sign-in. Use an authorized learner and dedicated Sandbox payment configuration for protected workflows. The checkout screenshot verifies presentation. Claim successful payment and fulfillment only after observing both.

## Interview questions

| Question | Answer |
| --- | --- |
| What makes this an LMS? | It combines publishing, enrollment, course access, classroom content, saved lesson completion and next-lesson navigation. |
| How is content stored? | Sanity documents connect courses, modules, lessons, categories and instructor profiles through references. Portable Text stores structured notes and exercises. |
| How is authentication enforced? | Clerk supplies the session and learner ID. Course routes and lesson mutations verify the learner's enrollment on the server. |
| What are the creator and admin roles? | Authoring uses Sanity project permissions; the public Admin tab is a preview. Instructor records describe coursework. An application-wide instructor RBAC system is outside this implementation. |
| When is a paid course unlocked? | A webhook verifies Stripe's raw-body signature and paid state, then writes an enrollment with the learner and course IDs. The redirect alone grants no access. |
| How do duplicates behave? | Retried paid events converge by session ID. Free enrollment IDs use learner and course. Separate paid sessions remain separate. |
| How is progress computed? | Current syllabus lessons are compared with saved completion IDs. The first unfinished lesson controls the resume link. |
| What improved page performance? | The landing page streams independent sections. Classroom notes render on the server, and playback code starts on demand. The measured LCP result is for the homepage. |
| How is Stripe isolated for demos? | Use Sandbox credentials and webhook signing settings. Test payment, webhook delivery and enrollment separately. |
| What is the biggest next step? | Upgrade and retest the Sanity dependency tree, then add an isolated end-to-end enrollment test and an explicit policy for repeated purchases. |

[Engineering case study](ENGINEERING.md) · [Demo screenshots](screenshots/)

## Ownership note

Use these bullets only for work you can explain and support with the source and Git history. Identify design choices you made, implementation you owned, and tests you personally reviewed. Describe AI-assisted drafting, coding or review where it materially contributed. Lab numbers apply to the linked workloads.
