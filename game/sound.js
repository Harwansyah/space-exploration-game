// Bunyi JELAJAH ANTARIKSA — disintesis WebAudio, tanpa file suara.

let konteks = null;
let hidup = true;

function dapatKonteks() {
  if (typeof window === 'undefined') return null;
  if (!konteks) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      konteks = new AC();
    } catch {
      return null;
    }
  }
  if (konteks.state === 'suspended') konteks.resume().catch(() => {});
  return konteks;
}

function nada(frek, dur, tipe = 'sine', volume = 0.12, tunda = 0) {
  if (!hidup) return;
  const ac = dapatKonteks();
  if (!ac) return;
  const mulai = ac.currentTime + tunda;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = tipe;
  osc.frequency.setValueAtTime(frek, mulai);
  gain.gain.setValueAtTime(volume, mulai);
  gain.gain.exponentialRampToValueAtTime(0.0001, mulai + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(mulai);
  osc.stop(mulai + dur + 0.02);
}

export const bunyi = {
  klik() { nada(660, 0.07, 'triangle', 0.08); },
  kumpul() { nada(523, 0.12, 'sine', 0.12); nada(784, 0.18, 'sine', 0.12, 0.09); },
  darat() { nada(392, 0.12, 'triangle', 0.12); nada(523, 0.12, 'triangle', 0.12, 0.08); nada(659, 0.2, 'triangle', 0.12, 0.16); },
  tabrak() { nada(140, 0.3, 'sawtooth', 0.16); nada(90, 0.35, 'square', 0.1, 0.05); },
  menang() { [523, 659, 784, 1047].forEach((f, i) => nada(f, 0.22, 'triangle', 0.12, i * 0.12)); },
  kalah() { [392, 330, 262, 196].forEach((f, i) => nada(f, 0.25, 'sine', 0.1, i * 0.14)); },
  sel() { nada(880, 0.1, 'sine', 0.1); nada(1175, 0.14, 'sine', 0.1, 0.07); },
};

export function aturSuara(nyala) { hidup = nyala; }
export function suaraHidup() { return hidup; }
