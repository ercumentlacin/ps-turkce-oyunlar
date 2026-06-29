Status: ready-for-agent

# 02 — Zengin oyun kartları

## Parent

`.scratch/ps-turkce-oyunlar/PRD.md`

## What to build

Minimal listedeki her oyunu **zengin kart** ile göster: kapak görseli, güncel fiyat (₺), indirim yüzdesi (varsa), çıkış tarihi, tür etiketleri. Senkron pipeline mağazadan bu alanları JSON export'a taşır.

- Export şeması PRD'deki `Oyun verisi` kararlarına uygun genişletilir
- İndirim yoksa indirim badge'i gösterilmez
- Tarih Türkçe locale ile formatlanır
- Responsive grid layout; mobilde tek sütun
- `CONTEXT.md` terimleri: Zengin kart, Tür etiketi

## Acceptance criteria

- [ ] JSON export: `coverUrl`, `price`, `originalPrice`, `discountPercent`, `releaseDate`, `genres` alanları dolu (mağazada varsa)
- [ ] Kartta kapak görseli, fiyat ₺ formatında, indirim % (indirimdeyse)
- [ ] Kartta çıkış tarihi ve tür etiketleri görünür
- [ ] Dublaj/Altyazı badge'leri korunur
- [ ] Mobilde düzgün görünüm
- [ ] `pnpm build` başarılı

## Blocked by

- `.scratch/ps-turkce-oyunlar/issues/01-uctan-uca-senkron-minimal-liste.md`
