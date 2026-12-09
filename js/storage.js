/**
 * ============================================================================
 * PERSISTÊNCIA (localStorage) E PROGRESSÃO EM TEMPO REAL OFFLINE
 * ============================================================================
 */

window.GameStorage = (function () {
  const CFG = window.GAME_CONFIG;

  function createDefaultState() {
    const todayStr = getTodayDateStr();
    return {
      stats: {
        hunger: 88,
        hygiene: 92,
        energy: 90,
        fun: 86,
        health: 98,
      },
      coins: 120,
      xp: 0,
      level: 1,
      room: 'sala',
      isSleeping: false,
      muted: false,
      // Inventário de comidas (quantidades compradas)
      pantry: {
        osso: 2,
        maca: 1,
        pizza: 1,
        burger: 0,
        bolo: 1,
        energetico: 1,
      },
      // Itens desbloqueados na loja
      unlocked: {
        hats: ['none', 'party'],
        glasses: ['none'],
        outfits: ['collar_red', 'jersey_palmeiras'],
        themes: ['classic'],
      },
      // Itens atualmente equipados no Adryan buldogue
      equipped: {
        hat: 'party',
        glasses: 'none',
        outfit: 'collar_red',
        theme: 'classic',
      },
      // Recordes dos 3 mini jogos
      highScores: {
        fooddrop: 0,
        runner: 0,
        rhythm: 0,
      },
      // Contadores para conquistas
      counters: {
        feeds: 0,
        baths: 0,
        naps: 0,
        pets: 0,
        parties: 0,
        shopPurchases: 0,
      },
      achievements: [],
      // Calendário de aniversário (7 dias)
      calendar: {
        claimedDays: [],     // ex: [1, 2]
        lastClaimDate: null, // 'YYYY-MM-DD'
        startedDate: todayStr,
      },
      lastSavedAt: Date.now(),
    };
  }

  function getTodayDateStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function mergeDeep(base, saved) {
    if (!saved || typeof saved !== 'object') return base;
    const out = Array.isArray(base) ? [...base] : { ...base };
    for (const k of Object.keys(saved)) {
      if (
        base[k] &&
        typeof base[k] === 'object' &&
        !Array.isArray(base[k]) &&
        typeof saved[k] === 'object' &&
        !Array.isArray(saved[k])
      ) {
        out[k] = mergeDeep(base[k], saved[k]);
      } else {
        out[k] = saved[k];
      }
    }
    return out;
  }

  function load() {
    const fallback = createDefaultState();
    let state = fallback;
    let offlineInfo = null;

    try {
      const raw = localStorage.getItem(CFG.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = mergeDeep(fallback, parsed);
        offlineInfo = applyOfflineProgression(state);
      }
    } catch (err) {
      console.warn('Não foi possível ler o localStorage, iniciando novo jogo:', err);
    }

    return { state, offlineInfo };
  }

  function applyOfflineProgression(state) {
    const now = Date.now();
    const rawElapsedSec = Math.max(0, (now - (state.lastSavedAt || now)) / 1000);
    const elapsedSec = Math.min(CFG.MAX_OFFLINE_SECONDS, rawElapsedSec);
    const elapsedMin = elapsedSec / 60;

    if (elapsedMin < 0.5) {
      state.lastSavedAt = now;
      return null;
    }

    const s = state.stats;
    const decay = CFG.DECAY_PER_MINUTE;

    if (state.isSleeping) {
      // Enquanto dorme, recupera energia e gasta menos fome/diversão
      s.energy = clamp(s.energy + elapsedMin * 5.0, CFG.OFFLINE_MIN_STAT, 100);
      s.hunger = clamp(s.hunger - elapsedMin * decay.hunger * 0.45, CFG.OFFLINE_MIN_STAT, 100);
      s.hygiene = clamp(s.hygiene - elapsedMin * decay.hygiene * 0.45, CFG.OFFLINE_MIN_STAT, 100);
      s.fun = clamp(s.fun - elapsedMin * decay.fun * 0.35, CFG.OFFLINE_MIN_STAT, 100);
    } else {
      s.hunger = clamp(s.hunger - elapsedMin * decay.hunger, CFG.OFFLINE_MIN_STAT, 100);
      s.hygiene = clamp(s.hygiene - elapsedMin * decay.hygiene, CFG.OFFLINE_MIN_STAT, 100);
      s.energy = clamp(s.energy - elapsedMin * decay.energy, CFG.OFFLINE_MIN_STAT, 100);
      s.fun = clamp(s.fun - elapsedMin * decay.fun, CFG.OFFLINE_MIN_STAT, 100);
    }

    // Saúde cai mais rápido se as outras necessidades estiverem baixas
    const lowCount = [s.hunger, s.hygiene, s.energy, s.fun].filter((v) => v < 30).length;
    const healthMultiplier = 1 + lowCount * 0.7;
    s.health = clamp(
      s.health - elapsedMin * decay.health * healthMultiplier,
      CFG.OFFLINE_MIN_HEALTH,
      100
    );

    state.lastSavedAt = now;

    if (rawElapsedSec >= 300) {
      return {
        minutesAway: Math.round(rawElapsedSec / 60),
        slept: state.isSleeping,
      };
    }
    return null;
  }

  function save(state) {
    try {
      state.lastSavedAt = Date.now();
      localStorage.setItem(CFG.STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Silencioso em modo privado sem armazenamento
    }
  }

  return {
    load,
    save,
    getTodayDateStr,
    clamp,
  };
})();
