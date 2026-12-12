# LockerKey

[![EN](https://img.shields.io/badge/EN-English-3b82f6)](README.md)
[![TR](https://img.shields.io/badge/TR-T%C3%BCrk%C3%A7e-e30a17)](README.tr.md)
[![RU](https://img.shields.io/badge/RU-%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f5fbf)](README.ru.md)

[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-f59e0b)](https://www.tampermonkey.net/)
[![Version](https://img.shields.io/badge/version-3.1.0-3b82f6)](https://github.com/tealaxdevelopers/lockerkey)
[![License](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)

Однофайловый пользовательский скрипт Tampermonkey для ссылочных локеров с рекламными шлюзами: убирает блокирующие окна, ускоряет таймеры, автоматизирует безопасные шаги интерфейса и извлекает целевой URL из сетевого трафика, хранилищ, кэша и состояния фреймворков.

## Функции

- **Шлюзы:** удаляет окна входа в стиле LootLabs и блокирующие оверлеи.
- **Таймеры:** ограничивает длинные задержки `setTimeout` / `setInterval`.
- **Автоклик:** нажимает видимые кнопки `continue / next / claim / unlock / done`, не трогая строки заданий.
- **Защита от popup:** блокирует рекламные окна, оставляя окно активного задания.
- **Перехват сети:** `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`.
- **Перехват навигации:** `history.*`, ссылки, отправка форм, Navigation API, `postMessage`.
- **Декодирование:** base64 + XOR-префикс (длина ключа 3-32 автоматически), `loot-reward.com?cc=`, work.ink `duf`, Linkvertise `?r=`.
- **Глубокое сканирование:** localStorage, sessionStorage, CacheStorage, IndexedDB, встроенные и внешние скрипты, source map, глобальные переменные, React fiber, данные Next.js/Nuxt.
- **Панель LootLabs:** сессия `/tc`, TID, список заданий, параметры CDN, сессия WS, действия `/td` + `/p`.

## Поддерживаемые платформы

| Платформа | Домены |
|---|---|
| LootLabs | lootlabs.gg, loot-link.com, lootlinks.co, lootdest.org/.com/.info, loot-labs.gg, loot-reward.com |
| Linkvertise | linkvertise.com/.net, link-to.net |
| Work.ink | work.ink, workink.net/.one/.me/.click |
| Lockr | lockr.so/.net/.to/.link |
| Rekonise | rekonise.com/.org, rkns.link |
| Sub2Unlock | sub2unlock.*, sub2get.com, sub4unlock.* |
| Mboost | mboost.me, bst.gg, booo.st, bst.wtf, bstshrt.com |
| Boost.ink | boost.ink |
| Соц. шлюзы | social-unlock.com, socialwolvez.com, link-unlock.com |
| Paster | paster.so, paster.gg |
| Adfoc.us | adfoc.us |
| Cuty | cuty.io, cety.app, cuttty.com |

## Ограничения

- Скрипт не может создать цель, которую сервер не отправляет. Если целевой URL хранится на сервере до завершения заданий и капчи, скрипт перехватит его в момент отправки, но не сгенерирует сам.
- Скрипт не решает CAPTCHA.
- Ссылки LootLabs с `&data` защищены AES-256; ключ выводится из API-ключа автора и в браузер не попадает.
- Форматы API меняются. Адаптеры работают по мере возможностей и могут требовать поддержки.

## Установка

1. Установите Tampermonkey или Violentmonkey.
2. Создайте новый скрипт и вставьте содержимое `lockerkey.user.js`.
3. Сохраните и откройте ссылку локера. Панель HUD появится справа внизу.

## HUD

- **Управление:** ускорение таймеров, автоклик, блокировка popup, удаление шлюза, авто-переход, авто-сканирование.
- **Цель:** наиболее достоверный найденный адрес и короткий список кандидатов (`H` = высокая, `L` = низкая достоверность).
- **Действия:** глубокое сканирование, завершение заданий (`/td` + `/p`), сканирование страницы, копирование цели, очистка журнала.
- **Журнал:** новые записи сверху.

Настройки хранятся в `localStorage` под ключом `lltk.state`.

## Технические заметки

- Схема XOR в payload'ах стиля LootLabs: `base64-декодирование -> первые N байт ключ -> остальное XOR`. Скрипт пробует длину ключа от 3 до 32 и проверяет результат как `http(s)` URL.
- LootLabs отправляет целевой адрес после выполнения заданий через WebSocket (сообщение `r:`) и записывает его в переменную `PUBLISHER_LINK`. Скрипт перечитывает и декодирует эту переменную на каждом тике, поэтому адрес, отправленный сервером, перехватывается без клика по кнопке claim.
- Кандидаты с низкой достоверностью (обычные поля `url` / `link`, обычные ссылки) не запускают авто-переход. Высокую достоверность дают только поля `target`/`destination`/`final`/`redirect`, WS-сообщения о цели и XOR-декодированные значения.

## Лицензия

MIT - см. [LICENSE](LICENSE).
