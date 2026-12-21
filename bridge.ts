import { findOtp, type Policy } from "./policy";
import type { MailMcp, MailProvider } from "./mail-mcp";
import { fillActiveOtp } from "./browser";
import type { Page } from "playwright";

export async function bridgeOtp(page: Page, mcp: MailMcp, provider: MailProvider, policy: Policy, targetUrl: string, dryRun: boolean, autoSubmit: boolean, submitSelector?: string) {
  const after = new Date(Date.now() - policy.maxAgeMinutes * 60_000);
  const mails = await mcp.searchUnreadOrRecent({ after, readOnly: true });
  const match = findOtp(mails, policy);
  const confirmation = { provider, senderDomain: match.senderDomain, siteDomain: new URL(targetUrl).hostname, dryRun, submitted: false };
  try {
    if (!dryRun) {
      await fillActiveOtp(page, match.code, { targetUrl, expectedDomain: policy.targetDomain, autoSubmit, submitSelector });
      confirmation.submitted = autoSubmit;
    }
    return confirmation;
  } finally {
    match.code = "";
    for (const mail of mails) mail.body = "";
  }
}
