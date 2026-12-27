# Kolaj film

Bir konuyu yırtık kâğıt kolajı tarzında dikey kısa filme çeviren Claude Code yönergesi (skill). Gölgeyle dünyanın çevresini ölçen adamın filmi bununla aynı motorla yapıldı.

## Kullanmak için
1. Bilgisayarında şunlar olsun: Claude Code, Google Chrome, Node 22+, ffmpeg, Python 3.
2. Bu sayfada **Code → Download ZIP** ile dosyaları indir, aç.
3. Klasörün adını `kolaj-film` yap ve `~/.claude/skills/` içine koy (Windows: `C:\Users\ADIN\.claude\skills\`).
4. Boş bir klasörde Claude Code'u aç ve yaz: `Şu konuyla 30 saniyelik kolaj film yap: ...`

Claude sahneleri ve görsel istemlerini yazar. Görselleri Gemini gibi bir araçta üretip klasöre koyarsın; gerisini Claude birleştirir, sana mp4 verir.

## Bilmen gerekenler
- Telefonda ve claude.ai sohbetinde çalışmaz.
- Film sessizdir. Seslendirme ve müzik ayrıca eklenir.
- Kayıt, filmin süresinin yaklaşık 5-11 katı sürer.
- Mac'te baştan sona denendi. Windows'ta yalnız film motoru ve kayıt denendi; Chrome'un ekran kartı bağlantısı ara sıra koptu, betik bunu fark edip kendisi yeniden dener. Linux denenmedi.
- `ornek/parca/` içindeki görseller Gemini ile üretildi.

three.js MIT lisanslıdır: `THREE-LICENSE.txt`.
