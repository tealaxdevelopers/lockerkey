# LockerKey

[![EN](https://img.shields.io/badge/EN-English-3b82f6)](README.md)
[![TR](https://img.shields.io/badge/TR-T%C3%BCrk%C3%A7e-e30a17)](README.tr.md)
[![RU](https://img.shields.io/badge/RU-%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f5fbf)](README.ru.md)

[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-f59e0b)](https://www.tampermonkey.net/)
[![Version](https://img.shields.io/badge/version-3.1.0-3b82f6)](https://github.com/tealaxdevelopers/lockerkey)
[![License](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)

A single-file Tampermonkey userscript for ad-gated link lockers: it removes blocking gates, accelerates timers, automates safe UI steps, and digs through network traffic, storage, caches and framework state to surface the destination URL.

## Features

| Area | What it does |
|---|---|
| Gates | Removes LootLabs-style sign-in dialogs and blocking overlays |
| Timers | Caps long `setTimeout` / `setInterval` delays |
| Auto-click | Presses visible `continue / next / claim / unlock / done` controls, never offer rows |
| Popup guard | Blocks ad popups while letting the active task window open |
| Network taps | `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon` |
| Navigation taps | `history.*`, anchors, form submits, Navigation API, `postMessage` |
| Decoding | Base64 + XOR-prefix blobs (key length 3–32 auto), `loot-reward.com?cc=`, work.ink `duf`, Linkvertise `?r=` |
| Deep scan | localStorage, sessionStorage, CacheStorage, IndexedDB, inline/remote scripts, source maps, window globals, React fiber, Next.js/Nuxt payloads |
| LootLabs panel | `/tc` session, TID, task list, CDN params, WS session, `/td` + `/p` actions |

## Supported platforms

| Platform | Domains |
|---|---|
| LootLabs | lootlabs.gg, loot-link.com, lootlinks.co, lootdest.org/.com/.info, loot-labs.gg, loot-reward.com |
| Linkvertise | linkvertise.com/.net, link-to.net |
| Work.ink | work.ink, workink.net/.one/.me/.click |
| Lockr | lockr.so/.net/.to/.link |
| Rekonise | rekonise.com/.org, rkns.link |
| Sub2Unlock family | sub2unlock.*, sub2get.com, sub4unlock.* |
| Mboost | mboost.me, bst.gg, booo.st, bst.wtf, bstshrt.com |
| Boost.ink | boost.ink |
| Social locks | social-unlock.com, socialwolvez.com, link-unlock.com |
| Paster | paster.so, paster.gg |
| Adfoc.us | adfoc.us |
| Cuty | cuty.io, cety.app, cuttty.com |

## Limitations

- It cannot create a destination the server never sends. If the target is held server-side until tasks and captchas complete, the script captures it the moment it is sent, but does not mint it.
- It does not solve CAPTCHAs.
- LootLabs `&data` links are AES-256 protected with a key derived from the creator's API key; that value never reaches the browser.
- API shapes change. Adapters are best-effort and may need maintenance.

## Install

1. Install Tampermonkey or Violentmonkey.
2. Create a new script and paste `lockerkey.user.js`.
3. Save and open a locker link. The HUD appears in the bottom-right corner.

## HUD

- **Controls** - timer turbo, auto-click, popup guard, gate removal, auto-redirect, auto deep scan.
- **Target** - the highest-confidence destination found so far, plus a short candidate list (`H` = high, `L` = low confidence).
- **Actions** - deep scan, complete tasks (`/td` + `/p`), scan page, copy target, clear log.
- **Log** - newest entries first.

Settings persist in `localStorage` under `lltk.state`.

## Technical notes

- XOR scheme used by LootLabs-style payloads: `base64 decode -> first N bytes are the key -> XOR the rest`. The script tries key lengths 3–32 and validates the result as an `http(s)` URL.
- LootLabs delivers the final destination over a WebSocket (`r:` message) after task completion, writing it into the `PUBLISHER_LINK` variable. The script re-reads and decodes that variable on every tick, so a destination pushed by the server is captured without a claim click.
- Low-confidence candidates (plain `url` / `link` fields, ordinary anchors) never trigger auto-redirect. Only target/destination/final/redirect fields, WS destination messages and XOR-decoded values count as high confidence.

## License

MIT - see [LICENSE](LICENSE).
