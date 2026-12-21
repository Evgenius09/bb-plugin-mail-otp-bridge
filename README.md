# Mail OTP Bridge

Безопасный read-only мост для одноразовых кодов из Gmail, Outlook или IMAP MCP.

## Безопасность

- OAuth 2.1 / PKCE выполняется провайдером MCP. Refresh token хранится BB MCP Gateway, а не в чате.
- Поиск разрешён только по allowlist отправителей и доменов, теме, возрасту письма и формату кода.
- Целевые сайты имеют отдельный allowlist. Код блокируется при несовпадении домена.
- Тело письма и OTP существуют только в памяти операции и очищаются после завершения.
- Playwright заполняет только активное текстовое поле. Submit выключен по умолчанию и требует явного opt-in.
- Логи содержат только событие, провайдера, dry-run и время.

## Настройка

После подключения Gmail MCP задайте в настройках плагина `allowedSenders`, `allowedDomains`, `allowedTargetDomains`, `subjectPattern`, `codePattern` и `maxAgeMinutes`. Сначала используйте dry-run. Пароль, Client Secret и OTP не вводятся в чат.

## Проверка

```powershell
npm test
npm run build
```

Плагин содержит policy engine, Playwright adapter, dry-run RPC и отзыв OAuth через Google revoke endpoint.
