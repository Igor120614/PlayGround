const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const endScreen = document.getElementById('endScreen');
const hint = document.getElementById('hint');
const missionFill = document.getElementById('missionFill');
const missionText = document.getElementById('missionText');
const timeEl = document.getElementById('time');

let W=0,H=0,DPR=1, active=false, ended=false, tool='ember';
let startTime=0, elapsed=0, sparks=[], smoke=[], embers=[];
let progress=0, mouse={x:-100,y:-100}, shake=0;

const nodes = [
  [-.34,.22],[-.14,.24],[.08,.18],[.31,.25],
  [-.31,-.06],[-.08,-.14],[.14,-.08],[.34,-.11]
].map(v=>({rx:v[0],ry:v[1],lit:false,heat:0,progress:0,neighbors:[]}));

// Neighbor graph makes fire spread gradually from ignited points.
nodes.forEach((a,i)=>{nodes.forEach((b,j)=>{if(i!==j && Math.hypot(a.rx-b.rx,a.ry-b.ry)<.27)a.neighbors.push(j)})});

function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2);
  W=innerWidth; H=innerHeight;
  canvas.width=W*DPR; canvas.height=H*DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
addEventListener('resize',resize); resize();

function houseRect(){
  const mobile=W<700;
  const w=Math.min(mobile?W*.82:W*.46,620);
  const h=w*.68;
  return {x:(mobile?W*.52:W*.57)-w/2,y:H*.62-h/2,w,h};
}

function nodePos(n){
  const r=houseRect();
  return {x:r.x+r.w*(n.rx+.5), y:r.y+r.h*(n.ry+.5)};
}

function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}

function drawBackground(t){
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#b9c0ba'); sky.addColorStop(.62,'#d8cfbb'); sky.addColorStop(1,'#9b9278');
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);

  ctx.fillStyle='rgba(76,81,73,.12)';
  for(let i=0;i<7;i++){
    const x=((i*230+t*.003)% (W+300))-150;
    ctx.beginPath();ctx.ellipse(x,H*.30+(i%3)*20,140,28,0,0,Math.PI*2);ctx.fill();
  }

  // 3D ground plane with a subtle perspective grid.
  const horizon=H*.68;
  ctx.fillStyle='#777b6d';ctx.fillRect(0,horizon,W,H-horizon);
  ctx.strokeStyle='rgba(225,218,194,.18)';ctx.lineWidth=1;
  for(let i=0;i<14;i++){
    const p=i/13, y=horizon+Math.pow(p,1.55)*(H-horizon);
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
  }
  for(let i=-8;i<=8;i++){
    ctx.beginPath();ctx.moveTo(W*.5+i*18,horizon);ctx.lineTo(W*.5+i*W*.09,H);ctx.stroke();
  }
}

function drawHouse(t){
  const r=houseRect(), n=Math.max(r.w/13,18);
  ctx.save();
  if(shake>0){ctx.translate((Math.random-.5)*shake,(Math.random-.5)*shake);shake*=.88}

  // Ground shadow and 3D side extrusion.
  ctx.fillStyle='rgba(25,27,25,.24)';ctx.beginPath();ctx.ellipse(r.x+r.w*.52,r.y+r.h*.99,r.w*.58,r.h*.10,-.08,0,7);ctx.fill();
  ctx.fillStyle='#59584f';ctx.beginPath();ctx.moveTo(r.x+r.w,r.y+r.h*.26);ctx.lineTo(r.x+r.w*1.10,r.y+r.h*.34);ctx.lineTo(r.x+r.w*1.10,r.y+r.h);ctx.lineTo(r.x+r.w,r.y+r.h*.93);ctx.closePath();ctx.fill();

  // Front wall.
  ctx.fillStyle='#777764';ctx.fillRect(r.x,r.y+r.h*.26,r.w,r.h*.67);
  ctx.fillStyle='rgba(237,226,198,.13)';
  for(let y=r.y+r.h*.28;y<r.y+r.h*.93;y+=n*.72)ctx.fillRect(r.x,y,r.w,2);

  // Perspective roof and side plane.
  ctx.fillStyle='#302f2b';
  ctx.beginPath();ctx.moveTo(r.x-r.w*.08,r.y+r.h*.28);ctx.lineTo(r.x+r.w*.50,r.y-r.h*.12);ctx.lineTo(r.x+r.w*1.08,r.y+r.h*.28);ctx.lineTo(r.x+r.w,r.y+r.h*.38);ctx.lineTo(r.x+r.w*.50,r.y+r.h*.02);ctx.lineTo(r.x,r.y+r.h*.38);ctx.closePath();ctx.fill();
  ctx.fillStyle='#242522';
  ctx.beginPath();ctx.moveTo(r.x+r.w*1.08,r.y+r.h*.28);ctx.lineTo(r.x+r.w*1.18,r.y+r.h*.34);ctx.lineTo(r.x+r.w*1.10,r.y+r.h*.38);ctx.lineTo(r.x+r.w,r.y+r.h*.38);ctx.closePath();ctx.fill();

  ctx.strokeStyle='rgba(238,226,198,.13)';ctx.lineWidth=2;
  for(let i=-2;i<8;i++){ctx.beginPath();ctx.moveTo(r.x+i*n,r.y+r.h*.29);ctx.lineTo(r.x+r.w*.50,r.y-r.h*.10+(i%3)*2);ctx.stroke()}

  // Windows and door gain depth with offset frames.
  ctx.fillStyle='#252827';
  ctx.fillRect(r.x+r.w*.12,r.y+r.h*.42,r.w*.17,r.h*.23);
  ctx.fillRect(r.x+r.w*.71,r.y+r.h*.42,r.w*.17,r.h*.23);
  ctx.fillRect(r.x+r.w*.43,r.y+r.h*.46,r.w*.16,r.h*.54);
  ctx.fillStyle='#35362f';ctx.fillRect(r.x+r.w*.135,r.y+r.h*.435,r.w*.14,r.h*.02);
  ctx.fillStyle='#b89e73';ctx.fillRect(r.x+r.w*.455,r.y+r.h*.48,r.w*.11,r.h*.06);

  // chimney
  ctx.fillStyle='#45443d';ctx.fillRect(r.x+r.w*.72,r.y-r.h*.07,r.w*.09,r.h*.20);

  // fire damage by node
  nodes.forEach(nod=>{
    if(nod.lit){
      const p=nodePos(nod);
      const radius=35+nod.progress*55;
      const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
      g.addColorStop(0,'rgba(255,82,18,.95)');g.addColorStop(.45,'rgba(180,55,20,.58)');g.addColorStop(1,'rgba(44,38,31,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,7);ctx.fill();

      for(let i=0;i<3;i++){
        const fx=p.x+(i-1)*12+Math.sin(t*.008+i)*7;
        const fy=p.y-18-nod.progress*20-Math.abs(Math.sin(t*.006+i))*12;
        ctx.fillStyle=i===1?'#fff3a2':'#ff631a';
        ctx.beginPath();ctx.moveTo(fx,fy+18);ctx.quadraticCurveTo(fx-13,fy+3,fx,fy-12-Math.sin(t*.01+i)*8);ctx.quadraticCurveTo(fx+14,fy+4,fx,fy+18);ctx.fill();
      }
    }
  });

  // burned coverage silhouette
  const all=Math.max(progress/nodes.length,0);
  if(all>.75){ctx.fillStyle=`rgba(28,29,28,${(all-.75)*1.2})`;ctx.fillRect(r.x,r.y+r.h*.22,r.w,r.h*.78)}

  nodes.forEach(nod=>{
    const p=nodePos(nod);
    ctx.beginPath();ctx.arc(p.x,p.y,nod.lit?10:8,0,7);
    ctx.fillStyle=nod.lit?'#ff6a20':'#d94a20';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='rgba(255,238,205,.8)';ctx.stroke();
    if(!nod.lit){ctx.beginPath();ctx.arc(p.x,p.y,13+Math.sin(t*.006)*3,0,7);ctx.strokeStyle='rgba(255,104,42,.28)';ctx.stroke()}
  });
  ctx.restore();
}

function updateParticles(){
  embers.forEach((p,i)=>{p.x+=p.vx;p.y+=p.vy;p.vy-=.015;p.life-=.012;if(p.life<=0)embers.splice(i,1)});
  smoke.forEach((p,i)=>{p.x+=p.vx;p.y-=p.vy;p.r+=.15;p.life-=.008;if(p.life<=0)smoke.splice(i,1)});
}
function drawParticles(){
  embers.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle='#ffb12a';ctx.fillRect(p.x,p.y,2,2)});
  smoke.forEach(p=>{ctx.globalAlpha=p.life*.4;ctx.fillStyle='#302f29';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()});
  ctx.globalAlpha=1;
}

let spreadClock=0;
function loop(t){
  if(active&&!ended){elapsed=(performance.now()-startTime)/1000}
  drawBackground(t);drawHouse(t);updateParticles();drawParticles();
  nodes.forEach(nod=>{if(nod.lit)nod.progress=Math.min(1,nod.progress+.0018)});

  // Slow, local chain reaction: every few seconds, an adjacent node catches.
  if(active&&!ended){
    spreadClock+=1/60;
    if(spreadClock>3.2){
      spreadClock=0;
      const lit=nodes.filter(n=>n.lit);
      if(lit.length<nodes.length){
        const source=lit[Math.floor(Math.random()*lit.length)];
        const candidates=source.neighbors.map(i=>nodes[i]).filter(n=>!n.lit);
        if(candidates.length){
          const target=candidates[Math.floor(Math.random()*candidates.length)];
          target.lit=true;target.progress=.05;target.heat=1;progress++;updateMission();shake=3;
          const p=nodePos(target);burst(p.x,p.y);
          if(progress===nodes.length)winSoon();
        }
      }
    }
  }
  timeEl.textContent=formatTime(elapsed);
  requestAnimationFrame(loop);
}

function formatTime(s){const m=Math.floor(s/60),sec=Math.floor(s%60);return String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0')}

function igniteAt(x,y){
  if(!active||ended)return;
  let hit=null,dist=999;
  nodes.forEach(nod=>{const p=nodePos(nod),d=Math.hypot(p.x-x,p.y-y);if(d<dist&&d<32){hit=nod;dist=d}});
  if(!hit)return;
  if(tool==='foam'){hit.heat=Math.max(0,hit.heat-.8);return}
  if(!hit.lit){hit.lit=true;hit.heat=1;progress++;shake=5;hint.classList.add('hidden');updateMission();burst(x,y)}
  if(progress===nodes.length) winSoon();
}

function burst(x,y){
  for(let i=0;i<24;i++)embers.push({x,y,vx:(Math.random-.5)*3,vy:Math.random*3,life:.7+Math.random*.3});
  for(let i=0;i<12;i++)smoke.push({x:x+(Math.random-.5)*25,y:y+(Math.random-.5)*15,vx:(Math.random-.5)*.5,vy:.3+Math.random*.6,r:5+Math.random*8,life:.8+Math.random*.2});
}

function updateMission(){missionFill.style.width=(progress/nodes.length*100)+'%';missionText.textContent=`ПІДПАЛЕНО ${progress} / ${nodes.length} ВУЗЛІВ`}
function winSoon(){setTimeout(()=>{ended=true;endScreen.classList.remove('hidden');document.getElementById('finalTime').textContent=formatTime(elapsed)},900)}

canvas.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
canvas.addEventListener('pointerdown',e=>{igniteAt(e.clientX,e.clientY)});

document.querySelectorAll('.tool').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tool').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');tool=b.dataset.tool});
addEventListener('keydown',e=>{if(e.key==='1')document.querySelector('[data-tool="ember"]').click();if(e.key==='2')document.querySelector('[data-tool="foam"]').click()});

document.getElementById('startBtn').onclick=()=>{startScreen.classList.add('hidden');active=true;startTime=performance.now();hint.classList.remove('hidden')};
document.getElementById('restartBtn').onclick=()=>location.reload();
document.getElementById('soundBtn').onclick=e=>{e.currentTarget.textContent=e.currentTarget.textContent==='♪'?'×':'♪'};
requestAnimationFrame(loop);
