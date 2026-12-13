// Regiões anatômicas aproximadas. A ordem de destaque não mede ativação.
const anatomy = (() => {
  const names = {
    pec:'Peitoral maior', upper:'Peitoral maior (porção superior)', front:'Deltoide anterior',
    side:'Deltoide lateral', rear:'Deltoide posterior', traps:'Trapézio',
    middle:'Trapézio médio e romboides', lats:'Grande dorsal', back:'Eretores da coluna',
    biceps:'Bíceps', brach:'Braquial', grip:'Antebraços', fore:'Braquiorradial', tri:'Tríceps',
    abs:'Reto abdominal', core:'Abdominais profundos', oblique:'Oblíquos',
    hip:'Flexores do quadril', quad:'Quadríceps', ham:'Posteriores da coxa',
    inner:'Adutores', glute:'Glúteo máximo', med:'Glúteo médio',
    tfl:'Tensor da fáscia lata', soleus:'Sóleo', gastroc:'Gastrocnêmio'
  };
  const targets = {};
  function assign(moves, primary, supporting) {
    for(const key of moves.split(' ')) targets[key]=[primary.split(' '),supporting ? supporting.split(' ') : []];
  }
  assign('bench chest','pec front','tri');
  assign('pushup knees highPush','pec','tri front');
  assign('incline','upper front','tri');
  assign('fly pecDeck crossover','pec','front');
  assign('inclineFly','upper','front');
  assign('row','lats middle rear','biceps back');
  assign('seatedRow machineRow','lats middle','rear biceps');
  assign('singleRow','lats','middle rear biceps');
  assign('pull closePull pullup','lats','biceps middle');
  assign('chin','lats biceps','middle brach');
  assign('pullover','lats pec','tri');
  assign('straightPull','lats','tri rear');
  assign('overhead seatedPress','front side','tri traps');
  assign('raise','side','traps');
  assign('front','front','upper');
  assign('rearFly facePull','rear','middle');
  assign('shrug','traps','grip');
  assign('curl alternateCurl inclineCurl','biceps','brach fore');
  assign('hammer','brach biceps','fore');
  assign('triceps rope french skull kickback','tri','grip');
  assign('closeBench','tri','pec front');
  assign('deadlift','glute back','quad ham traps');
  assign('proneCurl legCurl','ham','gastroc');
  assign('adduct','inner','');
  assign('squat goblet','quad glute','inner back');
  assign('sumo','quad glute inner','back');
  assign('split bulgarian','quad glute','med inner');
  assign('hinge','ham glute back','inner');
  assign('legPress','quad glute','inner');
  assign('extension','quad','');
  assign('calf','gastroc','soleus');
  assign('bridge','glute','ham quad');
  assign('thrust','glute','inner quad');
  assign('abduct sideLeg','med','tfl');
  assign('gluteKick donkey','glute','ham');
  assign('crunch tableCrunch','abs','oblique');
  assign('legRaise','hip','abs oblique');
  assign('deadBug','core abs','hip oblique');
  assign('birdDog','back glute','core rear');
  assign('climber','hip abs','oblique front');
  assign('taps','core oblique','front tri');
  const aliases={quad:'coxa anterior',ham:'isquiotibiais femoral', side:'ombros',front:'ombros',
    rear:'ombros',traps:'trapézios',fore:'antebraço',med:'abdutores gluteos',glute:'gluteos',
    abs:'abdômen',core:'abdômen transverso',back:'lombar',gastroc:'panturrilha',upper:'peito',
    lats:'dorsais costas latíssimo',middle:'costas',inner:'interno da coxa'};
  const groups=e=>targets[e.move];
  function keywords(e) {
    return groups(e).flat().map(id=>names[id]+' '+(aliases[id]||'')).join(' ');
  }
  function panel(e) {
    const [main,extra]=groups(e);
    return '<div class="muscle-key">'+[main,extra].filter(ids=>ids.length).map((ids,i)=>
      '<div><strong>'+(i?(ids.length===1?'Auxiliar':'Auxiliares'):(ids.length===1?'Principal':'Principais'))+'</strong><span>'+ids.map(id=>names[id]).join(' · ')+'</span></div>').join('')+
      '</div><details class="body-map"><summary>Mapa muscular</summary><div>'+
      ['Frente','Costas'].map((label,i)=>'<figure><canvas data-view="'+i+'" width="300" height="470" aria-hidden="true"></canvas><figcaption>'+label+'</figcaption></figure>').join('')+
      '</div><p>O mapa é ilustrativo. A participação dos músculos varia com a execução. As cores não medem o esforço.</p></details>';
  }
  return {groups,keywords,panel};
})();
