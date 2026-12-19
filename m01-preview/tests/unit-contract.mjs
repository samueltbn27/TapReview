import test from "node:test";
import assert from "node:assert/strict";
import { businessLogoUrl, feedbackPayload, googleReviewLink } from "../lib/customer/contract.ts";
import { authDestination, merchantDestination } from "../lib/subscription/selection.ts";

test("public external links accept HTTPS and validate the Google Review destination", () => {
  const review = "https://search.google.com/local/writereview?placeid=sample";
  assert.equal(googleReviewLink(review), review);
  assert.equal(googleReviewLink("https://g.page/example/review"), "https://g.page/example/review");
  assert.equal(googleReviewLink("https://www.google.com/"), undefined);
  assert.equal(businessLogoUrl("http://example.com/logo.png"), undefined);
  assert.equal(businessLogoUrl("https://example.com/logo.png"), "https://example.com/logo.png");
});

test("feedback rejects values outside the rating and comment contract", () => {
  const value = { accessToken: "test", submissionKey: "11111111-1111-4111-8111-111111111111",
    overallRating: 3, aspectRatings: [], menuRatings: [], comment: "  masukan  " };
  assert.equal(feedbackPayload.parse(value).comment, "masukan");
  assert.equal(feedbackPayload.safeParse({ ...value, overallRating: 6 }).success, false);
  assert.equal(feedbackPayload.safeParse({ ...value, comment: "a".repeat(1001) }).success, false);
  assert.equal(feedbackPayload.safeParse({ ...value, businessId: "untrusted" }).success, false);
});

test("merchant sign-in accepts paid plan selection and defaults to the dashboard", () => {
  assert.equal(merchantDestination("business"), "/subscription/checkout?plan=business");
  assert.equal(merchantDestination("free"), "/dashboard");
  assert.equal(merchantDestination("unknown"), "/dashboard");
  assert.equal(authDestination("/register", "pro"), "/register?plan=pro");
});
