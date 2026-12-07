// Gambar peta antariksa JELAJAH ANTARIKSA ke canvas: bintang, nebula, stasiun,
// planet, sel bahan bakar, asteroid, dan kapal pemain.

import { VIEW, PLANETS, STATION, bintangLatar } from './planets.js';

let bintang = null;
let nebula = null;

function siapkanLatar(seed) {
  if (bintang && nebula) return;
  bintang = bintangLatar(seed);
  // Tiga kabut nebula besar di latar belakang.
  nebula = [
    { x: 200, y: 150, r: 190, warna: '88, 60, 180' },
    { x: 700, y: 420, r: 220, warna: '30, 90, 160' },
    { x: 450, y: 520, r: 150, warna: '180, 60, 90' },
  ];
}

function gambarPlanet(ctx, p, dikunjungi, t) {
  // Halo cahaya planet.
  const halo = ctx.createRadialGradient(p.x, p.y, p.r * 0.6, p.x, p.y, p.r * 2.1);
  halo.addColorStop(0, p.warna + '44');
  halo.addColorStop(1, p.warna + '00');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.1, 0, Math.PI * 2); ctx.fill();

  // Bola planet dengan gradasi.
  const g = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.15, p.x, p.y, p.r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, p.warna);
  g.addColorStop(1, '#0b1026');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();

  // Cincin planet kalau sudah dikunjungi (tanda selesai).
  if (dikunjungi) {
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r + 9, (p.r + 9) * 0.32, -0.35, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✓', p.x + p.r + 12, p.y - p.r - 2);
  }

  // Nama planet + sumber daya di bawahnya.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(p.nama, p.x, p.y + p.r + 20);
  ctx.fillStyle = p.warna;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(p.sumber, p.x, p.y + p.r + 37);

  // Denyut halus penanda planet yang belum dikunjungi.
  if (!dikunjungi) {
    const denyut = 0.45 + 0.3 * Math.sin(t * 2.4 + p.x);
    ctx.strokeStyle = `rgba(255,255,255,${denyut})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 16, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
}

function gambarKapal(ctx, kapal, kebal, t) {
  ctx.save();
  ctx.translate(kapal.x, kapal.y);
  ctx.rotate(kapal.sudut + Math.PI / 2);
  // Api pendorong saat kapal mendorong.
  if (kapal.mendorong) {
    const api = 12 + Math.random() * 10;
    const grad = ctx.createLinearGradient(0, 10, 0, 10 + api);
    grad.addColorStop(0, '#fde68a');
    grad.addColorStop(1, '#f97316');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-6, 10); ctx.lineTo(0, 10 + api); ctx.lineTo(6, 10);
    ctx.closePath(); ctx.fill();
  }
  // Badan kapal: segitiga dengan kokpit.
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -15); ctx.lineTo(10, 10); ctx.lineTo(0, 5); ctx.lineTo(-10, 10);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.arc(0, -4, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Perisai berkedip saat kebal setelah tabrakan.
  if (kebal) {
    const alpha = 0.35 + 0.25 * Math.sin(t * 14);
    ctx.strokeStyle = `rgba(56,189,248,${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(kapal.x, kapal.y, 22, 0, Math.PI * 2); ctx.stroke();
  }
}

function gambarAsteroid(ctx, a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.sudut);
  ctx.fillStyle = '#78716c';
  ctx.strokeStyle = '#44403c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const sisi = 8;
  for (let i = 0; i < sisi; i++) {
    const sudut = (i / sisi) * Math.PI * 2;
    const rr = a.r * (0.78 + 0.22 * Math.sin(i * 2.7 + a.x));
    const px = Math.cos(sudut) * rr;
    const py = Math.sin(sudut) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#57534e';
  ctx.beginPath(); ctx.arc(-a.r * 0.25, -a.r * 0.2, a.r * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function gambar(ctx, state) {
  siapkanLatar(state.seed);
  const t = state.waktu;
  // Langit.
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // Nebula.
  for (const n of nebula) {
    const g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
    g.addColorStop(0, `rgba(${n.warna},0.20)`);
    g.addColorStop(1, `rgba(${n.warna},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }

  // Bintang berkelip.
  for (const b of bintang) {
    const c = b.cerah * (0.75 + 0.25 * Math.sin(t * 1.5 + b.kedip));
    ctx.fillStyle = `rgba(255,255,255,${c.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
  }

  // Stasiun Bumi.
  ctx.save();
  ctx.translate(STATION.x, STATION.y);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, STATION.r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#0c4a6e';
  ctx.beginPath(); ctx.arc(0, 0, STATION.r - 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(-STATION.r - 8, -3, 10, 6);
  ctx.fillRect(STATION.r - 2, -3, 10, 6);
  ctx.restore();
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(STATION.nama, STATION.x, STATION.y - STATION.r - 10);

  // Planet.
  for (const p of PLANETS) gambarPlanet(ctx, p, !!state.dikunjungi[p.id], t);

  // Sel bahan bakar.
  for (const sel of state.sel) {
    if (sel.diambil) continue;
    const denyut = 1 + 0.15 * Math.sin(t * 4 + sel.x);
    ctx.save();
    ctx.translate(sel.x, sel.y);
    ctx.rotate(Math.PI / 4);
    ctx.scale(denyut, denyut);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.strokeRect(-7, -7, 14, 14);
    ctx.restore();
    ctx.fillStyle = '#fde68a';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+40', sel.x, sel.y + 24);
  }

  // Asteroid.
  for (const a of state.asteroid) gambarAsteroid(ctx, a);

  // Kapal (kedip saat kebal).
  const kebal = state.waktu < state.kebalSampai;
  if (!kebal || Math.floor(t * 12) % 2 === 0) gambarKapal(ctx, state.kapal, kebal, t);

  // Prompt mendarat.
  if (state.bisaDok) {
    const p = state.bisaDok;
    ctx.fillStyle = 'rgba(5,10,25,0.85)';
    const teks = `Tekan E — Mendarat di ${p.nama}`;
    ctx.font = 'bold 15px system-ui, sans-serif';
    const lebar = ctx.measureText(teks).width + 24;
    const bx = Math.max(8, Math.min(VIEW.w - lebar - 8, p.x - lebar / 2));
    const by = p.y - p.r - 52;
    ctx.beginPath();
    ctx.roundRect(bx, by, lebar, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#bbf7d0';
    ctx.textAlign = 'center';
    ctx.fillText(teks, bx + lebar / 2, by + 20);
  }

  // Peringatan darurat bahan bakar.
  if (state.daruratSisa !== null && state.layar === 'main') {
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`⚠ BAHAN BAKAR HABIS — ${Math.ceil(state.daruratSisa)} detik lagi!`, VIEW.w / 2, 30);
  }
}
