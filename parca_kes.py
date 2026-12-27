"""Macenta zeminli görsel sayfasını parçalara ayırır, her parçaya beyaz yırtık kâğıt kenarı verir.
  python3 parca_kes.py nesne sayfa.jpg cikti_klasoru ad1 ad2 ad3 ad4     (okuma sırası: soldan sağa, yukarıdan aşağı)
  python3 parca_kes.py kagit sayfa.jpg cikti_klasoru ad1 ad2 ...         (dolu şerit/kare parçalar: kenarı yırtılır)
  python3 parca_kes.py serit parca.png cikti_klasoru ad N                (hazır parçayı N yırtık şeride böler)
Gerekenler: numpy, opencv-python"""
import sys, zlib, numpy as np, cv2
from pathlib import Path

def gurultu(h, w, olcek, tohum):
    r = np.random.default_rng(tohum); a = np.zeros((h, w), np.float32); g = 1.0
    for o in (olcek, olcek / 3, olcek / 9):
        k = r.random((max(2, int(h / o) + 2), max(2, int(w / o) + 2)), np.float32)
        a += g * (cv2.resize(k, (w, h), interpolation=cv2.INTER_CUBIC) - .5); g *= .5
    return a / 1.75

def dolgu(a, p): return cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_CONSTANT, value=0)

def yirtik(rgb, m, tohum, ic=0., dis=21., kalin=11.):
    """m: 0-1 nesne maskesi. Nesnenin çevresine değişken kalınlıkta beyaz lifli kenar koyar."""
    h, w = m.shape
    d = cv2.distanceTransform((m < .5).astype(np.uint8), cv2.DIST_L2, 5) - cv2.distanceTransform((m >= .5).astype(np.uint8), cv2.DIST_L2, 5)
    n = gurultu(h, w, 60, tohum); ince = gurultu(h, w, 7, tohum + 1)
    dis_a = np.clip((dis + kalin * 2.2 * n + 5 * ince - d) / 1.6 + .5, 0, 1)
    ic_a = np.clip((ic - 1.5 - d) / 1.6 + .5, 0, 1)[..., None]
    lif = 242 + 22 * gurultu(h, w, 5, tohum + 2) + 12 * gurultu(h, w, 26, tohum + 3)
    golge = np.clip((d - ic) / max(dis, 1), 0, 1) * 9
    kagit = np.stack([lif - 12 - golge, lif - 4 - golge, lif - golge], -1)       # BGR, sıcak beyaz
    return np.dstack([np.clip(rgb * ic_a + kagit * (1 - ic_a), 0, 255), dis_a * 255]).astype(np.uint8)

def anahtar(im):
    b, g, r = [im[..., i].astype(np.float32) for i in range(3)]
    mac = np.minimum(r, b) - g                                                   # macentada yüksek
    a = 1 - np.clip((mac - 45) / 110, 0, 1)
    fazla = np.clip(np.minimum(r, b) - g - 6, 0, None)                           # sızan rengi sil
    tem = np.dstack([b - fazla, g, r - fazla])
    return tem, a

def bilesenler(a, en_az):
    n, et, ist, mer = cv2.connectedComponentsWithStats(cv2.morphologyEx((a > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))))
    k = [i for i in range(1, n) if ist[i, 4] > en_az]
    H = a.shape[0]; k.sort(key=lambda i: (round(mer[i][1] / H * 2.2), mer[i][0]))
    return et, ist, k

def main():
    kip, girdi, cik = sys.argv[1], sys.argv[2], Path(sys.argv[3]); adlar = sys.argv[4:]; cik.mkdir(parents=True, exist_ok=True)
    if kip == 'serit':
        im = cv2.imread(girdi, cv2.IMREAD_UNCHANGED); ad, N = adlar[0], int(adlar[1]); h, w = im.shape[:2]; t = zlib.crc32(ad.encode()) % 9999
        kes = [np.zeros(w) - 99] + [h * (i / N) + 26 * gurultu(1, w, 90, t + i)[0] * 2 + (np.linspace(-1, 1, w) * (18 if i % 2 else -14)) for i in range(1, N)] + [np.zeros(w) + h + 99]
        y = np.arange(h)[:, None]
        for i in range(N):
            m = ((y > kes[i]) & (y < kes[i + 1])).astype(np.float32) * (im[..., 3] / 255)
            s = yirtik(im[..., :3].astype(np.float32), m, t + 50 + i, 0, 9, 7); s[..., 3] = np.minimum(s[..., 3], np.where((y > kes[i] - 16) & (y < kes[i + 1] + 16), im[..., 3], 0))
            cv2.imwrite(str(cik / f'{ad}-{i + 1}.png'), s)
        return
    im = cv2.imread(girdi); tem, a = anahtar(im); et, ist, k = bilesenler(a, im.shape[0] * im.shape[1] * .004)
    if len(k) != len(adlar): print(f'UYARI: {len(k)} parça bulundu, {len(adlar)} ad verildi')
    for ad, i in zip(adlar, k):
        x, y, w, h = ist[i, :4]; t = zlib.crc32(ad.encode()) % 9999
        if kip == 'nesne':
            P = 40; m = np.where(cv2.dilate((et == i).astype(np.uint8), np.ones((5, 5))) > 0, a, 0)[y:y + h, x:x + w]
            ince = min(1., (m > .5).mean() * 1.9)                                   # sivri, ince nesnede kenar da ince
            s = yirtik(dolgu(tem[y:y + h, x:x + w], P), dolgu(m, P), t, 0, 9 + 12 * ince, 5 + 6 * ince)
        else:
            c = tem[y + 6:y + h - 6, x + (6 if x > 8 else 0):x + w - (6 if x + w < im.shape[1] - 8 else 0)]; hh, ww = c.shape[:2]
            m = np.zeros((hh, ww), np.float32); m[30:-30, 30:-30] = 1; n = gurultu(hh, ww, 110, t)
            d = cv2.distanceTransform((m > 0).astype(np.uint8), cv2.DIST_L2, 5); m = (d > 14 + 40 * n).astype(np.float32); m[d == 0] = 0
            s = yirtik(c, m, t, 0, 12, 10)
        cv2.imwrite(str(cik / f'{ad}.png'), s); print(ad, s.shape[1], s.shape[0])
main()
