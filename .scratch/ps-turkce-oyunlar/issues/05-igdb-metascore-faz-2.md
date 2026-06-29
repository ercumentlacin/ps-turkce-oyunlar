Status: ready-for-agent

# 05 — IGDB metascore ve tür zenginleştirme (faz 2)

## Parent

`.scratch/ps-turkce-oyunlar/PRD.md`

## What to build

PRD out-of-scope olan IGDB entegrasyonunu senkron pipeline'a ekle. Twitch Developer API key ile IGDB'den `aggregated_rating` (Metascore) ve eksik tür etiketlerini tamamla.

- Senkron: mağaza kaydı → SQLite → IGDB eşleştirme (isim/platform) → zenginleştirilmiş export
- JSON şemasına `metascore: number | null` eklenir
- Zengin kartta metascore gösterilir (yoksa gizlenir)
- Sıralama listesine "Metascore" seçeneği eklenir
- IGDB rate limit'e uygun batch/throttle
- `.env.example` ve README'de `IGDB_CLIENT_ID`, `IGDB_CLIENT_SECRET` dokümantasyonu

## Acceptance criteria

- [ ] IGDB credentials olmadan senkron yine çalışır (metascore null)
- [ ] Credentials varken eşleşen oyunlarda metascore dolu
- [ ] Kartta metascore görünür (varsa)
- [ ] Metascore'a göre sıralama çalışır
- [ ] Eksik türler IGDB'den tamamlanır (mağaza türü yoksa)
- [ ] `pnpm build` başarılı

## Blocked by

- `.scratch/ps-turkce-oyunlar/issues/04-gunluk-cron-cloudflare-deploy.md`
