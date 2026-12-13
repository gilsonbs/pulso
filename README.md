# Pulso web

App de treinos e alimentação com login pela conta ChatGPT e sincronização entre aparelhos. O [Pulso](https://pulso-gilson.gilson-barreto2009.chatgpt.site) é público e os registros são privados por conta.

## Publicação automática

O código de produção vem da branch `main` de `gilsonbs/pulso`. Para enviar uma versão a partir da pasta do Sites, use `git push github main`. O GitHub Actions executa `node scripts/verify.mjs` e disponibiliza um pacote Git privado por 14 dias. As propostas de alteração passam pelas verificações sem gerar uma publicação.

A tarefa vinculada ao Sites verifica a versão de hora em hora. Ela só publica o commit atual da main com o fluxo Pulso CI aprovado. O horário da publicação depende da conclusão das verificações e da próxima execução da tarefa. Mudanças do banco ou da configuração de hospedagem exigem revisão. Se houver conflito de histórico, reconcilie os repositórios sem forçar o envio.

Para desfazer uma mudança, use `git revert` e envie o novo commit à main. Se o pacote tiver expirado, execute Pulso CI novamente em Actions. As credenciais do Sites ficam fora do GitHub.

## Desenvolvimento

Execute `node scripts/build.mjs` para gerar o Worker, recursos embutidos e migrações em `dist/`. O build usa apenas módulos nativos do Node.js. O frontend pode ser visualizado com `python -m http.server 4173`. A sincronização usa o servidor hospedado e a autenticação da plataforma.

## Hospedagem e dados

A identidade do projeto e o banco D1 estão em `.openai/hosting.json`. Sites provisiona o banco e aplica as migrações de `drizzle/`. A identidade autenticada isola os registros. Cada gravação verifica a versão anterior para detectar alterações concorrentes.

Alterações ficam em cache durante falhas de conexão e são reenviadas. Registros diferentes são combinados. Se dois aparelhos alterarem o mesmo registro, o app pede uma escolha em Minha conta.

As credenciais temporárias do repositório são fornecidas por Sites e devem permanecer fora dos arquivos. A publicação usa `site-workflow.mjs` e as ferramentas nativas de Sites.

## Planos por objetivo e gasto calórico

`planos.js` reúne seis planos-base e seis combinações. Em Treinos › Planos por objetivo, escolha até dois objetivos. A disponibilidade do Perfil define quantos dias da semana ficam ativos, incluindo os dias exclusivos de cardio. Deixar a disponibilidade em branco mantém a semana padrão. Selecionar zero pausa as sugestões.

Cada dia ativo gera uma rotina independente. Mudar a frequência recalcula a sugestão e mantém as rotinas salvas, as sessões e o histórico. Para usar a nova distribuição, adicione o plano atualizado. As atividades de cardio são registradas separadamente das séries.

O plano de perda de gordura abdominal combina circuitos, cardio e um bloco de core. Não existe queima localizada: o resultado depende do déficit calórico.

No Perfil, o peso desejado e o prazo geram uma meta diária de calorias: gasto estimado − (kg a perder × 7.700 ÷ dias). O déficit é limitado a 1% do peso por semana e 25% do gasto, com ingestão mínima de 1.500 kcal (referência masculina) ou 1.200 kcal. A tela Hoje mostra quanto falta para a meta.

O gasto é estimado com kcal = MET × peso (kg) × tempo (h), em que o tempo de cada exercício é séries × (execução + descanso). Os METs de musculação e circuito vêm do [Compendium of Physical Activities](https://pacompendium.com/conditioning-exercise). O peso vem do Perfil ou do último registro; sem ele, o app usa 70 kg. Os valores aparecem nos planos, nas rotinas, no modo treino e no histórico.

Atividades avulsas (caminhada, corrida, bicicleta, elíptico) são registradas em Hoje com a duração; as kcal são calculadas pelo MET e pelo peso no momento do registro e ficam em `activities`. Com a opção "Somar treinos e atividades registrados ao gasto do dia" ligada (padrão), o gasto do dia é Mifflin–St Jeor × 1,2 + séries registradas + atividades. Desligada, vale o fator de atividade do Perfil e os registros não entram no saldo.

A meta de ingestão tem dois modos. Fixa (padrão): gasto médio pelo fator de atividade − déficit, igual todos os dias; o exercício registrado aumenta o déficit. Flexível: gasto sedentário − déficit + 50% do exercício registrado no dia, nunca abaixo do mínimo. A regra fica em `fitness.dayGoal`.

## Instalação e uso offline

O Pulso é um app instalável (`manifest.webmanifest`, modo standalone). No iPhone, a instalação é pelo Safari, em Compartilhar › Adicionar à Tela de Início; a tela Hoje mostra essa dica a quem abre pelo iPhone fora do app instalado. O app instalado tem armazenamento próprio, então é preciso entrar na conta uma vez pelo ícone.

`sw.js` guarda os arquivos do app e prioriza a rede: com conexão, tudo vem atualizado do servidor. A API e as rotas de login nunca passam pelo cache. Ao mudar a lista de arquivos, atualize `FILES` e a versão em `CACHE`; `verify.mjs` confere que cada arquivo listado existe.

Sem internet ao abrir, o app entra com os registros guardados da última conta usada no aparelho (`pulso-last-user`). Quando a conexão volta, ele confirma que a sessão é da mesma conta antes de enviar as alterações. Sair da conta apaga essa referência.

## Limites

O catálogo funciona localmente. Descrições são interpretadas por regras e revisadas antes de salvar. Refeições preservam seus valores quando receitas são editadas. Demonstração e registros pessoais ficam separados.

## Fontes de alimentos

Em Alimentação › Bebidas, o registro usa o volume indicado na medida. A mesma biblioteca aparece na busca de refeições e receitas. O copo médio de referência tem 240 ml, a lata padrão tem 350 ml e a taça padrão tem 150 ml. É possível informar o volume real em ml ou litros. Quando a descrição for ambígua, confira a bebida e o preparo antes de salvar.

As entradas BRC em `catalogo.js` mantêm o código da [TBCA](https://www.tbca.net.br/), as calorias e o volume da medida usada. Por exemplo, o [suco de laranja sem açúcar](https://www.tbca.net.br/base-dados-en/int_food_composition_2_edit.php?cod_produto=BRC0038C) usa um copo de 240 ml e o [vinho tinto](https://www.tbca.net.br/base-dados-en/int_food_composition_2_edit.php?cod_produto=BRC0037H) usa 100 ml. As referências de marca vêm dos rótulos brasileiros da [Coca-Cola](https://www.coca-cola.com/br/pt/brands/coca-cola/produtos) e da [Heineken](https://www.heineken.com/br/pt/nossos-produtos/heineken-0-0). Para tabelas antigas em gramas, usa-se a equivalência cadastrada ou, na falta dela, a aproximação de 1 g por ml. Para um produto específico, prefira cadastrar o rótulo em Produtos.

Os identificadores iniciados por t e número em alimentos.js vêm da [TACO, 4ª edição, NEPA/Unicamp](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf), pelo [CSV de Fabio Brolesi](https://github.com/brolesi/taco). Os iniciados por p e número usam o código do alimento e o preparo da POF 2008–2009. Os arquivos originais do [IBGE](https://ftp.ibge.gov.br/Orcamentos_Familiares/Pesquisa_de_Orcamentos_Familiares_2008_2009/) são tab01.zip e tabelamedidas_bd.zip. As calorias são arredondadas por 100 g da parte comestível. A lista prioriza a TACO quando há nomes equivalentes, aproveitando as medidas do IBGE. As equivalências caseiras são aproximadas.

Itens adicionais usam a [TBCA](https://www.tbca.net.br/), a [medida de pasta de amendoim da Unifesp](https://tabnut.dis.epm.br/index.php/alimento/42291/manteiga-de-amendoim-baixo-teor-de-sodio) e os rótulos [Growth](https://www.gsuplementos.com.br/kit-whey-protein-concentrado-1kg-creatina-monohidratada-250g-sacola-tipo-mochila-preta) e [Integralmedica](https://www.integralmedica.com.br/whey-protein-pure-sache/p).

Os dados do endereço local antigo ficam no navegador daquela origem. Novos registros no endereço publicado são sincronizados pela conta.
