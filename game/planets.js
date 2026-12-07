// Dunia JELAJAH ANTARIKSA: peta bintang, planet, stasiun, asteroid, sel bahan bakar.
// Semua posisi tetap (bukan acak) supaya permainan adil dan screenshot bisa diulang;
// RNG berseme hanya dipakai untuk variasi kecil (bintang latar, arah asteroid).

export const VIEW = { w: 880, h: 600 };

// Enam planet yang wajib dikunjungi. Tiap planet punya satu sumber daya khas.
export const PLANETS = [
  { id: 'arunika', nama: 'Arunika', sumber: 'Kristal Surya', warna: '#f59e0b', x: 140, y: 120, r: 34, cerita: 'Kristal yang menyimpan cahaya matahari.' },
  { id: 'senja', nama: 'Senja', sumber: 'Gas Nebula', warna: '#a855f7', x: 700, y: 110, r: 30, cerita: 'Gas ungu yang berkilau seperti senja.' },
  { id: 'samudra', nama: 'Samudra', sumber: 'Es Air', warna: '#38bdf8', x: 430, y: 300, r: 40, cerita: 'Es murni untuk bekal kru.' },
  { id: 'karang', nama: 'Karang', sumber: 'Bijih Besi', warna: '#ef4444', x: 170, y: 470, r: 30, cerita: 'Bijih besi untuk perbaikan kapal.' },
  { id: 'embun', nama: 'Embun', sumber: 'Flora Langka', warna: '#22c55e', x: 620, y: 430, r: 34, cerita: 'Tumbuhan yang hanya tumbuh di sini.' },
  { id: 'puspa', nama: 'Puspa', sumber: 'Artefak Kuno', warna: '#eab308', x: 790, y: 300, r: 26, cerita: 'Artefak peradaban yang hilang.' },
];

export const STATION = { nama: 'Stasiun Bumi', x: 430, y: 88, r: 22 };

// Sel bahan bakar mengambang: +40 bahan bakar kalau disentuh.
export const CELLS = [
  { x: 300, y: 210, diambil: false },
  { x: 560, y: 200, diambil: false },
  { x: 250, y: 350, diambil: false },
  { x: 700, y: 520, diambil: false },
  { x: 470, y: 520, diambil: false },
];

// Asteroid melayang: tabrakan mengurangi lambung kapal.
export const ASTEROIDS = [
  { x: 320, y: 90, r: 14, vx: 9, vy: 6, putar: 0.4 },
  { x: 560, y: 330, r: 17, vx: -8, vy: 7, putar: -0.3 },
  { x: 230, y: 280, r: 12, vx: 7, vy: -9, putar: 0.5 },
  { x: 650, y: 210, r: 15, vx: -6, vy: -8, putar: -0.45 },
  { x: 90, y: 300, r: 13, vx: 10, vy: 4, putar: 0.35 },
  { x: 800, y: 470, r: 16, vx: -9, vy: -5, putar: -0.25 },
  { x: 420, y: 560, r: 12, vx: 6, vy: 8, putar: 0.6 },
  { x: 530, y: 60, r: 11, vx: -7, vy: 9, putar: -0.5 },
];

export const DURASI_MISI = 150; // detik
export const BAHAN_BAKAR_AWAL = 100;
export const LAMBUNG_AWAL = 100;

// RNG kecil berseme (mulberry32) untuk bintang latar dan variasi visual.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bintang latar: 140 titik dengan posisi dan kecerahan tetap per seme.
export function bintangLatar(seed) {
  const rng = mulberry32(seed);
  const bintang = [];
  for (let i = 0; i < 140; i++) {
    bintang.push({
      x: rng() * VIEW.w,
      y: rng() * VIEW.h,
      r: 0.6 + rng() * 1.6,
      cerah: 0.25 + rng() * 0.75,
      kedip: rng() * Math.PI * 2,
    });
  }
  return bintang;
}
