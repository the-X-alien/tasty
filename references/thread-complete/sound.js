// sound.js — a generated sound bed, no audio file and no licence.
//
// Three layers: a low drone, filtered noise for air, and a slow chime that
// lands now and then. Nothing starts until the visitor asks for it, the level
// is a real gain, and the whole bed stops dead on mute.
// MIT.

export function createSound() {
  let ctx = null, master = null, drone = null, air = null, chimeTimer = 0, running = false;

  function noiseBuffer(c) {
    const len = c.sampleRate * 4;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // brown-ish noise: softer than white, closer to a room
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 3.2;
    }
    return buf;
  }

  function chime() {
    if (!running || !ctx) return;
    const t = ctx.currentTime;
    const scale = [220, 293.66, 329.63, 440, 523.25, 659.25];
    const f = scale[Math.floor(Math.random() * scale.length)];
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.2);
    o.connect(g);
    if (p) { p.pan.value = Math.random() * 1.4 - 0.7; g.connect(p); p.connect(master); }
    else g.connect(master);
    o.start(t);
    o.stop(t + 4.4);
  }

  function start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      // drone: two low tones, one detuned a hair, breathing slowly
      drone = ctx.createGain();
      drone.gain.value = 0.16;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 380;
      drone.connect(lp);
      lp.connect(master);
      [55, 82.5].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = i ? 'triangle' : 'sine';
        o.frequency.value = f * (1 + (i ? 0.0015 : 0));
        o.connect(drone);
        o.start();
      });
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 0.1;
      lfo.connect(lfoGain);
      lfoGain.connect(drone.gain);
      lfo.start();

      // air: the same noise, band-passed, slowly sweeping
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 0.6;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.22;
      src.connect(bp);
      bp.connect(airGain);
      airGain.connect(master);
      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.frequency.value = 0.045;
      sweepGain.gain.value = 240;
      sweep.connect(sweepGain);
      sweepGain.connect(bp.frequency);
      sweep.start();
      src.start();
      air = { src, bp, airGain };
    }
    if (ctx.state === 'suspended') ctx.resume();
    running = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.55, ctx.currentTime, 1.2);
    clearInterval(chimeTimer);
    chimeTimer = setInterval(() => { if (Math.random() < 0.6) chime(); }, 5200);
    return true;
  }

  function stop() {
    running = false;
    clearInterval(chimeTimer);
    if (!ctx || !master) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  }

  return {
    start, stop,
    get running() { return running; },
    // the stage can lean on the bed: a little more body in the loud chapters
    setDepth(p) {
      if (!ctx || !master) return;
      master.gain.setTargetAtTime(running ? 0.5 + p * 0.12 : 0, ctx.currentTime, 0.6);
    }
  };
}
