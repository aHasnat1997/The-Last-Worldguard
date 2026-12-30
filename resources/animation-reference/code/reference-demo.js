// Reference only: how the demo triggers effects, hit-stop, shake and combos. META = {animations, vfx} from metadata/.
/*PLAYER*/
(async()=>{
const {animations:A,vfx:V}=META,cv=document.getElementById('c'),ctx=cv.getContext('2d'),W=1280,H=640,G=585,SC=1.05,K=.7,$=i=>document.getElementById(i);
const [as,vs]=await Promise.all([loadSheets(A),loadSheets(V)]);
const keys={};let fx=[],shots=[],slow=false,useFx=true,shake=0,inspect='',insF=0,insT=0,playing=true;
const spawn=(n,x,y,f=1,s=SC,o={})=>{if(!useFx)return;const a=new Animator(V,vs);a.play(n);const e={a,x,y,f,s,...o};fx.push(e);return e;};
const CHAIN={attack_light:'attack_combo_02',attack_combo_02:'attack_combo_03'};
const HIT={attack_light:['hit_reaction',150,.06],attack_combo_02:['hit_reaction',220,.08],attack_combo_03:['heavy_hit',700,.11],attack_heavy:['knockdown',620,.14],uppercut:['knockdown',420,.13],special_attack:['knockback',900,.1],ultimate_attack:['knockdown',950,.2]};
const BUSY=/attack|uppercut|hit|knock|get_up|dash|landing|victory|defeat|death|block_reaction|jump/;
class Fighter{constructor(x,f){Object.assign(this,{x,f,y:0,v:0,vy:0,buf:'',ctl:{}});const a=this.a=new Animator(A,as);a.onEvent=(e,n)=>this.event(e,n);a.onEnd=n=>this.end(n);a.play('idle');}
 get n(){return this.a.name}
 end(n){if(n==='jump_start'){this.vy=1160;this.a.play('jump_air');}else if(n==='knockdown')setTimeout(()=>this.n==='knockdown'&&this.a.play('get_up'),350);else if(n==='block_reaction'&&this.ctl.block)this.a.play('block');else if(!/^(jump_air|block|crouch|defeat|death)$/.test(n))this.a.play('idle');}
 act(n){if(this.y>0)return;const cur=this.n;if(n==='attack_light'&&CHAIN[cur]){this.buf=CHAIN[cur];return;}if(BUSY.test(cur))return;this.buf='';this.f=this.o.x>=this.x?1:-1;this.a.play(n,{restart:true});}
 event(e,n){const m=A[n],p=m.suggestedHitPoint,fxX=p&&this.x+this.f*p.x*SC,fxY=p&&G+p.y*SC;
  if(e.type==='charge_start'&&n==='special_attack')this.ch=spawn('charge_aura',this.x-this.f*95*K,G-215*K,this.f,1.45*(.75));
  if(e.type==='attack_start'){if(n!=='special_attack')this.v=this.f*(n==='attack_light'?180:330);if(this.ch){fx=fx.filter(q=>q!==this.ch);this.ch=null;}if(n==='uppercut')spawn('trail_uppercut',this.x,G,this.f);if(n==='attack_heavy'||n==='ultimate_attack')spawn('trail_heavy',this.x,G,this.f);}
  if(e.type==='roar'){spawn('impact_heavy',this.x,G-220*K,1,1.45*(1.1));shake=10;}
  if(e.type==='projectile_spawn'){shots.push({x:this.x+this.f*250*K,y:G-265*K,f:this.f,by:this,a:(()=>{const a=new Animator(V,vs);a.play('meteor_projectile');return a})()});spawn('punch_burst',this.x+this.f*230*K,G-265*K,this.f,1.45*(.8));}
  if(e.type==='impact'&&p){if(n==='attack_light'||n==='attack_combo_02'||n==='attack_combo_03')spawn('punch_burst',fxX,fxY,this.f,1.45*(n==='attack_light'?.5:.72));
   if(n==='attack_heavy'){spawn('ground_burst',fxX,G,this.f,1.45*(.75));spawn('dust',fxX,G,this.f,1.45*(.9));shake=12;}
   if(n==='ultimate_attack'){spawn('ground_burst',fxX,G,this.f,1.5);spawn('impact_heavy',fxX,G-70,1,1.45*(1.3));spawn('dust',fxX,G,1,1.45*(1.6));shake=26;}
   const gap=(this.o.x-this.x)*this.f,r=n==='ultimate_attack'?430:p.x*SC+70;if(gap>10&&gap<r&&this.o.y<90)this.land(n);}
  if(e.type==='ground_contact')spawn('dust',this.x+(n==='landing'?0:-this.f*60),G,1,1.45*(.75));
  if(e.type==='recovery_start'&&this.buf&&CHAIN[n]===this.buf){const b=this.buf;this.buf='';this.a.play(b);}}
 land(n){const o=this.o,h=HIT[n];if(/knockdown|get_up|death/.test(o.n))return;const y=G-(n==='attack_heavy'?170:235)*K,x=o.x-this.f*22;
  if(o.n==='block'||o.n==='block_reaction'){o.a.play('block_reaction',{restart:true});o.v=this.f*h[1]*.45;spawn('block_sparks',o.x-this.f*62,y,this.f,1.45*(.8));this.a.freeze(.05);o.a.freeze(.05);return;}
  if(o.ch){fx=fx.filter(q=>q!==o.ch);o.ch=null;}o.buf='';o.y=0;o.vy=0;o.f=-this.f;o.a.play(h[0],{restart:true});o.v=this.f*h[1];this.a.freeze(h[2]);o.a.freeze(h[2]);shake=Math.max(shake,h[2]*90);const big=h[2]>.1;spawn(big?'impact_heavy':'impact_small',x,y,this.f,big?1.15:1.1);}
 step(dt){const c=this.ctl,a=this.a;
  if(!BUSY.test(this.n)){const d=(c.right?1:0)-(c.left?1:0),face=this.o.x>=this.x?1:-1;
   if(c.block){if(this.n!=='block')a.play('block');}else if(c.down){if(this.n!=='crouch')a.play('crouch');}
   else if(c.up||this.tap>performance.now()){this.tap=0;this.jd=d;a.play('jump_start');}
   else if(d){this.f=face;const n=d===face?(c.run?'run':'walk_forward'):'walk_backward';a.play(n);this.x+=d*Math.abs(A[n].suggestedMoveSpeed)*SC*dt;}
   else{this.f=face;const near=Math.abs(this.o.x-this.x)<300;const n=near?'idle_combat':'idle';if(this.n!==n)a.play(n);}}
  if(a.freezeTime<=0){if(this.n==='dash')this.x+=this.f*620*dt*(a.frame>1&&a.frame<6?1:.15);if(this.n==='jump_air'){this.x+=(this.jd||0)*330*dt;this.vy-=3500*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=0;a.play('landing');}}this.x+=this.v*dt;this.v*=Math.exp(-5.5*dt);}
  this.x=Math.max(110,Math.min(W-110,this.x));a.update(dt);}}
const me=new Fighter(400,1),foe=new Fighter(860,-1);me.o=foe;foe.o=me;let think=1;
const MOVES=[['Back','A','left',1],['Forward','D','right',1],['Run','Shift','run',1],['Jump','W','up',1],['Crouch','S','down',1],['Block','L','block',1],['Punch combo','J','attack_light'],['Slam','K','attack_heavy'],['Uppercut','U','uppercut'],['Meteor','I','special_attack'],['Ultimate','O','ultimate_attack'],['Dash','E','dash'],['Taunt','V','victory']];
const map={arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down'},doMap={};
for(const [t,k,id,hold] of MOVES){const b=document.createElement('button');b.textContent=t;const q=document.createElement('kbd');q.textContent=k;b.append(q);if(hold){map[k.toLowerCase()]=id;b.onpointerdown=()=>{me.ctl[id]=1;if(id==='up')me.tap=performance.now()+150;};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>me.ctl[id]=0;if(id==='run'){b.onpointerup=b.onpointerleave=b.onpointercancel=null;b.onpointerdown=()=>{me.ctl.run=!me.ctl.run;b.setAttribute('aria-pressed',!!me.ctl.run)};}}else{doMap[k.toLowerCase()]=id;b.className='hit';b.onclick=()=>me.act(id);}$('moves').append(b);}
addEventListener('keydown',e=>{if(e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(map[k]){me.ctl[map[k]]=1;if(map[k]==='up'&&!e.repeat)me.tap=performance.now()+150;if(k.startsWith('arrow'))e.preventDefault();}else if(doMap[k]&&!e.repeat)me.act(doMap[k]);});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(map[k])me.ctl[map[k]]=0});addEventListener('blur',()=>me.ctl={});
const tog=(e,v)=>e.currentTarget.setAttribute('aria-pressed',v);$('slow').onclick=e=>tog(e,slow=!slow);$('fx').onclick=e=>tog(e,useFx=!useFx);$('play').onclick=e=>tog(e,playing=!playing);
for(const [l,M] of [['Animations',A],['Effects',V]]){const g=document.createElement('optgroup');g.label=l;for(const n in M)g.append(new Option(n,n));$('pick').append(g);}
const step=d=>{if(!inspect)return;playing=false;$('play').setAttribute('aria-pressed',false);const m=A[inspect]||V[inspect];insF=(insF+d+m.frameCount)%m.frameCount};
$('pick').onchange=e=>{inspect=e.target.value;insF=insT=0;e.target.blur()};$('foe').onchange=e=>e.target.blur();$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
const bg=document.createElement('canvas');bg.width=W+80;bg.height=H+80;{const q=bg.getContext('2d');q.translate(40,40);const g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,'#16394a');g.addColorStop(.6,'#3f8a8c');g.addColorStop(.86,'#cfe0b8');q.fillStyle=g;q.fillRect(-40,-40,W+80,H+80);
 q.fillStyle='#e9f0cd';q.beginPath();q.arc(300,190,74,0,7);q.fill();q.fillStyle='#8fc0ae';q.beginPath();q.arc(1030,130,30,0,7);q.fill();
 const hill=(c,y,a,s,w)=>{q.fillStyle=c;q.beginPath();q.moveTo(-40,H+40);for(let x=-40;x<=W+40;x+=w)q.lineTo(x,y-a*Math.abs(Math.sin(x*s+y))-a*.35*Math.abs(Math.sin(x*s*2.7)));q.lineTo(W+40,H+40);q.fill();};hill('#2f6d74',470,170,.0062,46);hill('#22525c',520,110,.0095,38);
 q.fillStyle='#17333d';for(const x of [70,1140]){q.fillRect(x,210,74,340);q.fillRect(x-14,196,102,26);q.fillRect(x-14,520,102,30);}
 q.fillStyle='#183039';q.fillRect(-40,545,W+80,140);q.fillStyle='#27505a';q.fillRect(-40,545,W+80,8);q.strokeStyle='#10242c';q.lineWidth=3;for(let i=-3;i<=9;i++){q.beginPath();q.moveTo(640+(i*160-480)*.8,553);q.lineTo(640+(i*160-480)*1.5,H+40);q.stroke();}}
const shadow=o=>{ctx.fillStyle='#07131a66';ctx.beginPath();ctx.ellipse(o.x,G+3,120*(1-o.y/500),12,0,0,7);ctx.fill()};
window.__t={me,foe};let last=performance.now();
function tick(now){let dt=Math.min(.05,(now-last)/1000);last=now;if(slow)dt*=.25;ctx.setTransform(1,0,0,1,0,0);
 ctx.drawImage(bg,-40+(Math.random()-.5)*shake,-40+(Math.random()-.5)*shake);
 if(inspect){const isV=!!V[inspect],m=isV?V[inspect]:A[inspect];if(playing){insT+=dt;if(insT>1/m.fps){insT=0;insF=(insF+1)%m.frameCount;}}const r=frameRect(m,insF),mid=isV&&m.originY<m.frameHeight*.7,y=mid?330:G,k=SC;
  ctx.drawImage((isV?vs:as)[inspect],r.sx,r.sy,m.frameWidth,m.frameHeight,600-m.originX*k,y-m.originY*k,m.frameWidth*k,m.frameHeight*k);const ev=(m.events||[]).filter(e=>e.frame===insF).map(e=>e.type).join(', ');$('info').textContent=`frame ${insF} of 0-${m.frameCount-1}, ${m.fps} fps ${ev}`;shake=0;
 }else{$('info').textContent='';const mode=$('foe').value;foe.ctl={block:mode==='block'};if(mode==='fight'){think-=dt;const d=Math.abs(me.x-foe.x);if(d>250){foe.ctl[me.x<foe.x?'left':'right']=1;}else if(/attack|upper/.test(me.n)&&me.a.frame<3&&think<.7)foe.ctl.block=1;if(think<0){think=.8+Math.random();foe.act(d>420?'special_attack':['attack_light','attack_light','uppercut','attack_heavy'][Math.random()*4|0]);if(foe.n==='attack_light'&&Math.random()>.4)foe.buf='attack_combo_02';}}
  me.step(dt);foe.step(dt);const g=195-Math.abs(me.x-foe.x);if(g>0&&me.y<150&&!/knockdown|get_up/.test(foe.n+me.n)){const s=me.x<foe.x?1:-1;me.x-=s*g/2;foe.x+=s*g/2;}
  for(const s of shots){s.x+=s.f*820*dt;s.a.update(dt);const o=s.by.o;if(Math.abs(s.x-o.x)<60&&o.y<150&&!/knockdown|get_up/.test(o.n)){s.dead=1;s.by.land('special_attack');}if(s.x<-300||s.x>W+300)s.dead=1;}shots=shots.filter(s=>!s.dead);
  fx.forEach(f=>f.a.update(dt));fx=fx.filter(f=>!f.a.finished&&!(f===me.ch&&me.n!=='special_attack')&&!(f===foe.ch&&foe.n!=='special_attack'));shake*=Math.exp(-12*dt);if(shake<.4)shake=0;
  shadow(foe);shadow(me);const dr=(o,p2)=>{ctx.filter=p2?'hue-rotate(165deg) saturate(1.1)':'none';o.a.draw(ctx,o.x,G-o.y,{facing:o.f,scale:SC});ctx.filter='none';};const top=/attack|upper/.test(foe.n)&&!/attack|upper/.test(me.n);top?(dr(me),dr(foe,1)):(dr(foe,1),dr(me));
  if(useFx)for(const s of shots)s.a.draw(ctx,s.x,s.y,{facing:s.f,scale:1.15});for(const f of fx)f.a.draw(ctx,f.x,f.y,{facing:f.f,scale:f.s});}
 requestAnimationFrame(tick);}
requestAnimationFrame(tick);})();
