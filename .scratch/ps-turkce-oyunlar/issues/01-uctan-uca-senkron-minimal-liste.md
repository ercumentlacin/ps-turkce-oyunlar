Status: ready-for-agent

# 01 — Uçtan uca senkron + minimal liste

## Parent

`.scratch/ps-turkce-oyunlar/PRD.md`

## What to build

İlk tracer bullet: Türkiye PlayStation Store'dan PS4/PS5 oyunlarını çeken senkron script, Türkçe destek filtresi, SQLite ara depo, JSON export ve bu JSON'u okuyan minimal Astro liste sayfası — uçtan uca çalışır durumda.

**Senkron pipeline:**
- PlayStation Store GraphQL (`tr-tr`) ile katalog sayfalama
- Oyun dışı ürünleri (DLC, avatar, tema) ele
- `hasTurkishSupport` ile filtrele; yalnızca dublaj veya altyazısı Türkçe olanlar
- SQLite'a yaz; ardından `Oyun verisi` JSON export (`syncedAt`, `gameCount`, oyun dizisi)
- `package.json`'a `sync` script'i (`tsx`)

**Domain (saf, test edilebilir):**
- `hasTurkishSupport`, `turkishSupportFlags` — PRD'deki karar özeti
- Birim testleri: yalnızca dublaj, yalnızca altyazı, ikisi, hiçbiri

**Minimal Astro sayfası:**
- Build zamanında veya sayfa yüklemesinde JSON oku
- Her oyun: ad, platform, Dublaj/Altyazı badge'leri, mağaza linki
- Türkçe arayüz metinleri
- Starter `Welcome` bileşeni kaldırılır veya değiştirilir

Bu slice'ta zengin kart (kapak, fiyat), arama/filtre ve CI/CD yok.

## Acceptance criteria

- [ ] `pnpm sync` (veya eşdeğer) TR mağazadan oyun çeker, SQLite'a yazar, JSON export üretir
- [ ] Export'ta yalnızca Türkçe destekli PS4/PS5 oyunları var
- [ ] `syncedAt` ve `gameCount` meta alanları export'ta mevcut
- [ ] Domain filtre fonksiyonları birim testleri yeşil
- [ ] Astro ana sayfa JSON'dan oyun listesini Türkçe badge'lerle gösterir
- [ ] Her oyun mağaza linkine tıklanabilir
- [ ] `pnpm build` başarılı

## Blocked by

None — can start immediately
