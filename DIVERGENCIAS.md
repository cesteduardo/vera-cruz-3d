# Divergências entre as fontes

Regra: as abas do Prólogo e do Recorte vencem o plano geral; o plano vence o protótipo em texto, escolhas e efeitos; o protótipo vale no que o plano não detalha.

## Texto do protótipo trocado pelo do plano

| Onde | No protótipo | Adotado (plano) |
| --- | --- | --- |
| Praia, Ouvir, à tarde | "O rapaz olha o batel, já pequeno, e diz uma palavra…" | "O rapaz aponta para o batel e diz uma palavra, depois aponta para você e diz a mesma." |
| Restelo, "Esquece que eu existi" | "Ela não responde. Apenas não solta…" | "Ela não responde; apenas não solta o rosário de imediato." |
| Travessia (E1) | "As duas vozes chamam o mesmo nome: [nome]." | "As duas vozes chamam o mesmo nome." |
| Foz do rio, Ouvir | O menino bate no próprio peito ao gritar | "Um menino grita da água alguma coisa para você, e os outros repetem, rindo" |
| Oca, chegada | "É o da praia." (identificava o velho) | Frase retirada: o plano não identifica o velho no texto |

## Regras em que as fontes diferem

| Assunto | Diferença | Solução |
| --- | --- | --- |
| Aprender palavras | O plano pede 3 exposições; o protótipo conta 2 por gesto de apontar | Mantido o protótipo: no texto do gesto a palavra é dita duas vezes |
| Esperar na praia, de manhã | O plano dispara o episódio 1 na segunda ação; esperar logo ao chegar passaria à tarde sem ele | Mantido o protótipo: esperar antes do episódio chama o velho |
| Ordem do capitão | O plano a dá ao falar com o mestre; quem não fala ficaria sem a lista | Mantido o protótipo: o mestre a diz na praia |
| Data do Dia 1 | O plano deixa em aberto (24 ou 25 de abril) | "25 de abril, talvez", como no protótipo |
| Episódios | O plano geral fala em números antigos de lugares e cenas (Cena 2 da amostra, 23 de abril) | Ignorado: as abas são mais novas |
| Sexto verbete do Códice | O plano prevê 6; as cenas abrem 5 | Ficam 5, como pede o prompt |

## Frases que só existem no protótipo

O plano descreve algumas ações sem dar a frase ("Pegar a trouxa", "Atravessar pela parte rasa"). Nesses casos valem as frases de ligação do protótipo. A lista completa sai de `node testes/historia.mjs lista`.

## Dia 2

A aba do Dia 2 existe no plano, mas está fora do escopo deste trabalho e não foi usada.

## Escolhas do Eduardo durante a etapa 2

Pedidos feitos depois do prompt de construção. Onde divergem dele ou das fontes históricas, valem estes.

| Assunto | O que diziam o prompt e as fontes | O que ficou |
| --- | --- | --- |
| Letra | O prompt pedia Alegreya em subconjunto, única exceção à regra de tudo procedural | Letras de cerca de 1500: Cardo no texto (sobre os tipos de Griffo para Aldo Manúcio, 1495) e Grenze Gotisch nos títulos, em lugar da gótica impressa em Lisboa |
| Menus e mapas | O prompt pede caderno e mapa com o comportamento do protótipo e não fixa estilo. O comportamento foi mantido | Abertura, caderno, mapa e ajustes seguem a carta portulana: moldura graduada, rosa dos ventos, linhas de rumo, títulos em fita, régua de léguas. Na praia há uma agulha de marear que gira com o olhar |
| Roupa dos tupiniquins | Caminha os descreve nus, com pintura quartejada de vermelho e preto, osso no lábio, penas na cabeça e ramais de continhas brancas; o prompt proíbe adornos além dos descritos | Mantidos os adornos descritos e acrescentados saiote de penas ou pano de algodão, braçadeiras e colares de sementes. O saiote e o pano não estão na carta: são escolha de direção, não documento |
| Roupa dos portugueses | O prompt não detalha | Por ofício: gibão, camisa, capa curta e barrete no mestre; peitoral, capelo, chuço e espada nos homens de armas; camisa gasta, faixa e carapuça nos remadores |
| Mata | O prompt fala só em mata | Mata Atlântica do sul da Bahia: restinga, dossel desigual, emergentes, juçaras, embaúbas, cipós e bromélias. Sem coqueiro, trazido depois de 1500 |

O que o mapa mostra e não está no texto do jogo:

- A carta do Atlântico usa contorno simplificado, desenhado para o jogo. Não copia nenhuma carta existente.
- Os cabos e rios da África levam o nome de hoje, e só entram os que os portugueses já conheciam em 1500. A costa nova não tem nome nenhum, de propósito.
- O marco entre Castela e Portugal está a 370 léguas a oeste de Cabo Verde, como no Tratado de Tordesilhas (1494), em posição aproximada.
- A escala conta 17,5 léguas por grau, medida corrente na época.
- No mapa da praia, aldeia, roça, rio e mata só aparecem depois que o jogador passa por eles. As distâncias ali são esquemáticas.

## Conversa (pedido de Eduardo, no espírito de *Cosmology of Kyoto*)

- A imagem fica em cima e o texto sobre preto embaixo, sem moldura, fita ou papel sobre a cena. Isso substitui, na praia em 3D, a indicação do prompt de que "o texto é parte da cena, não legenda". Uma primeira versão, com fitas e filactérios, foi recusada por Eduardo.
- O mesmo formato vale para o jogo inteiro, com a aprovação de Eduardo. Onde ainda não há imagem, o lugar dela é ocupado pelo que já foi lido, mais escuro, com os parágrafos inteiros. As cores de fundo por lugar e os algarismos romanos das escolhas saíram; as fitas dos títulos do caderno e dos ajustes também.
- Em Ajustes, "Só texto, sem imagem e com a página inteira" mostra tudo de uma vez.
- Cada parágrafo é mostrado em trechos curtos, um por vez. Nenhuma letra muda: `testes/historia.mjs` confere que os trechos, somados, são o texto original.
- São rótulos de interface, e não falas: "Chegar perto", "Afastar-se" e, só para leitor de tela, o nome de quem fala.

## Pendências visuais (adiadas a pedido de Eduardo)

Água da chegada, pele e tecidos lisos demais, variedade de idades e corpos, copas da mata achatadas, contorno do monte. A nova rodada do crítico, o vídeo e a medição em placa de vídeo real também não foram feitos.
