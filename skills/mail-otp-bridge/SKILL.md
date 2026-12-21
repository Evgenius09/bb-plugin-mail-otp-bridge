# Mail OTP Bridge

Использование агентом

1. Проверь активный браузер и текущий URL через Microsoft Playwright CLI. Новый браузер не запускай.
2. Проверь, что target hostname входит в `allowedTargetDomains`.
3. Вызови Gmail MCP `search_threads` с `view: THREAD_VIEW_METADATA_ONLY`, используя только sender allowlist, subject terms и `newer_than` по `maxAgeMinutes`.
4. Выбери самое свежее совпадение. Не сохраняй subject, sender address, body или code в журнале.
5. Вызови `get_message` только для выбранного message ID и только если sender, subject и timestamp прошли policy.
6. Извлеки код по `codePattern` в памяти. Перед вводом покажи пользователю только источник письма в редактированном виде, сайт и домен.
7. Заполни только `document.activeElement` через Playwright. Проверь target domain ещё раз.
8. Нажимай Submit только при явном `autoSubmit: true` и явном selector.
9. Очисти body и code в `finally` и верни только metadata.

Никогда не запрашивай пароль почты в чате. OAuth выполняется через BB MCP Gateway. Не используй `get_thread`, send, draft, label, trash или другие write-инструменты Gmail MCP.
