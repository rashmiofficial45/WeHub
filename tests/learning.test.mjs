import assert from "node:assert/strict";
import test from "node:test";
import { formatCoursePrice, getCoursePriceInCents } from "../src/lib/course-price.ts";
import { getCourseLearningProgress } from "../src/lib/courseProgress.ts";
import { getStripeCheckoutUrl } from "../src/lib/stripe-checkout-url.ts";

test("published prices convert to integer cents and separate free enrollment", () => {
  assert.equal(getCoursePriceInCents(0), 0);
  assert.equal(getCoursePriceInCents(12.34), 1234);
  assert.equal(formatCoursePrice(0), "Free");
  assert.equal(formatCoursePrice(1234), "$12.34");
});

test("missing, negative, non-finite and non-payable fractional prices are rejected", () => {
  for (const price of [undefined, null, -1, Number.NaN, Infinity, 0.001]) {
    assert.equal(getCoursePriceInCents(price), null);
  }
});

test("progress counts current lessons once per completion ID and resumes in syllabus order", () => {
  const modules = [{ lessons: [{ _id: "first" }, null, { _id: "second" }] }, null, { lessons: [{ _id: "third" }] }];
  assert.deepEqual(getCourseLearningProgress(modules, ["first", "first", "retired", "third"]), {
    courseProgress: 67, nextLessonId: "second",
  });
  assert.deepEqual(getCourseLearningProgress(modules, ["first", "second", "third"]), {
    courseProgress: 100, nextLessonId: undefined,
  });
  assert.deepEqual(getCourseLearningProgress([], ["retired"]), {
    courseProgress: 0, nextLessonId: undefined,
  });
});

test("the Sandbox presentation adapter keeps the Stripe session and signed fragment", () => {
  const id = "cs_test_example_session";
  assert.equal(getStripeCheckoutUrl({
    id, livemode: false, url: `https://checkout.stripe.com/g/pay/${id}#fragment`,
  }), `https://checkout.stripe.com/c/pay/${id}#fragment`);
});

test("live and unavailable Checkout URLs pass through unchanged", () => {
  const url = "https://checkout.stripe.com/g/pay/cs_live_example_session";
  assert.equal(getStripeCheckoutUrl({ id: "cs_live_example_session", livemode: true, url }), url);
  assert.equal(getStripeCheckoutUrl({ id: "cs_test_example_session", livemode: false, url: null }), null);
});
