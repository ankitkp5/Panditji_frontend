// Notification "ding" — WebAudio se banti hai, koi mp3 file nahi chahiye.
// Browser rule: user ke click ke bina sound nahi bajti, isliye enableSound() button click par chalao.
let ctx = null;
let unlocked = false;

export function isSoundOn() { return unlocked; }

export async function enableSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') await ctx.resume();
    unlocked = true;
    playSound();               // test ding, taaki user ko pata chale sound chalu hai
    return true;
  } catch {
    return false;
  }
}

export function playSound() {
  if (!unlocked || !ctx) return;
  try {
    const now = ctx.currentTime;
    [[880, 0], [1320, 0.18]].forEach(([freq, delay]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.35, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.7);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.75);
    });
  } catch { /* sound na baje to bhi app chalti rahe */ }
}
