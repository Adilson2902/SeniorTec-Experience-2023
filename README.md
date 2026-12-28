# SeniorTec Experience 2023

**Python · Jupyter · Aprendizado de máquina**

Material da apresentação sobre geração de imagens. Os notebooks separam o estudo de inversão textual do ciclo de predição com Stable Diffusion.

## Navegar por seções no leitor

Ao abrir um notebook v4, use o filtro de seção para ir de um título ao seguinte. O leitor reconhece títulos Markdown no início da célula, do nível 1 ao 6. A pesquisa percorre todas as páginas da seção e pode ser combinada com o tipo de célula. O leitor mostra até 40 resultados por página. Para imprimir o conteúdo, expanda as células desejadas na página atual.

## Por onde começar

- [Vini_slides_seniortech.pdf](./Vini_slides_seniortech.pdf)
- [Finetune_via_textual_inversion.ipynb](./Finetune_via_textual_inversion.ipynb)
- [Loop_de_predição_Stable_Diffusion.ipynb](./Loop_de_predição_Stable_Diffusion.ipynb)

## Roteiro de leitura

Comece pelos slides e leia os notebooks no visualizador do GitHub. Antes de executar células em um ambiente isolado, revise downloads, versões, permissões e uso de GPU. Modelos e dados de entrada estão sujeitos às respectivas licenças.

## Leitura local dos notebooks

Abra [leitor.html](leitor.html) em um navegador atual e escolha um dos arquivos `.ipynb` desta pasta. Filtre por tipo, pesquise uma palavra e expanda as células que deseja imprimir. O leitor mostra a fonte em texto simples, sem executar código ou carregar saídas. Aceita notebooks v4 de até 64 MiB e 3.000 células.

## Auditoria de notebooks

Prepare uma leitura técnica sem executar células. Localize dependências, uso provável de GPU e saídas que pesam no arquivo.

Baixe o repositório e abra [o painel local](auditoria/index.html) no navegador. O exemplo já vem preenchido. Abra um notebook v4 do repositório ou cole um JSON com nbformat e cells. O relatório não reproduz o texto das células nem os resultados. Use **Fixar referência**, altere os parâmetros e clique em **Analisar** para comparar os indicadores.

Até 3000 células. O tamanho das saídas usa o JSON compacto em UTF-8. Importações, instalações e sinais de GPU são heurísticas por linha. Os arquivos de cenário incluem o notebook inteiro. Trabalhe somente com material de teste sem segredos. A análise roda localmente e não altera a aplicação. Use dados fictícios. O CSV respeita a busca e a ordenação. O JSON inclui toda a entrada e os parâmetros.

Para testar o cálculo com Node.js 18 ou superior, execute `node --test auditoria/auditoria.test.cjs`.
