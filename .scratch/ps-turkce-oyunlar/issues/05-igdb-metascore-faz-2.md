Status: ready-for-agent

# 05 — Metascore ve tür zenginleştirme (faz 2, RAWG)

## Parent

`.scratch/ps-turkce-oyunlar/PRD.md`

## What to build

PRD out-of-scope olan harici puan/tür zenginleştirmesini senkron pipeline'a ekle. **RAWG API** ile Metacritic metascore ve eksik tür etiketlerini tamamla. (IGDB/Twitch 2FA engeli nedeniyle RAWG'ye geçildi.)

- Senkron: mağaza kaydı → SQLite → RAWG eşleştirme (isim/platform) → zenginleştirilmiş export
- JSON şemasına `metascore: number | null` eklenir
- Zengin kartta metascore gösterilir (yoksa gizlenir)
- Sıralama listesine "Metascore" seçeneği eklenir
- RAWG rate limit'e uygun throttle; önceden eşleşmiş kayıtlar tekrar sorgulanmaz
- `.env.example` ve README'de `RAWG_API_KEY` dokümantasyonu

## Acceptance criteria

- [x] RAWG API anahtarı olmadan senkron yine çalışır (metascore null)
- [ ] Credentials varken eşleşen oyunlarda metascore dolu
- [x] Kartta metascore görünür (varsa)
- [x] Metascore'a göre sıralama çalışır
- [ ] Eksik türler RAWG'den tamamlanır (mağaza türü yoksa)
- [x] `pnpm build` başarılı

## Blocked by

- `.scratch/ps-turkce-oyunlar/issues/04-gunluk-cron-cloudflare-deploy.md`
