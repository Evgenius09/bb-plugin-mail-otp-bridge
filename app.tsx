import { useState } from "react";
import { definePluginApp, useRpc } from "@get-bb/plugin-sdk/app";
import type { rpcContract } from "./server";
const ru = {
  dry: "Dry-run \u0432\u043a\u043b\u044e\u0447\u0451\u043d. \u0410\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438\u0439 Submit \u0432\u044b\u043a\u043b\u044e\u0447\u0435\u043d.",
  description: "\u041f\u043e\u0447\u0442\u0430 \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u0430 \u0442\u043e\u043b\u044c\u043a\u043e \u0434\u043b\u044f \u0447\u0442\u0435\u043d\u0438\u044f \u0447\u0435\u0440\u0435\u0437 OAuth 2.1 / PKCE. \u041f\u0435\u0440\u0435\u0434 \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u043e\u0439 \u043f\u043e\u043a\u0430\u0437\u044b\u0432\u0430\u044e\u0442\u0441\u044f \u0438\u0441\u0442\u043e\u0447\u043d\u0438\u043a \u043f\u0438\u0441\u044c\u043c\u0430, \u0441\u0430\u0439\u0442 \u0438 \u0434\u043e\u043c\u0435\u043d.",
  revoke: "\u041e\u0442\u043e\u0437\u0432\u0430\u0442\u044c OAuth-\u0434\u043e\u0441\u0442\u0443\u043f",
  fallback: "\u041e\u043f\u0435\u0440\u0430\u0446\u0438\u044f \u043d\u0435 \u0432\u044b\u043f\u043e\u043b\u043d\u0435\u043d\u0430"
};
function Page() {
  const rpc = useRpc<typeof rpcContract>();
  const [message, setMessage] = useState(ru.dry);
  return <main className="p-6 max-w-2xl space-y-4"><h1 className="text-xl font-semibold">Mail OTP Bridge</h1><p className="text-sm text-muted-foreground">{ru.description}</p><button className="rounded border px-3 py-2" onClick={async () => { const r = await rpc.call("revoke", null); setMessage(r.message || ru.fallback); }}>{ru.revoke}</button><p role="status" className="text-sm">{message}</p></main>;
}
export default definePluginApp((app) => { app.slots.navPanel({ id: "mail-otp-bridge", title: "Mail OTP Bridge", icon: "Mail", path: "mail-otp-bridge", component: Page }); });
