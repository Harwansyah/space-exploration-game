[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Harwansyah/space-exploration-game/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Harwansyah/space-exploration-game/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

# JELAJAH ANTARIKSA

Game eksplorasi luar angkasa Bahasa Indonesia untuk [make.fun — Make the best space exploration game](https://make.fun/c/best-space-exploration-game-20261204-1200). Terbang dengan kapalmu melintasi peta bintang, kunjungi 6 planet, kumpulkan sumber daya, dan hindari asteroid — sebelum waktu 150 detik habis.

## Cara main

Buka `game/index.html` di browser desktop (atau jalankan server statis di folder `game/`, mis. `python3 -m http.server`, lalu buka http://localhost:8000).

- **WASD / tombol panah** — terbang (kapal meluncur dengan gaya dorong; rem dengan arah berlawanan)
- **E** atau **klik planet** — mendarat saat kapal sudah dekat dan pelan
- Setiap pendaratan memberi **sumber daya + poin** dan tercatat di Log Penemuan
- **Sel kuning (+40)** — ambil untuk mengisi bahan bakar

## Aturan

- Misi 150 detik. Kunjungi semua 6 planet: Arunika (Kristal Surya), Senja (Gas Nebula), Samudra (Es Air), Karang (Bijih Besi), Embun (Flora Langka), Puspa (Artefak Kuno).
- Pendaratan: +200 poin. Tabrakan asteroid: lambung -12 dan kombo putus. Lambung 0 = kapal hancur.
- Bahan bakar berkurang saat mendorong; kalau habis, ada hitung mundur darurat 10 detik — ambil sel bahan bakar atau mendarat sebelum habis.
- Menang (semua planet dikunjungi) memberi bonus waktu +5/detik tersisa dan bonus lambung +2/poin tersisa. Skor terbaik tersimpan di localStorage.

## Twist-nya: Kombo Penjelajah & Bahan Bakar

- **Kombo Penjelajah** — mendarat di planet beruntun tanpa kena asteroid menaikkan pengali poin sampai **x3**; satu tabrakan memutus kombo.
- **Bahan Bakar** — mendorong menghabiskan bahan bakar; sel kuning yang mengambang mengisinya +40. Kehabisan bahan bakar memicu hitung mundur darurat 10 detik.

## Struktur

- `game/index.html` — layar judul, permainan, dan akhir misi
- `game/styles.css` — tampilan (tema luar angkasa gelap, HUD + panel log)
- `game/planets.js` — data planet, stasiun, asteroid, sel bahan bakar, bintang latar
- `game/logic.js` — mesin game: fisika kapal, pendaratan, tabrakan, bahan bakar, skor, log
- `game/render.js` — gambar peta ke canvas (bintang, nebula, planet, kapal, asteroid)
- `game/sound.js` — bunyi WebAudio (disintesis, tanpa file)
- `game/shots.js` — adegan `?shot=start|play|end` untuk screenshot
- `game/main.js` — penghubung layar, klik, dan keyboard
- `main.ts` — entrypoint: menyalin `game/` + `screenshots/` dan menulis `dossier.json`
- `screenshots/` — 3 screenshot asli dari kode game (judul, misi berjalan, misi selesai)
