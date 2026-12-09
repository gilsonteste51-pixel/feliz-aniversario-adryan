/**
 * ============================================================================
 * PERSONAGEM PROTAGONISTA: ADRYAN BULDOGUE
 * ============================================================================
 * - Cabeça: usa EXCLUSIVAMENTE as 6 imagens originais do Adryan em
 *   `assets/adryan/*.png` (sem redesenhar ou substituir).
 * - Corpo: cachorrinho buldogue robusto e fofinho em SVG (no cômodo) e em
 *   Canvas 2D (nos 3 mini jogos), com camada de coleira em primeiro plano
 *   abraçando o pescoço para encaixe natural da cabeça sobre os ombros.
 */

window.AdryanCharacter = (function () {
  const CFG = window.GAME_CONFIG;

  // Pré-carregamento das 6 imagens originais do Adryan
  const preloadedImages = {};
  Object.entries(CFG.ADRYAN_EXPRESSIONS).forEach(([key, src]) => {
    const img = new Image();
    img.src = src;
    preloadedImages[key] = img;
  });

  /**
   * Paleta e detalhes das camisas de futebol (Palmeiras + Seleções).
   */
  const JERSEYS = {
    jersey_palmeiras: {
      base: '#006437',
      sleeve: '#00512c',
      stroke: '#00381e',
      collar: '#ffffff',
      cuff: '#ffffff',
      label: 'PALMEIRAS',
      labelColor: '#ffffff',
      crestBg: '#006437',
      crestRing: '#ffffff',
      crestText: 'P',
      crestColor: '#ffffff',
      star: '#e03131',
      stripe: 'palmeiras',
    },
    jersey_brasil: {
      base: '#ffdf00',
      sleeve: '#f5cc00',
      stroke: '#006837',
      collar: '#009c3b',
      cuff: '#009c3b',
      label: 'BRASIL',
      labelColor: '#006837',
      crestBg: '#009c3b',
      crestRing: '#002776',
      crestText: '★',
      crestColor: '#ffdf00',
      star: '#009c3b',
      stripe: 'brasil',
    },
    jersey_argentina: {
      base: '#ffffff',
      sleeve: '#74acdf',
      stroke: '#2c5e8a',
      collar: '#74acdf',
      cuff: '#74acdf',
      label: 'ARG',
      labelColor: '#1d4f7a',
      crestBg: '#74acdf',
      crestRing: '#ffd43b',
      crestText: '☀',
      crestColor: '#ffd43b',
      star: '#f59f00',
      stripe: 'argentina',
    },
    jersey_portugal: {
      base: '#c8102e',
      sleeve: '#a60d26',
      stroke: '#6e0819',
      collar: '#006600',
      cuff: '#006600',
      label: 'PORTUGAL',
      labelColor: '#ffd43b',
      crestBg: '#006600',
      crestRing: '#ffd43b',
      crestText: '✦',
      crestColor: '#ffd43b',
      star: '#ffd43b',
      stripe: 'portugal',
    },
    jersey_franca: {
      base: '#002395',
      sleeve: '#001a70',
      stroke: '#00104a',
      collar: '#ed2939',
      cuff: '#ffffff',
      label: 'FRANCE',
      labelColor: '#ffffff',
      crestBg: '#002395',
      crestRing: '#ffd43b',
      crestText: '★',
      crestColor: '#ffd43b',
      star: '#ffd43b',
      stripe: 'franca',
    },
    jersey_espanha: {
      base: '#c60b1e',
      sleeve: '#a30818',
      stroke: '#6e0510',
      collar: '#ffc400',
      cuff: '#ffc400',
      label: 'ESPAÑA',
      labelColor: '#ffc400',
      crestBg: '#ffc400',
      crestRing: '#8a0010',
      crestText: '👑',
      crestColor: '#8a0010',
      star: '#ffc400',
      stripe: 'espanha',
    },
    jersey_alemanha: {
      base: '#f8f9fa',
      sleeve: '#e9ecef',
      stroke: '#212529',
      collar: '#212529',
      cuff: '#212529',
      label: 'GER',
      labelColor: '#212529',
      crestBg: '#212529',
      crestRing: '#ffd43b',
      crestText: '★',
      crestColor: '#ffffff',
      star: '#212529',
      stripe: 'alemanha',
    },
    jersey_italia: {
      base: '#0064aa',
      sleeve: '#00508a',
      stroke: '#00365e',
      collar: '#ffffff',
      cuff: '#009246',
      label: 'ITALIA',
      labelColor: '#ffffff',
      crestBg: '#009246',
      crestRing: '#ffd43b',
      crestText: 'IT',
      crestColor: '#ffffff',
      star: '#ffd43b',
      stripe: 'italia',
    },
  };

  function buildFootballJerseySVG(outfitId) {
    const j = JERSEYS[outfitId];
    if (!j) return '';

    let patternDetails = '';
    if (j.stripe === 'argentina') {
      patternDetails = `
        <rect x="78" y="54" width="22" height="96" fill="#74acdf" opacity="0.92"/>
        <rect x="119" y="54" width="22" height="96" fill="#74acdf" opacity="0.92"/>
        <rect x="160" y="54" width="22" height="96" fill="#74acdf" opacity="0.92"/>
      `;
    } else if (j.stripe === 'alemanha') {
      patternDetails = `
        <rect x="46" y="82" width="168" height="9" fill="#212529"/>
        <rect x="46" y="91" width="168" height="9" fill="#dd0000"/>
        <rect x="46" y="100" width="168" height="9" fill="#ffce00"/>
      `;
    } else if (j.stripe === 'portugal') {
      patternDetails = `
        <polygon points="46,112 214,82 214,154 46,154" fill="#006600" opacity="0.92"/>
      `;
    } else if (j.stripe === 'palmeiras') {
      patternDetails = `
        <path d="M 56 58 L 204 58 L 194 146 L 66 146 Z" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.18"/>
        <line x1="94" y1="54" x2="94" y2="148" stroke="#ffffff" stroke-width="2" opacity="0.12"/>
        <line x1="130" y1="54" x2="130" y2="148" stroke="#ffffff" stroke-width="2" opacity="0.12"/>
        <line x1="166" y1="54" x2="166" y2="148" stroke="#ffffff" stroke-width="2" opacity="0.12"/>
      `;
    } else if (j.stripe === 'brasil') {
      patternDetails = `
        <path d="M 54 134 Q 130 148 206 134" fill="none" stroke="#009c3b" stroke-width="5"/>
      `;
    } else if (j.stripe === 'franca') {
      patternDetails = `
        <rect x="46" y="132" width="168" height="5" fill="#ffffff"/>
        <rect x="46" y="137" width="168" height="5" fill="#ed2939"/>
      `;
    } else if (j.stripe === 'espanha') {
      patternDetails = `
        <rect x="52" y="54" width="10" height="94" fill="#ffc400"/>
        <rect x="198" y="54" width="10" height="94" fill="#ffc400"/>
      `;
    } else if (j.stripe === 'italia') {
      patternDetails = `
        <rect x="46" y="130" width="168" height="4" fill="#009246"/>
        <rect x="46" y="134" width="168" height="4" fill="#ffffff"/>
        <rect x="46" y="138" width="168" height="4" fill="#ce2b37"/>
      `;
    }

    const labelY = j.stripe === 'alemanha' ? 127 : 124;

    return `
      <g>
        <defs>
          <clipPath id="jerseyClip_${outfitId}">
            <path d="M 56 50 Q 130 68 204 50 L 214 142 Q 130 162 46 142 Z" />
          </clipPath>
        </defs>

        <!-- Mangas da camisa -->
        <path d="M 58 52 Q 40 76 45 99 L 70 103 L 75 64 Z" fill="${j.sleeve}" stroke="${j.stroke}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M 45 94 L 70 98" stroke="${j.cuff}" stroke-width="4.5" stroke-linecap="round"/>

        <path d="M 202 52 Q 220 76 215 99 L 190 103 L 185 64 Z" fill="${j.sleeve}" stroke="${j.stroke}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M 215 94 L 190 98" stroke="${j.cuff}" stroke-width="4.5" stroke-linecap="round"/>

        <!-- Corpo principal da camisa -->
        <path d="M 56 50 Q 130 68 204 50 L 214 142 Q 130 162 46 142 Z"
              fill="${j.base}" stroke="${j.stroke}" stroke-width="3" stroke-linejoin="round"/>

        <!-- Listras / faixas recortadas dentro da camisa -->
        <g clip-path="url(#jerseyClip_${outfitId})">
          ${patternDetails}
        </g>

        <!-- Contorno limpo por cima -->
        <path d="M 56 50 Q 130 68 204 50 L 214 142 Q 130 162 46 142 Z"
              fill="none" stroke="${j.stroke}" stroke-width="3" stroke-linejoin="round"/>

        <!-- Escudo no peito esquerdo + estrela -->
        <g transform="translate(158, 86)">
          <circle cx="0" cy="-15" r="3.4" fill="${j.star}"/>
          <circle cx="0" cy="0" r="11.5" fill="${j.crestBg}" stroke="${j.crestRing}" stroke-width="2.4"/>
          <text x="0" y="4" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="11" fill="${j.crestColor}">${j.crestText}</text>
        </g>

        <!-- Número 10 discreto no peito direito -->
        <text x="98" y="92" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="16" fill="${j.labelColor}" opacity="0.92">10</text>

        <!-- Nome do time / seleção -->
        <text x="130" y="${labelY}" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="14" letter-spacing="1" fill="${j.labelColor}">${j.label}</text>
      </g>
    `;
  }

  /**
   * Corpo do cachorrinho buldogue (camada atrás da cabeça: ombros largos,
   * barriguinha creme, patinhas gordinhas, rabinho abanando e roupas).
   * viewBox="0 0 260 200" — pescoço centrado em x=130, y=38..52.
   */
  function buildBulldogBodySVG(outfitId = 'collar_red', isWagging = true) {
    const wagClass = isWagging ? 'tail-wag' : '';

    const capeBack =
      outfitId === 'cape'
        ? `<path d="M 68 42 Q 14 90 24 172 Q 130 194 236 172 Q 246 90 192 42 Z"
                 fill="url(#capeGrad)" stroke="#8a1220" stroke-width="3.2" />`
        : '';

    let torsoOutfit = '';
    if (outfitId === 'vip_shirt') {
      torsoOutfit = `
        <path d="M 56 54 Q 130 74 204 54 L 214 140 Q 130 162 46 140 Z"
              fill="url(#shirtGrad)" stroke="#18427a" stroke-width="3.2" />
        <path d="M 56 54 Q 44 76 48 96 L 72 100 L 76 66 Z" fill="#1c7ed6" stroke="#18427a" stroke-width="2.5"/>
        <path d="M 204 54 Q 216 76 212 96 L 188 100 L 184 66 Z" fill="#1c7ed6" stroke="#18427a" stroke-width="2.5"/>
        <text x="130" y="106" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="19" fill="#ffd43b">GORDIN</text>
        <text x="130" y="126" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="12" fill="#ffffff" letter-spacing="2">VIP ★</text>
      `;
    } else if (JERSEYS[outfitId]) {
      torsoOutfit = buildFootballJerseySVG(outfitId);
    }

    return `
      <svg viewBox="0 0 260 200" class="bulldog-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="furMain" cx="50%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#ce8b5a"/>
            <stop offset="60%" stop-color="#a86438"/>
            <stop offset="100%" stop-color="#7c4422"/>
          </radialGradient>
          <radialGradient id="furShadow" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#96542c"/>
            <stop offset="100%" stop-color="#653517"/>
          </radialGradient>
          <radialGradient id="bellyCream" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fff5e9"/>
            <stop offset="72%" stop-color="#f2d7b8"/>
            <stop offset="100%" stop-color="#dcb58c"/>
          </radialGradient>
          <linearGradient id="capeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff4d4f"/>
            <stop offset="100%" stop-color="#b80f24"/>
          </linearGradient>
          <linearGradient id="shirtGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#339af0"/>
            <stop offset="100%" stop-color="#1971c2"/>
          </linearGradient>
        </defs>

        <!-- Capa de herói atrás do corpo (se equipada) -->
        ${capeBack}

        <!-- Rabinho curto de buldogue abanando -->
        <g class="${wagClass}" style="transform-origin: 204px 134px;">
          <path d="M 200 132 Q 236 108 238 128 Q 238 148 206 146 Z"
                fill="url(#furShadow)" stroke="#592d12" stroke-width="3.2" stroke-linejoin="round"/>
        </g>

        <!-- Coxas e patinhas traseiras (sentadinho fofinho) -->
        <ellipse cx="52" cy="146" rx="34" ry="32" fill="url(#furShadow)" stroke="#592d12" stroke-width="3.2"/>
        <ellipse cx="208" cy="146" rx="34" ry="32" fill="url(#furShadow)" stroke="#592d12" stroke-width="3.2"/>

        <!-- Pés traseiros com dedinhos -->
        <ellipse cx="42" cy="170" rx="25" ry="15" fill="#f4ddc2" stroke="#592d12" stroke-width="3"/>
        <path d="M 33 163 L 33 179 M 45 163 L 45 179" stroke="#8b5a36" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="218" cy="170" rx="25" ry="15" fill="#f4ddc2" stroke="#592d12" stroke-width="3"/>
        <path d="M 215 163 L 215 179 M 227 163 L 227 179" stroke="#8b5a36" stroke-width="2.2" stroke-linecap="round"/>

        <!-- Base do pescoço + ombros largos e peitoral robusto de buldogue -->
        <path d="M 86 34
                 C 68 42, 48 62, 48 106
                 C 48 156, 80 174, 130 174
                 C 180 174, 212 156, 212 106
                 C 212 62, 192 42, 174 34
                 Q 130 22, 86 34 Z"
              fill="url(#furMain)" stroke="#592d12" stroke-width="3.5" stroke-linejoin="round"/>

        <!-- Barriguinha creme ampla -->
        <ellipse cx="130" cy="116" rx="50" ry="50" fill="url(#bellyCream)"/>

        <!-- Sombrinha suave sob o queixo/pescoço para dar profundidade natural -->
        <ellipse cx="130" cy="48" rx="44" ry="14" fill="#6d3a1a" opacity="0.28"/>

        <!-- Camiseta / Camisa de Futebol (se equipada) -->
        ${torsoOutfit}

        <!-- Patinhas dianteiras robustas de buldogue -->
        <g>
          <!-- Pata esquerda -->
          <path d="M 70 92 C 62 124, 64 160, 76 174 C 86 184, 108 182, 108 168 C 109 148, 104 122, 100 100"
                fill="url(#furMain)" stroke="#592d12" stroke-width="3.2" stroke-linecap="round"/>
          <ellipse cx="89" cy="176" rx="22" ry="13" fill="#f4ddc2" stroke="#592d12" stroke-width="3"/>
          <path d="M 81 169 L 81 184 M 93 169 L 93 184" stroke="#8b5a36" stroke-width="2.2" stroke-linecap="round"/>

          <!-- Pata direita -->
          <path d="M 190 92 C 198 124, 196 160, 184 174 C 174 184, 152 182, 152 168 C 151 148, 156 122, 160 100"
                fill="url(#furMain)" stroke="#592d12" stroke-width="3.2" stroke-linecap="round"/>
          <ellipse cx="171" cy="176" rx="22" ry="13" fill="#f4ddc2" stroke="#592d12" stroke-width="3"/>
          <path d="M 167 169 L 167 184 M 179 169 L 179 184" stroke="#8b5a36" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  /**
   * Camada de primeiro plano da coleira/gravata/bandana que passa PELA FRENTE
   * da junção do queixo com o pescoço, encaixando perfeitamente a foto do Adryan
   * ao corpo do buldogue!
   */
  function buildCollarOverlaySVG(outfitId = 'collar_red') {
    let neckwear = '';
    if (JERSEYS[outfitId]) {
      const j = JERSEYS[outfitId];
      neckwear = `
        <path d="M 76 38 Q 130 62 184 38" fill="none" stroke="${j.stroke}" stroke-width="14" stroke-linecap="round"/>
        <path d="M 78 38 Q 130 60 182 38" fill="none" stroke="${j.collar}" stroke-width="9" stroke-linecap="round"/>
      `;
    } else switch (outfitId) {
      case 'bowtie':
        neckwear = `
          <path d="M 78 38 Q 130 62 182 38" fill="none" stroke="#c92a2a" stroke-width="11" stroke-linecap="round"/>
          <g transform="translate(130, 52)">
            <polygon points="-30,-13 -5,0 -30,13" fill="#ff3b6b" stroke="#8b1232" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="30,-13 5,0 30,13" fill="#ff3b6b" stroke="#8b1232" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="8" fill="#ffd43b" stroke="#8b1232" stroke-width="2.2"/>
            <circle cx="-18" cy="-3" r="2.5" fill="#fff"/>
            <circle cx="18" cy="3" r="2.5" fill="#fff"/>
          </g>
        `;
        break;
      case 'bandana':
        neckwear = `
          <path d="M 76 37 Q 130 60 184 37 L 172 58 L 130 102 L 88 58 Z"
                fill="url(#bandanaGradFG)" stroke="#16427a" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="130" cy="70" r="4.5" fill="#fff" opacity="0.9"/>
          <circle cx="114" cy="58" r="3" fill="#fff" opacity="0.75"/>
          <circle cx="146" cy="58" r="3" fill="#fff" opacity="0.75"/>
        `;
        break;
      case 'cape':
        neckwear = `
          <path d="M 78 38 Q 130 62 182 38" fill="none" stroke="#ffd43b" stroke-width="11" stroke-linecap="round"/>
          <circle cx="130" cy="56" r="12" fill="#ffd43b" stroke="#9c6500" stroke-width="2.5"/>
          <text x="130" y="61" text-anchor="middle" font-size="13" font-weight="900" fill="#c92a2a">★</text>
        `;
        break;
      case 'collar_gold':
        neckwear = `
          <path d="M 76 38 Q 130 64 184 38" fill="none" stroke="#e67700" stroke-width="14" stroke-linecap="round" stroke-dasharray="12 6"/>
          <path d="M 76 38 Q 130 64 184 38" fill="none" stroke="#ffe066" stroke-width="7" stroke-linecap="round" stroke-dasharray="9 9"/>
          <circle cx="130" cy="65" r="14" fill="url(#goldGradFG)" stroke="#9c6500" stroke-width="2.6"/>
          <text x="130" y="70" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="14" fill="#6b4200">G</text>
        `;
        break;
      case 'collar_red':
      default:
        neckwear = `
          <path d="M 78 37 Q 130 62 182 37" fill="none" stroke="#c92a2a" stroke-width="13" stroke-linecap="round"/>
          <path d="M 82 37 Q 130 58 178 37" fill="none" stroke="#ff6b6b" stroke-width="3.5" stroke-linecap="round" opacity="0.7"/>
          <circle cx="130" cy="63" r="12.5" fill="url(#goldGradFG)" stroke="#9c6500" stroke-width="2.5"/>
          <text x="130" y="68" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="13" fill="#6b4200">A</text>
        `;
        break;
    }

    return `
      <svg viewBox="0 0 260 200" class="bulldog-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="goldGradFG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff3bf"/>
            <stop offset="50%" stop-color="#ffd43b"/>
            <stop offset="100%" stop-color="#e67700"/>
          </linearGradient>
          <linearGradient id="bandanaGradFG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#1d4ed8"/>
          </linearGradient>
        </defs>
        ${neckwear}
      </svg>
    `;
  }

  /**
   * Gera o SVG do chapéu equipado sobre a cabeça do Adryan.
   */
  function buildHatSVG(hatId) {
    switch (hatId) {
      case 'party':
        return `
          <svg viewBox="0 0 120 100" class="hat-svg" xmlns="http://www.w3.org/2000/svg">
            <polygon points="60,8 22,88 98,88" fill="#ff4d8d" stroke="#8a1243" stroke-width="4" stroke-linejoin="round"/>
            <path d="M 42 46 L 78 46 M 32 68 L 88 68" stroke="#ffd43b" stroke-width="7" stroke-linecap="round"/>
            <circle cx="60" cy="10" r="11" fill="#ffd43b" stroke="#b37400" stroke-width="3"/>
            <circle cx="52" cy="34" r="4" fill="#4dabf7"/>
            <circle cx="68" cy="58" r="4.5" fill="#69db7c"/>
            <circle cx="46" cy="78" r="4" fill="#fff"/>
            <ellipse cx="60" cy="88" rx="40" ry="7" fill="#ffd43b" stroke="#8a1243" stroke-width="3"/>
          </svg>`;
      case 'crown':
        return `
          <svg viewBox="0 0 120 90" class="hat-svg" xmlns="http://www.w3.org/2000/svg">
            <path d="M 16 74 L 12 24 L 40 46 L 60 12 L 80 46 L 108 24 L 104 74 Z"
                  fill="#ffd43b" stroke="#9c6500" stroke-width="4" stroke-linejoin="round"/>
            <rect x="16" y="66" width="88" height="14" rx="5" fill="#f59f00" stroke="#9c6500" stroke-width="3.5"/>
            <circle cx="60" cy="48" r="7" fill="#fa5252" stroke="#8a1220" stroke-width="2"/>
            <circle cx="34" cy="55" r="5" fill="#339af0" stroke="#144a7a" stroke-width="2"/>
            <circle cx="86" cy="55" r="5" fill="#40c057" stroke="#186026" stroke-width="2"/>
          </svg>`;
      case 'cap':
        return `
          <svg viewBox="0 0 130 85" class="hat-svg" xmlns="http://www.w3.org/2000/svg">
            <path d="M 22 60 C 22 22, 98 22, 98 60 Z" fill="#228be6" stroke="#123d6b" stroke-width="4"/>
            <path d="M 16 60 Q 74 48 122 64 Q 98 76 18 68 Z" fill="#1864ab" stroke="#123d6b" stroke-width="3.5"/>
            <circle cx="60" cy="24" r="5" fill="#ffd43b" stroke="#123d6b" stroke-width="2.5"/>
            <text x="60" y="52" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">G</text>
          </svg>`;
      case 'bow':
        return `
          <svg viewBox="0 0 120 75" class="hat-svg" xmlns="http://www.w3.org/2000/svg">
            <path d="M 58 40 C 30 10, 8 18, 12 42 C 16 64, 38 62, 58 44 Z" fill="#ff6b9d" stroke="#9c194b" stroke-width="4"/>
            <path d="M 62 40 C 90 10, 112 18, 108 42 C 104 64, 82 62, 62 44 Z" fill="#ff6b9d" stroke="#9c194b" stroke-width="4"/>
            <circle cx="60" cy="42" r="11" fill="#ffdeeb" stroke="#9c194b" stroke-width="3.5"/>
          </svg>`;
      case 'chef':
        return `
          <svg viewBox="0 0 130 95" class="hat-svg" xmlns="http://www.w3.org/2000/svg">
            <path d="M 28 60 C 12 52, 14 26, 36 28 C 42 10, 88 10, 94 28 C 116 26, 118 52, 102 60 Z"
                  fill="#ffffff" stroke="#868e96" stroke-width="4"/>
            <rect x="28" y="56" width="74" height="24" rx="6" fill="#f8f9fa" stroke="#868e96" stroke-width="4"/>
            <line x1="48" y1="60" x2="48" y2="76" stroke="#dee2e6" stroke-width="3"/>
            <line x1="65" y1="60" x2="65" y2="76" stroke="#dee2e6" stroke-width="3"/>
            <line x1="82" y1="60" x2="82" y2="76" stroke="#dee2e6" stroke-width="3"/>
          </svg>`;
      case 'halo':
        return `
          <svg viewBox="0 0 120 55" class="hat-svg halo-float" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="60" cy="28" rx="44" ry="13" fill="none" stroke="#ffd43b" stroke-width="8"/>
            <ellipse cx="60" cy="28" rx="44" ry="13" fill="none" stroke="#fff9db" stroke-width="3"/>
          </svg>`;
      default:
        return '';
    }
  }

  /**
   * Gera o SVG dos óculos equipados sobre os olhos do Adryan.
   */
  function buildGlassesSVG(glassesId) {
    switch (glassesId) {
      case 'cool':
        return `
          <svg viewBox="0 0 160 56" class="glasses-svg" xmlns="http://www.w3.org/2000/svg">
            <path d="M 12 18 L 70 18 L 64 46 Q 40 50 18 42 Z" fill="#18181b" stroke="#ffd43b" stroke-width="3.5"/>
            <path d="M 90 18 L 148 18 L 142 42 Q 120 50 96 46 Z" fill="#18181b" stroke="#ffd43b" stroke-width="3.5"/>
            <line x1="70" y1="22" x2="90" y2="22" stroke="#ffd43b" stroke-width="4.5"/>
            <line x1="22" y1="24" x2="36" y2="38" stroke="#ffffff" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
            <line x1="102" y1="24" x2="116" y2="38" stroke="#ffffff" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
          </svg>`;
      case 'star':
        return `
          <svg viewBox="0 0 160 66" class="glasses-svg" xmlns="http://www.w3.org/2000/svg">
            <polygon points="40,6 49,24 68,26 54,39 58,58 40,48 22,58 26,39 12,26 31,24" fill="#ff4d8d" fill-opacity="0.72" stroke="#ffd43b" stroke-width="3.5"/>
            <polygon points="120,6 129,24 148,26 134,39 138,58 120,48 102,58 106,39 92,26 111,24" fill="#ff4d8d" fill-opacity="0.72" stroke="#ffd43b" stroke-width="3.5"/>
            <line x1="66" y1="30" x2="94" y2="30" stroke="#ffd43b" stroke-width="4.5"/>
          </svg>`;
      case 'nerd':
        return `
          <svg viewBox="0 0 160 56" class="glasses-svg" xmlns="http://www.w3.org/2000/svg">
            <rect x="14" y="12" width="54" height="34" rx="10" fill="#ffffff" fill-opacity="0.22" stroke="#1e293b" stroke-width="5"/>
            <rect x="92" y="12" width="54" height="34" rx="10" fill="#ffffff" fill-opacity="0.22" stroke="#1e293b" stroke-width="5"/>
            <line x1="68" y1="26" x2="92" y2="26" stroke="#1e293b" stroke-width="5"/>
            <rect x="75" y="21" width="10" height="10" rx="2" fill="#f8fafc"/>
          </svg>`;
      default:
        return '';
    }
  }

  /**
   * Mapeia o estado atual do mascote para uma das 6 expressões originais do Adryan.
   */
  function resolveMood(state, tempMood = null, partyActive = false) {
    if (tempMood) return tempMood;

    if (partyActive) {
      return {
        expr: 'beijo',
        text: 'Feliz aniversário, gordin! É hora da festa! 🎂💕',
        wag: true,
      };
    }

    if (state.isSleeping) {
      return {
        expr: 'dormindo',
        text: 'Zzz... sonhando com um bolão de aniversário! 💤',
        wag: false,
      };
    }

    const s = state.stats;

    if (s.health < 42) {
      return {
        expr: 'brincalhao',
        text: 'Ai ai... tô tontinho e dodói! Me leva no Médico! 🩺',
        wag: false,
      };
    }

    if (s.energy < 22) {
      return {
        expr: 'dormindo',
        text: 'Que soninho... apaga a luz no Quarto pra mim? 😴',
        wag: false,
      };
    }

    if (s.hunger < 25) {
      return {
        expr: 'bravo',
        text: 'GRRR! Tô morrendo de fome! Cadê meu rango?! 🍗😤',
        wag: false,
      };
    }

    if (s.hygiene < 25) {
      return {
        expr: 'bravo',
        text: 'Ecaaa! Tô todo sujinho! Quero banho de espuma! 🫧',
        wag: false,
      };
    }

    if (s.hunger < 52) {
      return {
        expr: 'curioso',
        text: 'Hmm... bateu uma fominha! Tem um petisco aí? 🦴',
        wag: true,
      };
    }

    if (s.fun < 42) {
      return {
        expr: 'curioso',
        text: 'Tô entediado... vamos jogar um mini jogo? 🎮',
        wag: false,
      };
    }

    if (s.hygiene < 52) {
      return {
        expr: 'curioso',
        text: 'Tô precisando de um banhinho pra ficar cheiroso! 🛁',
        wag: true,
      };
    }

    const avg = (s.hunger + s.hygiene + s.energy + s.fun + s.health) / 5;
    if (avg >= 86) {
      return {
        expr: 'beijo',
        text: 'Te amo! Melhor aniversário de buldogue do mundo! 💕🐾',
        wag: true,
      };
    }

    return {
      expr: 'feliz',
      text: 'Au au! Tô felizão hoje! Faz um carinho! 🐾✨',
      wag: true,
    };
  }

  /**
   * Desenha o Adryan Buldogue completo diretamente em um Canvas 2D (nos 3 mini jogos),
   * com corpo largo proporcional, cabeça posicionada sobre os ombros e coleira por cima
   * da junção do pescoço.
   */
  function drawOnCanvas(ctx, x, y, size, exprKey, equipped = {}, anim = {}) {
    const img = preloadedImages[exprKey] || preloadedImages.feliz;
    const outfitId = equipped.outfit || 'collar_red';
    const hatId = equipped.hat || 'none';
    const glassesId = equipped.glasses || 'none';
    const bob = anim.bob || 0;
    const tilt = anim.tilt || 0;
    const runPhase = anim.runPhase || 0;
    const flipX = Boolean(anim.flipX);

    ctx.save();
    ctx.translate(x, y + bob);
    if (tilt) ctx.rotate(tilt);
    if (flipX) ctx.scale(-1, 1);

    const s = size / 100;
    ctx.scale(s, s);

    if (!anim.noShadow) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 50, 38, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Capa atrás
    if (outfitId === 'cape') {
      ctx.fillStyle = '#e03131';
      ctx.strokeStyle = '#8a1220';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-22, 4);
      ctx.quadraticCurveTo(-44, 28, -38, 48);
      ctx.quadraticCurveTo(0, 58, 38, 48);
      ctx.quadraticCurveTo(44, 28, 22, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Rabinho abanando
    const tailWag = Math.sin(Date.now() * 0.015) * 0.25;
    ctx.save();
    ctx.translate(28, 34);
    ctx.rotate(tailWag);
    ctx.fillStyle = '#8b4e29';
    ctx.strokeStyle = '#592d12';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(8, -3, 10, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Patinhas traseiras
    const legSwing = Math.sin(runPhase) * 6;
    ctx.fillStyle = '#8b4e29';
    ctx.strokeStyle = '#592d12';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-26, 37 - legSwing * 0.4, 13, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(26, 37 + legSwing * 0.4, 13, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tronco largo e gordinho de buldogue
    const bodyGrad = ctx.createRadialGradient(0, 18, 4, 0, 24, 36);
    bodyGrad.addColorStop(0, '#ce8b5a');
    bodyGrad.addColorStop(1, '#8c4f28');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 26, 32, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Barriguinha creme
    ctx.fillStyle = '#f4dec4';
    ctx.beginPath();
    ctx.ellipse(0, 29, 19, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    if (outfitId === 'vip_shirt') {
      ctx.fillStyle = '#228be6';
      ctx.beginPath();
      ctx.ellipse(0, 27, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd43b';
      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GORDIN', 0, 30);
    } else if (JERSEYS[outfitId]) {
      const j = JERSEYS[outfitId];
      ctx.fillStyle = j.base;
      ctx.strokeStyle = j.stroke;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 27, 27, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (j.stripe === 'argentina') {
        ctx.fillStyle = '#74acdf';
        ctx.fillRect(-13, 12, 6, 30);
        ctx.fillRect(7, 12, 6, 30);
      } else if (j.stripe === 'alemanha') {
        ctx.fillStyle = '#212529';
        ctx.fillRect(-24, 21, 48, 3);
        ctx.fillStyle = '#dd0000';
        ctx.fillRect(-24, 24, 48, 3);
        ctx.fillStyle = '#ffce00';
        ctx.fillRect(-24, 27, 48, 3);
      }
      ctx.fillStyle = j.labelColor;
      ctx.font = '900 7.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(j.label.slice(0, 9), 0, 32);
    }

    // Patinhas dianteiras animadas
    ctx.fillStyle = '#f4ddc2';
    ctx.strokeStyle = '#592d12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-15, 45 + legSwing * 0.5, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(15, 45 - legSwing * 0.5, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // CABEÇA ORIGINAL DO ADRYAN (proporcional, apoiada sobre o pescoço)
    if (img && img.complete && img.naturalWidth > 0) {
      const headW = 64;
      const headH = headW * (340 / 300); // ~72.5
      ctx.drawImage(img, -headW / 2, 9 - headH, headW, headH);
    }

    // COLEIRA OU GOLA DA CAMISA EM PRIMEIRO PLANO (abraça a base do queixo naturalmente!)
    if (JERSEYS[outfitId]) {
      const j = JERSEYS[outfitId];
      ctx.strokeStyle = j.collar;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-21, 5);
      ctx.quadraticCurveTo(0, 15, 21, 5);
      ctx.stroke();
    } else {
      ctx.strokeStyle =
        outfitId === 'collar_gold' ? '#ffd43b' : outfitId === 'bandana' ? '#228be6' : '#c92a2a';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-21, 5);
      ctx.quadraticCurveTo(0, 15, 21, 5);
      ctx.stroke();

      // Medalhinha dourada
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = '#9c6500';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 14, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Chapéu no Canvas
    if (hatId === 'party') {
      ctx.fillStyle = '#ff4d8d';
      ctx.strokeStyle = '#8a1243';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.lineTo(-13, -46);
      ctx.lineTo(13, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(0, -76, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (hatId === 'crown') {
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = '#9c6500';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -48);
      ctx.lineTo(-16, -66);
      ctx.lineTo(-6, -57);
      ctx.lineTo(0, -70);
      ctx.lineTo(6, -57);
      ctx.lineTo(16, -66);
      ctx.lineTo(14, -48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hatId === 'cap') {
      ctx.fillStyle = '#228be6';
      ctx.strokeStyle = '#123d6b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -48, 16, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1864ab';
      ctx.beginPath();
      ctx.ellipse(9, -48, 14, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hatId === 'halo') {
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, -66, 16, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Óculos no Canvas
    if (glassesId === 'cool') {
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-18, -31, 14, 9);
      ctx.strokeRect(-18, -31, 14, 9);
      ctx.fillRect(4, -31, 14, 9);
      ctx.strokeRect(4, -31, 14, 9);
      ctx.beginPath();
      ctx.moveTo(-4, -27);
      ctx.lineTo(4, -27);
      ctx.stroke();
    } else if (glassesId === 'star') {
      ctx.fillStyle = 'rgba(255, 77, 141, 0.8)';
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-11, -26, 7.5, 0, Math.PI * 2);
      ctx.arc(11, -26, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (glassesId === 'nerd') {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.strokeRect(-17, -32, 14, 9.5);
      ctx.strokeRect(3, -32, 14, 9.5);
      ctx.beginPath();
      ctx.moveTo(-3, -27);
      ctx.lineTo(3, -27);
      ctx.stroke();
    }

    ctx.restore();
  }

  return {
    preloadedImages,
    buildBulldogBodySVG,
    buildCollarOverlaySVG,
    buildHatSVG,
    buildGlassesSVG,
    resolveMood,
    drawOnCanvas,
  };
})();
