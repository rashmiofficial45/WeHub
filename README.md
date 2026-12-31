# WeHub

**Publish a course and give learners one place to continue it.**

WeHub is a full-stack learning management project for small course publishers and learners. It connects a searchable course catalog to enrollment, a private classroom and saved lesson progress. Course publishing is handled by Sanity Studio. The public payment demo uses Stripe Sandbox.

![Next.js and TypeScript](https://img.shields.io/badge/Next.js-TypeScript-176B87?style=flat-square) ![Sanity and Stripe Sandbox](https://img.shields.io/badge/Sanity-Stripe%20Sandbox-B25537?style=flat-square)

[Live catalog](https://wehub.rashmiranjanparija.in/#courses) · [Try a sample lesson](https://wehub.rashmiranjanparija.in/#course-preview) · [Engineering case study](docs/ENGINEERING.md)

![WeHub homepage with its course catalog and sample lesson entry points](docs/screenshots/homepage.webp)

**Highlights**

- Median mobile homepage LCP fell from **3.32 s to 1.48 s** and Lighthouse Performance rose from **76 to 100** ([lab method](#measured-homepage-change)).
- A repeated Stripe Sandbox payment event resolves to the same enrollment record, so it cannot grant access twice.
- The catalog, sample lesson and Admin preview work without an account.

## What it does

| Workflow | How it works |
| --- | --- |
| Find a course | Topic filters, search and public course details with a syllabus. |
| Enroll | A Clerk session identifies the learner. The server reads the published price and grants free enrollment or starts Stripe Sandbox Checkout. |
| Unlock paid access | A signed paid Checkout event records enrollment. Repeat delivery of the same session resolves to a deterministic Sanity document. |
| Learn and resume | The classroom checks enrollment. It renders lesson notes, starts video on demand, saves completion and links to the next unfinished lesson from My Courses. |
| Publish content | Sanity Studio manages courses, instructors, modules and lessons under Sanity project permissions. The public Admin preview demonstrates editing with sample data. |

The implementation includes learner progress and content authoring. Instructor records describe published courses. An app-managed instructor role hierarchy, graded assessment workflow and analytics dashboard remain outside the current implementation.

```mermaid
flowchart LR
    Learner[Next.js and React] --> Clerk[Clerk sessions]
    Learner --> Content[(Sanity Content Lake)]
    Studio[Sanity Studio publisher] --> Content
    Learner --> Stripe[Stripe Sandbox Checkout]
    Stripe -->|Signed webhook| Next[Next.js route handler]
    Next --> Content
```

**Stack** · Next.js App Router and Vercel, React, TypeScript and Tailwind CSS, Sanity with GROQ and Portable Text, Clerk, and Stripe. The API uses server actions and a small set of Next.js route handlers. See the [data and payment flows](docs/ENGINEERING.md).

## Screenshots and demo

| Public course details | Sample classroom preview |
| --- | --- |
| ![Course detail with syllabus](docs/screenshots/course.webp) | ![Sample classroom with notes and progress](docs/screenshots/lesson-preview.webp) |

The [mobile classroom preview](docs/screenshots/mobile-lesson-preview.png) was captured in Chrome. The [author preview](docs/screenshots/admin-preview.webp) uses local sample data. The [Sandbox Checkout screenshot](docs/screenshots/checkout.webp) records the checkout screen. For a payment demo, use an authorized Sandbox course and follow [Stripe's test card guide](https://docs.stripe.com/testing#cards). Check payment, webhook delivery and classroom access separately.

### Measured homepage change

A December 5 Lighthouse 13.7 lab audit used three cold signed-out mobile homepage runs per version. Median LCP fell from **3.32 s to 1.48 s**, and median Performance rose from **76 to 100**. These are homepage lab measurements.

## Run locally

Use Node 22, the project's pinned pnpm version, a Clerk development instance and a Sanity dataset with published course content.

```sh
git clone https://github.com/rashmiofficial45/WeHub.git
cd WeHub
npx --yes pnpm@10.5.2 install --frozen-lockfile
cp .env.example .env.local
```

Fill `.env.local` with development or Sandbox values, then run `npx --yes pnpm@10.5.2 dev`. Keep the Sanity writer token on the server and give the Live reader token only the intended document access. If Studio cannot connect, check the dataset, project membership and localhost CORS settings. For paid enrollment, route Stripe Sandbox webhook events to `/api/stripe/webhook` and supply that listener's signing secret. [Environment template](.env.example)

```sh
npx --yes pnpm@10.5.2 lint
npx --yes pnpm@10.5.2 typecheck
npx --yes pnpm@10.5.2 test
npx --yes pnpm@10.5.2 build
```

The development server opens at [localhost:3000](http://localhost:3000) and Studio is at [localhost:3000/studio](http://localhost:3000/studio). Authenticated demo runs require configured service accounts. CI checks installation, lint, types, focused tests and a compile-only production build with placeholder values. See the [case study](docs/ENGINEERING.md) for security audit limits.

## Deployment and recovery

Vercel hosts the Next.js application and webhook. Sanity stores content, enrollments and progress. Configure each environment with its own Clerk, Sanity and Stripe values. Set the matching origins, Sandbox webhook URL and signing secret when preparing an isolated demo. After a release, check catalog and Studio reads, then verify a Sandbox payment, webhook and classroom access separately.

Before a schema migration, export the intended Sanity dataset and its assets and test the import in an isolated dataset. Keep exports outside Git. For an app regression, select the previous eligible, schema-compatible Vercel deployment and recheck the active settings and webhook. Dataset recovery is a separate operation. Neither recovery path is covered by the checks in this repository. [Sanity dataset export](https://www.sanity.io/docs/content-lake/exporting-data) · [Vercel rollback](https://vercel.com/docs/instant-rollback)

## Project structure

```text
src/app/       Catalog, classroom, Studio and webhook routes
src/sanity/    Content schemas and data queries
src/lib/       Learner identity, pricing and progress helpers
action/        Server-side enrollment and checkout
tests/         Focused workflow tests
docs/          Case study and screenshots
```

## How it was built

I used AI assistance for some of the drafting, coding and review on WeHub. The source and Git history are the record of that work, and the lab numbers above apply only to the workload they describe.

[Security reporting](SECURITY.md) · [Rashmi Ranjan Parija](https://github.com/rashmiofficial45)
