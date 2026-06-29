# PS Türkçe Oyunlar

Türkiye PlayStation Store'da Türkçe dublaj veya altyazısı olan PS4/PS5 oyunlarını listeleyen statik site.

## Geliştirme

```bash
pnpm install
pnpm dev
```

## Senkron

Mağaza kataloğunu çeker, SQLite'a yazar ve `public/data/games.json` dosyasını üretir:

```bash
pnpm sync
```

Hızlı test için sayfa sınırı:

```bash
pnpm sync --max-pages 1
```

### GraphQL hash güncelleme

Sony mağaza API'sindeki `sha256Hash` değerleri zamanla değişebilir. Hata alırsanız:

1. [store.playstation.com/tr-tr](https://store.playstation.com/tr-tr) sayfasını açın
2. DevTools → Network → `graphql/v1/op` isteklerini bulun
3. `extensions.persistedQuery.sha256Hash` değerlerini `src/sync/constants.ts` içinde güncelleyin

## Test ve build

```bash
pnpm test
pnpm build
```

## Mimari

```
Senkron script → SQLite (data/sync.db) → public/data/games.json
Astro build → games.json okur → statik HTML
```

- Domain filtreleri: `src/domain/turkish-support.ts`
- Senkron pipeline: `src/sync/`
- Liste sayfası: `src/pages/index.astro`

Planlama: [`.scratch/ps-turkce-oyunlar/PRD.md`](./.scratch/ps-turkce-oyunlar/PRD.md)
