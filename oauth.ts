import { createHash, randomBytes } from "node:crypto";
export function createPkce() {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge, method: "S256" as const };
}
export async function revokeGoogleToken(token: string): Promise<void> {
  if (!token) return;
  const response = await fetch("https://oauth2.googleapis.com/revoke", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token }) });
  if (!response.ok && response.status !== 400) throw new Error(`OAuth revoke failed with status ${response.status}`);
}
