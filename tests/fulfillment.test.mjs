import assert from "node:assert/strict";
import { register } from "node:module";
import { beforeEach, test } from "node:test";
import {
  course,
  enrollments,
  learner,
  otherLearner,
  sessionRequests,
  setSignedInAs,
} from "./fixtures/fulfillment-services.mjs";

const signingSecret = "whsec_synthetic_fixture";
process.env.STRIPE_WEBHOOK_SECRET = signingSecret;
process.env.STRIPE_SECRET_KEY = "sk_test_synthetic_fixture";
process.env.CLERK_SECRET_KEY = "sk_test_synthetic_fixture";
process.env.NEXT_PUBLIC_BASE_URL = "http://localhost:3000";
register(new URL("./fixtures/fulfillment-loader.mjs", import.meta.url));

const { default: stripe } = await import("../src/lib/stripe.ts");
const { default: createCheckout } = await import("../action/createStripeCheckout.ts");
const { POST: receiveWebhook } = await import("../src/app/api/stripe/webhook/route.ts");
const { checkCourseAccess } = await import("../src/lib/auth.ts");

stripe.checkout.sessions.create = async (params) => {
  sessionRequests.push(params);
  return {
    id: "cs_test_synthetic_session",
    livemode: false,
    url: "https://checkout.stripe.com/g/pay/cs_test_synthetic_session#synthetic",
  };
};

function deliver(type, fields = {}, secret = signingSecret) {
  const payload = JSON.stringify({
    id: "evt_synthetic",
    type,
    data: {
      object: {
        id: "cs_test_synthetic_session",
        payment_status: "paid",
        metadata: { courseId: course._id, userId: learner },
        amount_total: 1234,
        ...fields,
      },
    },
  });
  const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
  return receiveWebhook(new Request("http://localhost:3000/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  }));
}

beforeEach(() => {
  setSignedInAs(learner);
  enrollments.clear();
  sessionRequests.length = 0;
});

test("checkout takes price, identity and return paths from server-side sources", async () => {
  assert.match((await createCheckout(course._id)).url, /cs_test_synthetic_session/);
  assert.equal(sessionRequests.length, 1);
  const [session] = sessionRequests;
  assert.equal(session.line_items[0].price_data.unit_amount, 1234);
  assert.deepEqual(session.metadata, { courseId: course._id, userId: learner });
  assert.equal(session.cancel_url, "http://localhost:3000/courses/synthetic-course?canceled=true");
  assert.equal(enrollments.size, 0);
  assert.equal((await checkCourseAccess(learner, course._id)).isAuthorized, false);
});

test("signed-out checkout and course access are rejected before payment", async () => {
  setSignedInAs(null);
  await assert.rejects(createCheckout(course._id), /Sign in/);
  assert.equal(sessionRequests.length, 0);
  assert.equal((await checkCourseAccess(null, course._id)).isAuthorized, false);
});

test("invalid and missing webhook signatures cannot grant access", async () => {
  const missing = await receiveWebhook(new Request("http://localhost:3000/api/stripe/webhook", {
    method: "POST",
    body: "{}",
  }));
  assert.equal(missing.status, 400);
  assert.equal((await deliver("checkout.session.completed", {}, "different-fixture-key")).status, 400);
  assert.equal(enrollments.size, 0);
});

test("failed, expired and unpaid sessions leave the course locked", async () => {
  assert.equal((await deliver("checkout.session.async_payment_failed")).status, 200);
  assert.equal((await deliver("checkout.session.expired")).status, 200);
  assert.equal((await deliver("checkout.session.completed", { payment_status: "unpaid" })).status, 200);
  assert.equal(enrollments.size, 0);
  assert.equal((await checkCourseAccess(learner, course._id)).isAuthorized, false);
});

test("a paid event grants course access once across duplicate and asynchronous deliveries", async () => {
  const results = await Promise.all([
    deliver("checkout.session.completed"),
    deliver("checkout.session.completed"),
    deliver("checkout.session.async_payment_succeeded"),
  ]);
  assert.deepEqual(results.map(({ status }) => status), [200, 200, 200]);
  assert.equal(enrollments.size, 1);
  const [enrollment] = enrollments.values();
  assert.equal(enrollment.paymentId, "cs_test_synthetic_session");
  assert.equal(enrollment.amount, 12.34);
  assert.deepEqual(await checkCourseAccess(learner, course._id), { isAuthorized: true, studentId: "student-learner" });
  assert.equal((await checkCourseAccess(otherLearner, course._id)).isAuthorized, false);
  assert.equal((await checkCourseAccess(learner, "different-course")).isAuthorized, false);
});

test("signed paid events with incomplete enrollment data cannot grant access", async () => {
  assert.equal((await deliver("checkout.session.completed", { metadata: {} })).status, 404);
  assert.equal((await deliver("checkout.session.completed", { amount_total: null })).status, 400);
  assert.equal((await deliver("checkout.session.completed", {
    metadata: { courseId: course._id, userId: "unknown" },
  })).status, 400);
  assert.equal(enrollments.size, 0);
});
