import * as THREE from 'three';
import { gsap } from 'gsap';
import { story } from './story';
import './style.css';

const host = document.querySelector<HTMLDivElement>('#stage')!;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#91bfd0');
scene.fog = new THREE.Fog('#91bfd0', 24, 72);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 120);
camera.position.set(0, 8, 22);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe5f5ff, 0x88785c, 2));
const sun = new THREE.DirectionalLight(0xffe1b4, 3);
sun.position.set(-9, 16, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
const fill = new THREE.DirectionalLight(0xa6cfff, 1); fill.position.set(8, 7, -8); scene.add(fill);

const material = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true });
function meshBox(parent: THREE.Object3D, size: [number,number,number], color: string, pos: [number,number,number]) {
 const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material(color)); m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100,100), material('#83a86e')); ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
const path = new THREE.Mesh(new THREE.PlaneGeometry(8,36), material('#d8c49a')); path.rotation.x=-Math.PI/2; path.position.set(0,.02,0); scene.add(path);
function tree(x:number,z:number,s=1) { const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13*s,.2*s,1.2*s,5),material('#79563d')); trunk.position.y=.6*s; trunk.castShadow=true; g.add(trunk);
 for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry((1-i*.16)*s,1.5*s,5),material(i%2?'#5d9163':'#77a96d')); crown.position.y=(1.45+i*.56)*s; crown.castShadow=true; g.add(crown);}
}
for(let i=0;i<18;i++){const a=i/18*Math.PI*2;tree(Math.cos(a)*17,Math.sin(a)*13,.8+(i%3)*.18);}
for(let i=0;i<9;i++){const x=(i%3-1)*12-1,z=-19-Math.floor(i/3)*7,h=3+(i%4);meshBox(scene,[5,h,5],['#e8b987','#d9a58e','#a9c6b1'][i%3],[x,h/2,z]);}
const fountain = new THREE.Group(); fountain.position.set(0,0,-4); scene.add(fountain);
const basin = new THREE.Mesh(new THREE.CylinderGeometry(2,2.2,.45,8),material('#b8c5c4')); basin.position.y=.25; fountain.add(basin);
const water = new THREE.Mesh(new THREE.CylinderGeometry(1.65,1.65,.12,8),material('#72b8c9')); water.position.y=.51; fountain.add(water);
const pillar = new THREE.Mesh(new THREE.CylinderGeometry(.25,.4,1.4,6),material('#cbd2c7')); pillar.position.y=1.2; fountain.add(pillar);
const spray = new THREE.Mesh(new THREE.ConeGeometry(.35,.9,6),material('#9bd9df')); spray.position.y=2.25; fountain.add(spray);

type Actor = { root: THREE.Group; arms: THREE.Group[]; legs: THREE.Group[]; head: THREE.Group };
function actor(name:string,shirt:string,skin:string,hair:string):Actor {
 const root=new THREE.Group(); scene.add(root);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.85,3,5),material(shirt)); body.position.y=1.45; body.castShadow=true; root.add(body);
 const head=new THREE.Group(); head.position.y=2.48; root.add(head);
 const face=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),material(skin)); face.scale.set(.88,1.08,.82); head.add(face);
 const hairMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.5,0),material(hair)); hairMesh.scale.set(1.03,.58,.96); hairMesh.position.y=.27; head.add(hairMesh);
 for(const x of [-.16,.16]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,6,5),material('#26333a'));eye.position.set(x,.02,.405);head.add(eye);}
 const arms:THREE.Group[]=[], legs:THREE.Group[]=[];
 for(const side of [-1,1]) {
  const arm=new THREE.Group();arm.position.set(side*.56,1.95,0);root.add(arm);const a=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.85,5),material(shirt));a.position.y=-.39;arm.add(a);arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.24,.72,0);root.add(leg);const l=new THREE.Mesh(new THREE.CylinderGeometry(.16,.19,.72,5),material('#394653'));l.position.y=-.34;leg.add(l);meshBox(leg,[.34,.18,.52],'#f1e7d6',[0,-.67,.1]);legs.push(leg);
 }
 root.name=name;return {root,arms,legs,head};
}
const cast=[actor('Alex','#477ca7','#d99d75','#463b39'),actor('Mia','#d77f91','#edbd9d','#593c32'),actor('Leo','#78a66e','#bd805b','#302b29'),actor('Nina','#e5b95f','#e4aa83','#593d2e')];
cast.forEach((a,i)=>a.root.position.set((i-1.5)*1.65,0,2+(i%2)*.25));

const prop=new THREE.Group();prop.position.set(0,1.6,4.4);scene.add(prop);
meshBox(prop,[.8,.55,.35],'#303b48',[0,0,0]);meshBox(prop,[.35,.35,.15],'#9db5c0',[0,0,.23]);
const lens=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.2,8),material('#18242e'));lens.rotation.x=Math.PI/2;lens.position.z=.27;prop.add(lens);
const flash=new THREE.PointLight(0xffffff,0,18);flash.position.set(0,4,3);scene.add(flash);

const memories=new THREE.Group();scene.add(memories);
for(let i=0;i<4;i++){const card=new THREE.Group();card.position.set((i-1.5)*2.1,4,-1);card.rotation.z=(i-1.5)*-.12;memories.add(card);
 meshBox(card,[1.65,2.05,.12],'#fffaf0',[0,0,0]);meshBox(card,[1.38,1.28,.035],['#d9b58f','#a9c6b1','#c5a6a1','#a9b9cf'][i],[0,.18,.08]);meshBox(card,[.85,.07,.035],'#c6c0b3',[0,-.78,.08]);}
memories.visible=false;
const brand=new THREE.Group();brand.position.set(0,3,-2);scene.add(brand);
const c=document.createElement('canvas');c.width=1024;c.height=360;const ctx=c.getContext('2d')!;
ctx.fillStyle='#fff8eb';ctx.font='800 116px Arial';ctx.textAlign='center';ctx.fillText('POSEBOX',512,150);
ctx.fillStyle='#f5d69a';ctx.font='500 34px Arial';ctx.fillText('CAPTURE YOUR MOMENTS',512,235);
const logo=new THREE.Mesh(new THREE.PlaneGeometry(8,2.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));brand.add(logo);brand.visible=false;

const caption=document.querySelector('#caption')!, speaker=document.querySelector('#speaker')!, line=document.querySelector('#line')!, sceneLabel=document.querySelector('#scene')!, timeLabel=document.querySelector('#time')!, seek=document.querySelector<HTMLInputElement>('#seek')!, playButton=document.querySelector<HTMLButtonElement>('#play')!;
const loading=document.querySelector('#loading')!;
let time=0, playing=true, last=performance.now(), currentScene=-1;
function updateClock(){timeLabel.textContent='00:'+String(Math.floor(time)).padStart(2,'0');seek.value=String(time);}
function cue(t:number){const index=story.findIndex(s=>t>=s.start&&t<s.end);const i=Math.max(0,index);if(i!==currentScene){currentScene=i;const s=story[i];sceneLabel.textContent=s.title;speaker.textContent=s.speaker;line.textContent=s.line;caption.classList.toggle('show',!!s.line);}}
function animateAt(t:number){
 const idx=story.findIndex(s=>t>=s.start&&t<s.end);
 cast.forEach((a,i)=>{
  const phase=t*.9+i*1.7;let x=(i-1.5)*1.65,z=2+(i%2)*.25;
  if(idx===0){x=(i-1.5)*4;z=5+Math.sin(t*.4+i)*.3;}
  if(idx===1){x=(i-1.5)*1.35;z=1;}
  if(idx===2){x=Math.sin(t*1.1+i*1.5)*4;z=Math.cos(t*.9+i)*3;}
  if(idx>=3){x=(i-1.5)*1.25;z=2;}
  a.root.position.x=THREE.MathUtils.damp(a.root.position.x,x,.08,1/30);a.root.position.z=THREE.MathUtils.damp(a.root.position.z,z,.08,1/30);
  a.root.position.y=idx===2?Math.abs(Math.sin(phase*2))*.18:Math.abs(Math.sin(phase))*.035;
  a.root.rotation.y=idx===3?Math.PI:Math.sin(phase*.3)*.08;
  a.arms.forEach((arm,j)=>{arm.rotation.x=Math.sin(phase*2+j)*.25;if(idx===1)arm.rotation.x=-.55;if(idx===3)arm.rotation.z=j===0?-.8:.8;});
  a.legs.forEach((leg,j)=>{leg.rotation.x=idx===2?Math.sin(phase*2+j)*.55:Math.sin(phase*2+j)*.08;});
  a.head.rotation.z=idx===2?Math.sin(phase)*.12:0;
 });
 prop.visible=idx===3;memories.visible=idx===4;brand.visible=idx===5;
 if(idx===3){camera.position.lerp(new THREE.Vector3(0,5,15),.06);camera.lookAt(0,1.5,0);}
 else if(idx===4){memories.children.forEach((p,i)=>{p.position.y=3+Math.sin(t*1.5+i)*.2;p.rotation.y=Math.sin(t+i)*.12;});camera.position.lerp(new THREE.Vector3(0,5,16),.05);camera.lookAt(0,3,0);}
 else if(idx===5){camera.position.lerp(new THREE.Vector3(0,3,17),.04);camera.lookAt(0,3,0);}
 else {const target=idx===0?new THREE.Vector3(0,10,24):idx===2?new THREE.Vector3(0,6,16):new THREE.Vector3(0,6,18);camera.position.lerp(target,.035);camera.lookAt(0,1.4,0);}
 sun.intensity=idx===0?2.3:idx>=4?1.5:3;
 if(idx===3&&Math.abs(t-33)<.12){flash.intensity=5;gsap.to(flash,{intensity:0,duration:.55});}
}
function draw(){renderer.render(scene,camera);}
function loop(now:number){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;if(playing){time=Math.min(60,time+dt);cue(time);updateClock();if(time>=60){playing=false;playButton.textContent='▶';}}animateAt(time);draw();}
playButton.addEventListener('click',()=>{if(time>=60){time=0;}playing=!playing;playButton.textContent=playing?'Ⅱ':'▶';});
document.querySelector('#restart')!.addEventListener('click',()=>{time=0;playing=true;playButton.textContent='Ⅱ';cue(0);updateClock();});
seek.addEventListener('input',()=>{time=Number(seek.value);cue(time);updateClock();animateAt(time);draw();});
document.querySelector('#full')!.addEventListener('click',()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
cue(0);updateClock();animateAt(0);draw();loading.classList.add('done');requestAnimationFrame(loop);
