# Engineering case study

## Connecting course purchase to classroom access

WeHub gives small course publishers one place to manage content and gives learners a catalog, enrollment, a classroom and course progress. The technically important boundary is moving a learner into the classroom only after the application recognizes an enrollment.

### Components and data

```mermaid
flowchart LR
    Browser[Catalog and classroom] --> Next[Next.js on Vercel]
    Next --> Clerk[Clerk sessions and identity]
    Next --> Sanity[(Sanity Content Lake)]
    Editor[Sanity Studio and project permissions] --> Sanity
    Next --> Checkout[Stripe Sandbox Checkout]
    Checkout -->|Signed event| Webhook[Next.js webhook]
    Webhook --> Sanity
```

Sanity models course → module → lesson references, categories and instructor profiles, plus students, enrollments and lesson completions. Lessons support Portable Text, video URLs and Loom embeds. Clerk supplies learner identity. Classroom routes verify enrollment on the server. Lesson-completion actions verify enrollment again and check that the lesson belongs to the requested course. Lesson progress is derived from completed IDs against the current syllabus.

Sanity Studio is the publishing surface and uses Sanity project permissions. The landing page's Admin mode is an interactive preview. An instructor document is profile metadata. The reviewed implementation supplies no separate instructor account dashboard, app-level admin role system or graded quiz pipeline. Lesson exercises are content. My Courses supplies per-learner progress. A separate analytics product is not implemented.

### Enrollment, consistency and failure modes

```mermaid
sequenceDiagram
    participant L as Learner
    participant A as Next.js server action
    participant S as Sanity
    participant P as Stripe Sandbox
    participant W as Webhook route
    L->>A: Request course enrollment
    A->>S: Resolve published course, price and learner
    alt Free course
        A->>S: Create enrollment once
    else Paid course
        A->>P: Create Checkout Session
        P-->>L: Redirect to Checkout
        P->>W: Deliver payment event
        W->>W: Verify signature and paid status
        W->>S: Create enrollment once by session ID
    end
    L->>A: Open classroom
    A->>S: Check enrollment
```

Free enrollment is keyed by learner and course. Paid enrollment uses the Checkout Session ID. Sanity `createIfNotExists` makes repeat deliveries converge, and an older payment-ID lookup covers records created before deterministic IDs. The success redirect is presentation. It leaves authorization to the persisted enrollment check. Duplicate delivery of the same payment is handled, while two distinct payments are separate sessions and warrant a separate product policy.

One Next.js application hosts the browser pages, checkout action, webhook route and Studio shell. A separate enrollment backend would improve independent scaling and ownership at higher traffic, while requiring another service and credentials. Sanity supports editorial workflows and avoids building a CMS from scratch. Transactional reporting, complex grading and cross-tenant administration would need additional data design.

### Frontend performance and verification

The catalog and preview have separate Suspense boundaries, classroom notes render on the server, and the video player initializes after Play. The published Dec 5 Lighthouse lab compared three cold signed-out mobile homepage runs per version with Lighthouse 13.7. Median Performance moved from 76 to 100 and median LCP from 3.32 s to 1.48 s. This was a homepage result. Player deferral is a separate implementation detail.

Static checks and focused tests cover price normalization, learning progress and the Sandbox checkout URL adapter. The live public catalog and student preview were reviewed in Chrome. A prior screenshot shows Stripe Sandbox Checkout. End-to-end verification requires a dedicated Sandbox learner and separate checks for payment, webhook delivery and the resulting classroom access.

### Trust boundaries and next work

The Stripe integration verifies signatures on the raw request body and returns sanitized failures. The app's admin token stays server-side. Sanity Live passes its configured token to the browser, so it needs a deliberately scoped reader credential and a separate writer token. Keep demonstration payments in Sandbox.

The December 9 production dependency audit counted 262 advisories before the overrides and 254 after. High severity fell from 100 to 97, and critical severity fell from five to three. The targeted overrides replaced two affected transitive versions without changing Sanity's major version. The remaining findings require an upgrade of the Sanity toolchain and verification of Studio, content delivery and Sandbox fulfillment. [form-data advisory](https://github.com/advisories/GHSA-fjxv-7rqg-78g4) · [tar advisory](https://github.com/advisories/GHSA-23hp-3jrh-7fpw)
