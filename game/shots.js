// Adegan panggung untuk screenshot (?shot=start|play|end).
// Menata state game jadi tampilan tetap yang mudah dibaca juri:
// start = layar judul + cara main, play = misi berjalan, end = misi selesai.
// Tidak dipakai saat bermain biasa (tanpa ?shot=).

import { mulaiMisi, tambahLog } from './logic.js';
import { PLANETS } from './planets.js';

// Misi berjalan: dua planet sudah dikunjungi, kapal dekat Samudra, log terisi.
export function stagePlay(state) {
  mulaiMisi(state);
  state.kapal.x = 300;
  state.kapal.y = 210;
  state.kapal.vx = 42;
  state.kapal.vy = 18;
  state.kapal.sudut = Math.atan2(18, 42);
  state.kapal.mendorong = true;
  state.dikunjungi = { arunika: true, senja: true };
  state.sumberDaya = { 'Kristal Surya': 1, 'Gas Nebula': 1 };
  state.skor = 640;
  state.kombo = 2;
  state.komboTerbaik = 2;
  state.bahanBakar = 68;
  state.sisaDetik = 96;
  state.berlalu = 54;
  state.sel[0].diambil = true;
  state.sel[3].diambil = true;
  state.log = [];
  tambahLog(state, 'Mendarat di Senja — dapat Gas Nebula (+400, kombo x2).');
  tambahLog(state, 'Sel bahan bakar diambil (+40, +25 poin).');
  tambahLog(state, 'Mendarat di Arunika — dapat Kristal Surya (+200).');
  tambahLog(state, 'Misi dimulai dari Stasiun Bumi. Kunjungi 6 planet!');
  state.umpan = 'Bagus! 2 planet sudah dikunjungi. Lanjut ke Samudra di tengah peta.';
  state.layar = 'main';
  return state;
}

// Misi selesai: semua planet dikunjungi, skor akhir, rekor baru.
export function stageEnd(state) {
  mulaiMisi(state);
  for (const p of PLANETS) state.dikunjungi[p.id] = true;
  state.sumberDaya = {
    'Kristal Surya': 1, 'Gas Nebula': 1, 'Es Air': 1,
    'Bijih Besi': 1, 'Flora Langka': 1, 'Artefak Kuno': 1,
  };
  state.skor = 1840;
  state.komboTerbaik = 3;
  state.bahanBakar = 34;
  state.lambung = 88;
  state.sisaDetik = 41;
  state.berlalu = 109;
  state.log = [];
  tambahLog(state, 'Mendarat di Puspa — dapat Artefak Kuno (+600, kombo x3).');
  tambahLog(state, 'Mendarat di Embun — dapat Flora Langka (+400, kombo x2).');
  tambahLog(state, 'Mendarat di Karang — dapat Bijih Besi (+200).');
  tambahLog(state, 'Mendarat di Samudra — dapat Es Air (+200).');
  tambahLog(state, 'Mendarat di Senja — dapat Gas Nebula (+200).');
  tambahLog(state, 'Mendarat di Arunika — dapat Kristal Surya (+200).');
  state.layar = 'selesai';
  state.alasanSelesai = 'menang';
  return state;
}

export function stageShot(shot, state) {
  if (shot === 'play') return stagePlay(state);
  if (shot === 'end') return stageEnd(state);
  return state; // 'start' atau lainnya: layar judul biasa
}
