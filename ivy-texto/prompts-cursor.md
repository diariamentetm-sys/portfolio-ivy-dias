# ivy.dc • Intervenções na ferramenta T

Coloque a pasta ivy-texto na raiz do projeto, fora de public. No modo Agent do Cursor, envie o prompt 1 com este arquivo e trajetorias.json. Depois envie os prompts 2 a 4, um por vez, anexando o WebP e o PNG do personagem correspondente. Termine com o 5. Os PNGs mostram seis momentos de cada cena, em ordem de leitura. Todos os tempos em segundos contam desde o clique, inclusive a espera.

## 1. Integrar a ferramenta T

Inspecione a hero, a toolbar, o subtítulo, os cursores de colaboradores, a internacionalização e a biblioteca de animação já usados no projeto. Implemente diretamente na estrutura existente. Limite a mudança à ação de T na hero. Preserve post-its, seta, demais ferramentas, navegação, zoom e o desenho atual da página.

Clique, toque ou ativação por teclado em T inicia uma única cena de 9 s. Marque T como ativa imediatamente. Durante os primeiros 2 s mantenha a hero intacta. Depois entra um cursor fictício identificado. Desative a criação de caixa de texto livre por T nessa hero. Preserve o ponteiro real. Ignore novas ativações durante a cena. No fim, restaure a ferramenta anterior. Se o visitante escolher outra ferramenta, cancele a cena e respeite a nova escolha.

Embaralhe os IDs implementados e consuma um por clique, sem repetição até esgotar o ciclo. Evite repetir o último na virada do ciclo se houver mais de um. Para desenvolvimento permita forçar personagem e tempo com ?scene=designer&t=3.45 (tempo em segundos, quadro pausado). Sem t, reproduza a cena forçada. Desabilite esses parâmetros em produção.

O WebP mostra a página inteira apenas para referência. Não o reproduza na interface. Anime elementos reais em uma camada absoluta decorativa, aria-hidden e pointer-events:none. Mantenha o subtítulo semântico no fluxo, com altura e largura preservadas. Ao substituí-lo visualmente use opacity:0 e uma cópia temporária com o estilo computado original. Evite cobrir o fundo pontilhado. Use a tradução ativa, preserve a versão original e restaure-a integralmente. Se houver inglês, traduza também as falas. Evite deslocar a marca ou a chamada de scroll.

Use trajetorias.json como gabarito. Cada tripla é [segundos desde o clique, x, y]. Não some outra espera. Referência de 858 × 555 px. Meça o retângulo real do subtítulo depois de carregar as fontes. Para pontos internos use X = centroX + (x−429) × largura/398 e Y = centroY + (y−360) × alturaDaLinha/22, tudo no espaço da camada. Ancore pontos externos à borda equivalente da hero, incluindo a largura da etiqueta na saída. Em telas estreitas ajuste a etiqueta para o lado livre, use uma seleção por linha e preserve a legibilidade. Se houver quebra de linha, use a altura de uma linha como escala vertical e posicione as legendas abaixo do bloco.

Em cada intervalo use progresso u limitado entre 0 e 1, interpolação suave p = u²(3−2u) nos dois eixos. Nos deslocamentos diagonais subtraia de Y um arco de 16 × sen(πp) px na escala local. Pontos iguais são pausas intencionais. Faça o cursor com contorno escuro, ponta de 21 × 23 px e etiqueta arredondada com nome em negrito de 12 px, deslocada 13 px à direita e 19 px abaixo. Reaproveite o estilo dos colaboradores existentes. Centralize os tempos em uma única linha do tempo cancelável. Implemente o controlador e registre apenas cenas concluídas. Não invente cenas provisórias.

## 2. Stakeholder • hero-stakeholder.webp e .png

Implemente a cena stakeholder no controlador do prompt 1. Consulte paths.stakeholder. Cor #C49AFF. A graça está em pedir autorização e fazer a alteração antes da resposta.

- 2,00 a 2,65. Entre pela direita, pouse no fim do subtítulo e espere até 2,87.
- 2,87 a 3,36. Arraste da direita para a esquerda. Expanda a seleção rgba(156,76,255,0.35) acompanhando a ponta. Segure até 3,52.
- 3,52 a 5,55. Remova a seleção e substitua visualmente o texto. Digite exatamente «Pode deixar só “Designer”?» sem os sinais « ». Em inglês use “Can we just say ‘Designer’?”. Revele 24 caracteres por segundo a partir da posição esquerda da frase final centralizada. Mantenha a origem fixa. Caret roxo até 4,70. Deixe a frase completa em repouso até 5,55.
- 5,55 a 6,65. Deixe apenas “Designer” centralizado, sem aspas.
- 6,65 a 7,70. Restaure o subtítulo e mostre a etiqueta Ctrl + Z logo abaixo. Simule visualmente o comando, sem acionar o histórico real. O cursor sai pela direita. Retire a etiqueta em 7,70. Finalize em 9,00.

## 3. Designer • hero-designer.webp e .png

Implemente designer, cor #FF91BC, com paths.designer. A piada depende de ir embora, hesitar e voltar por um único pixel.

- 2,00 a 2,70. Entre pela esquerda. De 2,90 a 4,27 mostre guia vertical fixa no centro da marca, contorno magenta #EC3391 com quatro alças brancas e indicador de deslocamento acima da linha.
- Até 3,00 mantenha 0 px. Desloque o subtítulo e a caixa juntos para +13 px em 3,45. Volte até −1 px em 3,89. Atualize o valor em pixels inteiros. A guia fica parada.
- Em 4,27 esconda os controles. Afaste o cursor para cima e à direita. Pause de 4,92 a 5,38. Preserve o erro de −1 px.
- Volte em 5,80. Mostre os controles de 5,79 até 6,85. Entre 6,05 e 6,23 corrija de −1 px a 0 px. Use um pixel CSS real no ajuste final. Segure o 0 px visível até 6,85. Saia até 7,70. Finalize em 9,00.

## 4. Jurídico • hero-juridico.webp e .png

Implemente juridico com paths.juridico, etiqueta “Jurídico” ou “Legal”, cor #FFAD69. Faça duas censuras em tempos distintos.

- 2,00 a 2,62. Venha da direita até a margem esquerda do texto. Espere até 2,80.
- 2,80 a 3,42. Revele uma tarja #191919 com raio de 2 px acompanhando o cursor até cobrir a linha inteira. Origem à esquerda. Preserve o subtítulo por baixo.
- 3,84. Acrescente “[ sigiloso ]” ou “[ confidential ]” centralizado 29 px abaixo do centro da linha, com a mesma fonte. Não mostre a segunda tarja ainda.
- 4,82 a 5,18. Volte à esquerda do aviso. Espere até 5,38. Cubra o próprio aviso da esquerda para a direita até 5,68. Dimensione a tarja pelo texto real com folga de 6 px por lado.
- 6,52. Saia à direita até 7,38. Em 6,62 remova o aviso oculto e recolha ambas as tarjas para a esquerda. Termine a menor em 6,85 e a maior em 7,10. Finalize em 9,00.

## 5. Conferir e ajustar

Execute os testes disponíveis e valide as cenas no navegador. Compare screenshots nos seis tempos de cada PNG com a referência. Confira em 858 × 555, desktop largo e celular de 390 px, nos idiomas disponíveis. Corrija diferenças de ritmo, sobreposição, cortes, saltos de layout e desalinhamento entre ponta e seleção. Preserve os intervalos de leitura e a pausa antes do retorno do Designer.

Teste sete ativações consecutivas, cliques rápidos, troca de ferramenta, mudança de idioma, rolagem para fora da hero e desmontagem. Cancele a linha do tempo e restaure o estado ao interromper. Garanta que nenhuma etiqueta, tarja ou callback sobreviva à cena. Com prefers-reduced-motion mostre uma versão estática breve, sem deslocamentos nem digitação. Garanta que a tecla Tab continue funcional e que não haja interceptação de Ctrl + Z. Informe arquivos alterados, verificações realizadas e qualquer limitação que não tenha conseguido validar.
