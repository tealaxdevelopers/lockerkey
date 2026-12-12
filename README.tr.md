# LockerKey

[![EN](https://img.shields.io/badge/EN-English-3b82f6)](README.md)
[![TR](https://img.shields.io/badge/TR-T%C3%BCrk%C3%A7e-e30a17)](README.tr.md)
[![RU](https://img.shields.io/badge/RU-%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f5fbf)](README.ru.md)

[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-f59e0b)](https://www.tampermonkey.net/)
[![Version](https://img.shields.io/badge/version-3.1.0-3b82f6)](https://github.com/tealaxdevelopers/lockerkey)
[![License](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)

Reklam kapılı link locker'ları için tek dosyalık Tampermonkey userscript'i: engelleyici kapıları kaldırır, sayaçları hızlandırır, güvenli arayüz adımlarını otomatikleştirir; hedef URL'yi ağ trafiği, storage, cache ve framework state'inden çıkarır.

## Özellikler

- **Kapılar:** LootLabs tarzı giriş dialog'larını ve engelleyici katmanları kaldırır.
- **Sayaçlar:** uzun `setTimeout` / `setInterval` gecikmelerini kısaltır.
- **Oto tıkla:** görünür `continue / next / claim / unlock / done` düğmelerine basar; görev satırlarına dokunmaz.
- **Popup engeli:** reklam popup'larını keser, aktif görev penceresini açık bırakır.
- **Ağ dinleme:** `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`.
- **Navigasyon dinleme:** `history.*`, anchor, form submit, Navigation API, `postMessage`.
- **Dekodlama:** base64 + XOR-prefix blobları (anahtar uzunluğu 3-32 otomatik), `loot-reward.com?cc=`, work.ink `duf`, Linkvertise `?r=`.
- **Derin tarama:** localStorage, sessionStorage, CacheStorage, IndexedDB, inline/uzak scriptler, source map'ler, window global'leri, React fiber, Next.js/Nuxt payload'ları.
- **LootLabs paneli:** `/tc` session, TID, görev listesi, CDN params, WS oturumu, `/td` + `/p` aksiyonları.

## Desteklenen platformlar

| Platform | Alan adları |
|---|---|
| LootLabs | lootlabs.gg, loot-link.com, lootlinks.co, lootdest.org/.com/.info, loot-labs.gg, loot-reward.com |
| Linkvertise | linkvertise.com/.net, link-to.net |
| Work.ink | work.ink, workink.net/.one/.me/.click |
| Lockr | lockr.so/.net/.to/.link |
| Rekonise | rekonise.com/.org, rkns.link |
| Sub2Unlock ailesi | sub2unlock.*, sub2get.com, sub4unlock.* |
| Mboost | mboost.me, bst.gg, booo.st, bst.wtf, bstshrt.com |
| Boost.ink | boost.ink |
| Sosyal kilitler | social-unlock.com, socialwolvez.com, link-unlock.com |
| Paster | paster.so, paster.gg |
| Adfoc.us | adfoc.us |
| Cuty | cuty.io, cety.app, cuttty.com |

## Sınırlar

- Sunucunun hiç göndermediği hedefi üretemez. Hedef, görevler ve captcha'lar bitene kadar sunucuda tutuluyorsa script onu gönderildiği an yakalar, ama kendisi üretmez.
- CAPTCHA çözmez.
- LootLabs `&data` bağlantıları AES-256 korumalıdır; anahtar yayıncının API anahtarından türetilir ve tarayıcıya inmez.
- API şekilleri değişir. Adaptörler elden geldiğince çalışır, bakım isteyebilir.

## Kurulum

1. Tampermonkey veya Violentmonkey kur.
2. Yeni script oluştur, `lockerkey.user.js` içeriğini yapıştır.
3. Kaydet ve bir kilit bağlantısı aç. HUD sağ altta görünür.

## HUD

- **Kontroller:** sayaç turbo, oto tıkla, popup engeli, kapı kaldırma, oto yönlendir, oto derin tarama.
- **Hedef:** şimdiye kadar bulunan en yüksek güvenli hedef ve kısa aday listesi (`H` = yüksek, `L` = düşük güven).
- **Aksiyonlar:** derin tarama, görevleri tamamla (`/td` + `/p`), sayfayı tara, hedefi kopyala, logu temizle.
- **Log:** en yeni kayıt üstte.

Ayarlar `localStorage` üzerinde `lltk.state` anahtarında saklanır.

## Teknik notlar

- LootLabs tarzı payload'larda XOR şeması: `base64 çöz -> ilk N bayt anahtar -> kalanı XOR`. Script 3-32 arası anahtar uzunluğu dener ve sonucu `http(s)` URL olarak doğrular.
- LootLabs nihai hedefi görev tamamlandıktan sonra WebSocket (`r:` mesajı) ile gönderir ve `PUBLISHER_LINK` değişkenine yazar. Script bu değişkeni her turda okuyup çözdüğü için sunucunun gönderdiği hedef claim tıklaması olmadan yakalanır.
- Düşük güvenli adaylar (düz `url` / `link` alanları, sıradan anchor'lar) oto yönlendirmeyi tetiklemez. Yalnızca `target`/`destination`/`final`/`redirect` alanları, WS hedef mesajları ve XOR'dan çözülen değerler yüksek güvenli sayılır.

## Lisans

MIT - bkz. [LICENSE](LICENSE).
