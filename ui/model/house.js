// The camera orbits around a fixed model, so switching views never changes which panorama is open.
import * as T from './three.module.js';
import {architecture} from './architecture.js?v=dro-125-01';
const {sin,cos,min,max,PI,hypot}=Math,lim=(v,a,b)=>min(b,max(a,v)),tau=PI*2;
const wrap=a=>((a+PI)%tau+tau)%tau-PI;
export async function makeModel(canvas,projected,lost,openBuilding){
  const scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.1,135);
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.useLegacyLights=false;renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.localClippingEnabled=true;
  const slice=new T.Plane(new T.Vector3(0,-1,0),0),hits=[];
  const cuts={outside:6.35,first:1.08};
  // Lift the whole roof before lowering the walls, keeping the house fixed on the plot.
  const roofs=[],finishes=new Map();
  function trackRoof(node){
    roofs.push([node,node.position.y]);
    node.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.castShadow=obj.receiveShadow=true;
      obj.material=obj.material.clone();
      obj.material.transparent=true;obj.material.forceSinglePass=true;
      finishes.set(obj.material,obj.material.opacity);hits.push(obj)
    })
  }
  function lift(cut){
    const t=lim((cuts.outside-cut)/2.88,0,1);
    for(const [roof,y] of roofs){
      roof.visible=t<1;
      roof.position.y=y+t*1.12
    }
    for(const [mat,alpha] of finishes)mat.opacity=alpha*(1-t*t*(3-2*t))
  }
  const floorY=()=>0;
  // Foundations, furniture and the grounds are permanent. Cut just the building envelope.
  const furniture=architecture('furnishings');furniture.visible=false;scene.add(furniture);
  const grounds=architecture('grounds'),rooms=architecture('first'),envelope=architecture('shell');
  envelope.scale.set(1,1,1);
  const roof=architecture('roof');roof.scale.copy(envelope.scale);
  scene.add(grounds,rooms,envelope,roof);trackRoof(roof);
  envelope.traverse(obj=>{
    if(!obj.isMesh)return;
    obj.material.clippingPlanes=[slice];obj.material.clipShadows=true;
    obj.material.side=T.DoubleSide;hits.push(obj)
  });
  function section(y){
    envelope.visible=y>1.085
  }
  let shadowCut=NaN;
  function cutAt(y,settled){
    if(y===slice.constant&&y===shadowCut)return;
    slice.constant=y;lift(y);section(y);
    if(settled||!Number.isFinite(shadowCut)||Math.abs(y-shadowCut)>.67){
      shadowCut=y;renderer.shadowMap.needsUpdate=true
    }
  }
  function groundPlane(){
    const base=-1.16;
    paper.position.y=base;pad.position.set(0,base+.009,0);
    pad.scale.set(21.3,25.9,1);pad.material.opacity=.26;
    const r=16;
    Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:90});sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
  }
  const sun=new T.DirectionalLight(0xfff1de,2.23);sun.position.set(-18,34,19);sun.castShadow=true;
  const size=matchMedia('(pointer:coarse)').matches?1024:2048;
  sun.shadow.mapSize.set(size,size);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:48});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.011;
  const back=new T.DirectionalLight(0xffeddc,.59);back.position.set(6,7,-8);
  scene.add(new T.HemisphereLight(0xfffcf6,0xe4cfbf,1.96),sun,back);
  const paper=new T.Mesh(new T.PlaneGeometry(85,85),new T.ShadowMaterial({opacity:.16}));
  paper.rotation.x=-PI/2;paper.position.y=-.975;paper.receiveShadow=true;scene.add(paper);
  let dark=document.createElement('canvas');dark.width=dark.height=256;
  let ctx=dark.getContext('2d');ctx.shadowColor='#22372a';ctx.shadowBlur=14;ctx.fillStyle='#22372a';ctx.fillRect(22,22,212,212);
  const pad=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(dark),transparent:true,opacity:.37,depthWrite:false}));
  pad.rotation.x=-PI/2;pad.position.set(.19,-.962,.8);scene.add(pad);
  groundPlane();
  const floorHits=[];
  rooms.traverse(obj=>{if(obj.isMesh)floorHits.push(obj)});
  let mode,wide=false,visible=false,w=0,h=0,frameId=0,tween=null,value={},pivot=new T.Vector3(),ratio=1;
  let reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function portrait(){return w/h<(w<470?1.035:.88)}
  function preset(orientation){
    const vertical=portrait();
    const outside=mode==='outside'||wide;
    const compact=w<415||h<387;
    const yaw=orientation??(outside?(vertical?-.231:-.421):compact?-.038:vertical?-.055:-.197);
    const elev=wide?(vertical?1.14:.96):outside?(vertical?.79:.596):vertical?1.24:compact?.96:1.083;
    const l=outside?18:9.66,d=outside?21.8:11.35;
    const sx=Math.abs(sin(yaw)),cx=Math.abs(cos(yaw));
    return {yaw,elev,cut:cuts[mode],zoom:1,dx:0,dy:0,
      sw:l*cx+d*sx+(vertical?.86:1.04),sh:(l*sx+d*cx)*sin(elev)+(outside?2.45:1.09)*cos(elev)+.77,
      x:0,y:outside?.21:.27,z:outside?0:-.12};
  }
  function sizeCanvas(){
    w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return false;
    ratio=min(devicePixelRatio||1,2.2,Math.sqrt(2350000/(w*h)));
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);return true;
  }
  function paint(time){
    frameId=0;if(!visible||!w||!h||document.hidden)return;
    if(tween){
      const t=lim((time-tween.start)/tween.duration,0,1),u=t*t*(3-2*t);
      for(const k of Object.keys(tween.b))value[k]=tween.a[k]+(tween.b[k]-tween.a[k])*u;
      if(t>=1){value=tween.b;tween=null}else render();
    }
    const {yaw,elev,zoom,dx,dy,sw,sh,x,y,z}=value;
    const k=min(w/sw,h/sh)*zoom;eye.left=(-w/2-dx)/k;eye.right=(w/2-dx)/k;eye.top=(h/2+dy)/k;eye.bottom=(-h/2+dy)/k;
    eye.updateProjectionMatrix();pivot.set(x,y,z);
    eye.position.set(46*sin(yaw)*cos(elev),46*sin(elev),46*cos(yaw)*cos(elev)).add(pivot);
    eye.lookAt(pivot);eye.updateMatrixWorld();
    cutAt(value.cut,!tween);
    renderer.render(scene,eye);
    if(!tween?.changing)projected((x,y,z)=>{let pt=new T.Vector3(x,y+floorY(),z).project(eye);return [(pt.x+1)*w/2,(1-pt.y)*h/2]},w,h,yaw,elev,zoom);
  }
  function render(){if(!frameId&&visible)frameId=requestAnimationFrame(paint)}
  let turned=false;
  function show(next,instant=false,overview=false){
    cancel();
    if(!sizeCanvas())return;
    const changing=mode!==next||overview!==wide;
    const siteLevel=wide&&overview&&mode!==next&&visible&&!instant;
    mode=next;wide=overview;
    canvas.classList.remove('over-building');
    if(instant||!visible||!changing)turned=false;
    const b=preset(turned?value.yaw:null);
    if(siteLevel){
      // A floor change at site scale must leave the entire parcel fixed.
      for(const key of ['yaw','elev','zoom','dx','dy','x','y','z','sw','sh'])b[key]=value[key]
    }
    if(!instant&&visible&&!reduced.matches){
      const a={...value};a.yaw=b.yaw-wrap(b.yaw-a.yaw);
      tween={a,b,start:performance.now(),duration:changing?885:395,changing};
    }else{value=b;tween=null}
    visible=true;render()
  }
  function finish(){if(tween){value=tween.b;tween=null;render()}}
  function setZoom(z,x=w/2,y=h/2,d=0,t=0){
    finish();
    z=lim(z,.4,3.8);const r=z/value.zoom;
    value.dx=lim(r*value.dx+(x-w/2)*(1-r)+d,-w*z*.37,w*z*.37);
    value.dy=lim(r*value.dy+(y-h/2)*(1-r)+t,-h*z*.37,h*z*.37);
    value.zoom=z;render();
  }
  function turn(x,y=0){finish();if(x)turned=true;value.yaw=wrap(value.yaw+x);value.elev=lim(value.elev+y,mode==='outside'?.125:.48,1.557);render()}
  const fingers=new Map(),surface=canvas.parentElement;
  let start=null,dragged=false;
  function cancel(){fingers.clear();start=null;canvas.classList.remove('moving')}
  surface.addEventListener('pointerdown',e=>{
    if(!visible||(e.button!==0&&e.button!==1))return;
    const target=e.target.closest('.pin,canvas');if(!target)return;
    if(!fingers.size){start=[e.clientX,e.clientY];dragged=false}else dragged=true;
    if(target===canvas)canvas.classList.add('pointer-focus');
    finish();target.setPointerCapture(e.pointerId);canvas.classList.add('moving');
    fingers.set(e.pointerId,[e.clientX,e.clientY]);if(target===canvas)canvas.focus({preventScroll:true})
  });
  surface.addEventListener('click',e=>{
    if(dragged&&e.detail!==0&&e.target.closest('.pin')){e.stopPropagation();e.preventDefault()}
  },true);
  const point=e=>{const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]};
  surface.addEventListener('pointermove',e=>{
    const a=fingers.get(e.pointerId);if(!a)return;
    if(!dragged&&hypot(e.clientX-start[0],e.clientY-start[1])<5)return;
    dragged=true;
    const b=[e.clientX,e.clientY],x=b[0]-a[0],y=b[1]-a[1];fingers.set(e.pointerId,b);
    let other=[...fingers.entries()].find(([id])=>id!==e.pointerId)?.[1];
    if(other){
      const box=canvas.getBoundingClientRect(),r=hypot(b[0]-other[0],b[1]-other[1])/max(1,hypot(a[0]-other[0],a[1]-other[1]));
      setZoom(value.zoom*r,(other[0]+a[0])/2-box.left,(other[1]+a[1])/2-box.top,x/2,y/2)
    }else if(e.shiftKey||e.buttons===4)setZoom(value.zoom,w/2,h/2,x,y);
    else turn(-x*4.86/min(w,h),y*1.93/min(w,h))
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,e=>{fingers.delete(e.pointerId);if(!fingers.size)cancel()});
  surface.addEventListener('wheel',e=>{
    if(!visible||e.ctrlKey&&Math.abs(e.deltaY)>80)return;e.preventDefault();
    setZoom(value.zoom*Math.exp(lim(-e.deltaY*(e.deltaMode?.042:.0016),-.305,.305)),...point(e));
  },{passive:false});
  // A click on a roof reveals the rooms. A completed orbit or pinch cannot trigger a click.
  canvas.addEventListener('blur',()=>canvas.classList.remove('pointer-focus'));
  canvas.addEventListener('keydown',()=>canvas.classList.remove('pointer-focus'));
  const ray=new T.Raycaster(),uv=new T.Vector2();
  function buildingAt(e){
    if(!visible||tween?.changing||!(mode==='outside'||wide))return false;
    const [x,y]=point(e);
    ray.setFromCamera(uv.set(2*x/w-1,1-2*y/h),eye);
    const targets=wide?floorHits:hits;
    return ray.intersectObjects(targets,false).some(({object,point})=>object.visible&&point.y<=slice.constant+.01)
  }
  canvas.addEventListener('pointermove',e=>{
    if(!e.buttons&&e.pointerType==='mouse'&&(mode==='outside'||wide))canvas.classList.toggle('over-building',buildingAt(e))
  });
  canvas.addEventListener('click',e=>{
    if(dragged||e.detail>1||!buildingAt(e))return;
    openBuilding()
  });
  canvas.addEventListener('dblclick',e=>{
    if(!tween?.changing&&!buildingAt(e))value.zoom>1.3?show(mode,false,wide):setZoom(1.7,...point(e))
  });
  const resize=new ResizeObserver(()=>{if(!visible)return;
    let was=portrait(),small=w<415||h<387;if(!sizeCanvas())return;
    if(was!==portrait()||small!==(w<415||h<387)){show(mode,true,wide);return}
    render();
  });
  resize.observe(canvas);reduced.addEventListener('change',finish);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost()});
  canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;render();lost(true)});
  return {show,furnish(on){if(furniture.visible!==on){furniture.visible=on;renderer.shadowMap.needsUpdate=true;render()}},hide(){cancel();visible=false;cancelAnimationFrame(frameId);frameId=0;tween=null},
    zoom(f){setZoom(value.zoom*f)},turn,reset(){show(mode,false,wide)},render,
    suspend(){cancel();cancelAnimationFrame(frameId);frameId=0;finish();cancelAnimationFrame(frameId);frameId=0}}
}
