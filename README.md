# 🎂 Feliz aniversário, gordin! 🐾

Jogo web completo no estilo **Pou**, 100% em HTML, CSS e JavaScript puros (sem dependências), responsivo para celular, tablet, notebook e desktop, com suporte equivalente para **toque (touch)** e **mouse**.

## Como executar

### Opção 1 — Abrir direto no navegador (mais simples)
Dê um clique duplo no arquivo `index.html` para abrir diretamente no Chrome, Edge, Firefox ou Safari.

### Opção 2 — Servidor estático local (opcional)
Na pasta do projeto, execute qualquer servidor estático simples, por exemplo:

```bash
python -m http.server 8080
```

E acesse `http://localhost:8080` no navegador (ou pelo celular na mesma rede Wi-Fi).

## Estrutura de arquivos

```text
feliz-aniversario-gordin/
├── index.html                  # Estrutura principal da interface e modais
├── css/
│   └── style.css               # Layout responsivo, temas, animações e controles táteis
├── js/
│   ├── config.js               # Caminhos das imagens do Adryan, comidas, loja, conquistas e calendário
│   ├── audio.js                # Efeitos sonoros e "Parabéns pra Você" via Web Audio API
│   ├── storage.js              # Persistência em localStorage e progressão offline em tempo real
│   ├── character.js            # Corpo de buldogue (SVG + Canvas), acessórios e mapeamento de humor
│   ├── party.js                # Modo Festa ("Feliz aniversário, gordin"), bolo, velas e confetes
│   ├── minigames.js            # 3 mini jogos em Canvas 2D com toque, mouse e teclado
│   └── app.js                  # Controlador principal dos cômodos e interações
└── assets/
    └── adryan/                 # Imagens originais do protagonista (recortadas com fundo transparente)
        ├── feliz.png           # Feliz / animado / saudável
        ├── beijo.png           # Carinho / festa / super feliz
        ├── dormindo.png        # Dormindo / com muito sono
        ├── bravo.png           # Muita fome / muito sujo / erro no mini jogo
        ├── brincalhao.png      # Brincando / guloso / tontinho (dodói)
        └── curioso.png         # Entediado / fominha moderada / curioso
```

## Substituir imagens do personagem

As imagens são referenciadas por caminho relativo em `js/config.js` (`GAME_CONFIG.ADRYAN_EXPRESSIONS`). Para trocar qualquer expressão, basta substituir o arquivo PNG correspondente em `assets/adryan/` mantendo o mesmo nome.
