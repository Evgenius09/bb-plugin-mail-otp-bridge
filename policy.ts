import { z } from "zod";

export const mailSchema = z.object({
  id: z.string(), sender: z.string().email(), subject: z.string(), receivedAt: z.coerce.date(),
  body: z.string(),
});
export type Mail = z.infer<typeof mailSchema>;
export type Policy = { allowedSenders: string[]; allowedDomains: string[]; allowedTargetDomains: string[]; subjectPattern: string; maxAgeMinutes: number; codePattern: string; targetDomain: string };
export type Match = { mailId: string; senderDomain: string; siteDomain: string; code: string };

function domainOf(address: string): string {
  const at = address.trim().toLowerCase().lastIndexOf("@");
  return at > 0 ? address.trim().toLowerCase().slice(at + 1) : "";
}
function sameOrSubdomain(host: string, allowed: string): boolean {
  return host === allowed || host.endsWith(`.${allowed}`);
}
export function extractOtp(body: string, pattern: RegExp): string | null {
  const match = body.match(pattern);
  return match?.[1] ?? match?.[0] ?? null;
}
export function findOtp(mails: readonly Mail[], policy: Policy, now = new Date()): Match {
  const subject = new RegExp(policy.subjectPattern, "i");
  const codePattern = new RegExp(policy.codePattern);
  const senderSet = new Set(policy.allowedSenders.map((x) => x.toLowerCase()));
  const domains = policy.allowedDomains.map((x) => x.toLowerCase().replace(/^@/, ""));
  const candidates = mails
    .filter((m) => senderSet.has(m.sender.toLowerCase()) || domains.some((d) => sameOrSubdomain(domainOf(m.sender), d)))
    .filter((m) => subject.test(m.subject))
    .filter((m) => now.getTime() - m.receivedAt.getTime() >= 0 && now.getTime() - m.receivedAt.getTime() <= policy.maxAgeMinutes * 60_000)
    .map((m) => ({ m, code: extractOtp(m.body, codePattern) }))
    .filter((x): x is { m: Mail; code: string } => x.code !== null);
  const found = candidates[0];
  if (!found) throw new Error("No valid OTP mail matched the allowlist, subject, age, and code policy");
  const target = policy.targetDomain.toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  const senderDomain = domainOf(found.m.sender);
  const targetDomains = policy.allowedTargetDomains.map((x) => x.toLowerCase().replace(/^https?:\/\//, "").split("/")[0]).filter(Boolean);
  if (!targetDomains.some((d) => sameOrSubdomain(target, d)))
    throw new Error("Refusing OTP: target domain is outside the configured target allowlist");
  return { mailId: found.m.id, senderDomain, siteDomain: target, code: found.code };
}
export function assertTargetDomain(url: string, expectedDomain: string): void {
  const host = new URL(url).hostname.toLowerCase();
  const expected = expectedDomain.toLowerCase().replace(/^www\./, "");
  if (!(host === expected || host.endsWith(`.${expected}`))) throw new Error("Refusing OTP submission to another domain");
}
export function redactLog(event: string, provider: string, dryRun: boolean) {
  return { event, provider, dryRun, at: new Date().toISOString() };
}
