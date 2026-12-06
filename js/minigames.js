/**
 * ============================================================================
 * OS 3 MINI JOGOS DO GORDIN (Canvas 2D — Toque, Mouse e Teclado)
 * ============================================================================
 * 1. fooddrop — "Chuva de Petiscos" (pegar comida que cai e desviar de ruins)
 * 2. runner   — "Pula, Gordin!"     (desviar obstáculos com pulo e pulo duplo)
 * 3. rhythm   — "Ritmo da Festa"    (acertar o alvo no tempo certo com combos)
 *
 * Todos estrelados pelo Adryan com corpo de buldogue (usando suas fotos reais).
 */

window.MiniGames = (function () {
  const overlay = document.getElementById('minigame-overlay');
  const wrap = document.getElementById('mg-canvas-wrap');
  const canvas = document.getElementById('mg-canvas');
  const ctx = canvas.getContext('2d');

  const titleEl = document.getElementById('mg-title');
  const scoreEl = document.getElementById('mg-score');
  const livesEl = document.getElementById('mg-lives-pill');
  const hintEl = document.getElementById('mg-hint');
  const touchControlsEl = document.getElementById('mg-touch-controls');

  const gameoverEl = document.getElementById('mg-gameover');
  const finalScoreEl = document.getElementById('mg-final-score');
  const newRecordEl = document.getElementById('mg-new-record');
  const coinsEarnedEl = document.getElementById('mg-coins-earned');

  let appApi = null;
  let activeGameId = null;
  let rafId = null;
  let lastTs = 0;
  let W = 400;
  let H = 500;
  let running = false;

  // Estado compartilhado da partida
  let score = 0;
  let lives = 3;
  let maxLives = 3;
  let shakeTime = 0;
  let popups = [];
  let sparks = [];
  let gameData = {};
  let keys = {};

  function resizeCanvas() {
    if (!activeGameId) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, Math.floor(rect.width));
    H = Math.max(320, Math.floor(rect.height));
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resizeCanvas);

  function fillRoundRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, rad);
    } else {
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
    ctx.fill();
  }

  function addPopup(x, y, text, color = '#ffffff') {
    popups.push({ x, y, text, color, life: 1.0, vy: -55 });
  }

  function addSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 3 + Math.random() * 4,
        color,
        life: 0.65 + Math.random() * 0.25,
      });
    }
  }

  function updateHUD() {
    scoreEl.textContent = Math.floor(score);
    const full = '❤️'.repeat(Math.max(0, lives));
    const empty = '🖤'.repeat(Math.max(0, maxLives - Math.max(0, lives)));
    livesEl.textContent = full + empty;
  }

  function endGame() {
    running = false;
    cancelAnimationFrame(rafId);
    rafId = null;

    const finalScore = Math.floor(score);
    const divisor = activeGameId === 'rhythm' ? 5 : 4;
    const coins = Math.max(6, Math.floor(finalScore / divisor));

    finalScoreEl.textContent = finalScore;
    coinsEarnedEl.textContent = coins;

    const prevBest = appApi.state.highScores[activeGameId] || 0;
    const isNewRecord = finalScore > prevBest;
    if (isNewRecord) {
      appApi.state.highScores[activeGameId] = finalScore;
      window.BirthdayParty.burst(80);
    }
    newRecordEl.classList.toggle('hidden', !isNewRecord);

    // Concede moedas, diversão e XP ao mascote
    appApi.addCoins(coins);
    appApi.addXP(Math.max(10, Math.min(45, Math.floor(finalScore / 8))));
    appApi.changeStats({
      fun: Math.min(35, 10 + Math.floor(finalScore / 15)),
      energy: -6,
      hunger: -4,
    });
    appApi.checkAchievements();
    appApi.save();
    appApi.updateHighScoresUI();

    window.SoundFX.levelUp();
    gameoverEl.classList.remove('hidden');
  }

  // =========================================================================
  // MINI JOGO 1: CHUVA DE PETISCOS (FOOD DROP)
  // =========================================================================
  const GOOD_DROPS = [
    { emoji: '🦴', pts: 10 },
    { emoji: '🍕', pts: 15 },
    { emoji: '🍔', pts: 20 },
    { emoji: '🍰', pts: 25 },
    { emoji: '🎂', pts: 45, bonus: true },
  ];
  const BAD_DROPS = [
    { emoji: '🥾', bad: true },
    { emoji: '💣', bad: true },
    { emoji: '🐟', bad: true },
  ];

  function initFoodDrop() {
    titleEl.textContent = '🍔 Chuva de Petiscos';
    hintEl.textContent = 'Arraste com o dedo, mova o mouse ou use ◀ ▶ para pegar petiscos!';
    maxLives = 3;
    lives = 3;
    touchControlsEl.classList.add('hidden');
    touchControlsEl.innerHTML = '';

    gameData = {
      px: W / 2,
      targetX: W / 2,
      items: [],
      spawnTimer: 0.4,
      elapsed: 0,
      expr: 'feliz',
      exprTimer: 0,
      streak: 0,
    };
  }

  function updateFoodDrop(dt) {
    const g = gameData;
    g.elapsed += dt;
    const speedFactor = 1 + Math.min(1.6, g.elapsed / 38);

    // Controle por teclado
    const keySpeed = 420;
    if (keys.ArrowLeft || keys.KeyA) g.targetX -= keySpeed * dt;
    if (keys.ArrowRight || keys.KeyD) g.targetX += keySpeed * dt;
    g.targetX = Math.max(46, Math.min(W - 46, g.targetX));

    // Movimento suave
    g.px += (g.targetX - g.px) * Math.min(1, dt * 15);

    if (g.exprTimer > 0) {
      g.exprTimer -= dt;
      if (g.exprTimer <= 0) g.expr = 'feliz';
    }

    // Spawn de itens
    g.spawnTimer -= dt;
    if (g.spawnTimer <= 0) {
      const isBad = Math.random() < Math.min(0.32, 0.17 + g.elapsed * 0.0025);
      const pool = isBad ? BAD_DROPS : GOOD_DROPS;
      const tpl = pool[Math.floor(Math.random() * pool.length)];
      g.items.push({
        x: 34 + Math.random() * (W - 68),
        y: -30,
        vy: (155 + Math.random() * 95) * speedFactor,
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 2.2,
        ...tpl,
      });
      g.spawnTimer = Math.max(0.28, 0.82 / speedFactor);
    }

    const playerY = H - 72;
    for (let i = g.items.length - 1; i >= 0; i--) {
      const it = g.items[i];
      it.y += it.vy * dt;
      it.rot += it.vrot * dt;

      // Colisão com Adryan
      const dx = Math.abs(it.x - g.px);
      const dy = Math.abs(it.y - (playerY - 12));
      if (dx < 46 && dy < 48) {
        if (it.bad) {
          lives -= 1;
          g.streak = 0;
          g.expr = 'bravo';
          g.exprTimer = 0.85;
          shakeTime = 0.25;
          window.SoundFX.hit();
          addPopup(it.x, it.y, 'ECA! -1❤️', '#ff6b6b');
          addSparks(it.x, it.y, '#ff6b6b', 12);
          updateHUD();
          if (lives <= 0) {
            g.items.splice(i, 1);
            endGame();
            return;
          }
        } else {
          g.streak += 1;
          const mult = g.streak >= 5 ? 2 : 1;
          const gained = it.pts * mult;
          score += gained;
          g.expr = it.bonus || g.streak >= 5 ? 'beijo' : 'brincalhao';
          g.exprTimer = 0.55;
          window.SoundFX.coin();
          addPopup(it.x, it.y, `+${gained}${mult > 1 ? ' 🔥' : ''}`, it.bonus ? '#ffd43b' : '#69db7c');
          addSparks(it.x, it.y, it.bonus ? '#ffd43b' : '#69db7c', it.bonus ? 18 : 9);
          updateHUD();
        }
        g.items.splice(i, 1);
        continue;
      }

      if (it.y > H + 35) {
        g.items.splice(i, 1);
      }
    }
  }

  function drawFoodDrop() {
    const g = gameData;
    // Céu alegre com gradiente
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#74c0fc');
    grad.addColorStop(0.72, '#d0ebff');
    grad.addColorStop(1, '#ffe8cc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Chão fofo
    ctx.fillStyle = '#8ce99a';
    ctx.fillRect(0, H - 42, W, 42);
    ctx.fillStyle = '#51cf66';
    ctx.fillRect(0, H - 42, W, 7);

    // Faixa de streak
    if (g.streak >= 5) {
      ctx.fillStyle = 'rgba(255, 77, 141, 0.9)';
      fillRoundRect(W / 2 - 76, 12, 152, 28, 14);
      ctx.fillStyle = '#fff';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🔥 COMBO x2 (${g.streak})`, W / 2, 31);
    }

    // Itens caindo
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    g.items.forEach((it) => {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      if (it.bonus) {
        ctx.fillStyle = 'rgba(255, 212, 59, 0.38)';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = it.bonus ? '36px sans-serif' : '32px sans-serif';
      ctx.fillText(it.emoji, 0, 0);
      ctx.restore();
    });

    // Protagonista Adryan Buldogue
    const tilt = Math.max(-0.18, Math.min(0.18, (g.targetX - g.px) * 0.004));
    window.AdryanCharacter.drawOnCanvas(
      ctx,
      g.px,
      H - 74,
      92,
      g.expr,
      appApi.state.equipped,
      { tilt, runPhase: g.px * 0.14 }
    );
  }

  // =========================================================================
  // MINI JOGO 2: PULA, GORDIN! (RUNNER / DESVIAR OBSTÁCULOS)
  // =========================================================================
  function initRunner() {
    titleEl.textContent = '🦴 Pula, Gordin!';
    hintEl.textContent = 'Toque na tela, clique ou aperte ESPAÇO para pular (suporta pulo duplo!)';
    maxLives = 3;
    lives = 3;
    touchControlsEl.classList.remove('hidden');
    touchControlsEl.innerHTML = `<button class="mg-action-btn" id="mg-jump-btn">⬆️ PULAR!</button>`;
    document.getElementById('mg-jump-btn').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      triggerRunnerJump();
    });

    const groundY = H - 82;
    gameData = {
      groundY,
      px: Math.min(110, W * 0.25),
      py: groundY,
      vy: 0,
      jumpsLeft: 2,
      obstacles: [],
      collectibles: [],
      obsTimer: 1.1,
      colTimer: 0.7,
      speed: 255,
      elapsed: 0,
      invuln: 0,
      expr: 'feliz',
      exprTimer: 0,
      runPhase: 0,
      cloudX: 0,
    };
  }

  function triggerRunnerJump() {
    if (!running || activeGameId !== 'runner') return;
    const g = gameData;
    if (g.jumpsLeft > 0) {
      const isDouble = g.jumpsLeft === 1;
      g.vy = isDouble ? -520 : -580;
      g.jumpsLeft -= 1;
      g.expr = isDouble ? 'brincalhao' : 'feliz';
      g.exprTimer = 0.45;
      if (isDouble) {
        window.SoundFX.doubleJump();
        addSparks(g.px, g.py + 30, '#ffd43b', 10);
      } else {
        window.SoundFX.jump();
        addSparks(g.px, g.py + 40, '#ffffff', 6);
      }
    }
  }

  function updateRunner(dt) {
    const g = gameData;
    g.groundY = H - 82;
    g.px = Math.min(110, W * 0.25);
    g.elapsed += dt;
    g.speed = Math.min(500, 265 + g.elapsed * 6.5);
    score += dt * 12;
    g.runPhase += dt * 15;
    g.cloudX = (g.cloudX + dt * 35) % (W + 160);

    if (g.invuln > 0) g.invuln -= dt;
    if (g.exprTimer > 0) {
      g.exprTimer -= dt;
      if (g.exprTimer <= 0) g.expr = 'feliz';
    }

    // Física do pulo
    g.vy += 1550 * dt;
    g.py += g.vy * dt;
    if (g.py >= g.groundY) {
      g.py = g.groundY;
      g.vy = 0;
      g.jumpsLeft = 2;
    }

    // Spawn obstáculos
    g.obsTimer -= dt;
    if (g.obsTimer <= 0) {
      const airAllowed = g.elapsed > 7;
      const isAir = airAllowed && Math.random() < 0.3;
      const groundList = ['🚧', '🌵', '💩'];
      g.obstacles.push({
        x: W + 40,
        y: isAir ? g.groundY - 76 - Math.random() * 40 : g.groundY + 18,
        emoji: isAir ? '🐝' : groundList[Math.floor(Math.random() * groundList.length)],
        r: isAir ? 20 : 22,
        isAir,
      });
      g.obsTimer = Math.max(0.75, 1.65 - g.elapsed * 0.015) + Math.random() * 0.45;
    }

    // Spawn petiscos/balões coletáveis
    g.colTimer -= dt;
    if (g.colTimer <= 0) {
      const isCake = Math.random() < 0.18;
      g.collectibles.push({
        x: W + 35,
        y: g.groundY - 25 - Math.random() * 115,
        emoji: isCake ? '🎂' : Math.random() < 0.5 ? '🦴' : '🎈',
        pts: isCake ? 35 : 15,
      });
      g.colTimer = 0.85 + Math.random() * 0.8;
    }

    // Atualiza coletáveis
    for (let i = g.collectibles.length - 1; i >= 0; i--) {
      const c = g.collectibles[i];
      c.x -= g.speed * dt;
      const dist = Math.hypot(c.x - g.px, c.y - (g.py - 8));
      if (dist < 46) {
        score += c.pts;
        g.expr = 'beijo';
        g.exprTimer = 0.5;
        window.SoundFX.coin();
        addPopup(c.x, c.y, `+${c.pts}`, '#ffd43b');
        addSparks(c.x, c.y, '#ffd43b', 10);
        g.collectibles.splice(i, 1);
        continue;
      }
      if (c.x < -40) g.collectibles.splice(i, 1);
    }

    // Atualiza obstáculos
    for (let i = g.obstacles.length - 1; i >= 0; i--) {
      const o = g.obstacles[i];
      o.x -= g.speed * dt;
      const dist = Math.hypot(o.x - g.px, o.y - (g.py + 2));
      if (dist < 38 && g.invuln <= 0) {
        lives -= 1;
        g.invuln = 1.25;
        g.expr = 'bravo';
        g.exprTimer = 0.9;
        shakeTime = 0.25;
        window.SoundFX.hit();
        addPopup(g.px, g.py - 45, 'AI! -1❤️', '#ff6b6b');
        addSparks(o.x, o.y, '#ff6b6b', 14);
        g.obstacles.splice(i, 1);
        updateHUD();
        if (lives <= 0) {
          endGame();
          return;
        }
        continue;
      }
      if (o.x < -50) g.obstacles.splice(i, 1);
    }

    updateHUD();
  }

  function drawRunner() {
    const g = gameData;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#4dabf7');
    sky.addColorStop(0.68, '#c5f6fa');
    sky.addColorStop(1, '#fff3bf');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Nuvens fofas
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = W + 80 - ((g.cloudX + i * (W * 0.45)) % (W + 160));
      const cy = 58 + i * 32;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 6, 26, 0, Math.PI * 2);
      ctx.arc(cx + 46, cy, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pista de grama do parquinho
    const floorTop = g.groundY + 42;
    ctx.fillStyle = '#69db7c';
    ctx.fillRect(0, floorTop, W, H - floorTop);
    ctx.fillStyle = '#37b24d';
    ctx.fillRect(0, floorTop, W, 8);

    // Coletáveis
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    g.collectibles.forEach((c) => {
      ctx.font = '30px sans-serif';
      ctx.fillText(c.emoji, c.x, c.y + Math.sin(g.elapsed * 6 + c.x * 0.05) * 4);
    });

    // Obstáculos
    g.obstacles.forEach((o) => {
      ctx.font = '34px sans-serif';
      ctx.fillText(o.emoji, o.x, o.y);
    });

    // Adryan Buldogue (pisca brevemente se invulnerável)
    const blinkHide = g.invuln > 0 && Math.floor(g.invuln * 14) % 2 === 0;
    if (!blinkHide) {
      const tilt = g.py < g.groundY ? Math.max(-0.22, Math.min(0.22, g.vy * 0.0004)) : 0;
      window.AdryanCharacter.drawOnCanvas(
        ctx,
        g.px,
        g.py,
        88,
        g.expr,
        appApi.state.equipped,
        { tilt, runPhase: g.py < g.groundY ? 0.5 : g.runPhase, noShadow: g.py < g.groundY - 5 }
      );
    }
  }

  // =========================================================================
  // MINI JOGO 3: RITMO DA FESTA (ACERTAR O ALVO NO TEMPO CERTO)
  // =========================================================================
  const RHYTHM_ICONS = ['🎂', '🎈', '⭐', '🦴', '🎉', '🎵'];

  function initRhythm() {
    titleEl.textContent = '🎵 Ritmo da Festa';
    hintEl.textContent = 'Toque no botão, na tela ou ESPAÇO quando o ícone entrar no círculo dourado!';
    maxLives = 5;
    lives = 5;
    touchControlsEl.classList.remove('hidden');
    touchControlsEl.innerHTML = `<button class="mg-action-btn rhythm-btn" id="mg-hit-btn">🎵 BATER NO ALVO!</button>`;
    document.getElementById('mg-hit-btn').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      triggerRhythmTap();
    });

    gameData = {
      notes: [],
      spawnTimer: 0.6,
      elapsed: 0,
      combo: 0,
      pulse: 0,
      expr: 'feliz',
      exprTimer: 0,
      judgeText: '',
      judgeColor: '#fff',
      judgeTimer: 0,
    };
  }

  function getTargetPos() {
    return { tx: Math.max(76, W * 0.25), ty: H * 0.68 };
  }

  function triggerRhythmTap() {
    if (!running || activeGameId !== 'rhythm') return;
    const g = gameData;
    const { tx, ty } = getTargetPos();
    g.pulse = 1;

    // Acha a nota mais próxima do alvo
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < g.notes.length; i++) {
      const d = Math.abs(g.notes[i].x - tx);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx >= 0 && bestDist <= 56) {
      const note = g.notes[bestIdx];
      g.notes.splice(bestIdx, 1);

      const isPerfect = bestDist <= 25;
      g.combo += 1;
      const fever = g.combo >= 5 ? 2 : 1;
      const pts = (isPerfect ? 30 : 15) * fever;
      score += pts;

      g.expr = g.combo >= 5 ? 'beijo' : isPerfect ? 'brincalhao' : 'feliz';
      g.exprTimer = 0.55;
      g.judgeText = isPerfect ? `PERFEITO! +${pts} ✨` : `BOM! +${pts} 👍`;
      g.judgeColor = isPerfect ? '#ffd43b' : '#69db7c';
      g.judgeTimer = 0.65;

      if (isPerfect) window.SoundFX.perfect();
      else window.SoundFX.good();

      addSparks(tx, ty, g.judgeColor, isPerfect ? 18 : 10);
      addPopup(tx, ty - 34, g.judgeText, g.judgeColor);
      updateHUD();
    } else {
      // Errou o tempo
      lives -= 1;
      g.combo = 0;
      g.expr = 'bravo';
      g.exprTimer = 0.7;
      g.judgeText = 'FORA DO TEMPO! 😅';
      g.judgeColor = '#ff6b6b';
      g.judgeTimer = 0.65;
      shakeTime = 0.2;
      window.SoundFX.miss();
      addPopup(tx, ty - 34, 'QUASE! -1❤️', '#ff6b6b');
      updateHUD();
      if (lives <= 0) endGame();
    }
  }

  function updateRhythm(dt) {
    const g = gameData;
    const { tx, ty } = getTargetPos();
    g.elapsed += dt;
    g.pulse = Math.max(0, g.pulse - dt * 4);
    if (g.judgeTimer > 0) g.judgeTimer -= dt;
    if (g.exprTimer > 0) {
      g.exprTimer -= dt;
      if (g.exprTimer <= 0) g.expr = g.combo >= 5 ? 'beijo' : 'feliz';
    }

    const speed = Math.min(390, 210 + g.elapsed * 4.5);
    g.spawnTimer -= dt;
    if (g.spawnTimer <= 0) {
      g.notes.push({
        x: W + 30,
        y: ty,
        emoji: RHYTHM_ICONS[Math.floor(Math.random() * RHYTHM_ICONS.length)],
        color: ['#ff4d8d', '#ffd43b', '#4dabf7', '#69db7c', '#b197fc'][Math.floor(Math.random() * 5)],
      });
      // Intervalo rítmico agradável que acelera aos poucos
      const baseGap = Math.max(0.52, 1.05 - g.elapsed * 0.01);
      g.spawnTimer = baseGap * (Math.random() < 0.25 ? 0.8 : 1.05);
    }

    for (let i = g.notes.length - 1; i >= 0; i--) {
      const n = g.notes[i];
      n.x -= speed * dt;
      n.y = ty;
      if (n.x < tx - 56) {
        g.notes.splice(i, 1);
        lives -= 1;
        g.combo = 0;
        g.expr = 'curioso';
        g.exprTimer = 0.7;
        g.judgeText = 'PASSOU! 😅';
        g.judgeColor = '#ff8787';
        g.judgeTimer = 0.6;
        window.SoundFX.miss();
        addPopup(tx, ty - 34, 'PASSOU! -1❤️', '#ff8787');
        updateHUD();
        if (lives <= 0) {
          endGame();
          return;
        }
      }
    }
  }

  function drawRhythm() {
    const g = gameData;
    const { tx, ty } = getTargetPos();
    const isFever = g.combo >= 5;

    // Palco festivo colorido
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, isFever ? '#5f27cd' : '#2b1a52');
    bg.addColorStop(0.6, isFever ? '#ff4d8d' : '#5f3dc4');
    bg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Holofotes de festa pulsando
    ctx.fillStyle = isFever ? 'rgba(255, 212, 59, 0.16)' : 'rgba(255, 255, 255, 0.08)';
    const sway = Math.sin(g.elapsed * 2.5) * 40;
    ctx.beginPath();
    ctx.moveTo(W * 0.2, 0);
    ctx.lineTo(W * 0.05 + sway, H);
    ctx.lineTo(W * 0.35 + sway, H);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W * 0.8, 0);
    ctx.lineTo(W * 0.65 - sway, H);
    ctx.lineTo(W * 0.95 - sway, H);
    ctx.closePath();
    ctx.fill();

    // Adryan Buldogue dançando no palco acima da pista
    const danceBob = Math.abs(Math.sin(g.elapsed * 7)) * -10;
    const danceTilt = Math.sin(g.elapsed * 4.5) * 0.08;
    window.AdryanCharacter.drawOnCanvas(
      ctx,
      W / 2,
      H * 0.34,
      104,
      g.expr,
      appApi.state.equipped,
      { bob: danceBob, tilt: danceTilt }
    );

    // Badge de Combo / Febre
    if (g.combo >= 2) {
      ctx.fillStyle = isFever ? '#ffd43b' : 'rgba(255,255,255,0.22)';
      fillRoundRect(W / 2 - 78, 12, 156, 30, 15);
      ctx.fillStyle = isFever ? '#5c2400' : '#fff';
      ctx.font = '900 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isFever ? `🔥 FEBRE x2! (${g.combo})` : `COMBO ${g.combo}x`, W / 2, 32);
    }

    // Pista musical horizontal
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    fillRoundRect(14, ty - 34, W - 28, 68, 34);

    // Linha guia central
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(tx + 34, ty);
    ctx.lineTo(W - 24, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    // Círculo Alvo Dourado
    const ringR = 34 + g.pulse * 10;
    ctx.fillStyle = isFever ? 'rgba(255, 212, 59, 0.35)' : 'rgba(255, 212, 59, 0.22)';
    ctx.beginPath();
    ctx.arc(tx, ty, ringR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(tx, ty, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, ty, 20, 0, Math.PI * 2);
    ctx.stroke();

    // Notas deslizando na pista
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    g.notes.forEach((n) => {
      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.font = '26px sans-serif';
      ctx.fillText(n.emoji, n.x, n.y + 1);
    });
  }

  // =========================================================================
  // LOOP PRINCIPAL DOS MINI JOGOS
  // =========================================================================
  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;

    if (activeGameId === 'fooddrop') updateFoodDrop(dt);
    else if (activeGameId === 'runner') updateRunner(dt);
    else if (activeGameId === 'rhythm') updateRhythm(dt);

    if (!running) return; // caso tenha dado game over no update

    // Partículas e textos flutuantes
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y += p.vy * dt;
      p.life -= dt * 1.3;
      if (p.life <= 0) popups.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 260 * dt;
      s.life -= dt;
      if (s.life <= 0) sparks.splice(i, 1);
    }

    ctx.save();
    if (shakeTime > 0) {
      shakeTime -= dt;
      ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    }

    if (activeGameId === 'fooddrop') drawFoodDrop();
    else if (activeGameId === 'runner') drawRunner();
    else if (activeGameId === 'rhythm') drawRhythm();

    // Desenha faíscas
    sparks.forEach((s) => {
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Desenha popups de pontuação
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    popups.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();

    rafId = requestAnimationFrame(loop);
  }

  // =========================================================================
  // CONTROLES UNIFICADOS (TOQUE + MOUSE + TECLADO)
  // =========================================================================
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!running) return;
    e.preventDefault();
    window.SoundFX.unlock();
    const pos = getCanvasPos(e);
    if (activeGameId === 'fooddrop') {
      gameData.targetX = pos.x;
    } else if (activeGameId === 'runner') {
      triggerRunnerJump();
    } else if (activeGameId === 'rhythm') {
      triggerRhythmTap();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!running || activeGameId !== 'fooddrop') return;
    if (e.pointerType === 'mouse' || e.buttons > 0 || e.pressure > 0) {
      const pos = getCanvasPos(e);
      gameData.targetX = pos.x;
    }
  });

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (!running) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      if (activeGameId === 'runner') triggerRunnerJump();
      else if (activeGameId === 'rhythm') triggerRhythmTap();
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Botões do overlay
  document.getElementById('btn-mg-exit').addEventListener('click', () => close());
  document.getElementById('btn-mg-back').addEventListener('click', () => close());
  document.getElementById('btn-mg-retry').addEventListener('click', () => {
    if (activeGameId) start(activeGameId, appApi);
  });

  function start(gameId, api) {
    appApi = api;
    activeGameId = gameId;
    score = 0;
    popups = [];
    sparks = [];
    shakeTime = 0;

    // Fecha modal de seleção e abre overlay
    document.getElementById('modal-games').classList.add('hidden');
    gameoverEl.classList.add('hidden');
    overlay.classList.remove('hidden');

    resizeCanvas();

    if (gameId === 'fooddrop') initFoodDrop();
    else if (gameId === 'runner') initRunner();
    else if (gameId === 'rhythm') initRhythm();

    updateHUD();
    running = true;
    lastTs = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function close() {
    running = false;
    activeGameId = null;
    cancelAnimationFrame(rafId);
    rafId = null;
    overlay.classList.add('hidden');
    gameoverEl.classList.add('hidden');
    if (appApi) {
      appApi.renderAll();
    }
  }

  return {
    start,
    close,
    isRunning: () => running,
  };
})();
