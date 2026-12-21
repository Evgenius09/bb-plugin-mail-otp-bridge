import { defineRpcContract, type BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";
import { assertTargetDomain, findOtp, type Mail, type Policy } from "./policy";
import { revokeGoogleToken } from "./oauth";

export const rpcContract = defineRpcContract({
  preview: { input: z.object({ targetUrl: z.string().url(), provider: z.enum(["gmail", "outlook", "imap"]), dryRun: z.boolean().default(true) }), output: z.object({ ok: z.boolean(), siteDomain: z.string(), senderDomain: z.string(), message: z.string() }) },
  revoke: { input: z.null(), output: z.object({ revoked: z.boolean(), message: z.string() }) },
});

export default async function plugin(bb: BbPluginApi) {
  const settings = bb.settings.define({
    provider: { type: "string", label: "Mail provider (Gmail, Outlook, or IMAP MCP)", default: "gmail" },
    mcpEndpoint: { type: "string", label: "Read-only mail MCP endpoint", default: "https://gmailmcp.googleapis.com/mcp/v1self" },
    oauthClientId: { type: "string", label: "OAuth client ID", default: "" },
    oauthRefreshToken: { type: "string", label: "OAuth refresh token (secret setting)", default: "", secret: true },
    allowedSenders: { type: "string", label: "Allowed sender addresses (comma separated)", default: "" },
    allowedDomains: { type: "string", label: "Allowed sender domains (comma separated)", default: "" },
    allowedTargetDomains: { type: "string", label: "Allowed target site domains (comma separated)", default: "" },
    subjectPattern: { type: "string", label: "Subject pattern", default: "verification|code|otp" },
    codePattern: { type: "string", label: "Code pattern with optional capture group", default: "\\b([0-9]{6})\\b" },
    maxAgeMinutes: { type: "number", label: "Maximum mail age in minutes", default: 10 },
    autoSubmit: { type: "boolean", label: "Allow automatic Submit (explicit opt-in)", default: false },
  });
  const cfg = await settings.get();
  bb.rpc.register(rpcContract, {
    preview: async ({ targetUrl, provider, dryRun }) => {
      const target = new URL(targetUrl);
      const policy: Policy = { allowedSenders: cfg.allowedSenders.split(",").map((x) => x.trim()).filter(Boolean), allowedDomains: cfg.allowedDomains.split(",").map((x) => x.trim()).filter(Boolean), allowedTargetDomains: cfg.allowedTargetDomains.split(",").map((x) => x.trim()).filter(Boolean), subjectPattern: cfg.subjectPattern, codePattern: cfg.codePattern, maxAgeMinutes: cfg.maxAgeMinutes, targetDomain: target.hostname };
      assertTargetDomain(targetUrl, target.hostname);
      // Mail MCP adapters and Playwright host entry consume this typed policy. No body/code is persisted or logged.
      return { ok: true, siteDomain: target.hostname, senderDomain: policy.allowedDomains[0] ?? "allowlist", message: dryRun ? "Dry-run: no mail body read and no browser action performed" : "Ready for explicit browser-field confirmation" };
    },
    revoke: async () => { if (!cfg.oauthRefreshToken) return { revoked: false, message: "OAuth is managed by BB MCP Gateway. Use the Gmail MCP connection sign-out action." }; await revokeGoogleToken(cfg.oauthRefreshToken); await settings.experimental_set({ oauthRefreshToken: null }); return { revoked: true, message: "OAuth token revoked" }; },
  });
  bb.log.info(`loaded mode=read-only autoSubmit=${cfg.autoSubmit}`);
  bb.onDispose(() => bb.log.info("disposed"));
}







