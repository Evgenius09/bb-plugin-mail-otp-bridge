import type { Mail } from "./policy";

export type MailProvider = "gmail" | "outlook" | "imap";
export type MailMcp = { searchUnreadOrRecent(query: { after: Date; readOnly: true }): Promise<Mail[]>; revokeOAuth(): Promise<void> };
/** Provider adapters must use OAuth 2.1 + PKCE and MCP read-only scopes. Passwords are intentionally absent. */
export function requireReadOnlyMcp(provider: MailProvider, mcp: MailMcp): MailMcp {
  if (!mcp || typeof mcp.searchUnreadOrRecent !== "function" || typeof mcp.revokeOAuth !== "function") throw new Error(`Missing ${provider} OAuth PKCE MCP adapter`);
  return mcp;
}
