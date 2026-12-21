# Cosmografia de Vera Cruz — prompt de construção 3D

## 1. Missão

Construa a versão 3D em primeira pessoa de *Cosmografia de Vera Cruz*, jogável no navegador, do Restelo à primeira manhã na aldeia. A história já está escrita. Seu trabalho é dar a ela espaço, luz, som e movimento, sem reescrevê-la.

## 2. Fontes da história

Leia tudo antes de escrever qualquer código:

1. **Plano de jogo:** https://claude.ai/artifact/KbAHFgJwWjmiqfKfJ5Y1PB, com três abas: o plano geral, “Prólogo — a saída de Portugal” e “Recorte vertical — lugares”.
2. **Protótipo em texto:** https://claude.ai/artifact/PovPVByDMz9jB1XX8ccm8q, que já implementa verbos, estado, mapa, caderno e palavras.

Se não conseguir abrir os links, procure cópias na pasta `historia/`. Se elas também não existirem, pare e peça os arquivos. Não reconstrua a história de memória nem a partir deste prompt.

Quando as fontes divergirem:

- As abas do Prólogo e do Recorte vencem o plano geral, que é mais antigo.
- O plano vence o protótipo em texto, escolhas e efeitos.
- O protótipo vence no que o plano não detalha: atalhos, salvamento, mapa e frases de ligação.
- Divergência que não se resolva assim vai para `DIVERGENCIAS.md`, com a solução adotada.

**O texto é intocável.** Narração, falas, escolhas e anotações entram literalmente. Não corte, não resuma, não “melhore” e não acrescente falas. Se uma cena parecer pedir texto novo, resolva com imagem ou som e registre a lacuna.

## 3. Prioridades

Em caso de conflito, vence a que vem primeiro:

1. Fidelidade à história e às suas regras
2. Qualidade visual e sonora
3. Estabilidade de quadros na máquina-alvo
4. Tamanho do arquivo

## 4. Escopo

**Entra:** o prólogo completo e o Dia 1 completo. São os lugares P1, M1 (só nos fragmentos da travessia), M2, M3, C1, C3, A4, A1, A3 e E1; os 5 fragmentos da travessia; os 2 episódios; as 20 palavras; a morte na foz e o retorno.

**Não entra:**

- Dias 2 e 3, Ato II, desfecho e os demais lugares do mapa. Estão planejados, mas não escritos: não os invente.
- Combate, pontuação, missões com marcador, barra de vida, conquistas.
- Voz falada, sintetizada ou gravada.
- Multijogador, servidor, contas, telemetria.

Organize o código para que novos lugares entrem como dados, sem mexer no renderizador.

## 5. Restrições técnicas

- WebGPU direto, com WGSL. Sem Three.js, Babylon.js ou qualquer engine.
- Tudo procedural: nenhuma imagem, modelo 3D ou arquivo de som. O áudio é sintetizado com Web Audio.
- Entrega em um único `index.html`, que funciona offline e sem requisição externa.
- Única exceção: a fonte Alegreya, em subconjunto embutido no arquivo. Ela precisa cobrir português e tupi (ã, ĩ, î, ý, ’y). Inclua o aviso da licença.
- Zero alocação de JavaScript por quadro no laço de renderização. Pré-aloque todos os buffers. Eventos de interface podem alocar.
- Lógica do jogo em JavaScript próprio, a partir do protótipo. Não migre para Ink.
- Código-fonte legível em `source/`, com um comando de build. Informe o tamanho minificado; o alvo é até 300 KB, fonte incluída.
- Sem WebGPU, ou se a placa falhar, o jogo abre em modo texto, completo e jogável.

## 6. Máquina-alvo e desempenho

Ryzen 5 4500, GTX 1660 Super, 32 GB de RAM, Chrome atual, 1920×1080, 60 Hz.

| Medida, em percurso roteirizado de 60 s | Meta |
| --- | --- |
| Tempo de GPU, média | ≤ 12 ms |
| Tempo de quadro, percentil 99 | ≤ 16,7 ms |
| Pior quadro | ≤ 33 ms |
| Troca de lugar, com transição | ≤ 2 s |

- A escala interna de resolução pode cair até 75%, com reconstrução temporal. Abaixo disso, reduza densidade e distância antes de reduzir nitidez.
- Ofereça três níveis de detalhe: Baixo, Médio e Alto. As metas valem para o Médio.
- Carregue um lugar por vez e libere o anterior. O mundo não é contínuo: a história anda de lugar em lugar.
- Antes de tudo, confirme que o Chrome da máquina expõe WebGPU com aceleração real. Se não houver GPU no ambiente, diga isso e não apresente números estimados como medidos.

## 7. Direção visual

Contemplativo, sensorial, estranho. A imagem deve parecer lembrada, não fotografada: massas claras de forma e cor, atmosfera densa, detalhe concentrado onde o texto põe o olhar. Evite o realismo genérico de demonstração técnica e o paraíso tropical de cartão-postal.

- **A luz conta o tempo.** Cada mudança de turno muda sol, névoa, cor e som. As cores abaixo vêm do protótipo e são o ponto de partida da paleta.
- **O Monte Pascoal é a bússola.** Redondo, azulado, indiferente. Deve ser visível do batel, da praia e da foz, sempre na posição coerente.
- **O som chega antes da imagem.** A terra existe primeiro como grito ouvido do porão; o sino e os chocalhos voltam na morte.
- **A imagem não entrega o que o texto cala.** Não ilumine, enquadre nem sonorize pistas que a história deixa ao jogador.

## 8. Os lugares

A tabela orienta; as abas do plano mandam. Releia o trecho do lugar antes de construí-lo.

| Lugar | Luz e cores de base | O que precisa existir | Som |
| --- | --- | --- | --- |
| P1 · Restelo | Março frio, cor de inverno; #4b5f58, #ffd0bd | Praia cheia, ermida com brilho de velas, treze naus de velas recolhidas no Tejo | Latim aos pedaços no vento, multidão, choro das mulheres |
| M1 · Convés, fragmentos 1, 2 e 5 | Mar aberto; #0f4c55, #ffb8a3 | Ilhas pardas ao longe; Caminha no caixote, à sombra da vela; ervas à deriva | Vento, cordas, casco |
| M2 · Porão, fragmentos 3 e 4, 22 de abril e Dia 1 | Quase escuro; #1e1613, #ff9a78 | Uma lâmina de luz com poeira; cavername com cruzes riscadas; esteiras, nunca redes | Madeira que range, passos, gritos abafados, sino |
| M3 · Batel | Manhã sobre água clara; #0f4c55, #17616b | Sombra do batel correndo na areia do fundo; peixes que se abrem; praia, mata e monte em camadas | Remos, conversa baixa |
| C1 · Praia | Manhã branca, que dói nos olhos: #ffffff, #a9dbd6. Tarde: #cde2bd, #8cc3b4 | Areia muito clara, três canoas (uma de proa queimada), arcos deitados, naus pousadas no horizonte; à tarde, pegadas que a maré apaga | Ondas curtas, vozes na orla |
| C3 · Foz do rio | Tarde; #cde2bd, #8cc3b4 | Água escura que vira verde e azul; a barra encrespada, com outra cor no meio; a canoa vazia que desce reta | Meninos na água, rio, silêncio súbito no episódio |
| A4 · Roça | Ocaso, de passagem: #8c2a1b. Aurora: #e1ebae, #a5cfb4 | Troncos queimados, hastes finas com folhas abertas como mãos, cestos, cinza | Pássaros, terra cavada, trombeta distante |
| A1 · Terreiro | Ocaso vermelho: #8c2a1b, #ffd9a8. Depois, noite | Mata recuada em círculo, nove ou dez casas longas como naus viradas, fogo, fumaça reta | Choro coletivo, fogo, um cão |
| A3 · Oca | Noite; #15172f, #ff9170 | Redes sobrepostas, pequenos fogos, fumaça rente ao chão, lua pela fresta do teto | Risos abafados, tosse, uma frase repetida, um grito distante |
| E1 · Travessia | Sem cor; #3a3c3d | Água sem fundo, sem horizonte, sem chão; o jogador é levado, não anda | Sino de um lado, chocalhos do outro, em estéreo |

Duas rimas devem ser sentidas, nunca apontadas: o choro do Restelo e o choro do terreiro; as velas recolhidas das naus e as redes da oca.

## 9. Como se joga

- **Controles:** WASD anda, o mouse olha (pointer lock), Shift apressa o passo, E interage, Tab abre caderno e mapa, Esc solta o mouse. Altura de olhos humana. Sem voo, pulo ou corrida atlética.
- **Andar dentro de um lugar é livre e não gasta tempo.** Ir de um lugar a outro usa as saídas por marcos e segue o custo em turnos do plano.
- **Os verbos viram gesto.** Olhar e Apontar partem do que está no centro da visão; Ouvir, Esperar e Dormir são ações do lugar. Os verbos continuam disponíveis em botões e teclas, como no protótipo.
- **As saídas estão no espaço:** a trilha, o costado, a beira da água. O rótulo aparece quando o jogador olha para elas. Sem seta, minimapa ou marcador flutuante.
- **Nas escolhas, o mundo continua vivo** e a câmera permanece com o jogador. Não use cortes de cinema.
- **O afogamento não é avisado.** A cena dá os três sinais do texto (a cor da água, a pressa dos meninos, a mão do rapaz) e nenhum outro.

## 10. Interface e texto

- O texto é parte da cena, não legenda. Corpo mínimo de 20 px, linhas de até 60 caracteres, contraste de pelo menos 4,5:1 sobre qualquer fundo. O jogador controla o avanço.
- Tupi desconhecido aparece em itálico, entre colchetes. Palavra aprendida aparece em negrito, com a glosa em que o jogador acredita, mesmo falsa.
- O jogo nunca revela que *karaíba* e *ereîupe* têm glosa falsa.
- Reconhecimento português, reconhecimento tupi e a relação com Afonso nunca aparecem como número.
- Caderno, mapa e nomes de lugares se comportam como no protótipo: o mapa se traduz conforme as palavras são aprendidas, e a água do afogamento borra o caderno.
- Tudo é operável só por teclado e legível por leitor de tela. Inclua modo texto, redução de movimento, sensibilidade do mouse, tamanho de letra e volume. Salve automaticamente.

## 11. Figuras humanas

É o maior risco visual e ético do projeto. Uma pessoa malfeita vira caricatura.

- Construa as figuras por silhueta, postura e gesto, em contraluz, fumaça ou distância. Rostos ficam sugeridos, sem feições detalhadas, para portugueses e indígenas igualmente.
- Corpos sem detalhe anatômico, tratados com a mesma dignidade em todas as cenas, sobretudo os das crianças.
- Dê a cada personagem um gesto que o identifique: Afonso costura, o rapaz toca a manga, o velho segura a conta de osso.
- Pinturas corporais apenas como massas de vermelho e preto. Não invente grafismos, símbolos ou adornos além dos descritos.
- Prefira poucas figuras boas a muitas ruins. Se uma não convencer, afaste-a, encubra-a ou deixe só o gesto e a sombra.

## 12. Cuidados com a história

- Os indígenas não são cenário nem mistério a resolver. São pessoas ocupadas com a própria vida, que observam o estrangeiro.
- O canto e o choro são texturas vocais distantes, sem palavras. Não simule língua nem cante um rito.
- O tupi é provisório. Use só as formas do plano e mantenha-as em um único arquivo de dados, para revisão.
- O verbete *A canoa* já está escrito: use-o como está. Nos demais verbetes do Códice, exiba “Verbete ainda por escrever”. Não componha a voz indígena nem citações de cronistas.
- O plano pede 6 verbetes, mas as cenas só abrem 5: *Degredo*, *O gesto*, *A canoa*, *Saudação lacrimosa* e *Roça*. Não crie o sexto.
- A cena da canoa é inventada. A abertura deve dizer isso, como faz o protótipo, e avisar que o tupi e os detalhes históricos são provisórios.

## 13. Ordem de trabalho

1. **Leitura.** Extraia das fontes um arquivo de dados com todos os textos, escolhas, efeitos e condições. Liste as divergências.
2. **Praia (C1).** Construa só ela, de manhã e à tarde, com o rapaz, o velho e o episódio 1. É a prova do renderizador, das figuras e do texto na cena.
3. **Parada obrigatória.** Mostre a Eduardo 4 imagens da praia, um vídeo curto e as medições. Espere a aprovação da direção visual antes de seguir.
4. **Dia 1.** M2, M3, C3, E1, A4, A1 e A3, nessa ordem.
5. **Prólogo.** P1, os cinco fragmentos e o porão de 22 de abril.
6. **Acabamento.** Som, transições, acessibilidade, níveis de detalhe e modo texto.

Depois da parada, siga sem pedir confirmação, exceto se uma decisão alterar a história.

## 14. Verificação

**História.** Um teste automático compara cada texto do jogo com a fonte, caractere a caractere, e percorre todas as escolhas. Ele confirma que nenhum caminho trava, que os efeitos batem com o plano, que as 20 palavras podem ser aprendidas e que o salvamento restaura o estado.

**Crítico visual.** Um subagente separado vê apenas os renders, nunca o código nem o seu raciocínio.

- Recebe 10 câmeras fixas em 1920×1080, uma por linha da tabela de lugares, feitas em Chrome com GPU, e um vídeo do percurso de 60 s.
- Junto de cada imagem, recebe só o parágrafo de chegada daquele lugar.
- Responde a três perguntas: a imagem é bela? Ela diz o mesmo que o parágrafo? Alguma figura parece caricata, quebrada ou indigna?
- No vídeo, procura cintilação, serrilhado, objetos que surgem de repente e faixas de cor.
- Devolve defeitos concretos, em ordem de gravidade. Corrija e repita até restarem apenas defeitos menores.

**Desempenho.** Use timestamp queries da GPU e um registro de tempo de quadro no percurso roteirizado: praia, foz, roça e terreiro. Informe média, percentil 99 e pior quadro, com placa, navegador e resolução.

**Jogo.** Complete uma partida inteira só com teclado e outra em modo texto. A duração esperada é de cerca de 30 minutos.

## 15. Pronto quando

As quatro verificações passam. Entregue:

- `index.html` e a pasta `source/`
- tamanho final do arquivo
- relatório de desempenho
- última avaliação do crítico visual
- resultado do teste de história e `DIVERGENCIAS.md`
- lista honesta do que ficou aquém

Se uma meta não puder ser cumprida, diga qual, mostre a medição e proponha o corte. Não declare concluído o que não foi verificado.
