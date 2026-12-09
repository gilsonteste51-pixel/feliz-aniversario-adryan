/**
 * ============================================================================
 * CONTROLADOR PRINCIPAL DO JOGO — "Feliz aniversário, gordin"
 * ============================================================================
 */

(function () {
  const CFG = window.GAME_CONFIG;
  const Storage = window.GameStorage;
  const Char = window.AdryanCharacter;
  const Party = window.BirthdayParty;
  const SFX = window.SoundFX;

  // Carrega progresso salvo + tempo offline
  const loaded = Storage.load();
  const state = loaded.state;
  SFX.setMuted(state.muted);

  // Estado volátil da sessão
  let tempMood = null;
  let tempMoodTimer = null;
  let foamLevel = 0; // quantidade de espuma no banheiro (0..100)
  let activeShopTab = 'hats';
  let lastPetSoundAt = 0;
  let lastSnoreAt = 0;

  // Referências DOM principais
  const roomStage = document.getElementById('room-stage');
  const roomTitlePill = document.getElementById('room-title-pill');
  const roomTray = document.getElementById('room-tray');
  const moodTextEl = document.getElementById('mood-text');
  const petWrapper = document.getElementById('pet-wrapper');
  const bulldogBodyLayer = document.getElementById('bulldog-body-layer');
  const bulldogCollarLayer = document.getElementById('bulldog-collar-layer');
  const adryanFaceImg = document.getElementById('adryan-face-img');
  const hatSlot = document.getElementById('hat-slot');
  const glassesSlot = document.getElementById('glasses-slot');
  const dirtLayer = document.getElementById('dirt-layer');
  const bubblesLayer = document.getElementById('bubbles-layer');
  const sickLayer = document.getElementById('sick-layer');
  const fxLayer = document.getElementById('fx-layer');
  const playBall = document.getElementById('play-ball');
  const dragGhost = document.getElementById('drag-ghost');

  // =========================================================================
  // UTILITÁRIOS DE ESTADO, MOEDAS, XP E NOTIFICAÇÕES
  // =========================================================================
  function clamp(v, min, max) {
    return Storage.clamp(v, min, max);
  }

  function save() {
    Storage.save(state);
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.classList.add('out'), 2900);
    setTimeout(() => el.remove(), 3300);
  }

  function spawnFloatingFX(emoji) {
    const el = document.createElement('span');
    el.className = 'float-fx';
    el.textContent = emoji;
    el.style.left = 25 + Math.random() * 50 + '%';
    el.style.top = 15 + Math.random() * 35 + '%';
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function triggerPetAnim(type) {
    petWrapper.classList.remove('anim-bounce', 'anim-eat', 'anim-shake');
    void petWrapper.offsetWidth;
    if (type === 'eat') petWrapper.classList.add('anim-eat');
    else if (type === 'shake') petWrapper.classList.add('anim-shake');
    else petWrapper.classList.add('anim-bounce');
  }

  function setTempMood(moodObj, durationMs = 2200) {
    tempMood = moodObj;
    clearTimeout(tempMoodTimer);
    if (durationMs < 900000) {
      tempMoodTimer = setTimeout(() => {
        tempMood = null;
        renderCharacter();
      }, durationMs);
    }
    renderCharacter();
  }

  function clearTempMood() {
    tempMood = null;
    clearTimeout(tempMoodTimer);
  }

  function addCoins(amount) {
    state.coins = Math.max(0, Math.round(state.coins + amount));
    renderHUD();
  }

  function xpNeededForLevel(lvl) {
    return 60 + (lvl - 1) * 40;
  }

  function addXP(amount) {
    state.xp += amount;
    let leveled = false;
    while (state.xp >= xpNeededForLevel(state.level)) {
      state.xp -= xpNeededForLevel(state.level);
      state.level += 1;
      leveled = true;
      const bonus = 25 + state.level * 5;
      state.coins += bonus;
      SFX.levelUp();
      Party.burst(65);
      showToast(`⭐ Nível ${state.level}! Adryan cresceu! +${bonus} 🪙`);
    }
    renderHUD();
    return leveled;
  }

  function changeStats(delta) {
    const s = state.stats;
    if (delta.hunger) s.hunger = clamp(s.hunger + delta.hunger, 0, 100);
    if (delta.hygiene) s.hygiene = clamp(s.hygiene + delta.hygiene, 0, 100);
    if (delta.energy) s.energy = clamp(s.energy + delta.energy, 0, 100);
    if (delta.fun) s.fun = clamp(s.fun + delta.fun, 0, 100);
    if (delta.health) s.health = clamp(s.health + delta.health, 0, 100);
    renderNeeds();
    renderCharacter();
  }

  function setSleeping(val) {
    state.isSleeping = Boolean(val);
    if (state.isSleeping) {
      state.counters.naps += 1;
      SFX.snore();
      checkAchievements();
    }
    roomStage.classList.toggle('lights-off', state.isSleeping);
    renderCharacter();
    renderRoomTray();
    save();
  }

  // =========================================================================
  // CONQUISTAS
  // =========================================================================
  function checkAchievements() {
    const unlocked = new Set(state.achievements);
    const c = state.counters;
    const hs = state.highScores;
    const totalOwnedCosmetics =
      state.unlocked.hats.length +
      state.unlocked.glasses.length +
      state.unlocked.outfits.length +
      state.unlocked.themes.length -
      5; // desconta os 5 itens iniciais

    const rules = {
      first_feed: c.feeds >= 1,
      first_bath: c.baths >= 1,
      first_nap: c.naps >= 1,
      party_time: c.parties >= 1,
      pet_lover: c.pets >= 15,
      fooddrop_pro: (hs.fooddrop || 0) >= 150,
      runner_pro: (hs.runner || 0) >= 200,
      rhythm_pro: (hs.rhythm || 0) >= 250,
      fashionista: totalOwnedCosmetics >= 3,
      rich_gordin: state.coins >= 400,
    };

    CFG.ACHIEVEMENTS.forEach((ach) => {
      if (!unlocked.has(ach.id) && rules[ach.id]) {
        state.achievements.push(ach.id);
        state.coins += ach.reward;
        SFX.levelUp();
        Party.burst(45);
        showToast(`🏆 Conquista: ${ach.title}! (+${ach.reward} 🪙)`);
      }
    });
    renderHUD();
  }

  // =========================================================================
  // RENDERIZAÇÃO DO HUD, NECESSIDADES E PERSONAGEM
  // =========================================================================
  function renderHUD() {
    document.getElementById('coin-count').textContent = state.coins;
    document.getElementById('shop-coin-count').textContent = state.coins;
    document.getElementById('level-num').textContent = `Nv. ${state.level}`;
    const pct = Math.min(100, Math.round((state.xp / xpNeededForLevel(state.level)) * 100));
    document.getElementById('xp-bar-fill').style.width = pct + '%';
    document.getElementById('sound-icon').textContent = state.muted ? '🔇' : '🔊';

    // Bolinha vermelha se houver presente diário disponível hoje
    const canClaim = canClaimCalendarToday();
    document.getElementById('calendar-dot').classList.toggle('hidden', !canClaim);
  }

  function renderNeeds() {
    const keys = ['hunger', 'hygiene', 'energy', 'fun', 'health'];
    keys.forEach((k) => {
      const val = Math.round(state.stats[k]);
      const ring = document.getElementById(`ring-${k}`);
      const pctEl = document.getElementById(`pct-${k}`);
      pctEl.textContent = `${val}%`;

      let color = '#40c057';
      if (val < 30) color = '#fa5252';
      else if (val < 58) color = '#fab005';

      ring.style.background = `conic-gradient(${color} ${val * 3.6}deg, rgba(255,255,255,0.4) 0deg)`;
      ring.classList.toggle('critical', val < 28);
    });
  }

  let lastRenderedOutfit = null;
  let lastRenderedWag = null;
  let lastRenderedHat = null;
  let lastRenderedGlasses = null;

  function renderCharacter() {
    const mood = Char.resolveMood(state, tempMood, Party.isActive());

    // Cabeça EXATA do Adryan (arquivo PNG original)
    const targetSrc = CFG.ADRYAN_EXPRESSIONS[mood.expr] || CFG.ADRYAN_EXPRESSIONS.feliz;
    if (adryanFaceImg.getAttribute('src') !== targetSrc) {
      adryanFaceImg.setAttribute('src', targetSrc);
    }
    if (moodTextEl) {
      moodTextEl.textContent = mood.text;
    }

    // Corpo do buldogue + coleira em primeiro plano (abraçando o pescoço)
    if (lastRenderedOutfit !== state.equipped.outfit || lastRenderedWag !== mood.wag) {
      bulldogBodyLayer.innerHTML = Char.buildBulldogBodySVG(state.equipped.outfit, mood.wag);
      if (bulldogCollarLayer) {
        bulldogCollarLayer.innerHTML = Char.buildCollarOverlaySVG(state.equipped.outfit);
      }
      lastRenderedOutfit = state.equipped.outfit;
      lastRenderedWag = mood.wag;
    }

    // Chapéu (no Modo Festa, garante pelo menos o chapéu de festa se estiver sem chapéu!)
    const displayHat =
      Party.isActive() && state.equipped.hat === 'none' ? 'party' : state.equipped.hat;
    if (lastRenderedHat !== displayHat) {
      hatSlot.innerHTML = Char.buildHatSVG(displayHat);
      lastRenderedHat = displayHat;
    }

    // Esconde chapéu suavemente quando dormindo com ZZZ alto para não cobrir o ZZZ
    hatSlot.classList.toggle('sleep-shift', mood.expr === 'dormindo');

    // Óculos
    if (lastRenderedGlasses !== state.equipped.glasses) {
      glassesSlot.innerHTML = Char.buildGlassesSVG(state.equipped.glasses);
      lastRenderedGlasses = state.equipped.glasses;
    }

    // Camadas de sujeira e febre
    dirtLayer.classList.toggle('hidden', state.stats.hygiene >= 45);
    sickLayer.classList.toggle('hidden', state.stats.health >= 45);
    petWrapper.classList.toggle('sleeping-pose', state.isSleeping);
  }

  // =========================================================================
  // CÔMODOS E BANDEJA CONTEXTUAL
  // =========================================================================
  function setRoom(roomId) {
    if (Party.isActive()) {
      Party.stop(appApi);
    }
    state.room = roomId;
    // Se sair do quarto, acende a luz automaticamente
    if (roomId !== 'quarto' && state.isSleeping) {
      setSleeping(false);
    }
    SFX.click();
    renderRoom();
    save();
  }

  function renderRoom() {
    const roomInfo = CFG.ROOMS[state.room] || CFG.ROOMS.sala;
    roomTitlePill.textContent = roomInfo.name;

    // Aplica classes de cômodo e tema decorativo
    roomStage.className = `room-stage theme-${state.equipped.theme} room-${state.room}`;
    if (state.isSleeping) roomStage.classList.add('lights-off');
    if (Party.isActive()) roomStage.classList.add('party-mode');

    // Atualiza barra inferior ativa
    document.querySelectorAll('.bottom-nav .nav-btn[data-room]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.room === state.room);
    });

    // Bolinha visível apenas na Sala (fora da festa)
    playBall.classList.toggle('hidden', state.room !== 'sala' || Party.isActive());

    renderRoomTray();
    renderCharacter();
  }

  function renderRoomTray() {
    if (Party.isActive()) return;
    roomTray.innerHTML = '';

    if (state.room === 'cozinha') {
      CFG.FOODS.forEach((food) => {
        const qty = food.free ? '∞' : state.pantry[food.id] || 0;
        const canUse = food.free || qty > 0;
        const btn = document.createElement('button');
        btn.className = `tray-item ${canUse ? '' : 'buy-direct'}`;
        btn.dataset.dragType = 'food';
        btn.dataset.itemId = food.id;
        btn.innerHTML = `
          <span class="tray-emoji">${food.emoji}</span>
          <span class="tray-name">${food.name}</span>
          <span class="tray-meta">${food.free ? 'Grátis' : qty > 0 ? `x${qty}` : `${food.price} 🪙`}</span>
        `;
        attachInteractiveTool(btn, {
          emoji: food.emoji,
          onTapOrDrop: () => feedFood(food.id),
        });
        roomTray.appendChild(btn);
      });
    } else if (state.room === 'banheiro') {
      // Esponja (arrastar ou tocar)
      const spongeBtn = document.createElement('button');
      spongeBtn.className = 'tray-item';
      spongeBtn.innerHTML = `
        <span class="tray-emoji">🧽</span>
        <span class="tray-name">Sabonete</span>
        <span class="tray-meta">Esfregue!</span>
      `;
      attachInteractiveTool(spongeBtn, {
        emoji: '🧽',
        continuousScrub: true,
        onScrub: () => scrubWithSponge(),
        onTapOrDrop: () => scrubWithSponge(true),
      });
      roomTray.appendChild(spongeBtn);

      // Chuveiro (enxaguar)
      const showerBtn = document.createElement('button');
      showerBtn.className = 'tray-item';
      showerBtn.innerHTML = `
        <span class="tray-emoji">🚿</span>
        <span class="tray-name">Chuveiro</span>
        <span class="tray-meta">Enxaguar!</span>
      `;
      attachInteractiveTool(showerBtn, {
        emoji: '🚿',
        continuousScrub: true,
        onScrub: () => rinseWithShower(),
        onTapOrDrop: () => rinseWithShower(true),
      });
      roomTray.appendChild(showerBtn);

      // Banho rápido (prático para celular)
      const quickBath = document.createElement('button');
      quickBath.className = 'tray-item highlight-item';
      quickBath.innerHTML = `
        <span class="tray-emoji">✨</span>
        <span class="tray-name">Banho Flash</span>
        <span class="tray-meta">100% Limpo</span>
      `;
      quickBath.addEventListener('click', () => {
        scrubWithSponge(true);
        setTimeout(() => rinseWithShower(true), 320);
      });
      roomTray.appendChild(quickBath);
    } else if (state.room === 'quarto') {
      const lampBtn = document.createElement('button');
      lampBtn.className = `tray-item ${state.isSleeping ? 'highlight-item' : ''}`;
      lampBtn.innerHTML = `
        <span class="tray-emoji">${state.isSleeping ? '☀️' : '🌙'}</span>
        <span class="tray-name">${state.isSleeping ? 'Acordar' : 'Dormir'}</span>
        <span class="tray-meta">${state.isSleeping ? 'Acender luz' : 'Apagar luz'}</span>
      `;
      lampBtn.addEventListener('click', () => {
        SFX.click();
        setSleeping(!state.isSleeping);
        showToast(
          state.isSleeping
            ? '🌙 Boa noite, Gordin! Energia recarregando...'
            : '☀️ Bom dia, Adryan! Cheio de energia!'
        );
      });
      roomTray.appendChild(lampBtn);

      const lullabyBtn = document.createElement('button');
      lullabyBtn.className = 'tray-item';
      lullabyBtn.innerHTML = `
        <span class="tray-emoji">🧸</span>
        <span class="tray-name">Soneca Turbo</span>
        <span class="tray-meta">+25% Sono</span>
      `;
      lullabyBtn.addEventListener('click', () => {
        SFX.snore();
        changeStats({ energy: 25, health: 4 });
        addXP(8);
        spawnFloatingFX('💤');
        setTempMood({ expr: 'dormindo', text: 'Ahhhh... que sonequinha gostosa! 💤', wag: false }, 2200);
        state.counters.naps += 1;
        checkAchievements();
        save();
      });
      roomTray.appendChild(lullabyBtn);
    } else if (state.room === 'sala') {
      const gamesBtn = document.createElement('button');
      gamesBtn.className = 'tray-item highlight-item';
      gamesBtn.innerHTML = `
        <span class="tray-emoji">🎮</span>
        <span class="tray-name">Mini Jogos</span>
        <span class="tray-meta">Ganhar 🪙</span>
      `;
      gamesBtn.addEventListener('click', () => openModal('modal-games'));
      roomTray.appendChild(gamesBtn);

      const petBtn = document.createElement('button');
      petBtn.className = 'tray-item';
      petBtn.innerHTML = `
        <span class="tray-emoji">💕</span>
        <span class="tray-name">Cafuné</span>
        <span class="tray-meta">+Diversão</span>
      `;
      petBtn.addEventListener('click', () => doPetting());
      roomTray.appendChild(petBtn);

      const partyQuick = document.createElement('button');
      partyQuick.className = 'tray-item party-tray-item';
      partyQuick.innerHTML = `
        <span class="tray-emoji">🎂</span>
        <span class="tray-name">Festa!</span>
        <span class="tray-meta">Parabéns!</span>
      `;
      partyQuick.addEventListener('click', () => Party.start(appApi));
      roomTray.appendChild(partyQuick);

      const shopQuick = document.createElement('button');
      shopQuick.className = 'tray-item';
      shopQuick.innerHTML = `
        <span class="tray-emoji">👕</span>
        <span class="tray-name">Camisas</span>
        <span class="tray-meta">Times & Look</span>
      `;
      shopQuick.addEventListener('click', () => {
        activeShopTab = 'outfits';
        openShopModal();
      });
      roomTray.appendChild(shopQuick);
    } else if (state.room === 'medico') {
      CFG.MEDICINES.forEach((med) => {
        const btn = document.createElement('button');
        btn.className = 'tray-item';
        btn.innerHTML = `
          <span class="tray-emoji">${med.emoji}</span>
          <span class="tray-name">${med.name}</span>
          <span class="tray-meta">${med.free ? 'Grátis' : `${med.price} 🪙`}</span>
        `;
        attachInteractiveTool(btn, {
          emoji: med.emoji,
          onTapOrDrop: () => useMedicine(med.id),
        });
        roomTray.appendChild(btn);
      });
    }
  }

  // =========================================================================
  // INTERAÇÃO UNIFICADA: TOQUE OU ARRASTAR (MOUSE & TOUCH)
  // =========================================================================
  function isOverPet(clientX, clientY) {
    const r = petWrapper.getBoundingClientRect();
    const pad = 28;
    return (
      clientX >= r.left - pad &&
      clientX <= r.right + pad &&
      clientY >= r.top - pad &&
      clientY <= r.bottom + pad
    );
  }

  function attachInteractiveTool(btn, opts) {
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let lastScrubTs = 0;

    btn.addEventListener('pointerdown', (e) => {
      SFX.unlock();
      startX = e.clientX;
      startY = e.clientY;
      dragging = false;
      btn.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 12) {
          dragging = true;
          dragGhost.textContent = opts.emoji;
          dragGhost.classList.remove('hidden');
        }
        if (dragging) {
          dragGhost.style.left = ev.clientX + 'px';
          dragGhost.style.top = ev.clientY + 'px';

          if (opts.continuousScrub && isOverPet(ev.clientX, ev.clientY)) {
            const now = Date.now();
            if (now - lastScrubTs > 150) {
              lastScrubTs = now;
              opts.onScrub();
            }
          }
        }
      };

      const onUp = (ev) => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerup', onUp);
        btn.removeEventListener('pointercancel', onUp);
        dragGhost.classList.add('hidden');

        if (!dragging) {
          // Foi um clique/toque direto: executa a ação!
          opts.onTapOrDrop();
        } else if (isOverPet(ev.clientX, ev.clientY)) {
          // Soltou em cima do Adryan
          opts.onTapOrDrop();
        }
      };

      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerup', onUp);
      btn.addEventListener('pointercancel', onUp);
    });
  }

  // =========================================================================
  // AÇÕES DE CUIDADO (ALIMENTAR, BANHO, CARINHO, MÉDICO, BOLINHA)
  // =========================================================================
  function feedFood(foodId) {
    const food = CFG.FOODS.find((f) => f.id === foodId);
    if (!food) return;

    if (!food.free) {
      const qty = state.pantry[food.id] || 0;
      if (qty <= 0) {
        if (state.coins >= food.price) {
          state.coins -= food.price;
          showToast(`Comprou ${food.emoji} ${food.name} (-${food.price} 🪙)`);
        } else {
          SFX.miss();
          showToast(`Moedas insuficientes! Jogue Mini Jogos para ganhar 🪙`);
          return;
        }
      } else {
        state.pantry[food.id] -= 1;
      }
    }

    if (state.isSleeping) setSleeping(false);

    SFX.chomp();
    triggerPetAnim('eat');
    spawnFloatingFX(food.emoji);
    spawnFloatingFX('😋');

    changeStats({
      hunger: food.hunger,
      fun: food.fun || 0,
      health: food.health || 0,
      energy: food.energy || 0,
    });
    state.counters.feeds += 1;
    addXP(food.xp);

    const expr = food.id === 'bolo' || food.id === 'pizza' ? 'brincalhao' : 'feliz';
    setTempMood(
      { expr, text: `NHAC! Que delícia de ${food.name}! ${food.emoji}`, wag: true },
      2300
    );

    renderRoomTray();
    checkAchievements();
    save();
  }

  function renderBubbles() {
    bubblesLayer.innerHTML = '';
    const count = Math.min(12, Math.floor(foamLevel / 10));
    for (let i = 0; i < count; i++) {
      const b = document.createElement('span');
      b.className = 'soap-bubble';
      b.textContent = '🫧';
      b.style.left = 18 + ((i * 29) % 64) + '%';
      b.style.top = 24 + ((i * 19) % 58) + '%';
      b.style.fontSize = 18 + (i % 3) * 8 + 'px';
      bubblesLayer.appendChild(b);
    }
  }

  function scrubWithSponge(fullTap = false) {
    if (state.isSleeping) setSleeping(false);
    foamLevel = Math.min(100, foamLevel + (fullTap ? 38 : 18));
    SFX.bubble();
    renderBubbles();
    spawnFloatingFX('🫧');
    changeStats({ hygiene: fullTap ? 15 : 7, fun: 2 });
    setTempMood(
      { expr: 'brincalhao', text: 'Hahaha! Faz cócegas essa espuma! 🫧', wag: true },
      2000
    );
  }

  function rinseWithShower(fullTap = false) {
    if (state.isSleeping) setSleeping(false);
    SFX.shower();
    spawnFloatingFX('💧');
    spawnFloatingFX('✨');

    const hadFoam = foamLevel >= 20;
    foamLevel = fullTap ? 0 : Math.max(0, foamLevel - 35);
    renderBubbles();

    const hygieneGain = fullTap ? (hadFoam ? 60 : 35) : 18;
    changeStats({ hygiene: hygieneGain, fun: 4, health: 3 });

    if (foamLevel === 0) {
      state.counters.baths += 1;
      addXP(16);
      setTempMood(
        { expr: 'feliz', text: 'Uau! Tô cheirosinho e brilhando! ✨🐾', wag: true },
        2600
      );
      checkAchievements();
      save();
    }
  }

  function useMedicine(medId) {
    const med = CFG.MEDICINES.find((m) => m.id === medId);
    if (!med) return;

    if (!med.free) {
      if (state.coins < med.price) {
        SFX.miss();
        showToast('Moedas insuficientes para este remédio! Use o Check-up grátis 🩺');
        return;
      }
      state.coins -= med.price;
    }

    if (state.isSleeping) setSleeping(false);

    SFX.heal();
    triggerPetAnim('bounce');
    spawnFloatingFX(med.emoji);
    spawnFloatingFX('💚');

    changeStats({
      health: med.health || 0,
      energy: med.energy || 0,
      fun: med.fun || 0,
    });
    addXP(med.xp);
    setTempMood(
      { expr: 'feliz', text: 'Eba! Já tô 100% fortão e saudável! 💪🐾', wag: true },
      2600
    );
    renderHUD();
    checkAchievements();
    save();
  }

  function doPetting() {
    SFX.unlock();
    if (state.isSleeping) {
      showToast('🤫 Shhh... o Adryan está dormindo! Acorde ele no Quarto se quiser brincar.');
      SFX.snore();
      return;
    }
    const now = Date.now();
    if (now - lastPetSoundAt > 280) {
      SFX.kiss();
      lastPetSoundAt = now;
    }
    triggerPetAnim('bounce');
    spawnFloatingFX('💕');
    spawnFloatingFX('✨');

    state.counters.pets += 1;
    changeStats({ fun: 5 });
    addXP(3);
    if (state.counters.pets % 5 === 0) {
      addCoins(5);
      spawnFloatingFX('🪙');
    }

    setTempMood(
      { expr: 'beijo', text: 'Awnn! Amo cafuné na orelhinha! 😘💕', wag: true },
      2200
    );
    checkAchievements();
    save();
  }

  // Carinho direto no Adryan (toque, clique ou passar o dedo esfregando)
  let pettingActive = false;
  let lastRubAt = 0;
  petWrapper.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    pettingActive = true;
    lastRubAt = Date.now();
    doPetting();
  });
  petWrapper.addEventListener('pointermove', (e) => {
    if (!pettingActive) return;
    const now = Date.now();
    if (now - lastRubAt > 380) {
      lastRubAt = now;
      doPetting();
    }
  });
  window.addEventListener('pointerup', () => {
    pettingActive = false;
  });
  window.addEventListener('pointercancel', () => {
    pettingActive = false;
  });
  petWrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      doPetting();
    }
  });

  // Bolinha saltitante na Sala
  playBall.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    SFX.unlock();
    SFX.bounce();

    // Move a bolinha para um lugar aleatório na arena
    const newLeft = 10 + Math.random() * 72;
    const newTop = 18 + Math.random() * 52;
    playBall.style.left = newLeft + '%';
    playBall.style.top = newTop + '%';
    playBall.classList.remove('ball-pop');
    void playBall.offsetWidth;
    playBall.classList.add('ball-pop');

    triggerPetAnim('bounce');
    spawnFloatingFX('⚽');
    changeStats({ fun: 9, energy: -1.5 });
    addCoins(3);
    addXP(5);
    setTempMood(
      { expr: 'brincalhao', text: 'PEGA A BOLINHA! Joga de novo!! ⚽🤪', wag: true },
      2000
    );
    save();
  });

  // =========================================================================
  // LOJA E GUARDA-ROUPA
  // =========================================================================
  function openShopModal() {
    SFX.click();
    renderShopGrid();
    openModal('modal-shop');
  }

  function renderShopGrid() {
    const grid = document.getElementById('shop-grid');
    grid.innerHTML = '';

    document.querySelectorAll('#shop-tabs .tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === activeShopTab);
    });

    if (activeShopTab === 'foods') {
      CFG.FOODS.filter((f) => !f.free).forEach((food) => {
        const qty = state.pantry[food.id] || 0;
        const card = document.createElement('div');
        card.className = 'shop-card';
        card.innerHTML = `
          <div class="shop-card-icon">${food.emoji}</div>
          <div class="shop-card-name">${food.name}</div>
          <div class="shop-card-desc">${food.desc}</div>
          <div class="shop-card-owned">Na despensa: <strong>${qty}</strong></div>
          <button class="primary-btn full-w">Comprar (${food.price} 🪙)</button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (state.coins < food.price) {
            SFX.miss();
            showToast('Moedas insuficientes! Jogue Mini Jogos para ganhar mais 🪙');
            return;
          }
          state.coins -= food.price;
          state.pantry[food.id] = (state.pantry[food.id] || 0) + 1;
          SFX.coin();
          showToast(`Comprou ${food.emoji} ${food.name}!`);
          renderHUD();
          renderShopGrid();
          if (state.room === 'cozinha') renderRoomTray();
          save();
        });
        grid.appendChild(card);
      });
      return;
    }

    const map = {
      hats: { list: CFG.HATS, eqKey: 'hat', unKey: 'hats' },
      glasses: { list: CFG.GLASSES, eqKey: 'glasses', unKey: 'glasses' },
      outfits: { list: CFG.OUTFITS, eqKey: 'outfit', unKey: 'outfits' },
      themes: { list: CFG.THEMES, eqKey: 'theme', unKey: 'themes' },
    };

    const meta = map[activeShopTab];
    if (!meta) return;

    meta.list.forEach((item) => {
      const owned = item.price === 0 || state.unlocked[meta.unKey].includes(item.id);
      const equipped = state.equipped[meta.eqKey] === item.id;

      const card = document.createElement('div');
      card.className = `shop-card ${equipped ? 'equipped' : ''}`;
      const swatch = item.preview
        ? `<div class="theme-swatch" style="background:${item.preview}">${item.emoji}</div>`
        : `<div class="shop-card-icon">${item.emoji}</div>`;

      card.innerHTML = `
        ${swatch}
        <div class="shop-card-name">${item.name}</div>
        <div class="shop-card-desc">${item.desc}</div>
        <button class="${equipped ? 'secondary-btn' : 'primary-btn'} full-w">
          ${equipped ? '✓ Equipado' : owned ? 'Usar' : `Comprar (${item.price} 🪙)`}
        </button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        if (owned) {
          state.equipped[meta.eqKey] = item.id;
          SFX.click();
          showToast(`✨ ${item.name} equipado!`);
          renderRoom();
          renderCharacter();
          renderShopGrid();
          save();
        } else {
          if (state.coins < item.price) {
            SFX.miss();
            showToast('Moedas insuficientes! Jogue os Mini Jogos para ganhar 🪙');
            return;
          }
          state.coins -= item.price;
          state.unlocked[meta.unKey].push(item.id);
          state.equipped[meta.eqKey] = item.id;
          state.counters.shopPurchases += 1;
          SFX.coin();
          Party.burst(35);
          showToast(`🛍️ Comprou e equipou ${item.name}!`);
          renderHUD();
          renderRoom();
          renderCharacter();
          renderShopGrid();
          checkAchievements();
          save();
        }
      });

      grid.appendChild(card);
    });
  }

  // =========================================================================
  // CALENDÁRIO DE ANIVERSÁRIO (PRESENTES DIÁRIOS)
  // =========================================================================
  function canClaimCalendarToday() {
    const claimed = state.calendar.claimedDays || [];
    if (claimed.length >= CFG.BIRTHDAY_CALENDAR.length) return false;
    return state.calendar.lastClaimDate !== Storage.getTodayDateStr();
  }

  function renderCalendar() {
    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';
    const claimed = state.calendar.claimedDays || [];
    const nextDay = claimed.length + 1;
    const canClaimToday = canClaimCalendarToday();

    CFG.BIRTHDAY_CALENDAR.forEach((gift) => {
      const isClaimed = claimed.includes(gift.day);
      const isAvailableNow = gift.day === nextDay && canClaimToday;

      const card = document.createElement('div');
      card.className = `calendar-card ${isClaimed ? 'claimed' : ''} ${isAvailableNow ? 'available' : ''}`;
      card.innerHTML = `
        <div class="cal-day">Dia ${gift.day}</div>
        <div class="cal-emoji">${isClaimed ? '✅' : gift.emoji}</div>
        <div class="cal-title">${gift.title}</div>
        <div class="cal-reward">${gift.rewardText}</div>
        <button class="${isAvailableNow ? 'primary-btn pulse-btn' : 'secondary-btn'} full-w" ${isAvailableNow ? '' : 'disabled'}>
          ${isClaimed ? 'Resgatado' : isAvailableNow ? 'Abrir Presente! 🎁' : 'Volte amanhã'}
        </button>
      `;

      if (isAvailableNow) {
        card.querySelector('button').addEventListener('click', () => {
          state.calendar.claimedDays.push(gift.day);
          state.calendar.lastClaimDate = Storage.getTodayDateStr();
          addCoins(gift.coins || 0);
          if (gift.foodId) {
            state.pantry[gift.foodId] = (state.pantry[gift.foodId] || 0) + (gift.foodQty || 1);
          }
          if (gift.unlockType && gift.unlockId) {
            if (!state.unlocked[gift.unlockType].includes(gift.unlockId)) {
              state.unlocked[gift.unlockType].push(gift.unlockId);
            }
            const eqMap = { hats: 'hat', glasses: 'glasses', outfits: 'outfit', themes: 'theme' };
            state.equipped[eqMap[gift.unlockType]] = gift.unlockId;
          }
          SFX.levelUp();
          Party.burst(95);
          showToast(`🎁 Presente do Dia ${gift.day} aberto! ${gift.rewardText}`);
          setTempMood(
            { expr: 'beijo', text: 'EBAAA! Presente de aniversário! Obrigado!! 🎁💕', wag: true },
            3500
          );
          renderCalendar();
          renderAll();
          checkAchievements();
          save();
        });
      }

      grid.appendChild(card);
    });
  }

  // =========================================================================
  // CONQUISTAS MODAL
  // =========================================================================
  function renderAchievements() {
    const list = document.getElementById('achievements-list');
    list.innerHTML = '';
    const unlockedSet = new Set(state.achievements);

    CFG.ACHIEVEMENTS.forEach((ach) => {
      const done = unlockedSet.has(ach.id);
      const row = document.createElement('div');
      row.className = `ach-row ${done ? 'done' : ''}`;
      row.innerHTML = `
        <div class="ach-icon">${done ? ach.emoji : '🔒'}</div>
        <div class="ach-info">
          <div class="ach-title">${ach.title}</div>
          <div class="ach-desc">${ach.desc}</div>
        </div>
        <div class="ach-badge">${done ? '✓ Feito' : `+${ach.reward} 🪙`}</div>
      `;
      list.appendChild(row);
    });
  }

  function updateHighScoresUI() {
    document.getElementById('best-fooddrop').textContent = state.highScores.fooddrop || 0;
    document.getElementById('best-runner').textContent = state.highScores.runner || 0;
    document.getElementById('best-rhythm').textContent = state.highScores.rhythm || 0;
  }

  // =========================================================================
  // MODAIS
  // =========================================================================
  function openModal(id) {
    if (id === 'modal-calendar') renderCalendar();
    if (id === 'modal-achievements') renderAchievements();
    if (id === 'modal-games') updateHighScoresUI();
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.click();
      closeModal(btn.dataset.close);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  // =========================================================================
  // CONTAGEM REGRESSIVA DE ANIVERSÁRIO (NO BANNER SUPERIOR)
  // =========================================================================
  function updateBirthdayCountdown() {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const diffSec = Math.max(0, Math.floor((endOfDay - now) / 1000));
    const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const s = String(diffSec % 60).padStart(2, '0');
    const el = document.getElementById('bday-countdown-text');
    if (el) {
      el.textContent = Party.isActive()
        ? 'FESTA ATIVA! 🎉'
        : `Festa do Gordin • ${h}:${m}:${s}`;
    }
  }

  // =========================================================================
  // LOOP EM TEMPO REAL (DECAIMENTO / RECUPERAÇÃO DE SONO)
  // =========================================================================
  let tickCount = 0;
  setInterval(() => {
    updateBirthdayCountdown();

    if (window.MiniGames.isRunning()) return;

    const dtMin = 1 / 60; // 1 segundo
    const s = state.stats;
    const d = CFG.DECAY_PER_MINUTE;

    if (state.isSleeping) {
      s.energy = clamp(s.energy + dtMin * 18, 0, 100);
      s.hunger = clamp(s.hunger - dtMin * d.hunger * 0.4, 0, 100);
      s.hygiene = clamp(s.hygiene - dtMin * d.hygiene * 0.4, 0, 100);
      if (Date.now() - lastSnoreAt > 7000) {
        lastSnoreAt = Date.now();
        spawnFloatingFX('💤');
      }
    } else if (!Party.isActive()) {
      s.hunger = clamp(s.hunger - dtMin * d.hunger, 0, 100);
      s.hygiene = clamp(s.hygiene - dtMin * d.hygiene, 0, 100);
      s.energy = clamp(s.energy - dtMin * d.energy, 0, 100);
      s.fun = clamp(s.fun - dtMin * d.fun, 0, 100);

      const criticalCount = [s.hunger, s.hygiene, s.energy, s.fun].filter((v) => v < 25).length;
      s.health = clamp(s.health - dtMin * d.health * (1 + criticalCount * 1.1), 0, 100);
    }

    renderNeeds();
    renderCharacter();

    tickCount += 1;
    if (tickCount % 5 === 0) save();
  }, 1000);

  // Salva ao fechar ou trocar de aba
  window.addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save();
  });

  // =========================================================================
  // EVENT LISTENERS DA INTERFACE
  // =========================================================================
  const appApi = {
    state,
    save,
    addCoins,
    addXP,
    changeStats,
    setSleeping,
    setTempMood,
    clearTempMood,
    showToast,
    spawnFloatingFX,
    triggerPetAnim,
    checkAchievements,
    updateHighScoresUI,
    renderCharacter,
    renderRoom,
    renderAll,
  };

  function renderAll() {
    renderHUD();
    renderNeeds();
    renderRoom();
    renderCharacter();
    updateHighScoresUI();
  }

  // Navegação inferior + clicar nos anéis de necessidade
  document.querySelectorAll('.bottom-nav .nav-btn[data-room], .need-item[data-room]').forEach((el) => {
    el.addEventListener('click', () => setRoom(el.dataset.room));
  });

  // Botões do HUD superior
  document.getElementById('btn-party').addEventListener('click', () => {
    SFX.unlock();
    if (Party.isActive()) Party.stop(appApi);
    else Party.start(appApi);
  });
  document.getElementById('bday-countdown-pill').addEventListener('click', () => {
    SFX.unlock();
    if (!Party.isActive()) Party.start(appApi);
  });
  document.getElementById('btn-shop').addEventListener('click', () => openShopModal());
  document.getElementById('btn-calendar').addEventListener('click', () => {
    SFX.click();
    openModal('modal-calendar');
  });
  document.getElementById('btn-achievements').addEventListener('click', () => {
    SFX.click();
    openModal('modal-achievements');
  });
  document.getElementById('btn-open-games').addEventListener('click', () => {
    SFX.click();
    openModal('modal-games');
  });
  document.getElementById('btn-sound').addEventListener('click', () => {
    state.muted = !state.muted;
    SFX.setMuted(state.muted);
    if (!state.muted) SFX.click();
    renderHUD();
    save();
  });

  // Abas da loja
  document.querySelectorAll('#shop-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.click();
      activeShopTab = btn.dataset.tab;
      renderShopGrid();
    });
  });

  // Botões de iniciar os 3 mini jogos
  document.querySelectorAll('[data-start-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SFX.unlock();
      SFX.click();
      if (Party.isActive()) Party.stop(appApi);
      window.MiniGames.start(btn.dataset.startGame, appApi);
    });
  });

  // Controles do Modo Festa
  document.getElementById('cake-interactive').addEventListener('click', () => {
    SFX.unlock();
    Party.handleBlowOrRelight(appApi);
  });
  document.getElementById('btn-blow-candles').addEventListener('click', () => {
    SFX.unlock();
    Party.handleBlowOrRelight(appApi);
  });
  document.getElementById('btn-eat-cake').addEventListener('click', () => {
    SFX.unlock();
    Party.handleEatCakeSlice(appApi);
  });
  document.getElementById('btn-exit-party').addEventListener('click', () => {
    SFX.click();
    Party.stop(appApi);
  });

  // =========================================================================
  // INICIALIZAÇÃO
  // =========================================================================
  renderAll();
  updateBirthdayCountdown();

  if (loaded.offlineInfo) {
    const mins = loaded.offlineInfo.minutesAway;
    const hrs = Math.floor(mins / 60);
    const label = hrs >= 1 ? `${hrs}h ${mins % 60}min` : `${mins} min`;
    showToast(
      loaded.offlineInfo.slept
        ? `💤 Bem-vindo de volta (${label})! O Adryan descansou bastante!`
        : `🐾 Bem-vindo de volta (${label})! O Adryan sentiu saudade!`
    );
  } else {
    showToast('🎂 Bem-vindo ao "Feliz aniversário, gordin"! 🐾');
  }
})();
