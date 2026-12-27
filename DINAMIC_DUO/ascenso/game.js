(()=>{'use strict';
const $=id=>document.getElementById(id), c=$('screen'), g=c.getContext('2d');
const W=1000,H=560,N=49,TOP=180,STEP=115,WORLD=TOP+(N-1)*STEP+150;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rnd=n=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const notes=[['ABISMO.','Avance desde la oscuridad de mis dias en un rumbo inexistente, como un fantasma y sirviente obedeciendo mi naturaleza, sin ser mas que alguien existente por la vida y metodo de aquellos que me criaron'],['LUCERO.','A lo lejos en mi oscuridad vi un lucero, una pizca de luz en toda mi ocuridad, tan hermosa pero tan lejos, que mis alma marchita no podia mas que contemplarla como un moribundo retoño.'],['ACENDER.','Pero ante mis ojos acendieron los brazos de aquel lucero para calmar mi llanto, mi tristeza, mis dudas y mi pesar, solo debia trepar y acender y asi mismo nunca estaria solo nunca mas.'],['EL CAMINO.','En el camino la dificultad se hacia mayor pero ese lucero lo vale y aunque me cueste alcanzarlo lo lograre, porque aquella luz es la unica que me ilumina y no la perdere por debilidad, luchare para estar con ella.'],['Tu y yo.','Acendi desde el abismo oscuro con dificultad tropecé y cai, pero estar contigo mi estrella, mi lucero, valio cada intento, que este muerto en vida, ya no esta muerto y vive en tu amor.']];
let mode='menu',p,plats=[],anchors=[],enemies=[],hearts=[],coins=[],pages=[],shots=[],sparks=[],keys={},rope=null,cam=0,t=0,last=0,acc=0,life=3,score=0,checkpoint=0,muted=false,ac=null,nextBeat=0,beat=0,face=1,notice='',noticeTime=0,after=null,attackCD=0,slashTime=0,comboStep=0,comboTimer=0;
const palette=[['#130f2b','#392044','#75334c','#ff9563'],['#172440','#294568','#487f99','#9fe7e3'],['#30244d','#614574','#a56886','#ffd1a0'],['#3c2c54','#80536b','#d78a73','#ffe6a5']];
const names=['ABISMO','NEBLINA','OCASO','CIMA'];
function zone(i){return i<12?0:i<24?1:i<36?2:3;}
function tone(freq,dur=.12,type='square',vol=.035,end=freq){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();let o=ac.createOscillator(),v=ac.createGain(),now=ac.currentTime;o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(30,end),now+dur);v.gain.setValueAtTime(vol,now);v.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(v);v.connect(ac.destination);o.start();o.stop(now+dur+.01);}catch(e){}}
function sfx(k){let a={jump:[360, .13,650],double:[560,.15,900],dash:[180,.16,700],hook:[700,.13,300],hit:[180,.22,65],coin:[850,.13,1350],heart:[500,.25,1000],kill:[280,.16,100],land:[130,.06,90],note:[600,.35,1100],win:[650,.5,1300]}[k];if(a)tone(a[0],a[1],k==='hit'?'triangle':'square',.045,a[2]);}
const melody=[0,3,7,10,7,3,5,7, 0,3,8,12,10,7,5,3, -2,2,5,9,7,5,2,5, -5,0,3,7,5,3,2,7];
function music(){if(muted||mode!=='play'||!ac)return;let now=ac.currentTime;if(nextBeat<now)nextBeat=now+.03;if(nextBeat>now+.06)return;let root=[130.81,146.83,164.81,174.61][zone(p.i)],n=melody[beat%32];tone(root*Math.pow(2,n/12),.17,'triangle',.018);if(beat%4===0)tone(root/2,.32,'square',.012);nextBeat+=.21;beat++;}
function build(){plats=[];anchors=[];enemies=[];hearts=[];coins=[];pages=[];shots=[];sparks=[];let x=420;
 for(let i=0;i<N;i++){let z=zone(i),w=i===0?220:i===N-1?210:Math.round((z===0?175:z===1?145:z===2?125:110)+rnd(i+7)*35);let y=WORLD-100-i*STEP;
 if(i){let dir=(Math.floor((i-1)/2)%2===0?1:-1);let delta= z===0?125:z===1?165:z===2?190:205; x=clamp(x+dir*(delta+Math.round(rnd(i)*45)),55,W-55-w);if(Math.abs(x-plats[i-1].x)<65)x=clamp(x-dir*110,55,W-55-w);}
 let q={i,x,y,w,base:x,kind:i>5&&i<N-2?(i%9===0?'spring':i%7===0?'fragile':i%6===0?'moving':'solid'):'solid',breakAt:0};plats.push(q);
 if(i>0){let a={x:clamp(x+w/2+(i%2?28:-28),35,965),y:y-65,i};anchors.push(a);}
 if(i>1&&i<N-1){coins.push({x:x+w/2,y:y-32,got:false,i});if(i%5===0)hearts.push({x:x+w*.72,y:y-30,got:false,i});if(i>=8&&i%3===0)enemies.push({x:x+w*.5,y:y-90,home:x+w*.5,alive:true,i,phase:i});}
 }
 [2,14,26,38].forEach((i,n)=>{let q=plats[i];pages.push({x:q.x+q.w*.35,y:q.y-32,i,n,got:false});});let q=plats[N-1];pages.push({x:q.x+q.w*.5,y:q.y-35,i:N-1,n:4,got:false});
}
function spawn(i=0){let q=plats[i];p={x:q.x+q.w*.5-13,y:q.y-40,w:26,h:40,vx:0,vy:0,jumps:0,ground:true,grace:7,buffer:0,dash:0,dashCD:0,hookCD:0,inv:70,i};rope=null;face=1;cam=clamp(p.y-310,0,WORLD-H);keys={};}
function reset(){build();life=3;score=0;checkpoint=0;t=0;beat=0;attackCD=0;slashTime=0;comboStep=0;comboTimer=0;spawn();hud();}
function hud(){$('life').textContent='♥ '.repeat(life)+'♡ '.repeat(3-life);$('coins').textContent='◆ '+score;$('zone').textContent=names[zone(p.i)];}
function panel(title,msg,button,callback){$('title').textContent=title;$('message').textContent=msg;$('action').textContent=button;$('overlay').classList.remove('fade-out');$('overlay').style.display='grid';after=callback;}
function resume(){mode='play';keys={};acc=0;last=performance.now();nextBeat=0;$('overlay').classList.add('fade-out');setTimeout(()=>{if(mode==='play')$('overlay').style.display='none';},300);if(!muted){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();}catch(e){}}}
function read(n){mode='note';keys={};rope=null;sfx(n===4?'win':'note');panel(notes[n][0],notes[n][1],n===4?'FINALIZAR':'CONTINUAR',()=>{if(n===4){mode='won';if(window.parent&&window.parent!==window)window.parent.postMessage('ASCENSO_COMPLETADO','*');panel('ASCENSO COMPLETADO','Llegaste a la cima. Regresando a DINAMIC DUO…','VOLVER',()=>{});}else resume();});}
function start(){
 reset();resume();
 try{
  let el=document.documentElement;
  const enterFullscreen=()=>{
   try{
    if(screen.orientation&&screen.orientation.lock){
     screen.orientation.lock('landscape').catch(()=>{});
    }
   }catch(e){}
  };
  if(!document.fullscreenElement&&el.requestFullscreen){
   el.requestFullscreen().then(enterFullscreen).catch(enterFullscreen);
  }else enterFullscreen();
 }catch(e){}
}
function pause(){if(mode==='play'){mode='pause';keys={};panel('PAUSA','El ascenso está detenido.','CONTINUAR',resume);}else if(mode==='pause')resume();}
function burst(x,y,col,n=12){for(let j=0;j<n;j++){let a=Math.random()*6.28,s=1+Math.random()*4;sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:18+Math.random()*16,col});}}
function hurt(){if(p.inv>0)return;life--;sfx('hit');burst(p.x+13,p.y+20,'#ff8e82',20);if(life<=0){mode='over';panel('FIN DEL VIAJE','Puedes volver a intentarlo.','REINTENTAR',start);}else{spawn(checkpoint);p.inv=110;}hud();}
function jump(){if(mode==='play')p.buffer=7;}
function dash(){if(mode!=='play'||p.dashCD>0)return;rope=null;p.dash=11;p.dashCD=45;p.vy=0;p.inv=Math.max(p.inv,12);sfx('dash');}function attack(){
 if(mode!=='play'||attackCD>0)return;
 if(comboTimer<=0)comboStep=0;
 comboStep=(comboStep%3)+1;
 comboTimer=38;
 attackCD=12;
 slashTime=comboStep===3?18:13;
 sfx('hook');
 let cx=p.x+13+face*(comboStep===3?43:35),cy=p.y+18;
 let range=comboStep===3?62:47;
 let hit=false;
 for(let e of enemies){
  if(!e.alive)continue;
  let b=enemyPos(e);
  if(Math.abs(b.x-cx)<range&&Math.abs(b.y-cy)<(comboStep===3?48:38)&&(b.x-(p.x+13))*face>-8){
   e.alive=false;hit=true;burst(b.x,b.y,comboStep===3?'#ffe08a':'#ffb36f',comboStep===3?25:18);
  }
 }
 if(hit)sfx('kill');
}
function anchorPos(a){let q=plats[a.i];return {x:a.x+(px(q)-q.base),y:a.y};}
function px(q){return q.base+(q.kind==='moving'?Math.sin(t*.025+q.i)*32:0);}
function enemyPos(e){return {x:e.x,y:e.y+Math.sin(t*.055+e.phase)*9};}
function fire(){if(mode!=='play'||p.hookCD>0)return;p.hookCD=60;let cx=p.x+13,cy=p.y+18,best=null,dist=330;
 for(let a of anchors){let b=anchorPos(a),d=Math.hypot(b.x-cx,b.y-cy);if(b.y<cy+12&&d<dist){best=b;dist=d;}}
 let target=null,ed=330;for(let e of enemies)if(e.alive){let b=enemyPos(e),d=Math.hypot(b.x-cx,b.y-cy);if(d<ed&&(b.x-cx)*face>-20){target=e;ed=d;}}
 if(target&&ed<dist+35){let b=enemyPos(target);shots.push({x:cx,y:cy,tx:b.x,ty:b.y,target,life:24});sfx('hook');return;}
 if(best){rope=best;p.vy=Math.min(0,p.vy);p.dash=0;sfx('hook');}else{shots.push({x:cx,y:cy,tx:cx+face*170,ty:cy,life:12});sfx('hook');}}
function update(){t++;music();if(mode!=='play')return;
 for(let k of ['inv','dashCD','hookCD','buffer','grace'])if(p[k]>0)p[k]--;
 if(attackCD>0)attackCD--;
 if(comboTimer>0)comboTimer--;
 let dir=(keys.right?1:0)-(keys.left?1:0);if(dir)face=dir;
 if(p.buffer>0&&(p.ground||p.grace>0||p.jumps<2)){let first=p.ground||p.grace>0;p.jumps=first?1:Math.max(1,p.jumps)+1;p.vy=first?-17:-15;p.ground=false;p.grace=0;p.buffer=0;rope=null;sfx(first?'jump':'double');burst(p.x+13,p.y+39,'#a7f8ed',7);}
 let oldY=p.y,oldGround=p.ground,oldX=p.x;
 if(slashTime>0)slashTime--;if(p.dash>0){p.vx=face*17;p.vy=0;p.dash--;if(t%2===0)burst(p.x+13,p.y+20,'#b8b0ff',3);}else{p.vx+=(dir*6.4-p.vx)*.24;p.vy=Math.min(17,p.vy+.58);}
 if(rope){let dx=rope.x-(p.x+13),dy=rope.y-(p.y+18),d=Math.hypot(dx,dy);if(d<27||d>390){rope=null;p.vy=Math.min(p.vy,-9);}else{p.vx=clamp(p.vx+dx/d*1.6,-11,11);p.vy=clamp(p.vy+dy/d*2,-16,12);}}
 p.x=clamp(p.x+p.vx,0,W-p.w);p.y+=p.vy;p.ground=false;
 if(p.vy>=0){let hits=plats.filter(q=>(!q.breakAt||t<q.breakAt)&&p.x+p.w>px(q)&&p.x<px(q)+q.w&&oldY+p.h<=q.y+3&&p.y+p.h>=q.y).sort((a,b)=>a.y-b.y);if(hits.length){let q=hits[0];p.y=q.y-p.h;p.vy=0;p.ground=true;p.jumps=0;p.grace=7;rope=null;p.i=Math.max(p.i,q.i);if(q.i%12===0)checkpoint=q.i;if(q.kind==='moving'&&oldGround)p.x=clamp(p.x+px(q)-(q.base+Math.sin((t-1)*.025+q.i)*32),0,W-p.w);if(q.kind==='fragile'&&!q.breakAt)q.breakAt=t+55;if(q.kind==='spring'){p.vy=-23;p.ground=false;p.jumps=1;sfx('double');}else if(!oldGround)sfx('land');}}
 for(let o of coins)if(!o.got&&Math.hypot(p.x+13-o.x,p.y+20-o.y)<28){o.got=true;score++;sfx('coin');burst(o.x,o.y,'#ffdc75');}
 for(let o of hearts)if(!o.got&&Math.hypot(p.x+13-o.x,p.y+20-o.y)<30){o.got=true;life=Math.min(3,life+1);sfx('heart');burst(o.x,o.y,'#ff829b');}
 for(let e of enemies)if(e.alive){let dx=p.x+13-e.x,dy=p.y+20-e.y,d=Math.hypot(dx,dy);if(d<420&&d>1){e.x+=dx/d*(1.15+zone(e.i)*.25);e.y+=dy/d*(1.15+zone(e.i)*.25);}let b=enemyPos(e);if(Math.hypot(p.x+13-b.x,p.y+20-b.y)<26){if(p.dash>0){e.alive=false;sfx('kill');burst(b.x,b.y,'#ff9b74');}else hurt();if(mode!=='play')return;}}
 for(let s of shots){s.life--;if(s.target&&s.life===18&&s.target.alive){s.target.alive=false;sfx('kill');burst(s.target.x,s.target.y,'#ff9b74',18);}}shots=shots.filter(s=>s.life>0);
 for(let o of pages)if(!o.got&&Math.hypot(p.x+13-o.x,p.y+20-o.y)<32){if(o.n===4&&pages.slice(0,4).some(n=>!n.got)){if(!noticeTime){notice='Faltan notas por recoger';noticeTime=150;}continue;}o.got=true;read(o.n);break;}
 if(noticeTime>0)noticeTime--;if(p.y>WORLD+80)hurt();
 let target=clamp(p.y-300,0,WORLD-H);cam+=(target-cam)*.14;
 sparks.forEach(s=>{s.x+=s.vx;s.y+=s.vy;s.vy+=.1;s.life--;});sparks=sparks.filter(s=>s.life>0);hud();
}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h);}
function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
function glow(x,y,r,col){g.save();g.shadowColor=col;g.shadowBlur=16;circle(x,y,r,col);g.restore();}
function ridge(y,base,amp,step,col,offset){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+step;x+=step){let i=Math.floor((x+offset)/step);g.lineTo(x,y-rnd(i+base)*amp);}g.lineTo(W,H);g.closePath();g.fill();}
function background(){let z=zone(p.i),pal=palette[z],grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,pal[0]);grad.addColorStop(.65,pal[1]);grad.addColorStop(1,pal[2]);g.fillStyle=grad;g.fillRect(0,0,W,H);
 let sy=110+Math.sin(cam*.001)*35;g.save();g.shadowBlur=35;g.shadowColor=pal[3];circle(790,sy,43+z*5,pal[3]);g.restore();circle(790,sy,30+z*5,'#fff0c7');
 for(let i=0;i<100;i++){let x=rnd(i+400)*W,y=((rnd(i+100)*H+cam*.035)%H);let a=.35+.45*(.5+.5*Math.sin(t*.025+i));g.globalAlpha=a;rect(x,y,i%9===0?4:2,2,'#fff4d8');if(i%13===0)rect(x+1,y-2,2,7,'#fff4d8');}g.globalAlpha=1;
 ridge(330,31,95,45,pal[1],cam*.07);ridge(410,80,105,34,pal[2],cam*.13);ridge(505,120,100,27,pal[1],cam*.23);
 for(let i=0;i<22;i++){let x=(rnd(i+900)*W+Math.sin(t*.009+i)*14),y=(rnd(i+700)*H+cam*.11)%H;g.globalAlpha=.16;rect(x,y,20+rnd(i)*45,3,pal[3]);}g.globalAlpha=1;
}
function platform(q){let y=q.y-cam;if(y<-35||y>H+30)return;let x=px(q),pal=palette[zone(q.i)];if(q.breakAt&&t>=q.breakAt)return;
 rect(x+5,y+10,q.w,17,'#11132988');rect(x,y,q.w,19,pal[1]);rect(x,y,q.w,5,pal[3]);rect(x+3,y+6,q.w-6,8,pal[2]);for(let i=7;i<q.w-5;i+=15){rect(x+i,y+8,7,3,pal[1]);rect(x+i+3,y+15,5,3,'#171b35');}
 if(q.kind==='moving'){rect(x+q.w/2-12,y+7,24,5,'#8ee8ff');}if(q.kind==='fragile'){for(let i=20;i<q.w;i+=35)rect(x+i,y+4,3,13,'#271e3d');}if(q.kind==='spring'){rect(x+q.w/2-17,y-5,34,5,'#9df4cf');}}
function anchor(a){let b=anchorPos(a),y=b.y-cam;if(y<-25||y>H+25)return;let near=Math.hypot(b.x-p.x-13,b.y-p.y-18)<330&&b.y<p.y+30;g.save();g.translate(b.x,y);if(near){g.strokeStyle='#a8f5ff';g.lineWidth=2;g.setLineDash([5,5]);g.lineDashOffset=-t*.5;g.beginPath();g.arc(0,0,17+Math.sin(t*.08)*2,0,Math.PI*2);g.stroke();g.setLineDash([]);g.globalAlpha=.5;circle(0,0,12,'#6de5ff');g.globalAlpha=1;}g.rotate(Math.PI/4);rect(-7,-7,14,14,'#24294e');rect(-5,-5,10,10,'#80e6ff');rect(-2,-2,4,4,'#fff');g.restore();}
function collectible(o,type){if(o.got)return;let y=o.y-cam+Math.sin(t*.06+o.i)*4;if(y<-25||y>H+25)return;let x=o.x;g.save();if(type==='coin'){glow(x,y,10,'#f9c457');rect(x-3,y-6,6,12,'#fff2a6');}else if(type==='heart'){g.fillStyle='#ff7f9d';g.beginPath();g.moveTo(x,y+11);g.lineTo(x-12,y-1);g.bezierCurveTo(x-16,y-12,x-4,y-15,x,y-7);g.bezierCurveTo(x+5,y-15,x+16,y-12,x+12,y-1);g.closePath();g.fill();}else{glow(x,y,15,'#e9bd70');rect(x-9,y-11,18,22,'#fff0c3');rect(x-5,y-5,10,2,'#a47a56');rect(x-5,y,10,2,'#a47a56');rect(x-5,y+5,7,2,'#a47a56');}g.restore();}
function enemy(e){if(!e.alive)return;let b=enemyPos(e),y=b.y-cam;if(y<-30||y>H+30)return;let x=b.x;g.save();glow(x,y,15,'#d65c80');rect(x-11,y-9,22,15,'#632e56');rect(x-8,y-13,16,5,'#ef8298');rect(x-8,y-3,16,5,'#ffe3aa');rect(x-5,y-3,3,5,'#29223d');rect(x+3,y-3,3,5,'#29223d');rect(x-10,y+10,5,3,'#f5a0a8');rect(x+5,y+10,5,3,'#f5a0a8');g.restore();}
function hero(){if(p.inv>0&&Math.floor(t/5)%2===0&&mode==='play')return;let x=p.x+13,y=p.y-cam;g.save();g.translate(Math.round(x),Math.round(y));g.scale(face,1);let run=p.ground&&Math.abs(p.vx)>1?Math.sin(t*.4)*3:0;rect(-11,1,22,8,'#28213b');rect(-13,7,26,8,'#443052');rect(-8,10,18,10,'#f5bb91');rect(4,11,3,4,'#29213a');rect(-9,20,19,13,'#344c73');rect(-9,20,16,4,'#a9e8ed');rect(-12,23,5,9,'#6685a8');rect(8,23,5,8,'#f5bb91');rect(-8,32,7,7+run,'#35486b');rect(2,32,7,7-run,'#35486b');rect(-10,37+run,10,3,'#191c34');rect(2,37-run,10,3,'#191c34');rect(-13,18,21,4,'#ffcf6d');rect(-23-Math.abs(p.vx),20,12,4,'#e98a55');g.restore();}
function render(){background();for(let a of anchors)anchor(a);plats.forEach(platform);coins.forEach(o=>collectible(o,'coin'));hearts.forEach(o=>collectible(o,'heart'));pages.forEach(o=>collectible(o,'note'));enemies.forEach(enemy);
 if(rope){g.strokeStyle='#a7f4ff';g.lineWidth=3;g.beginPath();g.moveTo(p.x+13,p.y+18-cam);g.lineTo(rope.x,rope.y-cam);g.stroke();}
 for(let s of shots){let f=1-s.life/24;g.strokeStyle='#c9faff';g.lineWidth=3;g.beginPath();g.moveTo(s.x,s.y-cam);g.lineTo(s.x+(s.tx-s.x)*f,s.y+(s.ty-s.y)*f-cam);g.stroke();}
 if(noticeTime>0){g.fillStyle='#10172bcc';g.fillRect(350,75,300,34);g.fillStyle='#fff';g.font='16px system-ui';g.textAlign='center';g.fillText(notice,500,98);g.textAlign='left';}for(let s of sparks){g.globalAlpha=Math.min(1,s.life/12);rect(s.x,s.y-cam,4,4,s.col);}g.globalAlpha=1;if(slashTime>0){let x=p.x+13+face*25,y=p.y+18-cam;g.save();g.translate(x,y);g.scale(face,1);g.strokeStyle=comboStep===3?'#ffe08a':'#e9fbff';g.lineWidth=comboStep===3?9:6;g.lineCap='round';g.shadowColor='#80eaff';g.shadowBlur=18;g.beginPath();g.arc(0,0,comboStep===3?48:34,-.95,.95);g.stroke();g.restore();}hero();}
function loop(now){let elapsed=Math.min(100,now-(last||now));last=now;if(mode==='play'){acc+=elapsed;while(acc>=1000/60){update();acc-=1000/60;if(mode!=='play'){acc=0;break;}}}render();requestAnimationFrame(loop);}
// Un único evento click: funciona con ratón, teclado y pantalla táctil sin
// ejecutar dos veces la acción ni dejar bloqueado el botón tras un toque.
$('action').addEventListener('click',e=>{
 e.preventDefault();
 e.stopPropagation();
 const fn=after;
 if(typeof fn==='function')fn();
});
$('pause').onclick=pause;$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'♩':'♫';if(!muted&&mode==='play')sfx('coin');};
const actions={jump,dash,hook:fire,attack};
for(let b of document.querySelectorAll('[data-key]')){let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='play')return;b.setPointerCapture(e.pointerId);b.classList.add('active');if(k==='left'||k==='right')keys[k]=true;else actions[k]();});for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{b.classList.remove('active');keys[k]=false;});}
document.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup',' ','a','d','w','x','e','j','f','escape'].includes(k)&&mode==='play')e.preventDefault();if(mode!=='play'){if(k==='escape'&&mode==='pause')pause();return;}if(k==='a'||k==='arrowleft')keys.left=true;if(k==='d'||k==='arrowright')keys.right=true;if(e.repeat)return;if(k===' '||k==='w'||k==='arrowup')jump();if(k==='x')dash();if(k==='e')fire();if(k==='j'||k==='f')attack();if(k==='escape')pause();});
document.addEventListener('keyup',e=>{let k=e.key.toLowerCase();if(k==='a'||k==='arrowleft')keys.left=false;if(k==='d'||k==='arrowright')keys.right=false;});window.addEventListener('blur',()=>{keys={};if(mode==='play')pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
// The final note is unlocked only after the four earlier notes have been read.
reset();panel('ASCENSO','Del abismo al sol','JUGAR',start);requestAnimationFrame(loop);
})();
