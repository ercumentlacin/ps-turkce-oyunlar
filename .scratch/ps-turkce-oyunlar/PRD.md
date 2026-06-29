Status: ready-for-agent

# PS Türkçe Oyunlar — PRD (v1)

## Problem Statement

Türkiye'de PlayStation 4 veya 5 kullanan bir oyuncu, mağazada hangi oyunların Türkçe dublaj veya altyazı sunduğunu kolayca görmek istiyor. PlayStation Store'da bu bilgi ürün sayfasına gömülü; tüm kataloğu tek tek gezmek veya üçüncü parti sitelerde filtre aramak yorucu. Elle derlenmiş listeler güncel kalmıyor ve kullanıcı veri girişi yapmak istemiyor.

## Solution

Türkiye PlayStation Store kataloğunu otomatik senkron eden, Türkçe dublaj veya altyazısı olan PS4/PS5 oyunlarını filtreleyen ve zengin kartlarla sunan statik bir web sitesi. Veri günlük güncellenir; site Cloudflare Pages üzerinde yayınlanır. Arayüz tamamen Türkçedir. Metascore ve IGDB zenginleştirmesi ikinci faza bırakılır.

## User Stories

1. As a oyuncu, I want Türkiye mağazasındaki tüm PS4/PS5 oyunları arasından Türkçe destekli olanları tek listede görmek, so that mağazayı tek tek gezmek zorunda kalmayayım.
2. As a oyuncu, I want bir oyunda Türkçe dublaj olup olmadığını kart üzerinde görmek, so that seslendirme tercihime uygun oyunları hemen ayırt edebileyim.
3. As a oyuncu, I want bir oyunda Türkçe altyazı olup olmadığını kart üzerinde görmek, so that altyazı ile oynayacağım oyunları hemen ayırt edebileyim.
4. As a oyuncu, I want hem dublaj hem altyazısı olan oyunlarda her iki badge'i görmek, so that tam Türkçe deneyim sunan oyunları kolayca bulabileyim.
5. As a oyuncu, I want sadece dublajlı oyunları filtreleyebilmek, so that Türkçe seslendirme aradığımda listeyi daraltabileyim.
6. As a oyuncu, I want sadece altyazılı oyunları filtreleyebilmek, so that İngilizce ses + Türkçe altyazı aradığımda listeyi daraltabileyim.
7. As a oyuncu, I want oyun adına göre arama yapabilmek, so that bildiğim bir oyunun Türkçe destekli olup olmadığını hızlıca kontrol edebileyim.
8. As a oyuncu, I want PS4, PS5 veya her ikisini destekleyen oyunları platform filtresiyle ayırabilmek, so that konsoluma uygun oyunları görebileyim.
9. As a oyuncu, I want listeyi isme göre sıralayabilmek, so that alfabetik gezinebileyim.
10. As a oyuncu, I want listeyi fiyata göre sıralayabilmek, so that bütçeme uygun oyunları önce görebileyim.
11. As a oyuncu, I want listeyi çıkış tarihine göre sıralayabilmek, so that yeni çıkan Türkçe oyunları önce görebileyim.
12. As a oyuncu, I want listeyi indirim yüzdesine göre sıralayabilmek, so that indirimdeki Türkçe oyunları önce görebileyim.
13. As a oyuncu, I want tür etiketine göre filtreleyebilmek, so that sevdiğim türdeki Türkçe oyunları bulabileyim.
14. As a oyuncu, I want her oyun kartında kapak görselini görmek, so that oyunu görsel olarak tanıyabileyim.
15. As a oyuncu, I want her oyun kartında güncel fiyatı Türk Lirası olarak görmek, so that ne kadar ödeyeceğimi bilirim.
16. As a oyuncu, I want indirimdeki oyunlarda indirim yüzdesini görmek, so that fırsatları kaçırmayayım.
17. As a oyuncu, I want çıkış tarihini kartta görmek, so that oyunun ne kadar yeni olduğunu anlayayım.
18. As a oyuncu, I want mağaza sayfasına giden bir link görmek, so that beğendiğim oyunu doğrudan satın alabileyim.
19. As a oyuncu, I want sitenin tamamen Türkçe olması, so that filtre ve badge metinlerini doğal okuyabileyim.
20. As a oyuncu, I want verinin otomatik güncellenmesi, so that elle liste tutmak zorunda kalmayayım.
21. As a oyuncu, I want son güncelleme zamanını sitede görmek, so that fiyatların ne kadar güncel olduğunu bilirim.
22. As a oyuncu, I want sitenin hızlı yüklenmesi, so that binlerce oyun olsa bile gezinti akıcı olsun.
23. As a geliştirici, I want senkron sırasında veriyi SQLite'ta tutmak, so that ileride IGDB gibi kaynaklarla zenginleştirme kolay olsun.
24. As a geliştirici, I want sitede statik JSON okumak, so that ziyaretçi başına API çağrısı olmasın ve sayfa CDN'den hızlı gelsin.
25. As a geliştirici, I want günlük otomatik senkron ve deploy, so that fiyat ve indirimler güncel kalsın.
26. As a oyuncu, I want yalnızca Türkiye mağazasında satılan oyunları görmek, so that bölgesel dil farkları beni yanıltmasın.
27. As a oyuncu, I want Türkçe desteği olmayan oyunların listede görünmemesi, so that liste yalnızca ilgili oyunları göstersin.
28. As a oyuncu, I want aynı oyun hem PS4 hem PS5 ise platform bilgisinin net görünmesi, so that hangi sürümü alacağımı bilirim.
29. As a geliştirici, I want Türkçe destek filtresinin test edilebilir saf fonksiyonlar olması, so that mağaza verisi değişse bile mantık doğrulanabilsin.
30. As a oyuncu, I want mobilde de kullanılabilir bir liste, so that telefondan da Türkçe oyun arayabileyim.

## Implementation Decisions

### Mimari ve tek seam

Tek entegrasyon sınırı: **senkron pipeline → `Oyun verisi` (statik JSON) → Astro sitesi**.

```
Senkron script → SQLite (ara depo) → games.json export
Astro build → games.json okur → statik HTML
Cloudflare Pages → dist/ sunar
GitHub Actions (günlük) → senkron + build + deploy
```

Yeni seam açmadan tüm özellikler bu sözleşme üzerinden ilerler. İleride IGDB zenginleştirmesi senkron pipeline'a eklenir; JSON şeması genişletilir; frontend aynı seam'i okumaya devam eder.

### Veri kaynağı

- **Birincil:** PlayStation Store GraphQL API (`tr-tr` bölgesi). Resmi olmayan ama mağazanın kullandığı public endpoint.
- **Filtre:** `languages.audio` içinde `tr` → Dublaj badge; `languages.subtitles` içinde `tr` → Altyazı badge. İkisinden biri yoksa listeye alınmaz.
- **Kapsam:** Yalnızca Türkiye mağazasında satılan PS4 ve PS5 oyunları; DLC, avatar, tema vb. oyun dışı ürünler hariç.

### Depolama ve dağıtım

- Senkron sırasında **SQLite** (`better-sqlite3`) ara depo; tüm mağaza kayıtları ve dil bilgisi burada.
- Deploy öncesi **JSON export** (`public/data/games.json` veya eşdeğeri); site build zamanında veya client'ta okunur.
- **Güncelleme:** Günlük GitHub Actions cron — senkron, JSON export, Astro build, Cloudflare Pages deploy.

### Frontend

- **Astro 7 + TypeScript** statik site.
- Liste sayfası build zamanında JSON'dan beslenir.
- Arama, filtre ve sıralama için **React island** (client-side); tüm filtreleme tarayıcıda, JSON üzerinde.
- Arayüz dili: **Türkçe**.
- **Zengin kart:** kapak, fiyat (₺), indirim %, çıkış tarihi, tür etiketleri, Dublaj/Altyazı badge'leri, mağaza linki.

### Oyun verisi şeması (karar özeti)

Her oyun kaydı en az şunları taşır:

- `id` — mağaza ürün tanımlayıcısı
- `name` — oyun adı
- `platforms` — `PS4` | `PS5` | her ikisi
- `turkishDubbing` — boolean
- `turkishSubtitles` — boolean
- `coverUrl` — kapak görseli
- `price` — güncel fiyat (sayı, TRY)
- `originalPrice` — indirim yoksa null veya eşit
- `discountPercent` — 0–100 veya null
- `releaseDate` — ISO tarih veya null
- `genres` — string dizisi (mağazadan)
- `storeUrl` — Türkiye mağaza ürün linki

Export meta: `syncedAt` (ISO timestamp), `gameCount`.

### Türkçe destek filtresi (saf domain)

```ts
type LanguageCodes = { audio: string[]; subtitles: string[] };

function hasTurkishSupport(languages: LanguageCodes): boolean {
  return languages.audio.includes("tr") || languages.subtitles.includes("tr");
}

function turkishSupportFlags(languages: LanguageCodes): {
  turkishDubbing: boolean;
  turkishSubtitles: boolean;
} {
  return {
    turkishDubbing: languages.audio.includes("tr"),
    turkishSubtitles: languages.subtitles.includes("tr"),
  };
}
```

### Hosting

- **Cloudflare Pages** — statik `dist/` deploy.
- GitHub repo → Actions → Pages (veya Wrangler Pages deploy).

## Testing Decisions

- **İyi test:** Dış davranışı doğrular — girdi dil kodları → filtre sonucu ve badge bayrakları; JSON export şeması geçerliliği.
- **Test edilecek modüller:** Türkçe destek filtresi (saf fonksiyonlar), JSON export doğrulama (en az bir oyun örneği ile snapshot veya şema testi).
- **Test etme:** Astro bileşen iç yapısı, GraphQL hash detayları, SQLite iç şema migration detayları (yalnızca entegrasyon script'i; birim testi domain'de).
- **Öncül:** Greenfield; Vitest veya Node test runner tercih edilir.

## Out of Scope

- Elle veri girişi veya topluluk düzenlemeli liste.
- Dünya genelinde (TR dışı mağaza) Türkçe destekli oyunlar.
- IGDB / Metascore entegrasyonu (v1 — ayrı faz issue).
- Kullanıcı hesabı, favoriler, wishlist.
- Canlı fiyat API'si (ziyaretçi başına mağaza isteği).
- Xbox, Nintendo veya PC platformları.
- PSprices ücretli B2B API.

## Further Notes

- PlayStation Store GraphQL `sha256Hash` değerleri zamanla değişebilir; senkron script'te hash güncelleme prosedürü dokümante edilmeli.
- Mağaza rate limit'e takılırsa senkron batch + gecikme kullanılmalı.
- İleride IGDB fazında: Twitch Developer hesabı, `aggregated_rating` kartlara eklenir, eksik türler tamamlanır.
