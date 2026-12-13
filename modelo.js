// Superfícies 3D por seções elípticas. O mesmo renderizador atende prévias,
// mapas e animação sem depender de WebGL ou transferir modelos pela rede.
const model3D = (() => {
  const sub=(a,b)=>a.map((n,i)=>n-b[i]);
  const along=(p,v,d)=>p.map((n,i)=>n+v[i]*d);
  const mix=(a,b,t)=>along(a,sub(b,a),t);
  const unit=v=>{const n=Math.hypot(...v)||1;return v.map(c=>c/n)};
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const normal=(axis,dir)=>unit(cross(cross(axis,dir),axis));
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const oval=[[0,.015],[.04,.39],[.14,.695],[.3,.917],[.5,1],[.7,.917],[.86,.695],[.96,.39],[1,.015]];
  const disk=[[0,.001],[0,.93],[.12,1],[.88,1],[1,.93],[1,.001]];
  function solid(scene,a,b,r,d,color,axis,profile=oval) {
    scene.push({a,b,r:Math.max(r,d),w:r,d,color,axis,profile});
  }
  function platform(scene,center,color) {
    const axis=unit([-1,1,0]);
    solid(scene,along(center,axis,-28),along(center,axis,28),24,2.6,color,Z,disk);
  }
  function cylinder(scene,a,b,r,color) {
    solid(scene,a,b,r,r,color,null,disk);
  }
  const segments=12,ring=[];
  for(let i=0;i<segments;i++) ring.push([Math.cos(i*Math.PI*2/segments),Math.sin(i*Math.PI*2/segments)]);
  const colors=new Map();
  function surface(canvas,angle,scale,cx,cy,flat=false) {
    const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');
    const image=ctx.createImageData(w,h),data=image.data;
    const depth=new Float32Array(w*h);
    const a=angle*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
    const tilt=flat?0:.115,level=Math.sqrt(1-tilt*tilt);
    const project=([x,y,z])=>[x*co-z*si,-level*y+tilt*(z*co+x*si),level*(z*co+x*si)+tilt*y];
    const verts=new Float32Array(segments*4*24);
    let red,green,blue;
    // Interpolação baricêntrica com profundidade por pixel para impedir
    // que braços, anilhas e tronco se sobreponham fora de ordem.
    function tri(i,j,k) {
      const ax=verts[i],ay=verts[i+1],az=verts[i+2],al=verts[i+3];
      const bx=verts[j]-ax,by=verts[j+1]-ay,bz=verts[j+2]-az,bl=verts[j+3]-al;
      const dx=verts[k]-ax,dy=verts[k+1]-ay,dz=verts[k+2]-az,dl=verts[k+3]-al;
      const det=bx*dy-by*dx;
      if(det>=-.00001)return;
      const x0=Math.max(0,Math.ceil(ax+Math.min(0,bx,dx))),x1=Math.min(w-1,Math.floor(ax+Math.max(0,bx,dx)));
      const y0=Math.max(0,Math.ceil(ay+Math.min(0,by,dy))),y1=Math.min(h-1,Math.floor(ay+Math.max(0,by,dy)));
      const du=dy/det,dv=-by/det;
      for(let y=y0;y<=y1;y++){
        let u=(x0-ax)*du-(y-ay)*dx/det,v=(x0-ax)*dv+(y-ay)*bx/det;
        let p=y*w+x0;
        for(let x=x0;x<=x1;x++,u+=du,v+=dv,p++){
          if(u<-.0001||v<-.0001||u+v>1.0001)continue;
          const z=az+u*bz+v*dz;
          if(z<=depth[p])continue;
          depth[p]=z;
          const light=al+u*bl+v*dl;
          const offset=p*4,shine=Math.max(0,light-1.08)*115;
          data[offset]=red*light+shine;data[offset+1]=green*light+shine;
          data[offset+2]=blue*light+shine;data[offset+3]=255;
        }
      }
    }
    function render(shape) {
      let {a,b,r,w:width=r,d=r,color,axis,profile}=shape;
      if(!profile){
        if(a===b||Math.hypot(...sub(a,b))<.01) {
          b=along(a,Y,r);a=along(a,Y,-r);profile=oval;
        }else{
          const dir=unit(sub(b,a));
          a=along(a,dir,-r*.35);b=along(b,dir,r*.35);profile=disk;
          if(r===6 && color==='#253a40') {axis=Z;width=15}
        }
      }
      if(!colors.has(color)) colors.set(color,[1,3,5].map(n=>parseInt(color.slice(n,n+2),16)));
      [red,green,blue]=colors.get(color);
      const dir=sub(b,a),length=Math.hypot(...dir);
      if(length<.001)return;
      const u=unit(dir);
      if(!axis||Math.hypot(...cross(u,axis))<.01)axis=Math.abs(u[2])>.95?X:Z;
      const across=normal(u,axis),out=cross(u,across);
      const [ax,ay,az]=project(a),[ux,uy,uz]=project(u),
        [rx,ry,rz]=project(across),[fx,fy,fz]=project(out);
      let pos=0;
      for(let j=0;j<profile.length;j++){
        const [t,s,f=s,shift=0]=profile[j];
        const prev=profile[Math.max(0,j-1)],next=profile[Math.min(j+1,profile.length-1)];
        const step=Math.max(.001,length*(next[0]-prev[0]));
        const dw=(next[1]-prev[1])*width/step;
        const dd=((next[2]??next[1])-(prev[2]??prev[1]))*d/step;
        for(let i=0;i<segments;i++){
          const [c,q]=ring[i],x=c*s*width,y=(q*f+shift)*d,l=t*length;
          verts[pos++]=w/2+scale*(ax+ux*l+rx*x+fx*y-cx);
          verts[pos++]=h/2+scale*(ay+uy*l+ry*x+fy*y-cy);
          verts[pos++]=az+uz*l+rz*x+fz*y;
          const nx=c/(s*width),ny=q/(f*d),nl=-nx*c*dw-ny*q*dd;
          const inv=1/Math.sqrt(nx*nx+ny*ny+nl*nl);
          const sx=(nx*rx+ny*fx+nl*ux)*inv,sy=(nx*ry+ny*fy+nl*uy)*inv,sz=(nx*rz+ny*fz+nl*uz)*inv;
          const diffuse=Math.max(0,-.42*sx-.69*sy+.57*sz);
          const spec=Math.max(0,-.24*sx-.38*sy+.893*sz);
          const rim=Math.max(0,1-Math.abs(sz));
          verts[pos++]=.49+.59*diffuse+.18*spec**12+.21*rim**3;
        }
      }
      const stride=segments*4;
      for(let j=0;j<pos-stride;j+=stride){
        for(let i=0;i<stride;i+=4){
          const k=j+i,n=j+(i+4)%stride;
          tri(k,n,k+stride);tri(n,n+stride,k+stride);
        }
      }
    }
    return scene=>{
      depth.fill(-1e4);data.fill(0);
      for(const part of scene)render(part);
      // Oclusão de contato nas dobras e articulações.
      const distance=Math.max(1,Math.round(scale*1.6));
      const samples=[1,-1,w,-w,distance,-distance,w*distance,-w*distance];
      for(let i=0;i<depth.length;i++){
        const z=depth[i];if(z===-1e4)continue;
        let dark=0;
        for(let j=0;j<8;j++){
          const diff=depth[i+samples[j]]-z;
          if(diff>1&&diff<16)dark+=(16-diff)*.0039;
        }
        const p=i*4;
        data[p]*=1-dark;data[p+1]*=1-dark;data[p+2]*=1-dark;
      }
      ctx.putImageData(image,0,0);
    };
  }
  const skin='#abbabf', tendon='#9fafb5', cloth='#334556',trim='#638089',sole='#243846';
  const hot='#ff5344',warm='#ffb328';
  const torso=[[0,.05],[.04,.72,.65],[.14,.89,.88],[.25,.8,.82],[.37,.73,.8],[.48,.77,.85],
    [.63,.9,.98],[.76,1,1],[.88,.99,.94],[.94,.86,.72],[1,.08,.1]];
  const skull=[[0,.22,.33,.42],[.06,.48,.59,.27],[.21,.74,.81,.1],[.37,.88,.94,.04],
    [.54,.98,.99],[.67,.99,.99],[.79,.91,.92],[.9,.72,.74],[.97,.43,.46],[1,.01]];
  const limb=[[0,.02],[.04,.62],[.13,.94],[.25,1],[.43,.93],[.62,.81],[.81,.66],[.91,.62],[.97,.46],[1,.02]];
  const reversedLimb=limb.slice().reverse().map(([t,r])=>[1-t,r]);
  const muscle=[[0,.01],[.1,.56],[.24,.84],[.41,1],[.55,.96],[.71,.79],[.85,.56],[.95,.29],[1,.01]];
  function body(scene,exercise,hip,shoulder,head,up,front,limbs) {
    const [major,minor]=anatomy.groups(exercise);
    const color=(area,base=skin)=>major.includes(area)?hot:minor.includes(area)?warm:base;
    const shape=(a,b,r,d,tone,axis=Z,profile=oval)=>solid(scene,a,b,r,d,tone,axis,profile);
    const pos=(height,depth=0,side=0)=>along(along(along(hip,up,height),front,depth),Z,side);
    const length=Math.hypot(...sub(shoulder,hip));
    const chest=(y,x=0,z=0)=>pos(y*length/52,x,z);
    shape(pos(-9),chest(57),17.1,10.7,tendon,Z,torso);
    shape(chest(44),head,5.7,6.2,tendon,Z,limb);
    const headUp=unit(sub(head,along(shoulder,front,2))),face=cross(headUp,Z);
    const hp=(y,x=0,z=0)=>along(along(along(head,headUp,y),face,x),Z,z);
    shape(hp(-10.7),hp(12),8.15,9.35,skin,Z,skull);
    shape(hp(1,8.6),hp(-4,10),1.48,1.65,skin);
    shape(hp(-6.3,8.6,-2.3),hp(-6.3,8.6,2.3),.34,.42,trim,face);
    shape(pos(-11),pos(10),15.6,10.8,cloth,Z,[[0,.34],[.22,.92],[.6,1],[.95,.88],[1,.01]]);
    shape(pos(7),pos(10),14.3,10.4,sole,Z,disk);
    for(const {sign,h,s,knee,foot,toe,hand,elbow} of limbs){
      const lateral=Z.map(v=>v*sign);
      const p=(y,x,z)=>chest(y,x,z*sign);
      shape(hp(-4,0,sign*7.85),hp(1.6,-.3,sign*7.9),1.1,1.8,tendon);
      shape(hp(-1,9.04,sign*.85),hp(-.6,7.9,sign*5),.63,.8,trim,face);
      shape(hp(-6,-1,sign*5),p(50,4,2),1.4,1.4,skin);
      shape(p(52,-1,5),p(49,0,21),5.6,5.4,skin,up);
      // Fibras peitorais, parede abdominal e cintura escapular.
      shape(p(42,9,0),p(47,6.2,18),7.65,3.65,color('pec'),up,muscle);
      shape(p(47,9.8,0),p(50,6.4,18),3.75,3.65,color('upper',color('pec')),up);
      shape(p(12,6,9),p(36,6,12),3.9,2.35,color('oblique',color('core',tendon)));
      for(const [y,x,r] of [[35,9.6,3.9],[28,9,3.85],[21,8.4,3.7],[14,8.6,3.55]]){
        shape(p(y+4.4,x,r),p(y-4.15,x,r),r,2.45,color('abs',color('core')));
      }
      shape(p(15,-7,6),p(48,-6,13),6.55,4.1,color('lats'),Z,reversedLimb);
      shape(p(9,-8,3),p(38,-9,3),2.85,1.95,color('back',tendon));
      shape(p(49,-8,8),p(28,-10,1),6,2.5,color('middle',color('traps')),Z,muscle);
      shape(p(61,-3,2),p(49,-4,20),4.2,3.75,color('traps'),up,muscle);
      shape(p(48,-7,10),p(40,-8,13),4.7,2.6,color('middle',tendon));
      // Coxas e pernas. Orientação guiada pela flexão do joelho.
      const thigh=unit(sub(knee,h)),shin=unit(sub(foot,knee));
      let ahead=normal(thigh,front);
      const bend=normal(thigh,shin).map(n=>-n);
      if(Math.hypot(...cross(thigh,shin))>.17 && bend.reduce((sum,k,i)=>sum+k*front[i],0)>0)
        ahead=unit(along(ahead,bend,1.5));
      const outside=unit(cross(thigh,ahead)).map(n=>sign*n);
      const leg=(t,x,z)=>along(along(mix(h,knee,t),ahead,x),outside,z);
      shape(leg(-.21,0,0),leg(1.14,0,0),8.7,9.65,tendon,outside,limb);
      shape(leg(-.16,0,0),leg(.235,0,0),9.25,10.2,cloth,outside,[[0,.5],[.3,1],[.85,1],[.99,.98],[1,.1]]);
      shape(leg(.07,6,-1),leg(.94,4,0),4.55,4.75,color('quad'),outside,muscle);
      shape(leg(.1,3,5.5),leg(.91,2,3.2),4.45,5.95,color('quad',tendon),outside,muscle);
      shape(leg(.37,3,-3),leg(.99,3,-3),3.85,4.55,color('quad'),outside);
      shape(leg(.04,2,-6),leg(.79,-1,-4.5),5.2,7.25,color('inner',tendon),outside,muscle);
      shape(leg(.05,-5,2.8),leg(.97,-3,2),6.45,5.45,color('ham'),outside,muscle);
      shape(leg(.12,-5,-3),leg(.95,-3,-3),4,4.75,color('ham',tendon),outside,muscle);
      shape(p(11,8,11),leg(.41,8,-2),3.28,3.3,color('hip',cloth),outside,muscle);
      shape(p(9,3,13),leg(.39,3,7),2.85,3.25,color('tfl',cloth),outside,muscle);
      shape(p(12,-6,10),leg(.18,-4,7),6,6.3,color('med',cloth));
      shape(p(10,-6,7),leg(.35,-6,1),9.5,8.45,color('glute',cloth));
      shape(p(7,-4,13),leg(.29,-5,4.5),5.85,6.9,color('glute',cloth));
      shape(leg(.88,4,0),leg(1.12,3.5,0),4.25,3,skin,outside);
      const toeDir=unit(sub(toe,foot)),tibia=normal(shin,toeDir);
      const lower=(t,x,z)=>along(along(mix(knee,foot,t),tibia,x),lateral,z);
      shape(lower(-.09,0,0),lower(1.09,0,0),5.34,5.82,tendon,lateral,limb);
      shape(lower(.06,0,0),lower(.91,-2,0),5.24,5.42,color('soleus',tendon),lateral,muscle);
      for(const z of [-2.4,2.4])shape(lower(.04,-3,z),lower(.71,-4,z*.65),3.55,4.3,color('gastroc'),lateral,muscle);
      shape(lower(.05,3,1),lower(.88,2,0),3.55,3.34,skin,lateral,muscle);
      shape(lower(.8,0,0),lower(1.02,0,0),4.15,4.3,cloth,lateral,disk);
      const shoeUp=unit(cross(lateral,toeDir)).map(n=>n*sign);
      const shoe=(x,y)=>along(along(foot,toeDir,x),shoeUp,y);
      shape(shoe(-6,-1),shoe(19,-1),5.2,5,sole,lateral,limb);
      shape(shoe(-6.5,-4.2),shoe(19,-4.2),5.5,1.75,'#e7eee6',lateral,[[0,.1],[.06,.91],[.7,1],[.93,.94],[1,.15]]);
      for(let i=3;i<11;i+=3) shape(along(shoe(i,2.35),lateral,-3.5),along(shoe(i,2.35),lateral,3.5),.56,.52,trim,toeDir);
      const humerus=unit(sub(elbow,s)),forearm=unit(sub(hand,elbow));
      const flex=normal(humerus,forearm);
      const facing=normal(humerus,front);
      const elbowAxis=Math.hypot(...cross(humerus,forearm))>.09?unit(along(flex,facing,.24)):facing;
      const arm=(t,x,z)=>along(along(mix(s,elbow,t),elbowAxis,x),lateral,z);
      const delt=(t,x,z)=>along(along(mix(s,elbow,t),front,x),lateral,z);
      const pump=1-humerus.reduce((sum,n,i)=>sum+n*forearm[i],0);
      shape(arm(-.18,0,0),arm(1.13,0,0),5.65,6.08,tendon,elbowAxis,limb);
      shape(arm(.12,3,0),arm(.96,1.9,0),3.8+pump*.63,4.68,color('biceps'),elbowAxis);
      shape(arm(.04,-3,0),arm(.96,-2,0),4.52,5.05,color('tri',tendon),elbowAxis,muscle);
      shape(arm(.35,1.3,3.65),arm(.98,.8,2.2),3.45,2.7,color('brach',tendon),elbowAxis);
      shape(delt(-.19,0,0),delt(.45,0,0),7.15,7.2,tendon);
      shape(delt(-.16,3,0),delt(.4,3,1),5.55,5.12,color('front'),front,muscle);
      shape(delt(-.16,-3,0),delt(.39,-3,1),5.28,5.1,color('rear'),front,muscle);
      shape(delt(-.19,0,2.6),delt(.49,0,3.3),6.15,5.72,color('side'),front,muscle);
      const fore=(t,z=0)=>along(mix(elbow,hand,t),lateral,z);
      const foreTone=color('grip',tendon);
      shape(fore(-.1),fore(1.04),5.1,5.2,foreTone,lateral,limb);
      shape(along(fore(-.02,1.8),front,2),along(fore(.78,1.6),front,1.5),3.96,4.24,color('fore',foreTone),lateral,muscle);
      shape(fore(.76),fore(.87),3.82,3.82,sole,lateral,disk);
      const supported=['pushup','highPush','knees','climber','donkey','birdDog','taps','singleRow'].includes(exercise.move);
      if(supported && (hand[1]<7||exercise.move==='highPush'||(exercise.move==='singleRow'&&sign===-1))){
        const palm=along(hand,Y,-2);
        shape(fore(.84),along(palm,X,4),4.65,3.05,skin,lateral);
        for(let i=-1.5;i<=1.5;i++){
          const start=along(palm,lateral,i*2.18);
          shape(start,along(start,X,13-Math.abs(i)),1.15,2.4,skin,lateral);
        }
        shape(along(palm,lateral,-2),along(along(palm,X,6),lateral,-6),1.5,2,skin,lateral);
        continue;
      }
      shape(fore(.84),fore(1.17),4.25,4.6,skin,lateral);
      for(let i=-1.5;i<=1.5;i++)shape(fore(.94,i*2),fore(1.15,i*2),1.25,4.48,skin,lateral);
      shape(along(fore(.89,-2),front,2),along(fore(1.09,-3),front,2.2),1.94,2.1,skin);
    }
  }
  function maps(root,exercise) {
    const scene=[];
    const limbs=[-1,1].map(sign=>({sign,h:[0,92,sign*9],s:[0,144,sign*18],
      knee:[1,50,sign*12],foot:[0,8,sign*15],toe:[13,8,sign*23],
      elbow:[1,114,sign*29],hand:[7,85,sign*41]}));
    body(scene,exercise,[0,92,0],[0,144,0],[2,163,0],Y,X,limbs);
    for(const canvas of root.querySelectorAll('[data-view]'))
      surface(canvas,canvas.dataset.view==='0'?90:-90,canvas.height/184,0,-88,true)(scene);
  }
  return {body,surface,maps,cylinder,platform};
})();
