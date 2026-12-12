const exercises = [
  ['supino','Supino reto','Peito','Barra','press','Apoie os pés no chão. Desça a barra até perto do peito e empurre com controle.'],
  ['inclinado','Supino inclinado','Peito','Halteres','press','Mantenha as escápulas apoiadas. Desça os halteres até a linha do peito e empurre.'],
  ['remada','Remada curvada','Costas','Barra','row','Incline o tronco com a coluna neutra. Puxe a barra em direção ao abdômen.'],
  ['puxada','Puxada frontal','Costas','Polia','pull','Puxe a barra até a parte alta do peito e volte sem balançar o tronco.'],
  ['ombro','Desenvolvimento','Ombros','Halteres','overhead','Parta com os halteres na altura dos ombros. Estenda os braços sem arquear as costas.'],
  ['lateral','Elevação lateral','Ombros','Halteres','raise','Com cotovelos levemente flexionados, eleve as mãos até a altura dos ombros.'],
  ['rosca','Rosca direta','Braços','Halteres','curl','Mantenha os cotovelos junto ao tronco. Suba os halteres sem impulsionar o corpo.'],
  ['triceps','Tríceps na polia','Braços','Polia','triceps','Prenda os cotovelos ao lado do tronco e estenda os braços para baixo.'],
  ['agacha','Agachamento','Pernas','Barra','squat','Flexione os quadris e joelhos com os pés firmes. Suba empurrando o chão.'],
  ['livre','Agachamento livre','Pernas','Peso corporal','squat','Leve os quadris para trás enquanto dobra os joelhos. Volte mantendo os pés firmes.'],
  ['terra','Levantamento terra romeno','Pernas','Halteres','hinge','Leve os quadris para trás com os joelhos levemente dobrados. Mantenha os halteres perto das pernas.'],
  ['flexao','Flexão de braços','Peito','Peso corporal','pushup','Forme uma linha da cabeça aos calcanhares. Desça o peito e volte com controle.'],
  ['abdominal','Abdominal curto','Core','Peso corporal','crunch','Flexione o tronco aproximando as costelas da pelve. Desça sem puxar o pescoço.'],
].map(([id,name,group,gear,move,tip]) => ({id,name,group,gear,move,tip}));

const templates = [
  ['upper','Treino A · Superiores','Peito, costas e braços',[['supino',3,10,30,75],['remada',3,10,25,75],['ombro',3,10,8,60],['lateral',3,12,5,45],['triceps',3,12,15,45]]],
  ['lower','Treino B · Inferiores','Pernas e core',[['agacha',3,10,30,90],['terra',3,10,12,75],['livre',3,12,0,60],['abdominal',3,15,0,45]]],
  ['full','Treino C · Corpo inteiro','Pernas, peito e costas',[['livre',3,12,0,60],['flexao',3,8,0,60],['puxada',3,10,20,75],['rosca',3,12,6,45]]],
].map(([id,name,note,items]) => ({id,name,note,items:items.map(([exercise,sets,reps,load,rest]) => ({exercise,sets,reps,load,rest}))}));

const TACO = 'https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf#page=29';
const TBCA = 'https://www.tbca.net.br/base-dados-en/int_statistical_composition.php?cod_produto=BRC0016A';
const MIFFLIN = 'https://pubmed.ncbi.nlm.nih.gov/2305711/';
const foods = [
  ['arroz-coz','Arroz branco cozido',128,'arroz cozido|arroz branco cozido',{colher:25,xicara:160}],
  ['arroz-cru','Arroz branco cru',358,'arroz cru|arroz branco cru',{xicara:185}],
  ['arroz-int','Arroz integral cozido',107,'arroz integral cozido',{colher:25,xicara:156},TBCA],
  ['arroz-int-cru','Arroz integral cru',360,'arroz integral cru',{xicara:185}],
  ['feijao-coz','Feijão carioca cozido',76,'feijao cozido|feijao carioca cozido',{concha:100,colher:20,xicara:170}],
  ['feijao-cru','Feijão carioca cru',329,'feijao cru|feijao carioca cru',{xicara:180}],
  ['ovo','Ovo cozido',146,'ovo cozido|ovo duro',{un:50}],
  ['ovo-frito','Ovo frito',240,'ovo frito',{un:50}],
  ['ovo-cru','Ovo cru',143,'ovo cru',{un:50}],
  ['ovo-mexido','Ovo mexido sem óleo',146,'ovo mexido sem oleo',{un:50},null,'Estimativa com base no ovo cozido da TACO, sem gordura adicionada'],
  ['ovo-mexido-azeite','Ovo mexido com azeite',213.1,'ovo mexido com azeite',{un:55},null,'Estimativa por unidade com 50 g de ovo e 5 g de azeite. Cadastre uma receita para ajustar o preparo.'],
  ['pao','Pão de forma integral',253,'pao integral|pao de forma integral',{fatia:25,un:25}],
  ['pao-frances','Pão francês',300,'pao frances',{un:50}],
  ['banana','Banana-prata',98,'banana|banana prata',{un:65}],
  ['maca','Maçã Fuji com casca',56,'maca|maca fuji',{un:130}],
  ['laranja','Laranja-pera',37,'laranja|laranja pera',{un:130}],
  ['frango','Peito de frango grelhado',159,'frango grelhado|peito de frango grelhado',{un:100}],
  ['frango-coz','Peito de frango cozido',163,'frango cozido|peito de frango cozido',{un:100}],
  ['frango-cru','Peito de frango cru',119,'frango cru|peito de frango cru',{un:100}],
  ['batata','Batata inglesa cozida',52,'batata cozida|batata inglesa cozida',{un:130,xicara:150}],
  ['batata-crua','Batata inglesa crua',64,'batata crua|batata inglesa crua',{un:130}],
  ['tomate','Tomate cru',15,'tomate|tomate cru',{un:90}],
  ['aveia','Aveia em flocos',394,'aveia|aveia em flocos',{colher:10,xicara:85}],
  ['leite','Leite integral',61,'leite|leite integral',{ml:1.03,xicara:247}],
  ['iogurte','Iogurte natural',51,'iogurte|iogurte natural',{colher:15,un:170}],
  ['queijo','Queijo minas frescal',264,'queijo minas|queijo minas frescal',{fatia:30}],
  ['azeite','Azeite de oliva',884,'azeite|azeite de oliva',{ml:.91,colher:13}],
  ['macarrao','Macarrão de trigo cru',371,'macarrao cru|macarrao de trigo cru',{xicara:100}],
  ['acucar','Açúcar refinado',387,'acucar|acucar refinado',{colher:12}],
  ['cafe','Café sem açúcar',9,'cafe|cafe sem acucar',{ml:1,xicara:240}],
].map(([id,name,kcal,aliases,measures,source,note]) => ({id,name,kcal,aliases:aliases.split('|'),units:{g:1,...measures},source:source||TACO,note,basis:'g'}));

const preparations = {
  'ovo mexido':['ovo-mexido','ovo-mexido-azeite'],
  arroz:['arroz-coz','arroz-cru','arroz-int','arroz-int-cru'],
  'arroz branco':['arroz-coz','arroz-cru'],
  'arroz integral':['arroz-int','arroz-int-cru'],
  feijao:['feijao-coz','feijao-cru'],
  'feijao carioca':['feijao-coz','feijao-cru'],
  ovo:['ovo','ovo-mexido','ovo-frito','ovo-cru'],
  frango:['frango','frango-coz','frango-cru'],
  'peito de frango':['frango','frango-coz','frango-cru'],
  batata:['batata','batata-crua'],
};
