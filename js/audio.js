/**
 * ============================================================================
 * SISTEMA DE ÁUDIO LEVE (Web Audio API — zero arquivos externos)
 * ============================================================================
 * Gera efeitos sonoros fofos estilo Pou e a melodia "Parabéns pra Você"
 * diretamente no navegador, com suporte a desativar som (mute).
 */

window.SoundFX = (function () {
  let ctx = null;
  let muted = false;
  let songTimers = [];

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration = 0.12, type = 'sine', volume = 0.16, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration = 0.15, volume = 0.08, highpass = 1200) {
    const c = ensureCtx();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;

    const gain = c.createGain();
    const now = c.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  function stopBirthdaySong() {
    songTimers.forEach((id) => clearTimeout(id));
    songTimers = [];
  }

  return {
    setMuted(val) {
      muted = Boolean(val);
      if (muted) stopBirthdaySong();
    },
    isMuted() {
      return muted;
    },
    unlock() {
      ensureCtx();
    },
    click() {
      tone(540, 0.06, 'triangle', 0.11, 0, 680);
    },
    chomp() {
      tone(220, 0.08, 'square', 0.09, 0, 140);
      tone(260, 0.08, 'square', 0.09, 0.11, 160);
      tone(340, 0.11, 'triangle', 0.12, 0.22, 480);
    },
    bubble() {
      const f = 450 + Math.random() * 350;
      tone(f, 0.08, 'sine', 0.11, 0, f * 1.45);
    },
    shower() {
      noiseBurst(0.22, 0.07, 1800);
      tone(700, 0.09, 'sine', 0.06, 0.04, 980);
    },
    kiss() {
      tone(660, 0.09, 'sine', 0.13, 0, 990);
      tone(880, 0.12, 'triangle', 0.12, 0.08, 1240);
    },
    heal() {
      tone(523.25, 0.1, 'triangle', 0.13, 0);
      tone(659.25, 0.1, 'triangle', 0.13, 0.09);
      tone(783.99, 0.14, 'triangle', 0.14, 0.18);
      tone(1046.5, 0.2, 'sine', 0.14, 0.28);
    },
    snore() {
      tone(145, 0.28, 'sine', 0.07, 0, 110);
    },
    bounce() {
      tone(300, 0.11, 'sine', 0.14, 0, 560);
    },
    jump() {
      tone(340, 0.13, 'triangle', 0.14, 0, 720);
    },
    doubleJump() {
      tone(520, 0.14, 'triangle', 0.14, 0, 960);
    },
    coin() {
      tone(987.77, 0.08, 'sine', 0.13, 0);
      tone(1318.5, 0.16, 'sine', 0.14, 0.07);
    },
    hit() {
      tone(190, 0.18, 'sawtooth', 0.14, 0, 85);
    },
    perfect() {
      tone(659.25, 0.08, 'triangle', 0.14, 0);
      tone(880, 0.1, 'triangle', 0.15, 0.06);
      tone(1318.5, 0.16, 'sine', 0.14, 0.12);
    },
    good() {
      tone(587.33, 0.09, 'triangle', 0.13, 0);
      tone(783.99, 0.12, 'triangle', 0.13, 0.07);
    },
    miss() {
      tone(220, 0.14, 'sawtooth', 0.1, 0, 140);
    },
    blowCandles() {
      noiseBurst(0.35, 0.11, 700);
      setTimeout(() => this.playBirthdaySong(), 260);
    },
    levelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.14, 'triangle', 0.15, i * 0.09));
    },
    playBirthdaySong() {
      if (muted) return;
      stopBirthdaySong();
      // Melodia "Parabéns pra Você" (em Dó maior)
      const melody = [
        [261.63, 0.25], [261.63, 0.15], [293.66, 0.35], [261.63, 0.35], [349.23, 0.35], [329.63, 0.65],
        [261.63, 0.25], [261.63, 0.15], [293.66, 0.35], [261.63, 0.35], [392.00, 0.35], [349.23, 0.65],
        [261.63, 0.25], [261.63, 0.15], [523.25, 0.35], [440.00, 0.35], [349.23, 0.35], [329.63, 0.35], [293.66, 0.55],
        [466.16, 0.25], [466.16, 0.15], [440.00, 0.35], [349.23, 0.35], [392.00, 0.35], [349.23, 0.75],
      ];
      let offsetMs = 0;
      melody.forEach(([freq, dur]) => {
        const id = setTimeout(() => {
          if (!muted) {
            tone(freq, dur * 0.9, 'triangle', 0.15, 0);
            tone(freq * 2, dur * 0.45, 'sine', 0.04, 0);
          }
        }, offsetMs);
        songTimers.push(id);
        offsetMs += dur * 1000;
      });
    },
    stopBirthdaySong,
  };
})();
