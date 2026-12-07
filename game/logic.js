// Mesin game JELAJAH ANTARIKSA — logika murni, tanpa DOM, bisa diuji di Node.
// Kapal terbang dengan gaya dorong + gesekan, mendarat di planet untuk mengumpulkan
// sumber daya, menghindari asteroid, dan menjaga bahan bakar sampai misi selesai.

import { VIEW, PLANETS, STATION, CELLS, ASTEROIDS, DURASI_MISI, BAHAN_BAKAR_AWAL, LAMBUNG_AWAL } from './planets.js';

export const POIN_PLANET = 200;
export const POIN_SEL = 25;
export const BONUS_WAKTU_PER_DETIK = 5;
export const BONUS_LAMBUNG_PER_POIN = 2;
export const JARAK_DOK = 26; // jarak ekstra dari tepi planet untuk bisa mendarat
export const KECEPATAN_DOK_MAX = 60; // px/detik — harus pelan untuk mendarat
export const BIAYA_DORONG_PER_DETIK = 6; // bahan bakar per detik mendorong
export const KERUSAKAN_ASTEROID = 12;
export const DARURAT_DETIK = 10; // tenggat saat bahan bakar habis

export function buatState(seed = 20261207) {
  return {
    seed,
    layar: 'judul', // judul | main | selesai
    kapal: { x: STATION.x, y: STATION.y + 52, vx: 0, vy: 0, sudut: -Math.PI / 2, mendorong: false },
    bahanBakar: BAHAN_BAKAR_AWAL,
    lambung: LAMBUNG_AWAL,
    skor: 0,
    kombo: 0,
    komboTerbaik: 0,
    sisaDetik: DURASI_MISI,
    berlalu: 0,
    dikunjungi: {}, // id planet -> true
    sumberDaya: {}, // nama sumber -> jumlah
    log: [],
    asteroid: ASTEROIDS.map((a) => ({ ...a, sudut: 0 })),
    sel: CELLS.map((c) => ({ ...c })),
    kebalSampai: 0,
    daruratSisa: null, // hitung mundur saat bahan bakar habis
    alasanSelesai: null, // menang | waktu | hancur | bahan-bakar
    umpan: 'Terbang ke planet, pelankan kapal, lalu tekan E untuk mendarat.',
    bisaDok: null, // planet yang sedang bisa didarati
    waktu: 0, // jam internal untuk animasi
  };
}

export function tambahLog(state, teks) {
  const menit = Math.floor(state.berlalu / 60);
  const detik = Math.floor(state.berlalu % 60);
  const cap = `${String(menit).padStart(2, '0')}:${String(detik).padStart(2, '0')}`;
  state.log.unshift({ waktu: cap, teks });
  if (state.log.length > 30) state.log.length = 30;
}

export function mulaiMisi(state) {
  const segar = buatState(state.seed);
  segar.layar = 'main';
  Object.assign(state, segar);
  tambahLog(state, 'Misi dimulai dari Stasiun Bumi. Kunjungi 6 planet!');
}

export function planetTerdekat(state) {
  let terbaik = null;
  let jarakTerbaik = Infinity;
  for (const p of PLANETS) {
    const dx = state.kapal.x - p.x;
    const dy = state.kapal.y - p.y;
    const j = Math.hypot(dx, dy) - p.r;
    if (j < jarakTerbaik) { jarakTerbaik = j; terbaik = p; }
  }
  return { planet: terbaik, jarak: jarakTerbaik };
}

export function kecepatanKapal(state) {
  return Math.hypot(state.kapal.vx, state.kapal.vy);
}

function selesai(state, alasan) {
  state.layar = 'selesai';
  state.alasanSelesai = alasan;
  if (alasan === 'menang') {
    const bonusWaktu = Math.round(state.sisaDetik) * BONUS_WAKTU_PER_DETIK;
    const bonusLambung = Math.round(state.lambung) * BONUS_LAMBUNG_PER_POIN;
    state.skor += bonusWaktu + bonusLambung;
    tambahLog(state, `MISI SELESAI! Bonus waktu +${bonusWaktu}, bonus lambung +${bonusLambung}.`);
  }
}

export function darat(state) {
  const target = state.bisaDok;
  if (!target || state.dikunjungi[target.id]) return false;
  state.dikunjungi[target.id] = true;
  state.sumberDaya[target.sumber] = (state.sumberDaya[target.sumber] || 0) + 1;
  state.kombo += 1;
  if (state.kombo > state.komboTerbaik) state.komboTerbaik = state.kombo;
  const pengali = Math.min(state.kombo, 3);
  const poin = POIN_PLANET * pengali;
  state.skor += poin;
  tambahLog(state, `Mendarat di ${target.nama} — dapat ${target.sumber} (+${poin}${pengali > 1 ? `, kombo x${pengali}` : ''}).`);
  state.umpan = `Dapat ${target.sumber} dari ${target.nama}! ${6 - Object.keys(state.dikunjungi).length} planet lagi.`;
  if (Object.keys(state.dikunjungi).length === PLANETS.length) {
    selesai(state, 'menang');
  }
  return true;
}

// Satu langkah simulasi. input: {atas,bawah,kiri,kanan,darat} boolean. dt dalam detik.
export function langkah(state, input, dt) {
  if (state.layar !== 'main') return;
  dt = Math.min(dt, 0.05);
  state.waktu += dt;
  state.berlalu += dt;
  state.sisaDetik -= dt;
  if (state.sisaDetik <= 0) {
    state.sisaDetik = 0;
    selesai(state, 'waktu');
    return;
  }

  const k = state.kapal;
  const DORONG = 260;
  let ax = 0;
  let ay = 0;
  if (input.atas) ay -= 1;
  if (input.bawah) ay += 1;
  if (input.kiri) ax -= 1;
  if (input.kanan) ax += 1;
  const adaArah = ax !== 0 || ay !== 0;
  k.mendorong = false;
  if (adaArah && state.bahanBakar > 0) {
    const panjang = Math.hypot(ax, ay);
    ax /= panjang; ay /= panjang;
    k.vx += ax * DORONG * dt;
    k.vy += ay * DORONG * dt;
    k.sudut = Math.atan2(ay, ax);
    k.mendorong = true;
    state.bahanBakar = Math.max(0, state.bahanBakar - BIAYA_DORONG_PER_DETIK * dt);
    if (state.bahanBakar === 0 && state.daruratSisa === null) {
      state.daruratSisa = DARURAT_DETIK;
      tambahLog(state, 'BAHAN BAKAR HABIS! Cari sel bahan bakar atau mendarat — 10 detik lagi!');
    }
  }

  // Gesekan ruang angkasa (pelan) + batas kecepatan.
  const gesek = Math.pow(0.55, dt);
  k.vx *= gesek; k.vy *= gesek;
  const cepat = Math.hypot(k.vx, k.vy);
  const CEPAT_MAX = 250;
  if (cepat > CEPAT_MAX) { k.vx = (k.vx / cepat) * CEPAT_MAX; k.vy = (k.vy / cepat) * CEPAT_MAX; }
  k.x += k.vx * dt;
  k.y += k.vy * dt;
  // Pantul di tepi peta.
  if (k.x < 14) { k.x = 14; k.vx = Math.abs(k.vx) * 0.5; }
  if (k.x > VIEW.w - 14) { k.x = VIEW.w - 14; k.vx = -Math.abs(k.vx) * 0.5; }
  if (k.y < 14) { k.y = 14; k.vy = Math.abs(k.vy) * 0.5; }
  if (k.y > VIEW.h - 14) { k.y = VIEW.h - 14; k.vy = -Math.abs(k.vy) * 0.5; }

  // Planet bisa didarati? Harus dekat DAN pelan.
  const { planet, jarak } = planetTerdekat(state);
  const pelan = kecepatanKapal(state) < KECEPATAN_DOK_MAX;
  state.bisaDok = jarak <= JARAK_DOK && pelan && !state.dikunjungi[planet.id] ? planet : null;
  if (input.darat && state.bisaDok) darat(state);
  if (state.layar !== 'main') return;

  // Asteroid melayang dan memantul di tepi.
  for (const a of state.asteroid) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.sudut += a.putar * dt;
    if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx); }
    if (a.x > VIEW.w - a.r) { a.x = VIEW.w - a.r; a.vx = -Math.abs(a.vx); }
    if (a.y < a.r) { a.y = a.r; a.vy = Math.abs(a.vy); }
    if (a.y > VIEW.h - a.r) { a.y = VIEW.h - a.r; a.vy = -Math.abs(a.vy); }
  }

  // Tabrakan asteroid (sekali per 1,5 detik).
  if (state.waktu >= state.kebalSampai) {
    for (const a of state.asteroid) {
      const j = Math.hypot(k.x - a.x, k.y - a.y);
      if (j < a.r + 12) {
        state.lambung -= KERUSAKAN_ASTEROID;
        state.kombo = 0;
        state.kebalSampai = state.waktu + 1.5;
        const nx = (k.x - a.x) / (j || 1);
        const ny = (k.y - a.y) / (j || 1);
        k.vx = nx * 180; k.vy = ny * 180;
        tambahLog(state, `Tabrakan asteroid! Lambung -${KERUSAKAN_ASTEROID}. Kombo putus.`);
        state.umpan = 'Aduh, kena asteroid! Lambung berkurang — hati-hati.';
        if (state.lambung <= 0) {
          state.lambung = 0;
          selesai(state, 'hancur');
          return;
        }
        break;
      }
    }
  }

  // Sel bahan bakar.
  for (const sel of state.sel) {
    if (sel.diambil) continue;
    if (Math.hypot(k.x - sel.x, k.y - sel.y) < 22) {
      sel.diambil = true;
      state.bahanBakar = Math.min(100, state.bahanBakar + 40);
      state.skor += POIN_SEL;
      state.daruratSisa = null;
      tambahLog(state, `Sel bahan bakar diambil (+40, +${POIN_SEL} poin).`);
    }
  }

  // Hitung mundur darurat.
  if (state.daruratSisa !== null) {
    state.daruratSisa -= dt;
    if (state.daruratSisa <= 0) {
      state.daruratSisa = 0;
      selesai(state, 'bahan-bakar');
    }
  }
}

export function jumlahDikunjungi(state) {
  return Object.keys(state.dikunjungi).length;
}

export function formatWaktu(detik) {
  const d = Math.max(0, Math.ceil(detik));
  return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
}
