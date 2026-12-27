---
name: kolaj-film
description: Bir konuyu yırtık kâğıt kolajı tarzında dikey (1080x1920) kısa filme çevirir. Hikâyeyi sahnelere böler, görsel üretici için istemleri yazar, gelen görselleri yırtık kenarlı parçalara ayırır, kamerayı tek uzun bir kâğıdın üstünde gezdirir ve sessiz mp4 verir. "Kolaj film yap", "kâğıt kolaj videosu", "şu konuyu kolajla anlat" denince kullan.
---

# Kolaj film

Film tek bir uzun kâğıttır. Kamera sahneden sahneye yukarı kayar; parçalar söylenen söze göre tek tek uçup yerine oturur, en son turuncu kalem gelir (çember, ok, rakam).

Bu klasördeki dosyalar: `kolaj.html` (motor, değiştirme), `parca_kes.py` (görseli parçalar), `kare.mjs` (deneme kareleri), `kaydet.mjs` (mp4), `ornek/film.js` ve `ornek/parca/` (10 saniyelik çalışan örnek), `three.*.js` (three.js, MIT; lisansı `THREE-LICENSE.txt`).

**Gerekenler:** Node 22+, Google Chrome, ffmpeg, Python 3 + `numpy opencv-python`. Başta dördünü de denetle; eksik varsa kurmadan önce kullanıcıya söyle.

**Çalışma klasörü:** kullanıcının klasöründe `film/` aç, bu dosyaları kopyala (`ornek/film.js` dosyasını `film.js` adıyla), içinde `ham/` ve `parca/` aç. Kurulumu denemek için `ornek/parca/` içindekileri `parca/` klasörüne koyup bir kare al; kendi filminde bu görselleri değil yenilerini kullan. Kullanıcının görselleri başka yerdeyse `ham/` içine kopyala. Komutları hep `film/` içinde çalıştır.

## 1. Hikâye
Kullanıcıdan konu ve varsa metin al. Metin yoksa 30-60 saniyelik metni sen yaz: ilk cümle merak uyandırsın, her cümle tek bilgi taşısın, sonunda sonuç olsun. Rakam ve tarih varsa kaynağını denetle, bulamadığını söyle.
Metni sahnelere böl: her cümle bir sahne, 3-8 saniye. Her sahne için bir satır yaz: söz, görünen parçalar, kalemle ne çizilecek. Bir sahnede 3-6 parça olsun. Konuşma sesi varsa cümle başlangıçlarını sesten al; yoksa saniyede 15 harf say. Kullanıcı süre verdiyse süre önce gelir: metni kısalt, kısa cümleleri aynı sahnede birleştir.

## 2. Görseller
Görsel üretimi bu yönergenin dışındadır. Sende görsel üreten bir araç varsa kullan; ücretliyse önce tutarı söyle. Yoksa istemleri kullanıcıya ver, Gemini gibi bir araçta üretip `ham/` klasörüne koymasını iste ve bekle. Dört nesneyi tek görselde üretmek işi dörtte bire indirir.

Nesne sayfası istemi (köşeli yerleri doldur):
> Create an image, square. A cut-out asset sheet for a paper collage film: exactly four separate objects in a 2x2 grid with very wide empty gaps between them, nothing touching or overlapping, each object complete and not cropped. Background: perfectly flat solid pure magenta #FF00FF everywhere, no gradient, no shadows on the background, no paper. Look of every object: 19th century museum photograph and engraving, rich detail, strong side light from the upper left, slightly aged print. Objects: (1) top left: [..]; (2) top right: [..]; (3) bottom left: [..]; (4) bottom right: [..]. No text, letters, numbers or labels.

Manzara şeritleri: `square, three stacked full-width horizontal photo strips of equal height separated by thick flat pure magenta #FF00FF bars, no text, no sky visible, vintage hand-tinted photograph look. Top strip: [..]. Middle strip: [..]. Bottom strip: [..].`
Renkli kâğıtlar: `square, 2x2 grid of four flat paper swatches with thick flat pure magenta #FF00FF bars between and around them: saffron orange gouache, deep teal, brown papyrus, midnight blue with tiny gold speckles. No text.`
Zemin (şart): `portrait 9:16, a flat scan of one empty sheet of old handmade rag paper filling the whole frame, warm ivory, visible fibres, evenly lit, no text, no objects.` Bunu `parca/kagit.jpg` olarak kopyala; köşede üreticinin damgası varsa önce o kenarı kırp.

Büyük görünecek nesneyi (genişliği 900 px üstü) tek başına üret. Pembe, mor ve macenta nesne isteme; zeminle birlikte silinir. Yazıyı görsel üreticiye yazdırma, film.js yazar. Gerçek kişi, marka, logo ve başkasının filminden kare kullanma.

## 3. Parçalara ayır
```
python3 parca_kes.py nesne ham/a.jpg parca bust pergel rulo kuyu     # soldan sağa, yukarıdan aşağı adlar
python3 parca_kes.py kagit ham/serit.jpg parca col deniz nil         # şerit ve renkli kâğıt
python3 parca_kes.py serit parca/bust.png parca bust 4               # bust-1..4: parçayı yırtık şeritlere böler
```
Çıkan sayı uyarısı gelirse görsele bak: nesneler birbirine değiyordur, yeniden üret. Her PNG'yi açıp gör.

## 4. film.js
`ornek/film.js` dosyasını örnek al. Görünen alan 1080x1920 birim: x -540..540, y -960..960. x sağa, y **yukarı** artar.

**Sahne:** `t` başlangıç, `sure`, `x`,`y` kâğıttaki yeri (y her sahnede +2150, x -250..250 arası gezsin), `sicak` 0 mavi, 1 bal rengi ışık; `[0.3,1,2.5]` 2,5. saniyede ısınır (bilgi geldiği an), `yaprak` 0-0.6 gölge, `kyak` yavaş yakınlaşma, `ky` yavaş kayma, `gecis` saniye.

**Öğeler** (hepsinde `x,y,t`; `t` sahne başına göre, geçişte görünsün diye ilk ikisi -0.5..0 olabilir; `cik` verilirse o saniyede gider):
- Parça `{p:'ad', w, r, z, giris}`: `giris` ust, alt, sol, sag ya da dus. `z` yükseklik (arkada 5, önde 40; büyük z daha uzun gölge). `dvr` saniyede dönme derecesi, `vx,vy` kayma, `sal` salınım, `zipla` yürüme zıplaması, `hazir:1` baştan yerinde.
- Yazı `{yazi, b, r, renk, kalin}`: `b` harf yüksekliği. En az 90.
- Kalem `{c:'cember',R}`, `{c:'cizgi',a:[x,y],b2:[x,y]}`, `{c:'ok',a,b2}`, `{c:'yay',R,a1,a2}`, `{c:'yol',nok:[[x,y],..]}`; `sure` çizilme süresi, `en` kalınlık 8-10. `a`, `b2` ve `nok` noktaları öğenin kendi `x,y` noktasına göredir; `x,y` yazmazsan sahnenin ortasına göre.
- Daire dilimi `{dilim:'turuncu', R, n:50, k:1, bas:90}`: `turuncu` dokusuyla n eşit dilimden k tanesi, `bas` derecesinden saat yönünde (90 = tepe). `dolu` dilimin doluluğu (varsayılan 0.86, aralıksız için 1), `icR` 0-1 ortası boş halka, `ara` dilimler arası saniye, `ac` tek dilimi dışarı iten birim. `n:1, k:1, dolu:1` tam daire verir.
- Işık lekesi `{parla:yarıçap, z}`.
- Altyazı: `FILM.altyazi = [['metin', başlangıç, bitiş], ..]` (saniye, filmin başına göre; satır en çok 28 harf).
- Yere düşen gölge `{golge:boy, aci, en, z}`: verilen noktadan uzar; güneşin tersine baksın.
Dosyadaki sıra çizim sırasıdır: sonra yazılan üstte durur.

**Kurallar**
- Parça, sözü söylendiği anda gelsin; bir saniyeden uzun süre hiçbir şey olmadan durma: yeni parça, kalem ya da ışık.
- Üç kat olsun: arkada renkli kâğıt ya da şerit, ortada ana nesne, önde küçük nesne. Bir nesne kareden taşabilir, yazı taşamaz.
- Yazı az: yer adı, rakam. Alttaki 450 birim (y -510 altı) altyazıya ve uygulama düğmelerine kalsın.
- Nesnenin duruşu anlatılanla aynı olsun (güneş nerede, gölge ne yana).

## 5. Bak, düzelt, kaydet
```
node kare.mjs pano.jpg "0,1.5,3,4.5,6,7.5" 4      # her sahneden en az üç an; görseli aç ve bak
node kaydet.mjs film.mp4                          # bütün film
BAS=5 node kaydet.mjs p2.mp4 5                    # 5. saniyeden başlayıp 5 saniye
```
Kayıt, filmin süresinin yaklaşık 5-11 katı sürer. Uzunsa parça parça kaydet, `liste.txt` içine `file 'p1.mp4'` satırları yaz, `ffmpeg -f concat -safe 0 -i liste.txt -c copy film.mp4` ile birleştir.
Panoda denetle: taşan yazı, üst üste binip okunmayan nesne, boş kalan yarı, sözle uyuşmayan görüntü. En az bir düzeltme turu yap. "Ekran kartı" hatası çıkarsa açık Chrome pencerelerini kapattırıp yeniden dene. "HATA görsel yok" çıkarsa film.js'teki adı `parca/` ile karşılaştır.
Film sessizdir. Ses varsa ekle: `ffmpeg -i film.mp4 -i ses.wav -c:v copy -c:a aac -shortest sesli.mp4`.

Teslimde söyle: dosyanın yeri, süresi, görsellerin nereden geldiği, denetleyemediğin bilgi.
