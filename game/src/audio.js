let audio = null;

function context() {
  if (typeof window === 'undefined') return null;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  if (!audio) {
    try { audio = new Audio(); } catch { return null; }
  }
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  return audio;
}

export function playCue(kind) {
  const ac = context();
  if (!ac) return;
  try {
    const oscillator = ac.createOscillator();
    const gain = ac.createGain();
    const now = ac.currentTime;
    const tones = kind === 'block' ? [230, 112] : kind === 'ko' ? [180, 80] : [390, 150];
    oscillator.type = kind === 'block' ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(tones[0], now);
    oscillator.frequency.exponentialRampToValueAtTime(tones[1], now + (kind === 'ko' ? 0.22 : 0.075));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === 'ko' ? 0.14 : 0.075, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'ko' ? 0.24 : 0.09));
    oscillator.connect(gain);
    gain.connect(ac.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.26);
  } catch {
    // Browsers that restrict audio leave the fight playable and silent.
  }
}
