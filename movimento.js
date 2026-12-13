// Coordenadas em centímetros. X aponta para a frente, Y para cima e Z para o lado.
const movement = (() => {
  const rad = Math.PI/180;
  const sin = angle => Math.sin(angle*rad);
  const cos = angle => Math.cos(angle*rad);
  const add = (p,x=0,y=0,z=0) => [p[0]+x,p[1]+y,p[2]+z];
  const mix = (a,b,t) => a.map((n,i)=>n+(b[i]-n)*t);
  const unit = v => { const length=Math.hypot(...v)||1; return v.map(n=>n/length); };
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const dot = (a,b) => a.reduce((sum,n,i)=>sum+n*b[i],0);
  const along = (p,v,d) => p.map((n,i)=>n+v[i]*d);
  // Interseção dos dois segmentos de um membro, orientada pelo plano da dobra.
  function joint(a,b,pole,length) {
    const axis=unit(sub(b,a));
    const normal=unit(along(pole,axis,-dot(pole,axis)));
    const height=Math.sqrt(Math.max(0,length*length-dot(sub(a,b),sub(a,b))/4));
    return along(mix(a,b,.5),normal,height);
  }
  const metal='#94a8ad', steel='#43565f', plate='#202f39', rubber='#253a40', grip='#c1e989';
  const frontal=['raise','overhead','seatedPress','pull','closePull','chin','pullup','abduct','adduct','sideLeg','shrug','pecDeck','crossover','sumo','facePull','alternateCurl'];
  const alternate=['alternateCurl','deadBug','birdDog','climber','taps'];
  const lying=['bench','closeBench','incline','fly','inclineFly','pullover','skull'];
  const prone=['pushup','highPush','knees','climber','taps'];
  const seated=['extension','legCurl','abduct','adduct','seatedPress','seatedRow','pull','closePull','machineRow','pecDeck','chest','inclineCurl'];
  const supine=['bridge','thrust','crunch','tableCrunch','deadBug','legRaise'];
  const cues={
    deadlift:'Estenda o quadril e os joelhos',adduct:'Aproxime as coxas',proneCurl:'Dobre os joelhos',
    bench:'Desça a barra ou os pesos',closeBench:'Desça a barra',incline:'Desça até o peito',fly:'Abra os braços',inclineFly:'Abra os braços',
    pullover:'Leve o peso para trás',skull:'Dobre os cotovelos',pushup:'Desça o peito',highPush:'Desça o peito',knees:'Desça o peito',
    squat:'Dobre os joelhos',goblet:'Desça com controle',sumo:'Desça entre os quadris',split:'Desça o joelho de trás',bulgarian:'Flexione a perna da frente',
    hinge:'Leve o quadril para trás',row:'Puxe para a cintura',singleRow:'Puxe para a cintura',machineRow:'Puxe as manoplas',seatedRow:'Puxe para as costelas',
    pull:'Puxe até o peito',closePull:'Puxe até o peito',straightPull:'Traga a barra às coxas',overhead:'Empurre para cima',seatedPress:'Empurre para cima',
    pecDeck:'Aproxime as mãos',crossover:'Aproxime as mãos',chest:'Empurre à frente',chin:'Eleve o corpo',pullup:'Eleve o corpo',
    raise:'Abra os braços',rearFly:'Abra os braços',front:'Eleve à frente',shrug:'Eleve os ombros',facePull:'Puxe a corda',
    curl:'Dobre os cotovelos',inclineCurl:'Dobre os cotovelos',hammer:'Dobre os cotovelos',alternateCurl:'Eleve um halter',
    triceps:'Estenda os cotovelos',rope:'Afaste as pontas',french:'Dobre os cotovelos',kickback:'Estenda os braços',
    extension:'Estenda as pernas',legCurl:'Dobre os joelhos',calf:'Eleve os calcanhares',legPress:'Empurre a plataforma',
    bridge:'Eleve o quadril',thrust:'Eleve o quadril',abduct:'Afaste os joelhos',sideLeg:'Afaste a perna',gluteKick:'Leve a perna para trás',
    donkey:'Eleve a coxa',crunch:'Eleve as escápulas',tableCrunch:'Eleve as escápulas',legRaise:'Eleve as pernas',deadBug:'Estenda braço e perna',
    birdDog:'Estenda braço e perna',climber:'Aproxime o joelho',taps:'Toque o ombro oposto'
  };
  function pose(exercise,t,side) {
    const {move:m,gear}=exercise;
    const scene=[];
    const segment=(a,b,r,color,end=r,layer=0)=>scene.push({a,b,r,end,color,layer});
    const ball=(a,r,color,layer=0)=>segment(a,a,r,color,r,layer);
    const cross=(p,w,r,color,layer=0)=>segment(add(p,0,0,-w),add(p,0,0,w),r,color,r,layer);
    const cableLine=(a,b)=>segment(a,b,1,gear===band?'#e4bd5e':metal);
    const stand=(x,h,z=0)=> {
      segment([x,3,z],[x,h,z],3.2,steel,3.2,-75);
      segment([x-14,2,z],[x+14,2,z],2.5,steel,2.5,-75);
    };
    function bench(a,b) {
      for(const p of [a,b]) segment([p[0],3,0],p,3,steel,3,-38);
      segment(a,b,6,rubber,6,-28);
      segment(add(a,0,4),add(b,0,4),1.2,metal,1.2,-27);
    }
    function weight(center,wide=false,neutral=false) {
      const width=wide?68:12;
      const end=sign=>neutral?add(center,sign*width):add(center,0,0,sign*width);
      segment(end(-1),end(1),wide?1.7:2,metal);
      for(const sign of [-1,1]) {
        const p=end(sign);
        const radius=wide?15:7.2;
        const axis=neutral?[sign,0,0]:[0,0,sign];
        const disc=(lo,hi,r,color)=>model3D.cylinder(scene,along(p,axis,lo),along(p,axis,hi),r,color);
        disc(-4,3,radius,plate);
        disc(-2,1,radius*1.015,steel);
        disc(3,3.6,radius*.8,steel);
        disc(3.6,4,radius*.64,plate);
        disc(4,5.5,radius*.32,metal);
        disc(5.5,6,radius*.2,rubber);
      }
    }
    let hip=[0,92,0], lean=0, neck=0, reach=52;
    let jointHip=9,ankleWidth=14;
    if(m==='deadlift'){
      hip=[-26*(1-t),54+38*t,0];lean=52*(1-t);
    } else if(m==='proneCurl') {
      lean=91;hip=[0,56,0];
      bench([-35,40,0],[61,40,0]);
    } else if(['squat','goblet','sumo'].includes(m)) {
      hip=[-25*t,91-40*t,0]; lean=31*t;
      if(m==='sumo') {ankleWidth=34;hip[1]-=4;lean=19*t;}
    } else if(['split','bulgarian'].includes(m)) {
      hip=[-5+8*t,82-31*t,0];lean=9+9*t;
      if(m==='bulgarian') bench([-87,32,0],[-55,32,0]);
    } else if(['row','hinge','kickback','rearFly','singleRow'].includes(m)) {
      const tilt=m==='hinge'?t:1;
      hip=[-18*tilt,91-8*tilt,0];lean=(m==='singleRow'?77:58)*tilt;
      if(m==='singleRow') bench([-42,34,-13],[65,34,-13]);
    } else if(m==='calf') hip=[0,92+6*t,0];
    else if(lying.includes(m)) {
      const elevated=m==='incline'||m==='inclineFly';
      lean=elevated?-59:-90; hip=[0,51,0];
      bench([-8,36,0],[29,36,0]);
      segment([-7,36,0],[-7+sin(lean)*71,36+cos(lean)*71,0],6,rubber,6,-25);
    } else if(seated.includes(m)) {
      hip=[0,51,0];bench([-10,36,0],[30,36,0]);
      lean=m==='inclineCurl'?-26:m==='seatedRow'?0:m==='pull'||m==='closePull'?-10:-4;
      if(['chest','pecDeck','seatedPress','inclineCurl','extension','legCurl','abduct','adduct'].includes(m))
        segment([-12,39,0],[-12+sin(lean)*66,39+cos(lean)*66,0],6,rubber,6,-30);
      if(m==='machineRow') segment([12,67,0],[12,98,0],5,rubber);
      if(m==='pull'||m==='closePull') cross([28,66,0],25,5,rubber);
    } else if(m==='pullup'||m==='chin') {
      hip=[-6,72+45*t,0];lean=-6;
      cross([0,184,0],66,2.5,metal);
      for(const z of [-66,66]) stand(0,184,z);
    } else if(m==='legPress') {
      hip=[0,32,0];lean=-45;
      segment([-60,63,0],[-8,16,0],6,rubber,6,-24);
      bench([-12,15,0],[18,15,0]);
      for(const z of [-24,24]){
        segment([21,8,z],[120,107,z],2.6,steel);
        segment([21,2,z],[119,2,z],2.1,steel);
        segment([114,2,z],[114,102,z],2.1,steel);
      }
    } else if(prone.includes(m)) {
      const height=m==='highPush'?39:0;
      const anchor=m==='knees'?[0,6,0]:[0,18,0];
      const length=m==='knees'?44:86;
      const angle=Math.asin((height+61-35*t-anchor[1])/(length+reach));
      lean=90-angle/rad;
      hip=add(anchor,length*Math.cos(angle),length*Math.sin(angle));
      if(height)bench([105,33,0],[151,33,0]);
    } else if(supine.includes(m)) {
      lean=-90;hip=[0,11,0];
      if(m==='bridge'||m==='thrust') {
        const high=m==='thrust';
        if(high)bench([-70,31,0],[-33,31,0]);
        const pivot=[-49,high?46:12,0];
        lean=high?-61-29*t:-90-22*t;
        neck=high?10*t:22*t;
        hip=add(pivot,-sin(lean)*reach,-cos(lean)*reach);
      }
      if(m==='crunch'||m==='tableCrunch'){lean+=28*t;neck=12*t;}
    } else if(m==='birdDog'||m==='donkey') {hip=[0,51,0];lean=80;}
    else if(m==='straightPull'||m==='gluteKick'||m==='crossover')lean=15;
    const shoulder=add(hip,sin(lean)*reach,cos(lean)*reach+(m==='shrug'?6*t:0));
    const up=[sin(lean),cos(lean),0], forward=[cos(lean),-sin(lean),0];
    const head=along(along(shoulder,[sin(lean+neck),cos(lean+neck),0],19),forward,2);
    const hands=[],limbs=[];
    for(const sign of [-1,1]) {
      const active=side===sign?t:0;
      const h=add(hip,0,0,sign*jointHip),s=add(shoulder,0,0,sign*18);
      let foot=[0,8,sign*ankleWidth],knee,toe;
      let hand=add(s,5,-62,sign*4),elbow, pole=[-1,0,sign*.15];
      if(m==='calf') {foot[1]+=6*t;toe=[15,8,foot[2]];}
      if(m==='sumo') knee=joint(h,foot,[1,0,sign],43);
      if(m==='proneCurl') {
        knee=add(h,-42,-4);
        const angle=5+97*t;
        foot=add(knee,-41*cos(angle),41*sin(angle));
        toe=add(foot,-12*sin(angle),-12*cos(angle));
        const roller=add(foot,6*sin(angle),6*cos(angle));
        segment(knee,roller,2.1,steel,2.1,-18);
        ball(roller,6,rubber);
      }
      if(m==='split'||m==='bulgarian') {
        if(sign===1)foot=[33,8,12];
        else {
          foot=m==='bulgarian'?[-64,43,-12]:[-51,16,-12];
          toe=add(foot,m==='bulgarian'?-14:9,-11);
        }
      }
      if(m==='singleRow'&&sign===-1) {
        knee=[-18,44,-12];foot=[-59,45,-12];toe=add(foot,-10,-4);
      }
      if(lying.includes(m)||seated.includes(m)) {
        knee=[40,50,sign*15];foot=[44,8,sign*16];
        if(m==='seatedRow') {foot=[78,16,sign*14];knee=joint(h,foot,[0,1,0],44);}
        if(m==='extension'||m==='legCurl') {
          const angle=m==='extension'?83*t:80-90*t;
          foot=add(knee,42*sin(angle),-42*cos(angle));
          toe=add(foot,15*cos(angle),15*sin(angle));
          const pad=add(foot,m==='extension'?5:-5,3);
          segment(knee,pad,2,metal);ball(pad,6,rubber);
        }
        if(m==='abduct'||m==='adduct') {
          const angle=6+38*(m==='abduct'?t:1-t);
          knee=add(h,42*cos(angle),0,sign*42*sin(angle));foot=add(knee,2,-42);
          const outer=sign*(m==='abduct'?9:-9);
          segment(add(knee,0,4,outer),add(knee,0,-10,outer),4,steel);
        }
      }
      if(m==='legPress') {
        foot=[44+22*t,63+22*t,sign*14];knee=joint(h,foot,[-1,1,0],43);
        toe=add(foot,-8,13);
        const rail=[foot[0]+16,foot[1]-16,sign*24];
        segment(add(foot,5,5),rail,3.1,steel);
        segment(add(rail,-6,-6),add(rail,6,6),4,rubber);
        if(sign===1){
          const base=add(foot,5,5,-14);
          model3D.platform(scene,base,steel);
        }
      }
      if(m==='chin'||m==='pullup') {knee=add(h,8,-41);foot=add(knee,-28,-31);toe=add(foot,-2,-15);}
      if(prone.includes(m)) {
        foot=[0,18,sign*(m==='taps'?24:13)];toe=add(foot,5,-10);
        knee=mix(foot,h,.5);
        if(m==='knees') {knee=[0,6,sign*11];foot=add(knee,-38,18);toe=add(foot,-12,-5);}
        if(m==='climber'&&active) {
          knee=add(h,-39+75*active,-15-11*active);
          foot=add(knee,-40,Math.max(-9,8-knee[1]));toe=add(foot,5,-5);
        }
      }
      if(supine.includes(m)) {
        foot=[63,8,sign*12];knee=joint(h,foot,[0,1,0],43);
        if(m==='tableCrunch'||m==='deadBug'){
          const angle=m==='deadBug'&&side!==sign?t:0;
          knee=add(h,42*sin(72*angle),42*cos(72*angle));
          foot=add(knee,42*cos(9*angle),42*sin(9*angle));toe=add(foot,9,6);
        }
        if(m==='legRaise') {
          foot=add(h,84*cos(12+69*t),84*sin(12+69*t));
          knee=add(mix(h,foot,.5),0,3);toe=add(foot,7,9);
        }
      }
      if(m==='birdDog'||m==='donkey') {
        const extension=m==='donkey'?(sign===1?t:0):(sign===side?0:t);
        knee=add(h,-44*sin(90*extension),-44*cos(90*extension));
        const rise=m==='donkey'?extension*81:0;
        foot=add(knee,-42*cos(rise),42*sin(rise)+2);toe=add(foot,-11,-3);
      }
      if(m==='gluteKick'||m==='sideLeg') {
        if(sign===1) {
          foot=add(h,m==='gluteKick'?-84*sin(32*t):0,-84*cos(32*t),m==='sideLeg'?84*sin(32*t):4);
          cableLine(m==='gluteKick'?[85,9,0]:[0,9,-82],foot);
        }
        if(sign===-1)stand(m==='gluteKick'?85:0,135,m==='gluteKick'?0:-82);
      }
      knee??=joint(h,foot,[1,0,0],43);
      toe??=add(foot,14,0,sign*2);
      if(lying.includes(m)) {
        if(m==='fly'||m==='inclineFly') {
          const a=9+76*t;
          hand=add(s,0,60*cos(a),sign*(60*sin(a)-10));
          elbow=add(mix(s,hand,.5),0,-6,sign*6);
        } else if(m==='pullover') {
          hand=add(shoulder,-59*sin(88*t),59*cos(88*t),sign*5);
          elbow=add(mix(s,hand,.5),0,-4,sign*11);
        } else if(m==='skull') {
          elbow=add(s,-8,30);hand=add(elbow,-30*sin(105*t),30*cos(105*t));
        } else {
          const gap=m==='closeBench'?18:gear===barbell?35:16+18*t;
          const close=m==='closeBench';
          hand=add(shoulder,3+(close?22:11)*t,61-43*t,sign*(gap+(close?1:0)));
          elbow=joint(s,hand,[close?1:.6,-1,sign*(close?.1:1)],31.6);
        }
      } else if(prone.includes(m)) {
        const height=m==='highPush'?44:5;
        hand=[m==='knees'?81:m==='highPush'?100:128,height,sign*23];
        pole=[-1,0,sign*.48];
        if(m==='taps') hand=mix(hand,add(shoulder,2,3,-sign*17),active);
      } else if(m==='row'||m==='singleRow') {
        hand=add(s,-27*t,-61+33*t,sign*4);
        if(m==='singleRow'&&sign===-1)hand=[49,43,-14];
      } else if(m==='deadlift'){
        hand=[12,shoulder[1]-61,sign*24];
      } else if(m==='proneCurl'){
        elbow=add(s,10,-27);hand=add(elbow,26,9);
      } else if(m==='hinge') {
        hand=add(s,12-21*t,-61,sign*4);
      } else if(m==='kickback') {
        elbow=along(s,up,-31);hand=add(elbow,-30*sin(58*t),-30*cos(58*t));
      } else if(m==='pull'||m==='closePull') {
        hand=add(shoulder,16+6*t,58-60*t,sign*(m==='pull'?36:8));
        pole=[-.5,-1,sign*.9];
      } else if(m==='pullup'||m==='chin') {
        hand=[0,184,sign*(m==='chin'?17:34)];pole=[-.6,-1,sign];
      } else if(m==='seatedRow'||m==='machineRow') {
        hand=add(shoulder,59-39*t,-12-4*t,sign*(m==='machineRow'?21:9));pole=[-1,-1,sign*.4];
        if(m==='machineRow')segment(hand,[66,34,sign*22],2.6,metal,2.6,-12);
      } else if(m==='overhead'||m==='seatedPress') {
        hand=add(shoulder,16-11*t,3+57*t,sign*(gear===barbell?27:38-16*t));pole=[.2,-1,sign];
        if(gear===machine)segment([-20,132,sign*44],hand,2.6,metal);
      } else if(m==='front'||m==='straightPull') {
        const angle=m==='front'?12+78*t:106-87*t;
        hand=add(s,61*sin(angle),-61*cos(angle));
      } else if(m==='raise'||m==='rearFly') {
        const angle=9+77*t;
        hand=add(s,5,-60*cos(angle),sign*60*sin(angle));
        elbow=add(mix(s,hand,.5),-5,4*t);
      } else if(m==='pecDeck'||m==='crossover') {
        const angle=82-70*t;
        hand=add(shoulder,60*cos(angle),-4,sign*65*sin(angle));
        elbow=add(mix(s,hand,.5),-3,-5,sign*8);
        if(m==='pecDeck') {
          segment(hand,add(hand,0,39),2.5,steel);segment(add(hand,0,39),[-10,142,0],2,steel);
        } else cableLine(hand,[-38,135,sign*92]);
      } else if(m==='chest') {
        hand=add(shoulder,20+41*t,-4,sign*30);pole=[-1,-.45,sign*.9];
        segment(hand,[-18,142,sign*40],2.5,steel,2.5,-16);
      } else if(m==='facePull') {
        hand=add(shoulder,57-50*t,16,sign*(10+19*t));pole=[-.5,0,sign];
      } else if(['curl','hammer','alternateCurl','inclineCurl','triceps','rope'].includes(m)) {
        const push=m==='triceps'||m==='rope';
        const progress=m==='alternateCurl'?active:t;
        const angle=push?95-80*t:9+126*progress;
        elbow=add(s,2,-31,sign*2);hand=add(elbow,31*sin(angle),-31*cos(angle));
        if(push) hand[2]=sign*(m==='rope'?9+15*t:16);
      } else if(m==='french') {
        elbow=add(s,-5,30);hand=add(shoulder,-6-30*sin(119*t),30+30*cos(119*t),sign*4);
      } else if(m==='squat'&&gear===barbell) {
        hand=add(shoulder,-8,4,sign*34);pole=[-1,-1,sign*.3];
      } else if(m==='goblet') {
        hand=add(shoulder,20,-6,sign*6);pole=[0,-1,sign*.3];
      } else if(m==='sumo')hand=add(shoulder,12,-59,sign*6);
      else if(m==='squat'&&gear===bodyweight)hand=add(shoulder,59,-5,sign*14);
      else if(['squat','split','bulgarian'].includes(m))hand=add(s,4,-61,sign*9);
      else if(['extension','legCurl','abduct','adduct','legPress'].includes(m))hand=add(h,9,0,sign*10);
      else if(m==='gluteKick')hand=[85,115,sign*8];
      else if(m==='sideLeg')hand=sign===-1?[0,125,-77]:add(h,8,5,sign*5);
      else if(m==='bridge'||m==='thrust')hand=gear===bodyweight?(m==='bridge'?add(shoulder,61,5-shoulder[1],sign*23):add(hip,4,10,sign*15)):add(hip,1,12,sign*15);
      else if(m==='crunch'||m==='tableCrunch')hand=add(shoulder,55,13,sign*14);
      else if(m==='legRaise')hand=add(hip,8,-5,sign*21);
      else if(m==='deadBug')hand=add(s,-61*sin(85*active),61*cos(85*active));
      else if(m==='birdDog'||m==='donkey'){
        const angle=m==='birdDog'?90*active:0;
        hand=add(s,56*sin(angle),-55*cos(angle));
        elbow=mix(s,hand,.5);
      }
      elbow??=joint(s,hand,pole,31.6);
      hands.push(hand);
      limbs.push({sign,h,s,knee,foot,toe,elbow,hand});
      if(gear===dumbbells&&!['bridge','pullover','french'].includes(m)&&(m!=='singleRow'||sign===1))
        weight(hand,false,['hammer','row','singleRow','split','bulgarian','shrug','squat','calf','kickback'].includes(m));
      if(gear===band)cableLine(hand,m==='seatedRow'?[92,83,0]:foot);
      if(gear===machine&&['seatedPress','chest','machineRow','pecDeck'].includes(m))cross(hand,6,2.1,plate);
    }
    const center=mix(hands[0],hands[1],.5);
    if(gear===barbell)weight(center,true);
    if(gear===dumbbells&&['bridge','pullover','french'].includes(m))weight(center);
    if(gear===kettle){
      const base=add(center,0,-11);
      for(const hand of hands)segment(hand,base,2.5,metal);
      ball(base,10,steel);ball(add(base,3,2,6),4,grip);
    }
    if(gear===cable&&!['gluteKick','sideLeg','crossover'].includes(m)) {
      const anchors={pull:[13,183,0],closePull:[13,183,0],seatedRow:[106,80,0],curl:[65,6,0],
        triceps:[69,185,0],rope:[69,185,0],straightPull:[98,196,0],facePull:[106,164,0]};
      const anchor=anchors[m], rope=m==='facePull'||m==='rope';
      const end=rope?mix(center,anchor,.25):center;
      if(rope) for(const hand of hands)segment(hand,end,1.6,steel);
      else cross(center,Math.abs(hands[0][2])+6,1.7,steel);
      cableLine(end,anchor);
      ball(anchor,3,metal);
      if(m==='pull'||m==='closePull') {
        stand(50,183);segment([50,183,0],anchor,2,steel,2,-50);
      } else stand(anchor[0]+4,Math.max(30,anchor[1]));
    }
    model3D.body(scene,exercise,hip,shoulder,head,up,forward,limbs);
    return scene;
  }

  function project(scene,azimuth) {
    const projectPoint=([x,y,z])=>{
      const depth=z*cos(azimuth)+x*sin(azimuth);
      return [x*cos(azimuth)-z*sin(azimuth),-y*.9934+depth*.115,depth];
    };
    return scene.map(shape=>({a:projectPoint(shape.a),b:projectPoint(shape.b),r:shape.r}));
  }
  function sampleMotion(exercise) {
    const poses=[0,.25,.5,.75,1].map(t=>pose(exercise,t,1));
    if(alternate.includes(exercise.move))poses.push(pose(exercise,.5,-1),pose(exercise,1,-1));
    return poses;
  }
  function renderer(canvas,exercise,angle,bounds=sampleMotion(exercise)) {
    const ctx=canvas.getContext('2d');
    const width=canvas.width,height=canvas.height;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const scene of bounds){
      for(const shape of project(scene,angle)) {
        for(const [x,y] of [shape.a,shape.b]) {
          const pad=shape.r+1;
          left=Math.min(left,x-pad);right=Math.max(right,x+pad);
          top=Math.min(top,y-pad);bottom=Math.max(bottom,y+pad);
        }
      }
    }
    const scale=Math.min(width*.9/(right-left),height*.93/(bottom-top));
    const xCenter=(left+right)/2;
    const cy=(top+bottom)/2;
    const render=model3D.surface(canvas,angle,scale,xCenter,cy);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#122d3677');shadow.addColorStop(1,'#122d3600');
    return (t,side)=>{
      render(pose(exercise,t,side));
      ctx.save();ctx.globalCompositeOperation='destination-over';
      ctx.translate(width/2,height/2-scale*(cy+1.5));
      ctx.scale(scale*(right-left)*.62,scale*14);
      ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
    };
  }
  function initialAngle(exercise) {
    const m=exercise.move;
    if(lying.includes(m))return -28;
    if(m==='calf'||m==='legCurl'||m==='triceps'||m==='rope'||m==='french') return -42;
    if(m==='adduct'||m==='abduct')return 54;
    if(m==='thrust'||m==='bridge')return -18;
    if(['row','singleRow','machineRow','seatedRow','straightPull','hinge','kickback','gluteKick','donkey','birdDog','proneCurl'].includes(m))return -32;
    if(['rearFly','pull','closePull','chin','pullup','shrug','facePull'].includes(m))return -63;
    if(['curl','alternateCurl','hammer','front','extension','squat','split','legPress','deadlift'].includes(m))return 37;
    return frontal.includes(m)?63:23;
  }
  function still(canvas,exercise) {
    renderer(canvas,exercise,initialAngle(exercise))(.83,1);
  }
  function player(root,exercise,preferences={}) {
    const canvas=root.querySelector('canvas');
    if(![...lying,...prone,...supine,'proneCurl','birdDog','donkey','legPress','singleRow'].includes(exercise.move)){
      canvas.width=760;canvas.height=630;
    }
    const map=root.querySelector('.body-map');
    map.open=preferences.mapOpen??!!root.closest('dialog');
    let mapped=false;
    map.ontoggle=()=>{
      preferences.mapOpen=map.open;
      if(map.open&&!mapped){model3D.maps(root,exercise);mapped=true;}
    };
    const scrub=root.querySelector('input');
    const pause=root.querySelector('[data-control="pause"]');
    const speed=root.querySelector('[data-control="speed"]');
    const angleButton=root.querySelector('[data-control="angle"]');
    const phase=root.querySelector('.movement-phase');
    const displayWidth=canvas.clientWidth;
    if(displayWidth>0&&displayWidth<410){
      const width=Math.round(displayWidth*1.85);
      canvas.height=Math.round(canvas.height*width/canvas.width);
      canvas.width=width;
    }
    let angle=preferences.angle??initialAngle(exercise);
    const bounds=sampleMotion(exercise);
    let draw=renderer(canvas,exercise,angle,bounds);
    let paused=preferences.paused??matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame,lastTime,progress=preferences.progress??0,rate=preferences.rate??1;
    const both=alternate.includes(exercise.move);
    function paint() {
      const rep=progress*(both?2:1);
      const cycle=rep%1;
      // Pequena pausa nas extremidades sem saltos ao trocar de lado.
      const ramp=Math.min(1,Math.max(0,(Math.min(cycle,1-cycle)-.018)/.455));
      const t=(1-Math.cos(Math.PI*ramp))/2;
      preferences.progress=progress;
      draw(t,rep>=1?-1:1);
      const label=cycle<.045||cycle>.965?'Posição inicial':cycle<.52?cues[exercise.move]:'Retorne com controle';
      if(phase.textContent!==label)phase.textContent=label;
      scrub.value=Math.round(progress*1000);
    }
    function tick(time) {
      if(!root.isConnected || paused)return;
      if(time-lastTime>=32) {
        progress=(progress+Math.min(time-lastTime,100)*rate/(both?6800:3800))%1;
        lastTime=time;paint();
      }
      frame=requestAnimationFrame(tick);
    }
    function play(value) {
      cancelAnimationFrame(frame);
      paused=!value;
      preferences.paused=paused;
      const label=paused?'Reproduzir animação':'Pausar animação';
      pause.setAttribute('aria-label',label);pause.title=label;
      pause.innerHTML=icon(paused?'play':'pause');
      if(!paused) {lastTime=performance.now();frame=requestAnimationFrame(tick);}
    }
    pause.onclick=()=>play(paused);
    scrub.oninput=()=>{play(false);progress=Number(scrub.value)/1000;paint();};
    function showSettings() {
      speed.textContent=rate===1?'1×':'0,5×';
      speed.setAttribute('aria-pressed',String(rate===.5));
      angleButton.title='Girar câmera';
      angleButton.setAttribute('aria-label','Girar câmera, ângulo atual de '+angle+' graus');
    }
    speed.onclick=()=>{
      rate=rate===1 ? .5 : 1;
      preferences.rate=rate;
      showSettings();
    };
    // Arraste horizontal para inspecionar a pose sem interferir na rolagem vertical.
    let drag=null,rotationFrame;
    function rotate(degrees) {
      root.querySelector('.rotate-note').hidden=true;
      angle=Math.round(((degrees+180)%360+360)%360-180);
      draw=renderer(canvas,exercise,angle,bounds);paint();
      preferences.angle=angle;
      showSettings();
    }
    canvas.onpointerdown=event=>{
      if(!event.isPrimary||event.button!==0)return;
      drag={x:event.clientX,angle};
      canvas.setPointerCapture(event.pointerId);
    };
    canvas.onpointermove=event=>{
      if(!drag||!event.isPrimary)return;
      const next=drag.angle+180*(event.clientX-drag.x)/canvas.clientWidth;
      cancelAnimationFrame(rotationFrame);
      rotationFrame=requestAnimationFrame(()=>rotate(next));
    };
    canvas.onlostpointercapture=event=>{if(event.isPrimary)drag=null;};
    angleButton.onclick=()=>{
      const views=[initialAngle(exercise),0,76,-74,-18];
      rotate(views[(views.indexOf(angle)+1)%views.length]);
    };
    showSettings();paint();play(!paused);
    return ()=>{cancelAnimationFrame(frame);cancelAnimationFrame(rotationFrame);};
  }
  return {player,still};
})();
