// Penghubung JELAJAH ANTARIKSA: input keyboard + mouse, loop animasi,
// pembaruan HUD dan log, ganti layar judul/main/selesai.

import { buatState, mulaiMisi, langkah, darat, formatWaktu, jumlahDikunjungi } from './logic.js';
import { PLANETS } from './planets.js';
import { gambar } from './render.js';
import { bunyi, aturSuara, suaraHidup } from './sound.js';
import { stageShot } from './shots.js';

const state = buatState(20261207);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

const canvas = document.getElementById('peta');
const ctx = canvas.getContext('2d');

const el = (id) => document.getElementById(id);
const layarMulai = el('layar-mulai');
const layarMain = el('layar-main');
const layarSelesai = el('layar-selesai');

const input = { atas: false, bawah: false, kiri: false, kanan: false, darat: false };
let kunciE = false;

const PETA_TOMBOl = {
  ArrowUp: 'atas', KeyW: 'atas',
  ArrowDown: 'bawah', KeyS: 'bawah',
  ArrowLeft: 'kiri', KeyA: 'kiri',
  ArrowRight: 'kanan', KeyD: 'kanan',
};

window.addEventListener('keydown', (e) => {
  if (PETA_TOMBOl[e.code] !== undefined) {
    input[PETA_TOMBOl[e.code]] = true;
    e.preventDefault();
  }
  if (e.code === 'KeyE' && !kunciE) {
    kunciE = true;
    cobaDarat();
  }
  if (e.code === 'Enter' && state.layar === 'judul') el('btn-mulai').click();
  if (e.code === 'Enter' && state.layar === 'selesai') el('btn-ulang').click();
});
window.addEventListener('keyup', (e) => {
  if (PETA_TOMBOl[e.code] !== undefined) input[PETA_TOMBOl[e.code]] = false;
  if (e.code === 'KeyE') kunciE = false;
});

// Klik planet di peta = mendarat (kalau sedang bisa didarati).
canvas.addEventListener('click', (e) => {
  if (state.layar !== 'main') return;
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  if (state.bisaDok) {
    const p = state.bisaDok;
    if (Math.hypot(x - p.x, y - p.y) < p.r + 40) cobaDarat();
  }
});

function cobaDarat() {
  if (state.layar !== 'main' || !state.bisaDok) return;
  if (darat(state)) {
    bunyi.darat();
    if (state.layar === 'selesai') tampilkanAkhir();
  }
}

function tampilkanLayar(nama) {
  for (const [layar, elemen] of [['judul', layarMulai], ['main', layarMain], ['selesai', layarSelesai]]) {
    elemen.classList.toggle('aktif', layar === nama);
  }
}

function mulai() {
  bunyi.klik();
  mulaiMisi(state);
  tampilkanLayar('main');
  perbaruiHUD();
}

function tampilkanAkhir() {
  const judul = { menang: 'MISI SELESAI!', waktu: 'WAKTU HABIS!', hancur: 'KAPAL HANCUR!', 'bahan-bakar': 'BAHAN BAKAR HABIS!' }[state.alasanSelesai] || 'MISI SELESAI';
  el('judul-akhir').textContent = judul;
  el('skor-akhir').textContent = state.skor.toLocaleString('id-ID');
  el('planet-akhir').textContent = `${jumlahDikunjungi(state)} / ${PLANETS.length}`;
  el('kombo-akhir').textContent = `x${Math.max(1, state.komboTerbaik)}`;
  el('waktu-akhir').textContent = formatWaktu(state.berlalu);
  const daftar = el('daftar-akhir');
  daftar.innerHTML = '';
  for (const nama of Object.keys(state.sumberDaya)) {
    const li = document.createElement('li');
    li.textContent = `✓ ${nama}`;
    daftar.appendChild(li);
  }
  if (daftar.children.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Belum ada sumber daya yang dikumpulkan.';
    daftar.appendChild(li);
  }
  const terbaik = Number(localStorage.getItem('jelajah-antariksa-terbaik') || 0);
  const rekor = state.skor > terbaik;
  if (rekor) localStorage.setItem('jelajah-antariksa-terbaik', String(state.skor));
  el('rekor-baru').style.display = rekor ? 'block' : 'none';
  el('terbaik-akhir').textContent = Math.max(terbaik, state.skor).toLocaleString('id-ID');
  if (state.alasanSelesai === 'menang') bunyi.menang();
  else bunyi.kalah();
  tampilkanLayar('selesai');
}

el('btn-mulai').addEventListener('click', mulai);
el('btn-ulang').addEventListener('click', () => { bunyi.klik(); mulai(); });
el('btn-judul').addEventListener('click', () => {
  bunyi.klik();
  Object.assign(state, buatState(state.seed));
  tampilkanLayar('judul');
  perbaruiHUD();
});
el('btn-darat').addEventListener('click', cobaDarat);
el('btn-suara').addEventListener('click', () => {
  aturSuara(!suaraHidup());
  el('btn-suara').textContent = suaraHidup() ? 'Suara: Hidup' : 'Suara: Mati';
  bunyi.klik();
});

function perbaruiHUD() {
  el('skor').textContent = state.skor.toLocaleString('id-ID');
  el('waktu').textContent = formatWaktu(state.sisaDetik);
  el('bar-waktu').style.width = `${(state.sisaDetik / 150) * 100}%`;
  el('bahan-bakar').textContent = `${Math.round(state.bahanBakar)}%`;
  el('bar-bahan-bakar').style.width = `${state.bahanBakar}%`;
  el('bar-bahan-bakar').classList.toggle('rendah', state.bahanBakar < 25);
  el('lambung').textContent = `${Math.round(state.lambung)}%`;
  el('bar-lambung').style.width = `${state.lambung}%`;
  el('bar-lambung').classList.toggle('rendah', state.lambung < 30);
  el('planet').textContent = `${jumlahDikunjungi(state)} / ${PLANETS.length}`;
  el('kombo').textContent = state.kombo > 1 ? `Kombo x${Math.min(state.kombo, 3)}` : '';
  el('umpan').textContent = state.umpan;
  el('btn-darat').disabled = !state.bisaDok;
  el('btn-darat').textContent = state.bisaDok ? `Mendarat di ${state.bisaDok.nama} (E)` : 'Mendarat (E)';

  // Chip sumber daya.
  const chips = el('chip-sumber');
  chips.innerHTML = '';
  for (const p of PLANETS) {
    const chip = document.createElement('span');
    chip.className = 'chip' + (state.dikunjungi[p.id] ? ' dapat' : '');
    chip.style.setProperty('--warna-chip', p.warna);
    chip.textContent = `${state.dikunjungi[p.id] ? '✓ ' : ''}${p.sumber}`;
    chips.appendChild(chip);
  }

  // Log penemuan.
  const daftarLog = el('daftar-log');
  daftarLog.innerHTML = '';
  for (const entri of state.log) {
    const li = document.createElement('li');
    const jam = document.createElement('span');
    jam.className = 'jam-log';
    jam.textContent = entri.waktu;
    li.appendChild(jam);
    li.appendChild(document.createTextNode(` ${entri.teks}`));
    daftarLog.appendChild(li);
  }
  if (state.log.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Belum ada penemuan. Terbang ke planet terdekat!';
    daftarLog.appendChild(li);
  }
}

let terakhir = performance.now();
let hudTerakhir = 0;
function putar(sekarang) {
  const dt = Math.min((sekarang - terakhir) / 1000, 0.05);
  terakhir = sekarang;
  if (state.layar === 'main') {
    langkah(state, input, dt);
    if (state.layar === 'selesai') tampilkanAkhir();
  }
  gambar(ctx, state); // peta selalu digambar — di balik layar judul pun terlihat
  if (sekarang - hudTerakhir > 100) {
    hudTerakhir = sekarang;
    if (state.layar === 'main') perbaruiHUD();
  }
  requestAnimationFrame(putar);
}

// Layar awal.
const terbaikAwal = Number(localStorage.getItem('jelajah-antariksa-terbaik') || 0);
el('terbaik-mulai').textContent = terbaikAwal.toLocaleString('id-ID');
tampilkanLayar(state.layar === 'main' ? 'main' : state.layar === 'selesai' ? 'selesai' : 'judul');
if (state.layar === 'selesai') tampilkanAkhir();
gambar(ctx, state);
perbaruiHUD();
requestAnimationFrame(putar);
