let ctx: AudioContext | null = null;
let noiseNode: AudioBufferSourceNode | null = null;
let masterGain: GainNode | null = null;

export function setAmbientSoundEnabled(enabled: boolean): void {
  if (!enabled) {
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    }
    setTimeout(() => {
      try {
        noiseNode?.stop();
      } catch {
        // Already stopped
      }
      noiseNode = null;
    }, 600);
    return;
  }

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  if (!ctx) {
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }

  if (noiseNode) {
    masterGain?.gain.setTargetAtTime(0.055, ctx.currentTime, 0.35);
    return;
  }

  // Soft filtered brown/pink rain noise synthesized locally
  const bufferSize = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i += 1) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.02 * white) / 1.02;
    lastOut = data[i];
    data[i] *= 2.2;
  }

  noiseNode = ctx.createBufferSource();
  noiseNode.buffer = buffer;
  noiseNode.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;

  masterGain = ctx.createGain();
  masterGain.gain.value = 0.001;

  noiseNode.connect(filter);
  filter.connect(masterGain);
  masterGain.connect(ctx.destination);
  noiseNode.start();

  masterGain.gain.setTargetAtTime(0.055, ctx.currentTime, 0.6);
}

export function playSoftChime(): void {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const c = ctx || new AudioCtx();
    ctx = c;
    if (c.state === 'suspended') void c.resume();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(987.77, c.currentTime + 0.14);
    gain.gain.setValueAtTime(0.04, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.58);
  } catch {
    // Silent fallback
  }
}
