Status: ready-for-agent

# 03 — Arama, filtre ve sıralama

## Parent

`.scratch/ps-turkce-oyunlar/PRD.md`

## What to build

React island ile client-side arama, filtre ve sıralama — tüm mantık tarayıcıda `Oyun verisi` JSON üzerinde.

**Arama:** oyun adında case-insensitive eşleşme

**Filtreler:**
- Platform: Tümü / PS4 / PS5 / Her ikisi
- Türkçe destek: Tümü / Yalnızca dublaj / Yalnızca altyazı / İkisi de
- Tür etiketi: çoklu seçim veya dropdown (export'taki `genres` değerlerinden türetilir)

**Sıralama:** isim (A→Z), fiyat (artan/azalan), çıkış tarihi (yeni→eski), indirim % (yüksek→düşük)

Filtre/sıralama state URL query params ile senklenebilir (opsiyonel ama tercih edilir). Sonuç sayısı gösterilir ("142 oyun"). Astro + `@astrojs/react` entegrasyonu.

## Acceptance criteria

- [ ] Arama kutusu anlık listeyi daraltır
- [ ] Platform filtresi doğru çalışır
- [ ] Dublaj/altyazı filtresi badge bayraklarına göre çalışır
- [ ] Tür filtresi en az bir tür seçildiğinde listeyi daraltır
- [ ] Dört sıralama modu doğru sıralar
- [ ] Filtre sonrası sonuç sayısı Türkçe gösterilir
- [ ] Tüm etiketler ve kontroller Türkçe
- [ ] `pnpm build` başarılı

## Blocked by

- `.scratch/ps-turkce-oyunlar/issues/02-zengin-oyun-kartlari.md`
