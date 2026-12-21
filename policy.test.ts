import test from "node:test";
import assert from "node:assert/strict";
import { assertTargetDomain, findOtp } from "./policy";
const base = { allowedSenders: ["no-reply@example.com"], allowedDomains: ["example.com"], allowedTargetDomains: ["example.com"], subjectPattern: "verification", maxAgeMinutes: 10, codePattern: "\\b([0-9]{6})\\b", targetDomain: "example.com" };
test("filters sender, subject, age and code", () => { const result = findOtp([{ id: "1", sender: "no-reply@example.com", subject: "Verification code", receivedAt: new Date(), body: "Your code is 123456" }], base); assert.equal(result.code, "123456"); });
test("rejects foreign domain", () => assert.throws(() => assertTargetDomain("https://evil.example.net/login", "example.com"), /another domain/));
test("rejects expired mail", () => assert.throws(() => findOtp([{ id: "1", sender: "no-reply@example.com", subject: "Verification", receivedAt: new Date(Date.now() - 11 * 60_000), body: "123456" }], base)));
import test from "node:test";
import assert from "node:assert/strict";
import { bridgeOtp } from "./bridge";
const policy = { allowedSenders: ["no-reply@example.com"], allowedDomains: ["example.com"], allowedTargetDomains: ["example.com"], subjectPattern: "verification", maxAgeMinutes: 10, codePattern: "\\b([0-9]{6})\\b", targetDomain: "example.com" };
test("dry-run clears mail body and never returns OTP", async () => { const mail = { id: "1", sender: "no-reply@example.com", subject: "Verification", receivedAt: new Date(), body: "123456" }; const mcp = { searchUnreadOrRecent: async () => [mail], revokeOAuth: async () => {} }; const result = await bridgeOtp(null as never, mcp, "gmail", policy, "https://example.com/login", true, false); assert.equal(result.dryRun, true); assert.equal(mail.body, ""); assert.equal("code" in result, false); });
import test from "node:test";
import assert from "node:assert/strict";
import { createPkce } from "./oauth";
test("PKCE uses S256 and high entropy verifier", () => { const p = createPkce(); assert.equal(p.method, "S256"); assert.ok(p.verifier.length >= 43); assert.notEqual(p.verifier, createPkce().verifier); assert.match(p.challenge, /^[A-Za-z0-9_-]+$/); });

test("rejects target outside target allowlist", () => assert.throws(() => findOtp([{ id: "1", sender: "no-reply@example.com", subject: "Verification", receivedAt: new Date(), body: "123456" }], { ...base, targetDomain: "evil.example.net" }), /target allowlist/));
