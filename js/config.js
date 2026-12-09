/**
 * ============================================================================
 * CONFIGURAÇÃO CENTRAL DO JOGO — "Feliz aniversário, gordin"
 * ============================================================================
 * Todas as imagens do protagonista Adryan estão referenciadas por caminho
 * relativo abaixo. Caso queira trocar alguma expressão no futuro, basta
 * substituir o arquivo correspondente na pasta `assets/adryan/`.
 */

window.GAME_CONFIG = {
  TITLE: 'Feliz aniversário, gordin',
  STORAGE_KEY: 'feliz_aniversario_gordin_save_v1',

  /**
   * Mapeamento EXATO das 6 expressões originais do Adryan (sem redesenhar).
   * Cada estado de humor do mascote usa exclusivamente um destes arquivos.
   */
  ADRYAN_EXPRESSIONS: {
    feliz: 'assets/adryan/feliz.png',           // Sorriso aberto com língua feliz (feliz, animado, saudável)
    beijo: 'assets/adryan/beijo.png',           // Piscando e mandando beijo com corações (carinho, festa, amado)
    dormindo: 'assets/adryan/dormindo.png',     // Olhos fechados com ZZZZZ e lua (dormindo, com sono)
    bravo: 'assets/adryan/bravo.png',           // Cara brava / emburrada (muita fome, sujo, bravo)
    brincalhao: 'assets/adryan/brincalhao.png', // Vesguinho com língua de fora (brincando, guloso, tontinho/dodói)
    curioso: 'assets/adryan/curioso.png',       // Olhando de lado com linguinha (entediado, triste, pedindo comida)
  },

  /**
   * Taxas de decaimento por minuto em tempo real (ajustadas para ser divertido,
   * sem sufocar o jogador, e com progressão real entre sessões).
   */
  DECAY_PER_MINUTE: {
    hunger: 1.4,    // ~71 min de 100 a 0
    hygiene: 0.9,   // ~111 min
    energy: 1.0,    // ~100 min (recupera quando dormindo)
    fun: 1.25,      // ~80 min
    health: 0.35,   // cai mais rápido se outras necessidades estiverem críticas
  },

  // Limite máximo de tempo offline calculado ao voltar (em segundos: 12 horas)
  MAX_OFFLINE_SECONDS: 12 * 3600,
  // Piso de segurança para que o mascote sempre possa ser recuperado com carinho
  OFFLINE_MIN_STAT: 12,
  OFFLINE_MIN_HEALTH: 20,

  // Definição dos cômodos
  ROOMS: {
    cozinha: { id: 'cozinha', name: '🍽️ Cozinha do Gordin', hint: 'Toque ou arraste a comida até a boca do Adryan!' },
    banheiro: { id: 'banheiro', name: '🛁 Banheiro de Espuma', hint: 'Esfregue a esponja no Adryan e depois enxágue com o chuveiro!' },
    quarto: { id: 'quarto', name: '🛏️ Quarto Aconchegante', hint: 'Apague a luz para o Adryan tirar uma soneca e recuperar energia!' },
    sala: { id: 'sala', name: '🏠 Sala do Adryan', hint: 'Faça carinho no Adryan, jogue a bolinha ou abra os Mini Jogos!' },
    medico: { id: 'medico', name: '🩺 Consultório Vet', hint: 'Cuide da saúde do Adryan com vitaminas, xarope e check-up!' },
  },

  // Comidas da Cozinha e da Loja
  FOODS: [
    { id: 'racao', name: 'Ração', emoji: '🥣', price: 0, free: true, hunger: 16, fun: 2, health: 4, xp: 6, desc: 'Ração básica sempre grátis!' },
    { id: 'osso', name: 'Osso Petisco', emoji: '🦴', price: 12, hunger: 26, fun: 8, health: 4, xp: 10, desc: 'Crocante e irresistível!' },
    { id: 'maca', name: 'Maçã Fit', emoji: '🍎', price: 15, hunger: 20, fun: 4, health: 14, xp: 10, desc: 'Faz super bem pra saúde!' },
    { id: 'pizza', name: 'Pizza', emoji: '🍕', price: 22, hunger: 36, fun: 12, health: 0, xp: 14, desc: 'A preferida das noites de festa!' },
    { id: 'burger', name: 'X-Gordin', emoji: '🍔', price: 28, hunger: 45, fun: 14, health: 0, xp: 16, desc: 'Hambúrguer caprichado!' },
    { id: 'bolo', name: 'Fatia Bolo', emoji: '🍰', price: 35, hunger: 32, fun: 24, health: 4, xp: 20, desc: 'Bolo de aniversário com granulado!' },
    { id: 'energetico', name: 'Vitamina', emoji: '🥤', price: 30, hunger: 15, fun: 10, energy: 28, health: 8, xp: 15, desc: 'Recarrega energia rapidinho!' },
  ],

  // Remédios do Consultório Médico
  MEDICINES: [
    { id: 'checkup', name: 'Check-up', emoji: '🩺', price: 0, free: true, health: 22, fun: 4, xp: 10, desc: 'Exame gratuito do doutor!' },
    { id: 'bandaid', name: 'Curativo', emoji: '🩹', price: 15, health: 35, fun: 4, xp: 14, desc: 'Cura arranhões na hora.' },
    { id: 'xarope', name: 'Xarope Doce', emoji: '🧪', price: 25, health: 55, energy: 10, xp: 18, desc: 'Tira a febre e anima o Gordin!' },
    { id: 'elixir', name: 'Super Vitamina', emoji: '💊', price: 45, health: 100, energy: 25, fun: 10, xp: 26, desc: 'Saúde 100% instantânea!' },
  ],

  // Loja: Chapéus
  HATS: [
    { id: 'none', name: 'Sem Chapéu', emoji: '🚫', price: 0, desc: 'Visual natural com orelhinhas.' },
    { id: 'party', name: 'Chapéu Festa', emoji: '🎉', price: 0, desc: 'Especial de aniversário grátis!' },
    { id: 'crown', name: 'Coroa do Rei', emoji: '👑', price: 90, desc: 'Para o aniversariante VIP!' },
    { id: 'cap', name: 'Boné Estiloso', emoji: '🧢', price: 60, desc: 'Estilo urbano de buldogue.' },
    { id: 'bow', name: 'Lacinho Fofo', emoji: '🎀', price: 55, desc: 'Fofura em dobro!' },
    { id: 'chef', name: 'Chapéu Chef', emoji: '👨‍🍳', price: 80, desc: 'Mestre dos petiscos.' },
    { id: 'halo', name: 'Auréola', emoji: '😇', price: 120, desc: 'Anjinho (só quando quer!).' },
  ],

  // Loja: Óculos
  GLASSES: [
    { id: 'none', name: 'Sem Óculos', emoji: '🚫', price: 0, desc: 'Olhinhos livres.' },
    { id: 'cool', name: 'Juliete / Sol', emoji: '🕶️', price: 75, desc: 'Brabo demais no rolê!' },
    { id: 'star', name: 'Óculos Estrela', emoji: '🤩', price: 95, desc: 'Brilho total na festa!' },
    { id: 'nerd', name: 'Óculos Smart', emoji: '👓', price: 65, desc: 'Buldogue intelectual.' },
  ],

  // Loja: Roupas, Camisas de Futebol e Coleiras para o corpo de buldogue
  OUTFITS: [
    { id: 'collar_red', name: 'Coleira Vermelha', emoji: '🔴', price: 0, desc: 'Coleira clássica com medalha A.' },
    { id: 'jersey_palmeiras', name: 'Camisa Palmeiras', emoji: '💚', price: 0, desc: 'Manto sagrado do Verdão! Presente grátis!' },
    { id: 'jersey_brasil', name: 'Seleção Brasil', emoji: '🇧🇷', price: 30, desc: 'Amarelinha pentacampeã!' },
    { id: 'jersey_argentina', name: 'Seleção Argentina', emoji: '🇦🇷', price: 40, desc: 'Listrada azul celeste e branca!' },
    { id: 'jersey_portugal', name: 'Seleção Portugal', emoji: '🇵🇹', price: 40, desc: 'Vermelho e verde de campeão!' },
    { id: 'jersey_franca', name: 'Seleção França', emoji: '🇫🇷', price: 40, desc: 'Azul marinho clássico dos Bleus!' },
    { id: 'jersey_espanha', name: 'Seleção Espanha', emoji: '🇪🇸', price: 40, desc: 'Vermelho vibrante com amarelo!' },
    { id: 'jersey_alemanha', name: 'Seleção Alemanha', emoji: '🇩🇪', price: 40, desc: 'Branca com faixa tricolor!' },
    { id: 'jersey_italia', name: 'Seleção Itália', emoji: '🇮🇹', price: 40, desc: 'Azzurra clássica com tricolore!' },
    { id: 'bowtie', name: 'Gravata Borboleta', emoji: '🎀', price: 65, desc: 'Elegante para o parabéns!' },
    { id: 'bandana', name: 'Bandana Azul', emoji: '🧣', price: 70, desc: 'Cachorrinho descolado.' },
    { id: 'vip_shirt', name: 'Camisa Gordin', emoji: '👕', price: 110, desc: 'Estampa exclusiva GORDIN VIP!' },
    { id: 'cape', name: 'Capa de Herói', emoji: '🦸', price: 140, desc: 'Super Buldogue Adryan!' },
    { id: 'collar_gold', name: 'Corrente Ouro', emoji: '🥇', price: 160, desc: 'Ostentação pura no aniversário!' },
  ],

  // Loja: Temas de Decoração dos Cômodos
  THEMES: [
    { id: 'classic', name: 'Casa Aconchego', emoji: '🏡', price: 0, preview: 'linear-gradient(135deg,#ffd6a5,#ffadad)', desc: 'Clássico acolhedor.' },
    { id: 'party', name: 'Festa Neon', emoji: '🪩', price: 100, preview: 'linear-gradient(135deg,#ff6b9d,#845ef7)', desc: 'Clima de balada de aniversário!' },
    { id: 'beach', name: 'Praia Tropical', emoji: '🏖️', price: 95, preview: 'linear-gradient(135deg,#4dd0e1,#ffe082)', desc: 'Sol, mar e brisa fresca.' },
    { id: 'garden', name: 'Jardim Encantado', emoji: '🌿', price: 85, preview: 'linear-gradient(135deg,#81c784,#dce775)', desc: 'Parquinho dos cachorrinhos!' },
    { id: 'galaxy', name: 'Galáxia Doce', emoji: '🌌', price: 130, preview: 'linear-gradient(135deg,#311b92,#ec407a)', desc: 'Estrelas e nebulosas mágicas.' },
  ],

  // Calendário de Aniversário (7 presentes diários)
  BIRTHDAY_CALENDAR: [
    { day: 1, title: 'Dia 1 — Boas-vindas!', rewardText: '+60 Moedas + 2 Fatias de Bolo', coins: 60, foodId: 'bolo', foodQty: 2, emoji: '🎁' },
    { day: 2, title: 'Dia 2 — Lanche Turbinado', rewardText: '+80 Moedas + 3 Pizzas', coins: 80, foodId: 'pizza', foodQty: 3, emoji: '🍕' },
    { day: 3, title: 'Dia 3 — Estilo de Festa', rewardText: 'Desbloqueia Gravata Borboleta + 50 🪙', coins: 50, unlockType: 'outfits', unlockId: 'bowtie', emoji: '🎀' },
    { day: 4, title: 'Dia 4 — Energia Máxima', rewardText: '+100 Moedas + 3 Vitaminas', coins: 100, foodId: 'energetico', foodQty: 3, emoji: '⚡' },
    { day: 5, title: 'Dia 5 — Brilho Estrela', rewardText: 'Desbloqueia Óculos Estrela + 70 🪙', coins: 70, unlockType: 'glasses', unlockId: 'star', emoji: '🤩' },
    { day: 6, title: 'Dia 6 — Banquete Real', rewardText: '+140 Moedas + 3 X-Gordin', coins: 140, foodId: 'burger', foodQty: 3, emoji: '🍔' },
    { day: 7, title: 'Dia 7 — Grande Presente!', rewardText: 'Coroa do Rei + 250 Moedas! 👑', coins: 250, unlockType: 'hats', unlockId: 'crown', emoji: '👑' },
  ],

  // Conquistas desbloqueáveis
  ACHIEVEMENTS: [
    { id: 'first_feed', title: 'Barriguinha Cheia', desc: 'Alimente o Adryan pela primeira vez.', reward: 25, emoji: '🍗' },
    { id: 'first_bath', title: 'Cheirosinho!', desc: 'Dê um banho completo com espuma e enxágue.', reward: 30, emoji: '🫧' },
    { id: 'first_nap', title: 'Soneca de Buldogue', desc: 'Coloque o Adryan para dormir com a luz apagada.', reward: 25, emoji: '💤' },
    { id: 'party_time', title: 'Feliz Aniversário, Gordin!', desc: 'Ative o Modo Festa e sopre as velinhas do bolo.', reward: 50, emoji: '🎂' },
    { id: 'pet_lover', title: 'Chuva de Carinho', desc: 'Faça 15 carinhos no Adryan.', reward: 35, emoji: '💕' },
    { id: 'fooddrop_pro', title: 'Rei dos Petiscos', desc: 'Faça 150+ pontos em Chuva de Petiscos.', reward: 45, emoji: '🍔' },
    { id: 'runner_pro', title: 'Saltador Nato', desc: 'Faça 200+ pontos em Pula, Gordin!.', reward: 45, emoji: '🦴' },
    { id: 'rhythm_pro', title: 'Mestre do Ritmo', desc: 'Faça 250+ pontos em Ritmo da Festa.', reward: 50, emoji: '🎵' },
    { id: 'fashionista', title: 'Buldogue Estiloso', desc: 'Compre ou desbloqueie 3 itens na loja.', reward: 60, emoji: '🕶️' },
    { id: 'rich_gordin', title: 'Cofrinho Recheado', desc: 'Acumule 400 moedas no total.', reward: 75, emoji: '🪙' },
  ],
};
