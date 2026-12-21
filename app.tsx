import { useState } from "react";
import { definePluginApp, useRpc } from "@get-bb/plugin-sdk/app";
import type { rpcContract } from "./server";
function Page() {
  const rpc = useRpc<typeof rpcContract>();
  const [message, setMessage] = useState("Dry-run включён. Автоматический Submit выключен.");
  return <main className="p-6 max-w-2xl space-y-4"><h1 className="text-xl font-semibold">Mail OTP Bridge</h1><p className="text-sm text-muted-foreground">Почта доступна только для чтения через OAuth 2.1 / PKCE. Перед отправкой показываются источник письма, сайт и домен.</p><button className="rounded border px-3 py-2" onClick={async () => { const r = await rpc.call("revoke", null); setMessage(r.message); }}>Отозвать OAuth-доступ</button><p role="status" className="text-sm">{message}</p></main>;
}
export default definePluginApp((app) => { app.slots.navPanel({ id: "mail-otp-bridge", title: "Mail OTP Bridge", icon: "Mail", path: "mail-otp-bridge", component: Page }); });

