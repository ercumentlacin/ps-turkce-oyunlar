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

### RAWG zenginleştirme (isteğe bağlı)

Metascore (Metacritic) ve eksik tür etiketleri için [RAWG](https://rawg.io/apidocs) üzerinden API anahtarı alın:

```bash
cp .env.example .env
# .env içine RAWG_API_KEY yazın
```

API anahtarı yoksa senkron yine çalışır; `metascore` alanı `null` kalır. Günlük deploy için aynı değeri GitHub Actions secret'ı olarak ekleyin (`RAWG_API_KEY`).

Ücretsiz RAWG planı aylık istek kotası uygular; günlük tam senkron büyük kataloglarda kotayı aşabilir. Daha önce eşleşmiş oyunlar (metascore + tür dolu) tekrar sorgulanmaz.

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

Lokal olarak tam senkron + build:

```bash
pnpm sync && pnpm build
```

Build çıktısı `dist/` klasöründedir.

## Cloudflare Pages deploy

Site [Cloudflare Pages](https://pages.cloudflare.com/) üzerinde yayınlanır. Günlük otomatik deploy `.github/workflows/deploy.yml` workflow'u ile yapılır (gece 03:00 TR saati, UTC `0 0 * * *`).

### GitHub secret'ları

Repo → **Settings → Secrets and variables → Actions** altında şunları tanımlayın:

| Secret | Açıklama |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token ([Edit Cloudflare Workers](https://dash.cloudflare.com/profile/api-tokens) şablonu veya özel token; **Account → Cloudflare Pages → Edit** izni) |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare hesap kimliği (Dashboard sağ kenar çubuğu veya **Workers & Pages** genel bakış) |
| `RAWG_API_KEY` | (İsteğe bağlı) RAWG API anahtarı — Metacritic metascore ve tür zenginleştirmesi |

`GITHUB_TOKEN` Actions tarafından otomatik sağlanır; Pages deploy durumunu PR/commit'e yansıtmak için kullanılır.

### İlk kurulum

1. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Direct Upload** ile `ps-turkce-oyunlar` adında proje oluşturun (veya mevcut projeyi kullanın).
2. GitHub secret'larını ekleyin.
3. İlk deploy için Actions sekmesinden **Deploy** workflow'unu **Run workflow** ile tetikleyin.

### Manuel deploy (lokal)

Wrangler ile doğrudan yükleme:

```bash
pnpm sync && pnpm build
npx wrangler pages deploy dist --project-name=ps-turkce-oyunlar
```

`wrangler` oturumu için `npx wrangler login` veya `CLOUDFLARE_API_TOKEN` ortam değişkeni gerekir.

## Mimari

```
Senkron script → SQLite (data/sync.db) → public/data/games.json
Astro build → games.json okur → statik HTML (dist/)
GitHub Actions (günlük) → senkron + build + Cloudflare Pages deploy
```

- Domain filtreleri: `src/domain/turkish-support.ts`
- Senkron pipeline: `src/sync/`
- Liste sayfası: `src/pages/index.astro`

Planlama: [`.scratch/ps-turkce-oyunlar/PRD.md`](./.scratch/ps-turkce-oyunlar/PRD.md)
