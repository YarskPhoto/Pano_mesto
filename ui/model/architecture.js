// Место заземления, Дрокино. Приблизительная схема по съёмке.
import * as T from './three.module.js';

export function architecture(mode){
  const PI=Math.PI,group=new T.Group();
  const batches=new Map(),fixture=new T.Object3D();
  const brass=0xb18a4d;
  const shapes={block:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,24),
    pot:new T.CylinderGeometry(.5,.33,1,16),cone:new T.ConeGeometry(.5,1,12),bush:new T.DodecahedronGeometry(.5,0),
    ball:new T.SphereGeometry(.5,14,9),ring:new T.TorusGeometry(.45,.05,6,24)};
  // X runs along the facade. Positive Z faces the front door. The floor is at Y = 0.
  const transform=new T.Matrix4();
  function at(x,z,rot,fn){
    const was=transform.clone();
    transform.multiply(new T.Matrix4().makeTranslation(x,0,z)).multiply(new T.Matrix4().makeRotationY(rot));fn();transform.copy(was)
  }
  function part(type,x,y,z,w,h,d,c,rot=0,tilt=0,roll=0){
    fixture.position.set(x,y+h/2,z);fixture.rotation.set(tilt,rot,roll,'YXZ');fixture.scale.set(w,h,d);fixture.updateMatrix();
    if(!batches.has(type))batches.set(type,[]);
    batches.get(type).push([transform.clone().multiply(fixture.matrix),new T.Color(c)])
  }
  const box=(...a)=>part('block',...a),cyl=(...a)=>part('round',...a),ball=(...a)=>part('ball',...a);
  let seed=3379;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  // Reconstructed from the nine views. The veranda faces +Z, the kitchen faces -Z.
  const cream=0xf6f0e2,charcoal=0x323d45,clad=0x495159,steel=0x73797e,ash=0xb7afa2,
    stone=0xafa597,frame=0x33404a,white=0xf8f8ef,clear=0x8eabb7,oak=0xc9a37e,veneer=0x977257;
  const X=4.5,Z=-5.35,F=5.1,P=3.45,H=3.02,cut=1.08,R=1.13;
  function ground(){
    // The diorama edge indicates the extent of the illustration, not a land survey.
    box(0,-1.14,0,18,.38,21.8,0x89765a);
    box(0,-.766,0,18,.28,21.8,0xbbab86);
    box(0,-.49,0,18,.105,21.8,0x91a574);
    box(0,-.48,9.96,18,.108,1.88,0xbda991);
    box(0,-.46,7.53,4.41,.081,3.06,0xc0ad95);
    // Aggregate, paths and stepped concrete apron.
    for(let i=0;i<580;i++){
      const road=i<320,x=(rand()-.5)*(road?17.9:4.24),z=road?9.12+rand()*1.7:6.16+rand()*2.94;
      const sz=.018+rand()*.082;
      part('bush',x,-.38,z,sz,.012+rand()*.026,sz*.84,i%2?0xa38f79:0xd9c8b3,rand()*3)
    }
    box(0,-.39,-.06,9.55,.085,11.06,0xc3b9ab);
    box(-.12,-.39,5.75,10.05,.23,1.24,stone);
    box(-.12,-.17,5.75,10.05,.035,1.24,0xd3c9b9);
    box(.14,-.143,5.32,1.42,.155,.48,0xb7aba0);
    // Fences on both sides, a partially open sliding gate, and timber screen at the road.
    function picket(x,z,length,a){
      at(x,z,a,()=>{
        for(let u=-length/2;u<=length/2;u+=2.35)box(u,-.41,0,.082,1.55,.086,charcoal);
        for(let u=-length/2;u<=length/2;u+=.174)box(u,-.32,0,.118,1.45,.038,0x4d5656);
        for(let h of [-.08,.87])box(0,h,-.048,length,.062,.047,frame)
      })
    }
    for(let x of [-8.84,8.84])picket(x,-1,19.65,PI/2);
    picket(0,-10.65,17.74,0);
    const gate=(a,b,wood=false)=>{
      let z=8.84;
      if(wood){
        for(let i=a;i<b-.06;i+=.185)box(i+.09,-.36,z,.181,1.71,.075,i*37%3>1?0x907e68:0x807667)
      }else{
        for(let i=0;i<10;i++)box((a+b)/2,-.34+i*.169,z,b-a,.143,.078,i%2?0x515a61:clad);
        for(let x=a;x<b;x+=2.19)box(x,-.38,z-.03,.095,1.75,.11,charcoal)
      }
      for(let x of [a,b])box(x,-.39,z,.1,1.78,.114,charcoal)
    };
    gate(-8.88,-4.55,true);gate(-4.55,-1.14);gate(2.24,8.85);
    for(let i=0;i<620;i++){
      let x=-8.54+rand()*17.08,z=-10.3+rand()*18.87;
      if(Math.abs(x)<5.23&&z>-5.77&&z<6.45||z>6&&Math.abs(x)<2.33)continue;
      let s=.03+rand()*.13,c=[0x697f49,0x788f56,0xaab66f,0x667e46][i%4];
      for(let j=0;j<3;j++)part('cone',x+j*.029,-.393,z,s*.6,s*(1+j*.29),s*.67,c,0,rand()*.49,(rand()-.5)*.8);
      if(i%4===0)part('bush',x,-.385+s*1.14,z,.066,.059,.063,0xf6ca59)
    }
    for(let i=0;i<58;i++){
      const x=(i%2?1:-1)*(7.52+rand()*.88),z=-9.2+rand()*16.45,s=.22+rand()*.96;
      part('bush',x,-.42,z,s,s*.66,s*.85,i%3===0?0x71894d:0x95a263,rand()*PI)
    }
  }
  function wood(xa,za,xb,zb,deck=false){
    const sw=deck?.165:.235;
    const cols=deck?[0x85705e,0x776659,0x7f6a58]:[0xd7c6ae,0xe6d9c4,0xe2d1bd,0xdecfbb,0xd9cdb8];
    box((xa+xb)/2,-.048,(za+zb)/2,xb-xa,.049,zb-za,deck?0x483e35:0xbba78e);
    for(let a=xa;a<xb-.008;a+=sw){
      let step=Math.min(sw,xb-a),c=cols[Math.floor(rand()*cols.length)];
      for(let t=za;t<zb-.012;){
        let e=Math.min(zb,deck?zb:t+(t===za?.31+rand()*1.48:1.9));
        box(a+step/2,.001,(t+e)/2,step-.006,.012,e-t-.006,c);
        t=e
      }
    }
  }
  // The cutaway and the facade share all openings. A section replaces full-height
  // walls with their lower portion and a continuous cap at the cut line.
  function walls(upper){
    const base=upper?cut:0,top=upper?H:cut;
    function line(x1,z1,x2,z2,w,openings=[],outside=false){
      const len=Math.hypot(x2-x1,z2-z1);
      at(x1,z1,-Math.atan2(z2-z1,x2-x1),()=>{
        function fill(a,b,y=base,Y=top){
          y=Math.max(base,y);Y=Math.min(top,Y);
          if(b-a<.0001||Y-y<.0001)return;
          box((a+b)/2,y,0,b-a,Y-y,w,outside?cream:0xeee7db);
          if(!upper&&Y===cut)box((a+b)/2,Y-.006,0,b-a,.012,w-.002,outside?0xa39989:0xb7ae9d);
          if(!upper&&y===0)box((a+b)/2,.01,0,b-a,.066,w+.024,0xd2c7b9)
        }
        let edge=0;
        for(const [mid,W,kind='pass',sill=.76,high=2.24] of openings){
          let a=mid-W/2,b=mid+W/2,door=kind==='door',pass=kind==='pass',y0=door||pass?.01:sill;
          fill(edge,a);fill(a,b,base,y0);fill(a,b,high,top);edge=b;
          if(pass||y0>=top)continue;
          function band(x,y,z,d,h,l,c){
            let t=Math.max(base,y),e=Math.min(top,y+h);
            if(e>t)box(x,t,z,d,e-t,l,c)
          }
          if(door){
            band(mid,.013,0,W,high,.125,charcoal);
            band(mid-.098,.19,.072,.237,1.88,.042,clear);
            band(mid-.098,.19,-.072,.237,1.88,.042,clear);
            band(a+.1,.985,.096,.21,.036,.105,steel);
            band(a+.08,.89,.075,.05,.22,.02,steel)
          }else{
            band(mid,y0,0,W,high-y0,.043,clear);
            for(let u of [a+.034,b-.034,...(W>1?[mid]:[])])band(u,y0,0,.069,high-y0,.123,frame);
            for(let h of [y0,high-.065])band(mid,h,0,W,.065,.132,frame);
            band(mid,y0-.039,0,W+.086,.04,w+.16,0xdad7ce)
          }
        }
        fill(edge,len)
      })
    }
    line(-X,Z,X,Z,.24,[[5.65,2.38,'win'] ],true);
    line(-X,Z,-X,P,.24,[],true);
    line(X,Z,X,F,.24,[[4.47,.66,'win',1.64,2.26]],true);
    line(-X,P,R,P,.24,[[2.18,1.58,'win',.67],[4.56,1.12,'door']],true);
    line(R,P,R,F,.24,[],true);
    line(R,F,X,F,.24,[[1.65,1.54,'win',.75]],true);
    // Vestibule, corridor, bedrooms, bathroom and the two extra openings in the left wall.
    line(-1.04,-1.92,-1.04,P,.146,[[.88,.83],[2.43,.93]]);
    line(1.04,-1.92,1.04,P,.146,[[.9,.86],[2.6,.93]]);
    line(-1.04,1.47,1.04,1.47,.15,[[1.025,1.37]]);
    line(-X,-.1,-1.05,-.1,.14);
    line(1.04,.04,X,.04,.14);
    line(-X,-1.92,X,-1.92,.17,[[2.15,1.02],[4.5,1.89]]);
    line(-1.64,Z,-1.64,-1.92,.145);
    // Porch posts. The recessed entrance shares the roof with the rest of the house.
    for(const x of [-4.43,-1.35])box(x,base,5.04,.117,top-base,.117,frame);
    if(upper){
      for(const x of [-3.88,-.96]){
        box(x,1.9,3.67,.15,.25,.16,0xf3cb83);
        for(let i of [1.86,2.14])box(x,i,3.67,.191,.043,.19,charcoal);
        box(x,1.85,3.595,.044,.33,.06,frame)
      }
      for(let x of [-4.47,X])cyl(x,base,F+.16,.094,top-base,.094,charcoal);
      for(let x of [1.87,3.69])box(x,1.084,F+.127,.094,1.94,.035,0x949591);
      for(let lamp of [-3.17,-.55])cyl(lamp,2.98,4.32,.128,.03,.128,0xffd989)
    }
  }
  function first(){
    box(0,-.32,-.12,9.17,.318,10.64,0xa1988b);
    wood(-X,Z,X,P);
    wood(R,P,X,F);
    wood(-X,P,R,F+.018,true);
    for(let i=0;i<6;i++){
      const y=.088+i*.163;
      box(-2.87,y,5.067,3.04,i===5?.063:.028,.038,charcoal);
      box(-4.44,y,4.27,.042,i===5?.063:.028,1.63,charcoal)
    }
    // A folded canvas chair and the mat inside the entrance.
    at(-3.88,4.19,-1.03,()=>{
      box(0,.39,0,.49,.048,.5,0x446482);
      box(0,.41,-.24,.49,.44,.038,0x567695,0,-.1);
      for(let x of [-.21,.21])for(let t of [-1,1])box(x,.0,0,.032,.49,.035,frame,0,t*.73)
    });
    box(.067,.017,3.015,.82,.014,.58,0x4c4a49);
    for(let i=0;i<8;i++)box(.068,.032,2.77+.065*i,.76,.006,.02,0x62615b);
    walls(false);
    for(const [x,z,width] of [[-2.31,3.19,1.07],[2.78,4.83,1.04],[1.16,-5.095,1.44]]){
      box(x,.136,z,width,.46,.098,0xcacbc7);
      for(let i=-width/2+.033;i<width/2;i+=.056)box(x+i,.142,z,.039,.452,.115,white)
    }
    // Tiled bathroom, short end window, bathtub, vanity and WC.
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(1.38+i*.56,.015,-1.581+j*.449,.551,.015,.443,(i+j)%3?0xbdb7ac:0xcac6b9);
    for(let d of [-1,1])for(let j=0;j<18;j++){
      const x=1.19+j*.181,z=d===1?-.039:-1.828;
      for(let i=0;i<5;i++)box(x,.05+i*.198,z,.179,.196,.037,[0x868179,0xcec4b8,0xb3ada8,0xf1ece7][(j+3*i)%4])
    }
    box(3.96,.028,-.935,.802,.47,1.71,0xe7e2d9);
    box(3.96,.5,-.935,.812,.04,1.714,white);
    box(3.96,.545,-.935,.662,.014,1.524,0xafc3c4);
    cyl(3.95,.559,-1.47,.063,.01,.063,steel);
    box(2.92,.025,-.373,.99,.726,.52,0xb89c7f);
    box(2.92,.757,-.373,1.04,.082,.535,white);
    box(2.92,.841,-.373,.643,.009,.303,0xd3ddd8);
    cyl(2.92,.85,-.178,.037,.14,.037,steel);
    box(2.92,.96,-.24,.038,.033,.143,steel);
    box(2.04,.027,-1.714,.411,.734,.179,white);
    ball(2.04,.048,-1.453,.412,.398,.596,0xe2e1d8);
    ball(2.04,.38,-1.453,.418,.101,.61,white)
  }
  function roof(){
    const a=4.98,low=2.91,rise=2.12,l=Math.hypot(a,rise),tilt=Math.atan2(rise,a);
    box(0,3,-.08,9.56,.127,11.06,0x3e474f);
    // Folded metal panels with a vent and horizontal gable cladding.
    for(let k of [-1,1]){
      const z=k>0?5.36:-5.51;
      for(let i=0;i<14;i++){
        const w=(rise-.081-i*.145)*a/rise;
        box(0,3+i*.145,z,2*w,.147,.112,i%2?0x465059:0x424c55);
        box(0,3+i*.145,z+.056*k,2*w-.038,.013,.022,0x2d353a)
      }
      cyl(0,4.20,z+.073*k,.29,.12,.29,0xe4ddca,0,PI/2);
      for(let i=-2;i<=2;i++)box(0,4.23+i*.039,z+.137*k,.217-.016*Math.abs(i),.027,.017,0x4f5657);
      box(k*a,low-.131,-.073,.117,.17,11.63,0x293741);
      at(k*a/2,-.073,0,()=>{
        const y=low+rise/2;
        box(0,y-.075,0,l,.154,11.51,0x39464e,0,0,-tilt*k);
        for(let i=-14;i<=14;i++){
          box(0,y+.078,i*.396,l,.054,.04,0x59666e,0,0,-tilt*k)
        }
        for(const z of [-5.758,5.758])box(0,y-.131,z,l+.057,.215,.1,frame,0,0,-tilt*k)
      })
    }
    box(0,low+rise+.027,-.076,.23,.093,11.61,0x59646c)
  }
  // Optional schematic furniture is a separate layer. It is never part of a panorama.
  function furnishings(){
    const blue=0x5a7983,fabric=0xdbb789,linen=0xf5ebd7,pine=0x355046;
    function bed(x,z,col){
      at(x,z,0,()=>{
        box(0,.017,.32,2.22,.016,2.31,0xc4b49f);
        box(0,.066,0,1.65,.264,2.02,veneer);
        box(0,.331,0,1.628,.154,2.01,linen);
        box(0,.023,-1,1.765,.873,.094,col);
        box(0,.485,.32,1.64,.073,1.4,col);
        box(0,.558,.82,1.64,.03,.325,fabric);
        for(let side of [-1,1]){
          box(.407*side,.49,-.692,.704,.127,.409,white);
          box(1.085*side,.046,-.754,.416,.419,.429,oak);
          cyl(1.085*side,.47,-.754,.173,.013,.173,brass);
          cyl(1.085*side,.483,-.754,.024,.153,.024,brass);
          part('pot',1.085*side,.576,-.754,.215,.18,.215,linen)
        }
      })
    }
    bed(-2.8,1.57,blue);bed(2.79,1.91,0x94a298);
    box(3.98,.015,3.873,.59,.936,1.72,veneer);
    box(-2.99,.028,-4.961,2.22,.761,.518,oak);
    box(3.96,.018,-3.636,.662,.86,2.968,0xc3a17b);
    box(3.96,.879,-3.636,.688,.046,2.988,0xf6f1e7);
    box(3.96,.926,-4.34,.517,.028,.599,steel);
    box(3.96,.926,-3.041,.51,.027,.666,frame);
    for(let x of [3.85,4.073])for(let z of [-3.16,-2.91])cyl(x,.955,z,.188,.009,.188,0x6a7475);
    cyl(2.31,.024,-3.42,.189,.705,.189,veneer);
    cyl(2.31,.722,-3.42,1.114,.067,1.114,oak);
    for(let i=0;i<4;i++){
      let a=i*PI/2;
      at(2.31+Math.sin(a)*.808,-3.42+Math.cos(a)*.808,a,()=>{
        for(let x of [-.161,.161])for(let z of [-.135,.135])box(x,.019,z,.031,.424,.032,veneer);
        box(0,.44,0,.437,.071,.413,blue);
        box(0,.486,.186,.421,.317,.057,blue)
      })
    }
    box(-.286,.021,-3.594,2.072,.013,1.768,0xc5ac88);
    box(-.444,.059,-4.691,2.07,.435,.813,0x8ea7a7);
    box(-.444,.471,-5.032,2.07,.291,.18,blue);
    for(let i=0;i<3;i++)box(-1.073+.634*i,.486,-4.63,.619,.103,.58,0xa0b2b4);
    cyl(-.46,.041,-3.471,.139,.325,.139,veneer);
    cyl(-.46,.37,-3.471,.721,.047,.721,linen);
    for(let [x,z] of [[.95,-4.74],[1.54,4.59],[-3.94,3.01]]){
      part('pot',x,.029,z,.35,.394,.35,0xc28b6e);
      for(let i=0;i<8;i++)part('bush',x+Math.sin(i)*.089,.37+rand()*.198,z+Math.cos(i)*.11,.193,.487,.157,i%2?pine:0x759960,i,.53)
    }
  }
  ({first,grounds:ground,roof,shell:()=>walls(true),furnishings})[mode]();
  const mat=new T.MeshStandardMaterial({roughness:.89,metalness:0});
  for(const [type,items] of batches){
    const instance=new T.InstancedMesh(shapes[type],mat,items.length);
    items.forEach(([matrix,col],i)=>{instance.setMatrixAt(i,matrix);instance.setColorAt(i,col)});
    instance.castShadow=instance.receiveShadow=true;group.add(instance)
  }
  return group
}
