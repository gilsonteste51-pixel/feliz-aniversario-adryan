/**
 * ============================================================================
 * TEMA ESPECIAL DE ANIVERSÁRIO ("Feliz aniversário, gordin") + CONFETES
 * ============================================================================
 */

window.BirthdayParty = (function () {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');

  let particles = [];
  let animId = null;
  let partyActive = false;
  let candlesLit = true;
  let rewardedThisParty = false;
  let partyCycleTimer = null;

  const COLORS = ['#ff4d8d', '#ffd43b', '#4dabf7', '#69db7c', '#b197fc', '#ff922b', '#ffffff'];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function spawnConfetti(count = 70, originX = null, originY = null) {
    for (let i = 0; i < count; i++) {
      const fromTop = originX === null;
      particles.push({
        x: fromTop ? Math.random() * canvas.width : originX + (Math.random() - 0.5) * 60,
        y: fromTop ? -15 - Math.random() * 140 : originY,
        vx: (Math.random() - 0.5) * (fromTop ? 3.2 : 9),
        vy: fromTop ? 2.2 + Math.random() * 3.8 : -4 - Math.random() * 8,
        size: 6 + Math.random() * 7,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        life: 1,
      });
    }
    if (!animId) loop();
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Chuva contínua suave enquanto o Modo Festa estiver ligado
    if (partyActive && particles.length < 75 && Math.random() < 0.35) {
      spawnConfetti(2);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.vx *= 0.99;
      p.rot += p.vrot;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (p.y > canvas.height + 30) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 0 || partyActive) {
      animId = requestAnimationFrame(loop);
    } else {
      animId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function setCandlesVisual(lit) {
    candlesLit = lit;
    const flames = document.querySelectorAll('#candles-row .flame');
    flames.forEach((f) => {
      f.textContent = lit ? '🔥' : '💨';
      f.classList.toggle('blown', !lit);
    });
    const blowBtn = document.getElementById('btn-blow-candles');
    if (blowBtn) {
      blowBtn.textContent = lit ? '💨 Soprar Velas!' : '🔥 Acender Velas';
    }
  }

  function start(appApi) {
    if (partyActive) return;
    partyActive = true;
    rewardedThisParty = false;

    // Se o Adryan estava dormindo, acorda para a festa!
    if (appApi.state.isSleeping) {
      appApi.setSleeping(false);
    }

    document.getElementById('room-stage').classList.add('party-mode');
    document.getElementById('bunting-flags').classList.remove('hidden');
    document.getElementById('party-banner').classList.remove('hidden');
    document.getElementById('birthday-cake-stage').classList.remove('hidden');
    document.getElementById('room-tray').classList.add('hidden');
    document.getElementById('play-ball').classList.add('hidden');
    document.getElementById('pet-wrapper').classList.add('party-dance');

    document.getElementById('party-sub').textContent =
      'Toque nas velas para soprar e fazer um pedido! 🎂✨';

    setCandlesVisual(true);
    spawnConfetti(110);
    window.SoundFX.levelUp();

    // Alterna expressões felizes do Adryan durante a festa
    const partyMoods = [
      { expr: 'beijo', text: 'Feliz aniversário, gordin! Muitos beijos! 💕🎂', wag: true },
      { expr: 'feliz', text: 'Ebaaa! Bolo, festa e parabéns! 🎉🐾', wag: true },
      { expr: 'brincalhao', text: 'Hoje pode comer bolo à vontade! 🤪🍰', wag: true },
    ];
    let idx = 0;
    appApi.setTempMood(partyMoods[0], 999999);
    clearInterval(partyCycleTimer);
    partyCycleTimer = setInterval(() => {
      if (!partyActive) return;
      idx = (idx + 1) % partyMoods.length;
      appApi.setTempMood(partyMoods[idx], 999999);
    }, 3200);

    appApi.renderCharacter();
  }

  function stop(appApi) {
    if (!partyActive) return;
    partyActive = false;
    clearInterval(partyCycleTimer);
    window.SoundFX.stopBirthdaySong();

    document.getElementById('room-stage').classList.remove('party-mode');
    document.getElementById('bunting-flags').classList.add('hidden');
    document.getElementById('party-banner').classList.add('hidden');
    document.getElementById('birthday-cake-stage').classList.add('hidden');
    document.getElementById('room-tray').classList.remove('hidden');
    document.getElementById('pet-wrapper').classList.remove('party-dance');

    appApi.clearTempMood();
    appApi.renderRoom();
    appApi.renderCharacter();
  }

  function handleBlowOrRelight(appApi) {
    if (!partyActive) return;
    if (!candlesLit) {
      setCandlesVisual(true);
      document.getElementById('party-sub').textContent =
        'Velas acesas de novo! Faça outro pedido, Gordin! 🔥';
      window.SoundFX.click();
      return;
    }

    setCandlesVisual(false);
    window.SoundFX.blowCandles();
    spawnConfetti(150, window.innerWidth / 2, window.innerHeight * 0.55);

    document.getElementById('party-sub').textContent =
      '🥳 PARABÉNS, GORDIN! Pedido feito com sucesso! 🎶✨';

    appApi.setTempMood(
      { expr: 'beijo', text: 'Feliz aniversário, gordin!! Te amo demais! 🎂💕', wag: true },
      5000
    );
    appApi.spawnFloatingFX('🎂');
    appApi.spawnFloatingFX('💕');
    appApi.spawnFloatingFX('🎉');

    if (!rewardedThisParty) {
      rewardedThisParty = true;
      appApi.state.counters.parties += 1;
      appApi.addCoins(30);
      appApi.addXP(25);
      appApi.changeStats({ fun: 25, health: 10 });
      appApi.showToast('🎉 Feliz aniversário, gordin! +30 🪙 de presente!');
      appApi.checkAchievements();
      appApi.save();
    }
  }

  function handleEatCakeSlice(appApi) {
    if (!partyActive) return;
    window.SoundFX.chomp();
    appApi.triggerPetAnim('eat');
    appApi.spawnFloatingFX('🍰');
    appApi.spawnFloatingFX('😋');
    appApi.changeStats({ hunger: 18, fun: 12 });
    appApi.addXP(10);
    appApi.setTempMood(
      { expr: 'brincalhao', text: 'NHAC! Esse bolo de aniversário tá divino! 🍰😋', wag: true },
      2800
    );
    appApi.save();
  }

  return {
    isActive: () => partyActive,
    burst: spawnConfetti,
    start,
    stop,
    handleBlowOrRelight,
    handleEatCakeSlice,
  };
})();
