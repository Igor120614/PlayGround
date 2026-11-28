import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene(); scene.background=new THREE.Color(0x111620); scene.fog=new THREE.FogExp2(0x111620,.018);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,250); camera.position.set(0,2.2,13);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9fbaff,.22)); const sun=new THREE.DirectionalLight(0xffd6a0,1.4); sun.position.set(-12,22,10); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-25;sun.shadow.camera.right=25;sun.shadow.camera.top=25;sun.shadow.camera.bottom=-25;scene.add(sun);

const mat=(c,r=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),mat(0x30393a)); ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(100,12),mat(0x252a30)); road.rotation.x=-Math.PI/2;road.position.z=17; road.receiveShadow=true;scene.add(road);

function box(w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
function cylinder(rt,rb,h,x,y,z,m,segments=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o}

// Two-storey house
box(15,.35,11,0,.18,0,mat(0x6e7475));
box(14,.32,10,0,5.05,0,mat(0x454d55));
box(14,5,.35,0,2.55,-4.9,mat(0xaaa090));
box(.35,5,10,-6.9,2.55,0,mat(0x999382));
box(.35,5,10,6.9,2.55,0,mat(0x999382));
box(.35,.35,10,0,5.1,0,mat(0x7d3f32));
// facade, roof and windows
box(14,.38,10,0,7.0,0,mat(0x4f5558));
const roof=box(15.8,.45,12,0,7.55,-.3,mat(0x332f31)); roof.rotation.x=.08;
function windowMesh(x,y,z){box(1.9,1.65,.12,x,y,z,mat(0x24485d,.12));box(2.12,1.85,.08,x,y,z+.02,mat(0x15191d));box(1.9,1.65,.14,x,y,z+.06,mat(0x24485d,.12));box(.07,1.75,.05,x,y,z+.15,mat(0x9eaaad));box(2.0,.07,.05,x,y,z+.15,mat(0x9eaaad))}
[-3.8,3.8].forEach(x=>{windowMesh(x,2.7,-5.05);windowMesh(x,5.7,-5.05)});
box(2.4,3.25,.25,0,1.75,-5.12,mat(0x4b3930));box(.8,1.8,.12,0,1.25,-5.28,mat(0x25282a));
// balcony / ladder visual
box(5,.18,1.2,0,3.9,-5.9,mat(0x5a5d60));

// fire truck
cylinder(1.2,1.2,3.3,-9,.65,12,mat(0x8b2020),24).rotation.z=Math.PI/2; box(5,2.4,2.8,-9,1.9,12,mat(0xc52b25)); box(2.2,1.1,2.9,-11.8,2.1,12,mat(0xa82420)); box(1.7,.9,2.95,-12,3.0,12,mat(0xe4bebe)); cylinder(.55,.55,.15,-11,3,12,mat(0x4a8bad),16).rotation.x=Math.PI/2;
for(const x of [-10.5,-7.8])for(const z of [10.7,13.3]){const w=cylinder(.75,.75,.55,x,.75,z,mat(0x17191b),18);w.rotation.z=Math.PI/2}
box(5.2,.12,.12,-9,3.1,10.55,mat(0xf1e9ce));

// fire particles
const fires=[];
function addFire(x,y,z,scale=1){const group=new THREE.Group();group.position.set(x,y,z);group.userData={life:100,base:scale};
 const count=14; for(let i=0;i<count;i++){const geo=new THREE.ConeGeometry(.28*scale*(.7+Math.random()*.5),1.1*scale*(.8+Math.random()*1.1),7);const m=new THREE.MeshBasicMaterial({color:i%3?0xff6a12:0xffc52e,transparent:true,opacity:.82,depthWrite:false});const f=new THREE.Mesh(geo,m);f.position.set((Math.random()-.5)*1.1*scale,Math.random()*.55*scale,(Math.random()-.5)*1.1*scale);f.rotation.y=Math.random()*6;group.add(f)}scene.add(group);fires.push(group);}
[[3,1.4,-4.5,1.1],[-3.5,3.1,-4.7,.9],[3.8,5.8,-4.7,1],[ -4,6.2,-4.7,.8],[5,2.2,-2,.8],[-5,1.8,-2,.8],[0,5.9,-3,.9],[1.5,3.8,-5,1]].forEach(v=>addFire(...v));

// smoke
const smoke=[];
function smokeP(x,y,z){const g=new THREE.Mesh(new THREE.SphereGeometry(.22,7,5),new THREE.MeshBasicMaterial({color:0x3b3d40,transparent:true,opacity:.42,depthWrite:false}));g.position.set(x+(Math.random()-.5),y,z+(Math.random()-.5));g.userData={vy:.018+Math.random()*.012,life:1};scene.add(g);smoke.push(g)}

// player as firefighter
const player=new THREE.Group(); cylinder(.5,.55,1.45,0,.8,0,mat(0x1e4f75),12).castShadow=true; box(1.1,.65,.7,0,1.85,0,mat(0xf39a20)); box(.9,.45,.8,0,2.55,0,mat(0xf0c17c)); cylinder(.55,.55,.16,0,2.9,0,mat(0xe5ae17),12); box(.16,.12,.7,0,2.32,.02,mat(0x20242a)); player.removeFromParent(); scene.add(player);
// hose nozzle
const nozzle=new THREE.Mesh(new THREE.CylinderGeometry(.12,.17,.8,12),mat(0x23272c)); nozzle.position.set(.65,1.55,-.2); nozzle.rotation.x=Math.PI/2; nozzle.visible=false; player.add(nozzle);

let yaw=0,pitch=0,keys={},mouseDown=false,total=0,started=false,won=false,stamina=100;
const ray=new THREE.Raycaster();
function aim(){camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch}
const vector=new THREE.Vector3();
function updatePlayer(dt){if(!started||won)return;let forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);if(joy.active){forward=joy.y;side=joy.x}const run=(keys.ShiftLeft||keys.ShiftRight)&&stamina>0,speed=(run?8:5)*dt;if(forward||side){const len=Math.hypot(forward,side)||1;forward/=len;side/=len;const sin=Math.sin(yaw),cos=Math.cos(yaw);const dx=(side*cos-forward*sin)*speed,dz=(-side*sin-forward*cos)*speed;player.position.x=Math.max(-13,Math.min(13,player.position.x+dx));player.position.z=Math.max(-7,Math.min(15,player.position.z+dz));if(run){stamina=Math.max(0,stamina-18*dt)}else stamina=Math.min(100,stamina+12*dt)}else stamina=Math.min(100,stamina+12*dt); player.position.y=0;camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+2.35,player.position.z),.22);aim();
}

// Remove geometry-based look issue: orient a visible mesh for first-person/yaw
player.position.set(0,0,10);

function spray(){if(!started||won)return; nozzle.visible=true; ray.setFromCamera({x:0,y:0},camera);ray.far=9;const hit=ray.intersectObjects(fires,false)[0]; if(hit){const g=hit.object.parent;g.userData.life=Math.max(0,g.userData.life-1.25);g.scale.setScalar(.45+.55*g.userData.life/100);if(g.userData.life<=0){g.visible=false;updateProgress()}}else ray.far=0;
 for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.045,5,4),new THREE.MeshBasicMaterial({color:0xb6eaff,transparent:true,opacity:.85}));p.position.copy(camera.position);p.position.y-=.1;const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.x+=(Math.random()-.5)*.12;dir.y+=(Math.random()-.5)*.12;dir.z+=(Math.random()-.5)*.12;dir.normalize();p.userData={vel:dir.multiplyScalar(.55),life:28};scene.add(p);sprayParticles.push(p)}}
const sprayParticles=[];
function updateSpray(){for(let i=sprayParticles.length-1;i>=0;i--){const p=sprayParticles[i];p.position.add(p.userData.vel);p.userData.life--;if(p.userData.life<=0){scene.remove(p);sprayParticles.splice(i,1)}}}

function updateProgress(){const alive=fires.filter(f=>f.visible).length,done=fires.length-alive,pct=done/fires.length*100;document.getElementById('progress').style.width=(100-pct)+'%';document.getElementById('task').textContent=`Погаси вогонь: ${Math.round(pct)}%`;if(alive===0){won=true;document.getElementById('wintext').textContent=`Усі осередки ліквідовано за ${Math.floor((performance.now()-startTime)/1000)} сек.`;setTimeout(()=>document.getElementById('win').classList.remove('hidden'),700)}}

window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape')document.exitPointerLock?.()});window.addEventListener('keyup',e=>{keys[e.code]=false});
renderer.domElement.addEventListener('mousedown',e=>{if(e.button===0){mouseDown=true;if(document.pointerLockElement!==renderer.domElement&&started)renderer.domElement.requestPointerLock()}});window.addEventListener('mouseup',()=>mouseDown=false);
window.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0024;pitch-=e.movementY*.0022;pitch=Math.max(-1.25,Math.min(1.15,pitch))}});

let joy={active:false,x:0,y:0},joyPointer=null;const joystick=document.getElementById('joystick'),stick=document.getElementById('stick');joystick.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.active=true;joystick.setPointerCapture(e.pointerId);moveJoy(e)});joystick.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)moveJoy(e)});for(const ev of ['pointerup','pointercancel'])joystick.addEventListener(ev,e=>{if(e.pointerId===joyPointer){joy.active=false;joyPointer=null;stick.style.transform='';joy.x=joy.y=0}});
function moveJoy(e){const r=joystick.getBoundingRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy),m=42;if(l>m){dx*=m/l;dy*=m/l}joy.x=dx/m;joy.y=-dy/m;stick.style.transform=`translate(${dx}px,${dy}px)`}
// button touch
const hose=document.getElementById('hose');hose.addEventListener('pointerdown',e=>{e.preventPreventDefault?.();mouseDown=true;hose.setPointerCapture(e.pointerId)});hose.addEventListener('pointerup',()=>mouseDown=false);hose.addEventListener('pointercancel',()=>mouseDown=false);

let startTime=0;document.getElementById('play').onclick=()=>{document.getElementById('start').classList.add('hidden');started=true;startTime=performance.now();renderer.domElement.requestPointerLock?.()};document.getElementById('again').onclick=()=>location.reload();

let last=performance.now();function animate(t){requestAnimationFrame(animate);const dt=Math.min(.033,(t-last)/1000);last=t;updatePlayer(dt);if(mouseDown)spray();else nozzle.visible=false;updateSpray();
 if(Math.random()<dt*9){const f=fires[Math.floor(Math.random()*fires.length)];if(f&&f.visible)smokeP(f.position.x+(Math.random()-.5),f.position.y+1,f.position.z)}
 for(let i=smoke.length-1;i>=0;i--){const s=smoke[i];s.position.y+=s.userData.vy;s.position.x+=Math.sin(t*.001+s.position.z)*.002;s.scale.multiplyScalar(1.008);s.material.opacity-=.003;s.userData.life-=.003;if(s.material.opacity<=0){scene.remove(s);smoke.splice(i,1)}}
 for(const f of fires){if(f.visible)f.children.forEach((m,i)=>{m.position.y+=Math.sin(t*.006+i)*.002;m.rotation.y+=.002})}
 renderer.render(scene,camera)}requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
