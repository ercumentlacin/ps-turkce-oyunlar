Status: ready-for-agent

# 04 — Günlük cron ve Cloudflare Pages deploy

## Parent

`.scratch/ps-turkce-oyunlar/PRD.md`

## What to build

Günlük otomatik senkron, build ve Cloudflare Pages deploy pipeline'ı. Sitede son güncelleme zamanı (`syncedAt`) görünür.

**GitHub Actions workflow:**
- Cron: günde bir (gece TR saati tercih)
- Adımlar: checkout → pnpm install → `pnpm sync` → `pnpm build` → Cloudflare Pages deploy
- Gerekli secret'lar dokümante (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` vb.)

**Cloudflare Pages:**
- Build output: `dist/`
- Proje yapılandırma dosyası veya README'de deploy adımları

**Site:**
- Footer veya üst bölümde "Son güncelleme: …" (`syncedAt` Türkçe tarih formatı)

README: lokal geliştirme, manuel sync, deploy kurulumu.

## Acceptance criteria

- [ ] GitHub Actions workflow dosyası mevcut ve cron tanımlı
- [ ] Workflow: sync → build → deploy sırası
- [ ] Sitede son güncelleme zamanı görünür
- [ ] README'de lokal kurulum ve deploy secret'ları açıklanmış
- [ ] Manuel `pnpm sync && pnpm build` lokal çalışır

## Blocked by

- `.scratch/ps-turkce-oyunlar/issues/03-arama-filtre-siralama.md`
