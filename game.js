const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 960, H = 540;
canvas.width = W; canvas.height = H;

const ui = {
  start: document.getElementById('startScreen'), over: document.getElementById('gameOverScreen'),
  hud: document.getElementById('hud'), score: document.getElementById('score'), shield: document.getElementById('shieldBar'),
  final: document.getElementById('finalScore'), title: document.getElementById('resultTitle'), badge: document.getElementById('resultBadge'),
  pause: document.getElementById('pauseBadge')
};

let state = 'menu', last = 0, elapsed = 0, spawnCrystal = 0, spawnRock = 0;
let score = 0, shield = 100, shake = 0;
const keys = {left:false,right:false};
const ship = {x:W/2,y:470,w:46,h:62,tilt:0,inv:0};
let crystals = [], rocks = [], particles = [];

const stars = Array.from({length:140},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.25,s:Math.random()*18+8,a:Math.random()}));

function reset(){
  score=0; shield=100; elapsed=0; spawnCrystal=.4; spawnRock=.8; shake=0;
  ship.x=W/2; ship.y=470; ship.tilt=0; ship.inv=0;
  crystals=[]; rocks=[]; particles=[];
}

function start(){ reset(); state='playing'; ui.start.classList.remove('visible'); ui.over.classList.remove('visible'); ui.hud.classList.remove('hidden'); ui.pause.classList.remove('visible'); last=performance.now(); }
function end(won){
  state='over'; ui.hud.classList.add('hidden'); ui.over.classList.add('visible');
  ui.final.textContent=score.toString();
  ui.title.textContent=won?'СЕКТОР ЗВІЛЬНЕНО':'ЩИТ ВИЧЕРПАНО'; ui.badge.textContent=won?'МІСІЯ УСПІШНА':'МІСІЯ ЗАВЕРШЕНА';
}
function togglePause(){ if(state==='playing'){state='paused';ui.pause.classList.add('visible');}else if(state==='paused'){state='playing';ui.pause.classList.remove('visible');last=performance.now();} }

document.getElementById('startBtn').addEventListener('click',start);
document.getElementById('restartBtn').addEventListener('click',start);
document.getElementById('pauseBtn').addEventListener('click',togglePause);
window.addEventListener('keydown',e=>{ if(['ArrowLeft','a','A','ArrowRight','d','D',' '].includes(e.key))e.preventDefault(); if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')keys.left=true; if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')keys.right=true; if(e.key==='Escape'||e.key==='p'||e.key==='P'||e.key===' ')togglePause(); });
window.addEventListener('keyup',e=>{ if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A')keys.left=false; if(e.key==='ArrowRight'||e.key==='d'||e.key==='D')keys.right=false; });
function bindTouch(id,key){const b=document.getElementById(id); b.addEventListener('pointerdown',e=>{e.preventEvent?.();b.setPointerCapture(e.pointerId);keys[key]=true;}); b.addEventListener('pointerup',()=>keys[key]=false); b.addEventListener('pointercancel',()=>keys[key]=false);}
bindTouch('leftBtn','left');bindTouch('rightBtn','right');

function burst(x,y,color,n=12){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=Math.random()*120+40;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,size:Math.random()*3+1,color});}}
function spawnOne(){ crystals.push({x:55+Math.random()*850,y:-30,r:12,spin:Math.random()*6.28,s:85+Math.random()*45}); }
function spawnRockOne(){ const r=20+Math.random()*26; rocks.push({x:30+Math.random()*900,y:-r,r,vy:150+elapsed*3+Math.random()*90,rot:Math.random()*6,vr:(Math.random()-.5)*1.8}); }

function update(dt){
  elapsed+=dt;
  const speed=330;
  if(keys.left){ship.x-=speed*dt;ship.tilt=-.22;}else if(keys.right){ship.x+=speed*dt;ship.tilt=.22;}else ship.tilt*=Math.pow(.04,dt);
  ship.x=Math.max(42,Math.min(W-42,ship.x)); ship.inv=Math.max(0,ship.inv-dt);
  spawnCrystal-=dt;if(spawnCrystal<=0){spawnOne();spawnCrystal=.65+Math.random()*1.0;}
  spawnRock-=dt;if(spawnRock<=0){spawnRockOne();spawnRock=Math.max(.32,1.05-Math.min(elapsed*.008,.5))+Math.random()*(.5);}
  crystals.forEach(c=>{c.y+=c.s*dt;c.spin+=dt*2;}); rocks.forEach(r=>{r.y+=r.vy*dt;r.rot+=r.vr*dt;});
  particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy*=.985;p.life-=dt*1.5;});
  crystals=crystals.filter(c=>c.y<H+30); rocks=rocks.filter(r=>r.y<H+50); particles=particles.filter(p=>p.life>0);
  crystals.forEach((c,i)=>{const dx=c.x-ship.x,dy=c.y-(ship.y-5);if(dx*dx+dy*dy<(c.r+24)*(c.r+24)){crystals.splice(i,1);score+=100;burst(c.x,c.y,'#78fff2',14);}});
  rocks.forEach((r,i)=>{const dx=r.x-ship.x,dy=r.y-(ship.y-5);if(ship.inv<=0&&dx*dx+dy*dy<(r.r+22)*(r.r+22)){rocks.splice(i,1);shield-=28;ship.inv=1.1;shake=12;burst(r.x,r.y,'#ff9d55',18);if(shield<=0){shield=0;end(false);} }});
  if(elapsed>=60) end(true);
  ui.score.textContent=String(score).padStart(4,'0');ui.shield.style.width=shield+'%';
}

function drawSpace(){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#070b20');g.addColorStop(.58,'#101832');g.addColorStop(1,'#162849');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // nebula
  let ng=ctx.createRadialGradient(760,90,10,760,90,300);ng.addColorStop(0,'rgba(86,54,150,.18)');ng.addColorStop(1,'rgba(86,54,150,0)');ctx.fillStyle=ng;ctx.fillRect(400,0,560,390);
  // stars
  stars.forEach(s=>{s.y+=s.s*0.00035*elapsed*0?0:0.001;});
  for(const s of stars){ctx.globalAlpha=.35+.5*Math.sin(elapsed*1.8+s.a*6);ctx.fillStyle='#cfeaff';ctx.fillRect(s.x,(s.y+elapsed*s.s*.14)%H,s.r,s.r);}ctx.globalAlpha=1;
  // planet horizon
  ctx.beginPath();ctx.arc(800,610,240,Math.PI*1.05,Math.PI*1.95);ctx.fillStyle='#6c78bb';ctx.fill();ctx.beginPath();ctx.arc(800,610,224,Math.PI*1.05,Math.PI*1.95);ctx.fillStyle='#263a79';ctx.fill();
  ctx.fillStyle='rgba(120,190,255,.12)';ctx.beginPath();ctx.ellipse(760,492,180,18,-.18,0,Math.PI*2);ctx.fill();
}

function drawShip(){
  ctx.save();ctx.translate(ship.x,ship.y);ctx.rotate(ship.tilt);
  if(ship.inv>0&&Math.floor(ship.inv*12)%2===0)ctx.globalAlpha=.35;
  // engine glow
  const eg=ctx.createRadialGradient(0,26,2,0,26,38);eg.addColorStop(0,'rgba(126,252,255,.9)');eg.addColorStop(.35,'rgba(49,133,255,.55)');eg.addColorStop(1,'rgba(49,133,255,0)');ctx.fillStyle=eg;ctx.beginPath();ctx.ellipse(0,28,25,38,0,0,Math.PI*2);ctx.fill();
  // wings
  ctx.fillStyle='#8bc5da';ctx.beginPath();ctx.moveTo(-16,-5);ctx.lineTo(-38,25);ctx.lineTo(-20,29);ctx.lineTo(-8,12);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(16,-5);ctx.lineTo(38,25);ctx.lineTo(20,29);ctx.lineTo(8,12);ctx.closePath();ctx.fill();
  // body
  ctx.fillStyle='#d6eff3';ctx.beginPath();ctx.moveTo(0,-38);ctx.lineTo(18,10);ctx.lineTo(11,28);ctx.lineTo(-11,28);ctx.lineTo(-18,10);ctx.closePath();ctx.fill();
  ctx.fillStyle='#315da9';ctx.beginPath();ctx.moveTo(-15,8);ctx.lineTo(-26,20);ctx.lineTo(-15,18);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(15,8);ctx.lineTo(26,20);ctx.lineTo(15,18);ctx.closePath();ctx.fill();
  // cockpit
  ctx.fillStyle='#49a8dd';ctx.beginPath();ctx.moveTo(0,-24);ctx.quadraticCurveTo(10,-14,8,2);ctx.lineTo(-8,2);ctx.quadraticCurveTo(-10,-14,0,-24);ctx.fill();
  ctx.fillStyle='#b8f7ff';ctx.fillRect(-3,-17,6,13);
  ctx.restore();
}

function drawCrystal(c){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.spin);ctx.shadowBlur=18;ctx.shadowColor='#63fff2';ctx.fillStyle='#85fff3';ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(10,-2);ctx.lineTo(6,12);ctx.lineTo(-6,12);ctx.lineTo(-10,-2);ctx.closePath();ctx.fill();ctx.fillStyle='#d4fff9';ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(2,2);ctx.lineTo(-6,12);ctx.closePath();ctx.fill();ctx.restore();}
function drawRock(r){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(r.rot);ctx.fillStyle='#586071';ctx.strokeStyle='#8c93a0';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2, rr=r.r*(.75+((i*37)%10)/30);const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(30,35,48,.45)';ctx.beginPath();ctx.arc(-r.r*.18,-r.r*.15,r.r*.28,0,Math.PI*2);ctx.fill();ctx.restore();}

function render(){drawSpace();crystals.forEach(drawCrystal);rocks.forEach(drawRock);particles.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);});ctx.globalAlpha=1;if(state==='playing'||state==='paused')drawShip();}
function loop(now){const dt=Math.min((now-last)/1000,.033);last=now;if(state==='playing')update(dt);render();requestAnimationFrame(loop);}requestAnimationFrame(loop);
