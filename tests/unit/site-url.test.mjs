import { test } from "node:test";
import assert from "node:assert/strict";
import { siteUrl } from "../../lib/site-url.js";

test("uses the configured address without its trailing slash", () => {
  assert.equal(siteUrl({ SITE_URL: "https://dni.example/", PLAUSIBLE_DOMAIN: "dni.example" }), "https://dni.example");
});

test("falls back to localhost for a local build", () => {
  assert.equal(siteUrl({}), "http://localhost:8080");
  assert.equal(siteUrl({ SITE_URL: "", PLAUSIBLE_DOMAIN: "" }), "http://localhost:8080");
  assert.equal(siteUrl({ SITE_URL: "http://localhost:9000" }), "http://localhost:9000");
});

test("rejects a local address in a production build", () => {
  for (const SITE_URL of [
    undefined,
    "",
    "http://localhost:8080",
    "https://localhost:8080",
    "http://LOCALHOST",
    "http://dni.localhost",
    "http://127.0.0.1:8080",
    "http://0.0.0.0:8080",
    "http://[::1]:8080",
  ]) {
    assert.throws(() => siteUrl({ SITE_URL, PLAUSIBLE_DOMAIN: "dni.example" }), /SITE_URL.*local/, String(SITE_URL));
  }
});

test("rejects a local https address even without analytics", () => {
  assert.throws(() => siteUrl({ SITE_URL: "https://localhost:8080" }), /SITE_URL.*local/);
});

test("rejects an address that is not a full http or https URL", () => {
  for (const SITE_URL of ["dni.example", "localhost:8080", "ftp://dni.example"]) {
    assert.throws(() => siteUrl({ SITE_URL }), /SITE_URL.*http/, SITE_URL);
  }
});
