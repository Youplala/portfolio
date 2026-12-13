// Small original sounds. Barks share the song's gain and spatialisation.
export function makeFoley(ctx, bus) {
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.36), ctx.sampleRate);
  const channel = noise.getChannelData(0);
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;
  function burst(start, duration, freq, end, amount, band, resonance = 1) {
    const source = freq ? ctx.createOscillator() : ctx.createBufferSource();
    if (freq) {
      source.type = band ? 'sawtooth' : 'sine';
      source.frequency.setValueAtTime(freq, start);
      source.frequency.exponentialRampToValueAtTime(end, start + duration);
    } else source.buffer = noise;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(amount, start + duration * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    if (band) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = band;
      filter.Q.value = resonance;
      source.connect(filter).connect(gain);
    } else source.connect(gain);
    gain.connect(bus);
    source.start(start);
    source.stop(start + duration);
  }
  return {
    knock() {
      const t = ctx.currentTime;
      burst(t, 0.2, 175, 89, 0.38);
      burst(t, 0.105, 0, 0, 0.46, 530, 2);
      burst(t + 0.009, 0.068, 0, 0, 0.23, 1430, 1.3);
    },
    woof(delay, high) {
      const t = ctx.currentTime + delay,
        pitch = high ? 1.19 : 0.94;
      burst(t, 0.09, 185 * pitch, 440 * pitch, 0.22, 810, 1.5);
      burst(t + 0.016, 0.28, 407 * pitch, 94 * pitch, 0.57, 583 * pitch, 1.85);
      burst(t + 0.018, 0.19, 423 * pitch, 142 * pitch, 0.39, 1350, 1.6);
      burst(t + 0.055, 0.16, 0, 0, 0.29, 1940);
    },
  };
}
