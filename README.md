# Cosmografia de Vera Cruz, versão 3D

Jogo narrativo em primeira pessoa, em WebGPU sem engine. Lisboa e Porto Seguro, março e abril de 1500.

- `historia/`: fontes do texto (abas do plano, protótipo em texto e prompt de construção)
- `source/dados/`: textos e palavras em tupi, separados da lógica
- `source/historia.js`: regras e percurso, sem tela
- `source/interface.js`, `source/estilo.css`, `source/pagina.html`: texto, menus e as três vistas (com imagem, sem imagem, página inteira)
- `source/conversa.js`, `source/vista.js`: divisão do texto em falas e câmera da conversa
- `source/carta.js`: cartas portulanas, rosa dos ventos e glifos, em SVG gerado por código
- `source/motor/`: WebGPU, sombreadores, figuras (`figura.js`), roupas e adornos (`traje.js`)
- `source/lugares/praia.js`: relevo, mata, objetos e direção da cena da praia
- `testes/`: comparação com as fontes e percurso por todas as escolhas (`npm run teste`); `partida.cjs` joga o arquivo final só com teclado, um trecho por vez ou, com `INTEIRO=1`, em página inteira; `praia3d.cjs` percorre a praia em 3D; `pagina.cjs` tira imagens; `video.cjs` grava o vídeo de prova
- `DIVERGENCIAS.md`: onde as fontes discordam e o que foi adotado

O tupi, as datas e os detalhes históricos são provisórios. A cena da canoa é inventada.

`npm run build` gera `index.html`, um arquivo só, sem requisição externa.

Letras: Cardo, de David J. Perry (`source/fonte/OFL-cardo.txt`), e Grenze Gotisch, da Omnibus-Type (`source/fonte/OFL-grenzegotisch.txt`), ambas em subconjunto e sob a SIL Open Font License 1.1. `python3 testes/fonte.py` refaz os subconjuntos.
