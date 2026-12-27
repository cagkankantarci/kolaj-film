// Örnek: iki sahne. t değerleri saniye; öğe t'si kendi sahnesinin başına göre. x sağa, y yukarı artar, (0,0) sahnenin ortası.
window.FILM = {sure: 10, kagit: 'parca/kagit.jpg', sahneler: [
  {t: 0, sure: 5, x: 0, y: 0, sicak: [.3, 1, 2.5], yaprak: .4, kyak: .07, ky: 60, ogeler: [
    {p: 'col', x: 0, y: -420, w: 1700, r: -1.5, t: 0, z: 10, giris: 'sol'},
    {p: 'gunes', x: 280, y: 700, w: 380, t: .5, z: 30, giris: 'ust', dvr: 5},
    {p: 'cubuk', x: 60, y: -90, w: 320, t: .9, z: 34, giris: 'alt'},
    {golge: 480, aci: 192, x: 30, y: -510, t: 1.8, en: 40, z: 28},
    {yazi: 'gölge', x: -250, y: 200, b: 130, r: -4, t: 2.6},
    {c: 'ok', a: [-250, 120], b2: [-190, -480], t: 3.0, sure: .6, en: 9}]},
  {t: 5, sure: 5, x: 160, y: 2150, sicak: 1, kyak: .07, ky: 60, ogeler: [
    {p: 'turuncu', x: 120, y: 420, w: 800, r: 8, t: -.4, z: 5, giris: 'sag'},
    {p: 'dunya', x: 0, y: 60, w: 880, t: -.1, z: 14, giris: 'dus', kiv: 4},
    {c: 'cember', x: 0, y: 60, R: 490, t: .7, sure: 1.1, en: 10},
    {yazi: '1/50', x: 200, y: 720, b: 200, r: 5, t: 2, kalin: 8}]}
]};
