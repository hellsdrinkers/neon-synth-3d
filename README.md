# Neon Synth 3D 🚀

Um Sintetizador de Áudio e Visualizador 3D altamente avançado desenvolvido em JavaScript puro, rodando 100% no navegador.

## Tecnologias Utilizadas

- **Gráficos 3D:** Three.js (WebGL)
- **Motor de Áudio:** Web Audio API (AudioContext)
- **Design:** CSS3 com tema Synthwave/Cyberpunk
- **UI:** Mesa de Mixagem Virtual (HTML5 Range Inputs)

## Funcionalidades

- **Múltiplos Canais (8 Ch):** Cada canal é um Oscilador independente.
- **Visualização Imersiva:** As ondas sonoras ganham vida no espaço 3D usando WebGL. A câmera orbita suavemente enquanto as linhas neon reagem aos parâmetros das frequências em tempo real.
- **Mixagem em Tempo Real:** Ajuste os faders (sliders verticais) para mixar a amplitude das ondas sonoras.
- **Formas de Onda:** Suporte para Sine, Square, Sawtooth e Triangle.

## Como Executar

Não há necessidade de servidor backend, builds ou pacotes complexos (NPM/Node).
Apenas dê um clique duplo em `index.html` e abra-o em um navegador moderno (Chrome, Edge, Firefox).

> **Atenção:** Ao apertar o botão "POWER ON", o som será iniciado. Diminua o volume dos fones de ouvido antes de ligar a aplicação!

## Composição Padrão

A configuração padrão de áudio quando você carrega a página forma um "Acorde Maior de Lá (A Major)" + Oitava:
- **CH 1:** 440 Hz (Nota Lá - A4)
- **CH 2:** 554.37 Hz (Nota Dó Sustenido - C#5)
- **CH 3:** 659.25 Hz (Nota Mi - E5)
- **CH 4:** 880 Hz (Nota Lá - A5)
