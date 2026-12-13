// Os identificadores usados por rotinas e sessões são permanentes.
const exercises = [];
function exerciseGroup(group, rows) {
  for (const [id,name,gear,move,tip,aliases=''] of rows) {
    exercises.push({id,name,group,gear,move,tip,aliases});
  }
}

const bodyweight = 'Peso corporal';
const dumbbells = 'Halteres';
const barbell = 'Barra';
const cable = 'Polia';
const machine = 'Máquina';
const band = 'Elástico';
const kettle = 'Kettlebell';

exerciseGroup('Peito',[
  ['supino','Supino reto',barbell,'bench','Firme os pés e apoie as escápulas no banco. Desça a barra até perto do peito e empurre mantendo os punhos sobre os cotovelos.','bench press barra'],
  ['supino-h','Supino reto com halteres',dumbbells,'bench','Comece com os pesos sobre o peito. Desça com os cotovelos um pouco abaixo da linha dos ombros e empurre de volta.'],
  ['inclinado','Supino inclinado',dumbbells,'incline','Apoie as costas no banco inclinado. Desça até a parte alta do peito e empurre os halteres para cima.'],
  ['inclinado-b','Supino inclinado com barra',barbell,'incline','Mantenha os pés firmes e as costas apoiadas. Aproxime a barra da parte alta do peito e volte com controle.'],
  ['crucifixo','Crucifixo reto',dumbbells,'fly','Mantenha os cotovelos levemente flexionados. Abra os braços em arco até a linha do tronco e aproxime os pesos sobre o peito.','fly'],
  ['crucifixo-inc','Crucifixo inclinado',dumbbells,'inclineFly','Apoie-se no banco inclinado e abra os braços em arco. Volte a aproximar os halteres acima do peito.'],
  ['peck','Voador peitoral',machine,'pecDeck','Ajuste o banco para as mãos ficarem à altura do peito. Aproxime os braços e controle a abertura sem levar os cotovelos para trás do tronco.','peck deck pec deck crucifixo máquina'],
  ['chest','Supino na máquina',machine,'chest','Apoie as costas e alinhe as manoplas ao peito. Empurre para a frente e retorne sem deixar os ombros avançarem.','chest press'],
  ['flexao','Flexão de braços',bodyweight,'pushup','Alinhe cabeça, quadris e calcanhares. Dobre os cotovelos para trás e para fora e empurre o chão.','apoio de frente push up'],
  ['flexao-joelhos','Flexão com joelhos apoiados',bodyweight,'knees','Mantenha uma linha dos joelhos à cabeça. Abaixe o peito entre as mãos e volte sem dobrar o quadril.'],
  ['flexao-banco','Flexão inclinada no banco',bodyweight,'highPush','Use um banco estável. Com o corpo alinhado, aproxime o peito do apoio e estenda os braços.'],
  ['crossover','Crossover na polia',cable,'crossover','Com os cabos na altura do peito, incline o tronco ligeiramente. Una as mãos à frente em arco e controle a volta.','crucifixo cabo']
]);

exerciseGroup('Costas',[
  ['remada','Remada curvada',barbell,'row','Incline o tronco a partir do quadril. Puxe a barra até o abdômen mantendo a coluna neutra e desça com controle.','bent over row'],
  ['remada-h','Remada curvada com halteres',dumbbells,'row','Leve os quadris para trás. Puxe os halteres em direção à cintura sem mudar a inclinação do tronco.'],
  ['serrote','Remada unilateral no banco',dumbbells,'singleRow','Apoie a mão e o joelho do mesmo lado no banco. Leve o outro cotovelo ao quadril sem girar o tronco. Repita do outro lado.','serrote remada cavalinho unilateral'],
  ['baixa','Remada baixa',cable,'seatedRow','Firme os pés e mantenha o tronco estável. Traga o puxador até o abdômen e estenda os braços sem balançar.','remada sentada triângulo'],
  ['remada-elastico','Remada sentada com elástico',band,'seatedRow','Prenda a faixa em um suporte firme à frente. Traga as mãos para as costelas e solte a tensão aos poucos.'],
  ['remada-maquina','Remada articulada',machine,'machineRow','Encoste o peito no apoio e firme os pés. Puxe as manoplas trazendo os cotovelos para trás e retorne.','remada máquina'],
  ['puxada','Puxada frontal',cable,'pull','Firme as coxas sob o apoio. Puxe a barra até a parte alta do peito e volte sem embalar o corpo.','pulldown puxador frente aberta'],
  ['puxada-neutra','Puxada com pegada neutra',cable,'closePull','Use o puxador fechado, com as palmas voltadas entre si. Traga os cotovelos para os lados do tronco e volte devagar.','triângulo puxada fechada'],
  ['pullover','Pullover com halter',dumbbells,'pullover','Segure um halter com as duas mãos acima do peito. Leve-o para trás da cabeça sem arquear a lombar e volte pelo mesmo arco.'],
  ['pulldown','Pulldown com braços estendidos',cable,'straightPull','Incline o tronco um pouco à frente. Com os cotovelos quase estendidos, traga a barra até as coxas e controle a subida.','pullover na polia'],
  ['barra-fixa','Barra fixa pronada',bodyweight,'pullup','Segure a barra com as palmas para a frente. Puxe os cotovelos para baixo até aproximar o queixo da barra e desça sem balanço.','pull up'],
  ['chin-up','Barra fixa supinada',bodyweight,'chin','Segure a barra com as palmas voltadas para você. Aproxime o peito da barra mantendo o abdômen firme e desça com controle.','chin up']
]);

exerciseGroup('Ombros',[
  ['ombro','Desenvolvimento',dumbbells,'overhead','Comece com os pesos junto aos ombros. Empurre para cima mantendo as costelas baixas e volte devagar.','militar shoulder press'],
  ['militar','Desenvolvimento militar',barbell,'overhead','Comece com a barra à frente dos ombros. Dê espaço para a passagem da barra e estenda os braços sobre a cabeça.'],
  ['ombro-sentado','Desenvolvimento sentado',dumbbells,'seatedPress','Apoie as costas e os pés. Empurre os halteres para cima sem arquear a lombar e volte até os ombros.'],
  ['ombro-maquina','Desenvolvimento na máquina',machine,'seatedPress','Ajuste o banco para começar com as mãos junto aos ombros. Empurre as manoplas para cima e volte sem soltar a carga.'],
  ['lateral','Elevação lateral',dumbbells,'raise','Com os cotovelos levemente dobrados, eleve os braços até a altura dos ombros. Desça sem embalar o corpo.'],
  ['lateral-elastico','Elevação lateral com elástico',band,'raise','Pise no centro da faixa. Eleve os braços para os lados e desça mantendo o tronco estável.'],
  ['frontal','Elevação frontal',dumbbells,'front','Comece com os halteres à frente das coxas. Eleve os braços até os ombros e desça lentamente.'],
  ['frontal-barra','Elevação frontal com barra',barbell,'front','Mantenha o abdômen firme e os cotovelos levemente dobrados. Eleve a barra até a linha dos ombros e controle a descida.'],
  ['inverso','Crucifixo inverso',dumbbells,'rearFly','Incline o tronco e deixe os pesos abaixo dos ombros. Abra os braços para os lados mantendo o pescoço alinhado.','posterior de ombro'],
  ['face-pull','Face pull com corda',cable,'facePull','Ajuste a polia na altura do rosto. Puxe as pontas da corda ao lado das orelhas, afastando as mãos e mantendo os cotovelos altos.','posterior deltoide'],
  ['encolhimento','Encolhimento de ombros',dumbbells,'shrug','Deixe os braços estendidos. Eleve os ombros em direção às orelhas e desça sem girá-los.','trapézio']
]);

exerciseGroup('Braços',[
  ['rosca','Rosca direta',dumbbells,'curl','Mantenha os cotovelos junto ao tronco e as palmas para cima. Flexione os braços e desça sem impulso.','bíceps'],
  ['rosca-b','Rosca direta com barra',barbell,'curl','Segure a barra com as palmas para a frente. Flexione os cotovelos sem mover os ombros e controle a descida.','bíceps'],
  ['rosca-c','Rosca na polia baixa',cable,'curl','Com os cotovelos perto das costelas, eleve a barra até perto dos ombros. Estenda os braços lentamente.','bíceps cabo'],
  ['rosca-e','Rosca com elástico',band,'curl','Pise na faixa. Flexione os cotovelos com as palmas para cima e retorne mantendo a tensão.','bíceps'],
  ['martelo','Rosca martelo',dumbbells,'hammer','Mantenha as palmas voltadas uma para a outra. Dobre e estenda os cotovelos sem movimentar o tronco.','bíceps braquial'],
  ['alternada','Rosca alternada',dumbbells,'alternateCurl','Eleve um halter por vez sem balançar os ombros. Termine a descida antes de iniciar com o outro braço.','bíceps'],
  ['rosca-inclinada','Rosca no banco inclinado',dumbbells,'inclineCurl','Apoie o tronco no encosto inclinado. Mantenha os braços pendentes e flexione apenas os cotovelos.','bíceps'],
  ['triceps','Tríceps na polia',cable,'triceps','Mantenha os cotovelos junto ao tronco. Empurre a barra para baixo e retorne até os antebraços ficarem quase horizontais.','pulley extensão'],
  ['corda','Tríceps com corda',cable,'rope','Prenda os cotovelos junto ao corpo. Estenda os braços e separe as pontas da corda perto das coxas.','pulley'],
  ['frances','Tríceps francês',dumbbells,'french','Segure um halter com as duas mãos sobre a cabeça. Dobre os cotovelos para levar o peso atrás da cabeça e volte.','extensão'],
  ['testa','Tríceps testa',barbell,'skull','Deite no banco com a barra acima dos ombros. Dobre os cotovelos aproximando a barra da testa e estenda sem deslocar os braços.'],
  ['coice','Tríceps coice',dumbbells,'kickback','Incline o tronco e alinhe os braços ao corpo. Estenda os cotovelos para trás e volte devagar.'],
  ['supino-fechado','Supino fechado',barbell,'closeBench','Segure a barra na largura dos ombros. Desça com os cotovelos próximos ao tronco e empurre de volta.','tríceps']
]);

exerciseGroup('Pernas',[
  ['terra-classico','Levantamento terra tradicional',barbell,'deadlift','Comece com a barra perto das canelas. Empurre o chão e estenda quadris e joelhos juntos, mantendo a barra perto das pernas. Volte com controle.','deadlift posterior'],
  ['mesa-flexora','Mesa flexora',machine,'proneCurl','Deite de bruços com os joelhos alinhados ao eixo e o rolo acima dos calcanhares. Aproxime os calcanhares dos glúteos sem tirar a pelve do apoio.','flexora deitada posterior'],
  ['adutora','Cadeira adutora',machine,'adduct','Com as costas apoiadas, comece com as pernas afastadas em uma abertura confortável. Aproxime as coxas e controle a volta.','adução quadril adutores'],
  ['agacha','Agachamento',barbell,'squat','Apoie a barra na parte alta das costas. Flexione quadris e joelhos com os pés firmes e suba empurrando o chão.','agachamento livre barra quadríceps squat'],
  ['livre','Agachamento livre',bodyweight,'squat','Leve os quadris para trás enquanto dobra os joelhos. Acompanhe a direção dos pés com os joelhos e suba.','quadríceps squat'],
  ['goblet','Agachamento goblet',kettle,'goblet','Segure o peso perto do peito. Desça entre os quadris mantendo o tronco firme e volte à posição inicial.','agachamento taça quadríceps'],
  ['agacha-h','Agachamento com halteres',dumbbells,'squat','Segure os pesos ao lado do corpo. Dobre os joelhos e os quadris e empurre o chão para subir.','quadríceps'],
  ['sumo','Agachamento sumô',kettle,'sumo','Afaste os pés e aponte as pontas para fora. Mantenha o peso entre as pernas e acompanhe a direção dos pés com os joelhos.','adutores'],
  ['afundo','Afundo estático',bodyweight,'split','Mantenha um pé à frente e o outro atrás. Desça o joelho de trás em direção ao chão e volte. Troque os lados.','passada avanço quadríceps'],
  ['afundo-h','Afundo com halteres',dumbbells,'split','Segure os pesos ao lado do corpo. Dobre os dois joelhos e volte com o pé da frente firme. Faça os dois lados.','passada avanço quadríceps'],
  ['bulgaro','Agachamento búlgaro',dumbbells,'bulgarian','Apoie o peito do pé de trás no banco. Dobre a perna da frente e empurre o chão para subir. Repita do outro lado.','afundo unilateral'],
  ['terra','Levantamento terra romeno',dumbbells,'hinge','Leve os quadris para trás com os joelhos levemente dobrados. Mantenha os pesos junto às pernas e volte estendendo o quadril.','stiff posterior rdl'],
  ['stiff','Terra romeno com barra',barbell,'hinge','Deslize a barra perto das coxas enquanto leva os quadris para trás. Pare antes de perder a posição neutra da coluna e retorne.','stiff posterior rdl'],
  ['leg-press','Leg press 45°',machine,'legPress','Mantenha a pelve e as costas no encosto. Aproxime a plataforma dobrando os joelhos e empurre sem travá-los.','quadríceps'],
  ['extensora','Cadeira extensora',machine,'extension','Alinhe os joelhos ao eixo da máquina e o rolo acima dos tornozelos. Estenda as pernas e abaixe com controle.','quadríceps'],
  ['flexora','Cadeira flexora',machine,'legCurl','Com as coxas apoiadas, puxe o rolo para baixo e para trás. Retorne sem tirar o quadril do banco.','posterior flexão joelhos'],
  ['panturrilha','Panturrilha em pé',bodyweight,'calf','Eleve os calcanhares mantendo o peso na frente dos pés. Pause no alto e volte devagar.','gêmeos'],
  ['panturrilha-h','Panturrilha com halteres',dumbbells,'calf','Segure os pesos ao lado do corpo. Suba na ponta dos pés e desça os calcanhares sem balançar.','gêmeos']
]);

exerciseGroup('Glúteos',[
  ['ponte','Ponte de glúteos',bodyweight,'bridge','Deite com os pés apoiados e os joelhos dobrados. Eleve o quadril até alinhar ombros, quadris e joelhos. Desça devagar.','elevação pélvica'],
  ['ponte-h','Ponte com halter',dumbbells,'bridge','Segure um halter sobre o quadril com as duas mãos. Empurre o chão com os pés e eleve a pelve sem arquear a lombar.','elevação pélvica'],
  ['hip-thrust','Elevação pélvica com barra',barbell,'thrust','Apoie as escápulas em um banco firme e estabilize a barra sobre o quadril. Suba até alinhar o tronco às coxas e desça.','hip thrust'],
  ['hip-livre','Elevação pélvica no banco',bodyweight,'thrust','Encoste as escápulas no banco e firme os pés. Suba o quadril contraindo os glúteos e desça com controle.','hip thrust'],
  ['abdutora','Cadeira abdutora',machine,'abduct','Mantenha a pelve apoiada no banco. Afaste os joelhos contra os apoios e controle a volta.','abdução quadril'],
  ['abducao','Abdução de quadril em pé',cable,'sideLeg','Com a tornozeleira na perna mais distante da polia, leve a perna para o lado. Mantenha a pelve nivelada e repita do outro lado.'],
  ['gluteo-cabo','Extensão de quadril na polia',cable,'gluteKick','Apoie as mãos na estrutura. Leve a perna com tornozeleira para trás sem arquear a lombar. Repita do outro lado.','coice glúteo'],
  ['quatro-apoios','Glúteo em quatro apoios',bodyweight,'donkey','Mantenha mãos sob os ombros e joelhos sob os quadris. Eleve uma coxa com o joelho dobrado e mantenha a pelve estável. Troque os lados.','coice']
]);

exerciseGroup('Core',[
  ['abdominal','Abdominal curto',bodyweight,'crunch','Dobre os joelhos e apoie os pés. Aproxime as costelas da pelve elevando as escápulas e desça sem puxar o pescoço.','crunch abdômen'],
  ['abdominal-alto','Abdominal com pernas elevadas',bodyweight,'tableCrunch','Mantenha os quadris e joelhos dobrados. Eleve as escápulas aproximando o peito das coxas e desça com controle.'],
  ['pernas-solo','Elevação de pernas no solo',bodyweight,'legRaise','Deite com as mãos ao lado do corpo. Eleve as pernas e desça apenas até onde consegue manter a lombar estável.','abdominal infra'],
  ['inseto','Dead bug',bodyweight,'deadBug','Deite com os joelhos dobrados e os braços para cima. Estenda o braço e a perna opostos mantendo a lombar apoiada. Alterne.','inseto morto abdominal'],
  ['perdigueiro','Perdigueiro',bodyweight,'birdDog','Comece em quatro apoios. Estenda um braço e a perna oposta sem girar o quadril. Retorne e alterne os lados.','bird dog lombar'],
  ['escalador','Escalador',bodyweight,'climber','Em posição de prancha alta, traga um joelho em direção ao peito. Retorne e alterne as pernas mantendo o quadril estável.','mountain climber abdominal'],
  ['prancha-toque','Prancha com toque no ombro',bodyweight,'taps','Em prancha alta, afaste um pouco os pés. Toque o ombro oposto com uma mão, apoie-a de volta e alterne sem girar o tronco.','abdominal']
]);
