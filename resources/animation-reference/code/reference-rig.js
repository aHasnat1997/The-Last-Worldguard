/* Procedural hand-inked fighter. Every frame is redrawn from a pose. */
const CELL=768, OX=330, OY=700, S=1.28, R=Math.PI/180;
const INK='#1b1324';
const P={skin:['#4b4d63','#20202f','#9aa6d6'],rock:['#5d5a68','#29252f','#aeb4d8'],pants:['#c9b38a','#7d6450','#f4e6c2'],
 cop:['#b9693a','#64302a','#f3b277'],teal:['#1d6f78','#123f50','#58bdb8'],fire:['#ff9a26','#d9431a','#ffe67a'],dark:['#33283a','#1c1524','#6a5a78']};
const dk=(h,k=.74)=>{const n=parseInt(h.slice(1),16);const f=(s,b)=>Math.round(((n>>s)&255)*k+b*(1-k)).toString(16).padStart(2,'0');return '#'+f(16,38)+f(8,26)+f(0,58)};
const FAR={};for(const k in P)FAR[k]=P[k].map(c=>dk(c));
const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y}), pol=(l,d)=>({x:l*Math.cos(d*R),y:l*Math.sin(d*R)});
const lerp=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
const rot=(p,d)=>({x:p.x*Math.cos(d*R)-p.y*Math.sin(d*R),y:p.x*Math.sin(d*R)+p.y*Math.cos(d*R)});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let g;
/* closed Catmull-Rom */
function blob(pts,ten=6){const p=new Path2D(),n=pts.length;p.moveTo(pts[0].x,pts[0].y);
 for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],b=pts[i],c=pts[(i+1)%n],d=pts[(i+2)%n];
  p.bezierCurveTo(b.x+(c.x-a.x)/ten,b.y+(c.y-a.y)/ten,c.x-(d.x-b.x)/ten,c.y-(d.y-b.y)/ten,c.x,c.y);}p.closePath();return p;}
/* bone-following shape; prof=[[t,left,right]...] */
function seg(A,B,prof){const a=Math.atan2(B.y-A.y,B.x-A.x),n={x:-Math.sin(a),y:Math.cos(a)},L=[],Rr=[];
 for(const [t,l,r] of prof){const c=mix(A,B,t);L.push({x:c.x-n.x*l,y:c.y-n.y*l});Rr.unshift({x:c.x+n.x*r,y:c.y+n.y*r});}return blob([...L,...Rr]);}
function loc(d,o,a,sx=1,sy=1){const p=new Path2D();p.addPath(new Path2D(d),new DOMMatrix().translate(o.x,o.y).rotate(a).scale(sx,sy));return p;}
/* ink + cel shading */
function part(paths,c,o={}){const u=new Path2D();[].concat(paths).forEach(p=>u.addPath(p));const w=o.w??4.6;
 g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;
 if(w){g.lineWidth=w;g.stroke(u);g.save();g.translate(-1.1,1.4);g.stroke(u);g.restore();}
 const s=o.s??6,h=o.hi===0?0:o.hi??2.6;g.save();g.clip(u);g.fillStyle=h?c[2]:c[1];g.fillRect(-900,-900,1800,1800);
 g.save();if(h){const m=new Path2D();m.addPath(u,new DOMMatrix().translate(-h,h*.9));g.clip(m);g.fillStyle=c[1];g.fillRect(-900,-900,1800,1800);}
 g.translate(s,-s*.75);g.fillStyle=c[0];g.fill(u);g.restore();
 if(o.in)o.in();g.restore();}
function line(p,w=2.2,c=INK){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p);}
function ik(A,T,l1,l2,s){let d=dist(A,T);const k=d>(l1+l2)*.995?d/((l1+l2)*.995):1;l1*=k;l2*=k;d=Math.max(d,Math.abs(l1-l2)+1);
 const a=Math.atan2(T.y-A.y,T.x-A.x),b=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
 return {x:A.x+l1*Math.cos(a+s*b),y:A.y+l1*Math.sin(a+s*b)};}

/* KORRUN - original meteor brawler. Basalt skin, molten seams, flame crest, bone-coloured fight trousers. */
const L={th:84,sh:84,ua:64,fa:62,sp:108};
const HOT='#ffd968',EMB='#e0521a';let GL=1;
const cm=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),Math.max(0,Math.min(1,t)))).toString(16).padStart(2,'0')).join('');
function crack(p,k=1){line(p,4.6*k,cm('#15101c',EMB,GL));line(p,2*k,cm('#4a3038',HOT,GL));}
function solve(p){const j={};j.pel={x:p.px,y:-p.ph};j.ch=add(j.pel,rot({x:0,y:-L.sp*p.st},p.lean));
 j.mid=add(mix(j.pel,j.ch,.42),rot({x:p.bend,y:0},p.lean));const ca=j.ca=p.lean+p.cu,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 j.sn=add(j.ch,rot({x:-58*c+2*s,y:12+p.shr},ca));j.sf=add(j.ch,rot({x:50*c-6*s,y:8+p.shr},ca));j.nk=add(j.ch,rot({x:6,y:-6},ca));
 j.en=add(j.sn,pol(L.ua,p.a1));j.hn=add(j.en,pol(L.fa*p.as,p.a2));j.ef=add(j.sf,pol(L.ua,p.b1));j.hf=add(j.ef,pol(L.fa*p.bs,p.b2));
 for(const [S,Em,H] of [['sn','en','hn'],['sf','ef','hf']]){const fl=-20;if(j[H].y>fl||j[Em].y>-18){const T={x:j[H].x,y:Math.min(fl,j[H].y)};const u=ik(j[S],T,L.ua,L.fa,1),v=ik(j[S],T,L.ua,L.fa,-1);j[Em]=u.y<v.y?u:v;j[H]=T;}}
 const foot=(x,l,a)=>{const v=a>=0?{x:26,y:0}:{x:-15,y:0},r=rot({x:-v.x,y:-22},a);return {x:x+v.x+r.x,y:-l+r.y};};
 j.an=foot(p.nx,p.ny,p.na);j.af=foot(p.fx,p.fy,p.fa);
 j.pn=add(j.pel,rot({x:-17*c,y:2},p.lean*.8));j.pf=add(j.pel,rot({x:17*c,y:0},p.lean*.8));
 j.kn=ik(j.pn,j.an,L.th,L.sh,-1);j.kf=ik(j.pf,j.af,L.th,L.sh,-1);
 const nearHit=p.tr!==1;j.tip=nearHit?add(j.hn,pol(26,p.a2)):add(j.hf,pol(26,p.b2));j.base=nearHit?mix(j.sn,j.en,.6):mix(j.sf,j.ef,.6);
 [[12,-71],[-1,-72],[-13,-66],[-21,-55],[-23,-41]].forEach(([x,y],i)=>j['c'+i]=add(j.nk,rot({x:x*1.07,y:y*1.07},p.head+ca)));j.flap=add(j.pel,rot({x:lerp(12,24,s),y:6},p.lean*.7));return j;}
const LOC=loc;
/* bone-local drawing: x 0..60 along the bone, -y is the front */
function bone(A,B,d,len=60){const a=Math.atan2(B.y-A.y,B.x-A.x)/R,k=dist(A,B)/len;return loc(d,A,a,k,1);}
function leg(H,K,A,fa,c){
 // stone foot
 part(loc('M-17,-16 L12,-17 C15,-8 22,-3 32,2 C40,6 42,14 39,22 L-18,22 C-21,12 -20,0 -17,-16 Z',A,fa),c.rock,{s:7,in(){
  line(loc('M24,22 L22,13 L27,6 M33,22 L31,14 L34,8 M-19,12 L-6,9 L2,14',A,fa),2);}});
 if(c===P)crack(loc('M-10,-6 L-3,0 L-7,8 L2,12 L10,7',A,fa),.7);
 // shin wrap, then loose trouser gathered below the knee
 part(seg(K,A,[[.3,17,20],[.5,17,22],[.8,15,16],[1,15,15],[1.06,13,13]]),c.cop,{s:7,in(){
  line(bone(K,A,'M22,-24 L30,24 M32,-24 L40,24 M42,-24 L50,24 M52,-22 L59,22'),2);line(bone(K,A,'M23,-22 L30,8 M33,-22 L40,6 M43,-22 L49,6'),1.5,c.cop[2]);}});
 part([seg(H,K,[[-.14,20,20],[.05,31,30],[.35,33,31],[.7,29,27],[1,25,25],[1.1,14,14]]),seg(K,A,[[-.12,14,14],[0,25,25],[.2,25,31],[.38,21,27],[.45,16,19]])],c.pants,{s:11,in(){
  line(bone(H,K,'M14,-30 C24,-18 40,-14 58,-20 M10,14 C26,8 44,10 60,22 M40,-28 C46,-20 54,-16 62,-16'),2,c.pants[1]);
  line(bone(H,K,'M-6,-12 C12,-4 34,-4 50,2'),1.7,c.pants[1]);
  line(bone(K,A,'M2,-20 C8,-8 8,6 0,18 M10,-22 C16,-10 18,8 14,26 M20,-16 L26,-4 M20,4 L26,14'),2,c.pants[1]);
  g.fillStyle=INK;g.globalAlpha=.85;g.fill(bone(K,A,'M16,28 L27,8 L25,26 Z M20,-22 L27,-6 L27,-20Z'));g.globalAlpha=1;}});
}
function fist(H,a,c,open){
 if(open){part(loc('M-12,-15 L6,-19 L24,-25 L30,-18 L16,-9 L36,-12 L39,-4 L18,-1 L36,4 L35,12 L15,9 L24,19 L17,24 L-2,17 L-13,13 Z',H,a),c.rock,{s:7});return;}
 part(loc('M-13,-16 L4,-23 L22,-20 L29,-9 L29,8 L21,19 L3,21 L-13,14 Z',H,a),c.rock,{s:8,hi:3,in(){
  line(loc('M12,-22 L15,-10 L12,0 L15,10 L11,21 M15,-10 L30,-10 M12,0 L30,-1 M15,10 L28,9',H,a),2.2);
  g.fillStyle=INK;g.fill(loc('M-12,14 L4,10 L11,20 L2,22Z',H,a));}});
 crack(loc('M-9,-9 L-1,-4 L-4,4 L5,8 M-1,-4 L7,-13',H,a),c===P?.85:.6);
}
function arm(Sh,E,H,c,open){const a=Math.atan2(H.y-E.y,H.x-E.x)/R,n=c===P;
 part([seg(Sh,E,[[-.3,18,18],[-.05,32,31],[.22,32,31],[.45,27,27],[.68,27,24],[.95,18,18],[1.1,9,9]]),seg(E,H,[[-.12,10,10],[.08,21,21],[.36,25,25],[.7,20,20],[1,15,15]])],c.skin,{s:11,hi:3.2,in(){
  // deltoid, biceps, triceps, forearm
  g.fillStyle=c.skin[1];g.fill(bone(Sh,E,'M20,-34 C30,-16 32,-6 26,4 C34,-4 38,-18 34,-34 Z M24,34 C34,18 48,12 62,14 L62,8 C46,6 30,10 20,34Z'));
  line(bone(Sh,E,'M22,-34 C30,-16 30,2 20,14 M30,-8 C42,-4 54,-8 62,-14 M27,20 C40,8 54,8 62,12 M-2,-20 C6,-12 12,-2 12,12'),2.2);
  line(bone(Sh,E,'M34,-22 C44,-24 52,-20 56,-14 M4,-26 C12,-22 16,-16 18,-10'),2.2,c.skin[2]);
  line(bone(E,H,'M4,-6 C20,-14 36,-12 52,-4 M6,8 C20,16 34,14 50,6 M14,0 C26,2 38,2 50,0'),2);
  g.fillStyle=INK;g.globalAlpha=.7;g.fill(bone(E,H,'M2,12 C16,22 32,20 48,14 L44,26 L6,26Z'));g.globalAlpha=1;}});
 crack(bone(E,H,'M14,-10 L22,-3 L19,5 L30,10 L38,4 L46,8 M22,-3 L33,-9'),n?.85:.6);
 part(seg(E,H,[[.72,20,20],[.77,23,23],[.93,22,22],[.98,19,19]]),c.cop,{s:6,w:4.2,in(){line(bone(E,H,'M50,-24 L50,24'),1.8);}});
 fist(H,a,c,open);
 // natural basalt shoulder plate
 const u=Math.atan2(E.y-Sh.y,E.x-Sh.x)/R;
 part(loc('M-24,-16 L-15,-32 L6,-37 L22,-29 L25,-12 L14,-3 L20,12 L10,27 L-8,32 L-23,20 L-28,2 Z',Sh,u*.55+50*.45,1,1),c.rock,{s:9,hi:3.4,in(){
  line(loc('M-15,-32 L-7,-13 L14,-3 M-7,-13 L-14,6 L-8,32 M-14,6 L-28,2 M-14,6 L6,10 L10,27',Sh,u*.55+22.5),2.1);}});
 if(n)crack(loc('M-7,-13 L-14,6 L-8,20 M-14,6 L-2,8',Sh,u*.55+22.5),.9);
}
function flames(cs,ws){for(const L of [[1.0,INK,3.2],[1,P.fire[1],0],[.72,P.fire[0],0],[.38,P.fire[2],0]])ws[0]>1&&cs.forEach((c,i)=>flame(c.map(q=>({x:lerp(c[0].x,q.x,Math.min(1,.35+GL*.65)),y:lerp(c[0].y,q.y,Math.min(1,.35+GL*.65))})),ws[i],[L]));}
function flame(ch,w,LS){for(const [k,col,o] of LS){const n=ch.length,A=[],B=[];for(let i=0;i<n;i++){const t=i/(n-1),p=ch[Math.max(0,i-1)],q=ch[Math.min(n-1,i+1)],a=Math.atan2(q.y-p.y,q.x-p.x),r=w*k*Math.pow(1-t,.8)*(1+.9*Math.sin(t*3.1))*(k<1&&t>.75?.4:1)+(i==n-1?0:o);
  A.push({x:ch[i].x+Math.sin(a)*r,y:ch[i].y-Math.cos(a)*r});B.unshift({x:ch[i].x-Math.sin(a)*r,y:ch[i].y+Math.cos(a)*r});}g.fillStyle=col;g.fill(blob([...A,...B]));}}
function head(j,p,ch){const N=j.nk,a=p.head+j.ca,loc=(d,o,q)=>LOC(d,o,q,1.07,1.07),D=(d,q,o)=>part(loc(d,N,a),q,o),I=(d,w,c)=>line(loc(d,N,a),w,c),F=(d,c)=>{g.fillStyle=c;g.fill(loc(d,N,a));},ex=p.ex;
 const y=ex==1?6:0;
 D(`M-25,-34 L-24,-54 L-12,-70 L8,-75 L24,-67 L30,-54 L29,-44 L33,-39 L31,-26 L31,-14 L27,${2+y} L16,${9+y} L4,${7+y} L-9,-4 L-18,-16 Z`,P.skin,{s:8,hi:3,in(){
  F('M22,-25 L18,-17 L8,-12 L6,8 L-10,-3 L-19,-16 L-24,-30 L-9,-19 L3,-24 L16,-27Z',P.skin[1]);
  F('M8,-27 L15,-24 L12,-15 L5,-19Z',P.skin[0]);
  I('M-10,-22 L3,-12 L8,5 M-24,-46 L-10,-52 L-2,-62 M24,-14 L28,-15',1.8);}});
 // ear plate
 D('M-19,-44 L-9,-46 L-6,-34 L-10,-22 L-18,-26 Z',P.rock,{s:4,w:3.6});
 // eyes
 F('M3,-41 L18,-36 L18,-31 L6,-32 Z M22,-35 L31,-40 L31,-33 L23,-31 Z',INK);
 if(ex==2)I('M6,-37 L16,-34 M30,-38 L23,-34',2.2,cm('#4a3038',HOT,GL));else{F('M4,-41 L18,-36 L17,-30 L7,-32Z M22,-35 L32,-40 L31,-33 L23,-30Z',P.fire[0]);F('M7,-38.5 L17,-34.5 L15,-31.5 L9,-33Z M23,-34 L31,-38 L30,-33.5 L24,-31.5Z','#fff2b0');}
 // heavy brow
 D(ex==2?'M-2,-46 L12,-50 L19,-43 L31,-47 L33,-40 L19,-37 L1,-39Z':'M-3,-52 L10,-51 L19,-42 L30,-49 L34,-43 L31,-38 L20,-35 L14,-37 L0,-42 Z',P.rock,{s:4,w:3.4});
 // nose
 F('M19,-36 L25,-35 L34,-24 L30,-19 L20,-20Z',P.skin[0]);I('M24,-35 L34,-24 L30,-19 L22,-20',2.2);
 // mouth and stone chin guard
 if(ex==1){F('M11,-15 L30,-14 L27,1 L14,2Z','#2a0b10');F('M13,-14 L29,-13 L28,-9 L14,-10Z M16,1 L26,0 L25,-3 L17,-2Z','#efe3cf');I('M11,-15 L30,-14 L27,1 L14,2Z',2.2);}
 else if(ex==2){F('M11,-13 L30,-13 L28,-4 L13,-5Z','#efe3cf');I('M11,-13 L30,-13 L28,-4 L13,-5Z M17,-13 L17,-5 M23,-13 L23,-5',2);}
 else I('M10,-9 L18,-13 L30,-11 M16,-5 L26,-5',2.3);
 D(`M9,${1+y} L18,${-1+y} L28,${-2+y} L28,${6+y} L18,${14+y} L8,${11+y} Z`,P.rock,{s:4,w:3.6});
 crack(loc('M10,-66 L15,-58 L11,-52 M-14,-62 L-10,-52 L-16,-46',N,a),.75);
 crack(loc('M2,-24 L8,-19 L5,-10',N,a),.6);
}
function torso(j,p){const ca=j.ca,W=v=>v<.55?lerp(56,50,v/.55):lerp(50,37,(v-.55)/.45);
 const F=(v,x)=>{const a=add(j.ch,rot({x,y:2},ca)),m=add(j.mid,rot({x,y:0},(p.lean*2+ca)/3)),b=add(j.pel,rot({x,y:-4},p.lean*.8));return v<.55?mix(a,m,v/.55):mix(m,b,(v-.55)/.45);};
 const sx=lerp(1,.8,Math.abs(Math.sin(p.yaw))),pt=(u,v)=>F(v,W(v)*sx*Math.sin(u+p.yaw));
 const vis=(u)=>Math.cos(u+p.yaw)>.02;
 const curve=(list,close)=>{const q=new Path2D();let on=false;for(let i=0;i<list.length-1;i++){const [u0,v0]=list[i],[u1,v1]=list[i+1];for(let k=0;k<=8;k++){const u=lerp(u0,u1,k/8),v=lerp(v0,v1,k/8);if(!vis(u)&&!close){on=false;continue;}const c=Math.max(-1.55,Math.min(1.55,u+p.yaw))-p.yaw,z=pt(c,v);on?q.lineTo(z.x,z.y):q.moveTo(z.x,z.y);on=true;}}if(close)q.closePath();return q;};
 const e=(v,s)=>F(v,W(v)*sx*s);
 // neck and traps
 part([blob([add(j.nk,rot({x:-20,y:-22},ca)),add(j.ch,rot({x:-46*sx,y:8},ca)),add(j.ch,rot({x:44*sx,y:8},ca)),add(j.nk,rot({x:18,y:-14},ca))],8)],P.skin,{s:10,in(){line(loc('M-14,-20 L-4,4 M12,-14 L2,6',j.nk,ca),2);}});
 part(blob([e(-.02,-.8),e(.1,-1.04),e(.3,-1.08),e(.6,-.98),e(.85,-.92),e(1.04,-.95),e(1.06,0),e(1.04,.95),e(.85,.92),e(.6,.98),e(.3,1.08),e(.1,1.04),e(-.02,.8)],7),P.skin,{s:13,hi:3.6,in(){
  const sh=q=>{g.fillStyle=P.skin[1];g.fill(q);};
  // chest underside, sternum, abdominal blocks and serratus
  sh(curve([[-1.25,.26],[-.7,.42],[-.1,.36],[0,.3],[.1,.36],[.7,.42],[1.25,.26],[1.25,.34],[.7,.49],[0,.43],[-.7,.49],[-1.25,.34]],1));
  sh(curve([[-.07,.06],[.07,.06],[.06,.98],[-.06,.98]],1));
  for(const s of [-1,1]){line(curve([[s*1.25,.24],[s*.75,.43],[s*.12,.37],[0,.28]]),2.6);line(curve([[s*.12,.07],[s*.7,.1],[s*1.15,.02]]),2);
   for(const v of [.56,.7,.84])line(curve([[s*.03,v],[s*.4,v+.012],[s*.52,v-.04]]),2.2);
   line(curve([[s*.5,.5],[s*.6,.68],[s*.48,.98]]),2.3);
   for(const v of [.46,.55,.64])line(curve([[s*1.3,v],[s*.95,v+.045],[s*.82,v+.01]]),2);
   line(curve([[s*.95,.82],[s*.65,.9],[s*.45,1]]),2.2);
   line(curve([[s*.2,.13],[s*.6,.16],[s*.95,.15]]),2.2,P.skin[2]);
   for(const v of [.52,.65,.79])line(curve([[s*.1,v],[s*.36,v]]),2,P.skin[2]);
   // back
   line(curve([[s*2.1,.1],[s*2.45,.34],[s*2.95,.3]]),2.4);line(curve([[s*1.8,.5],[s*2.4,.62],[s*2.95,.9]]),2.4);}
  line(curve([[0,.08],[0,.98]]),2.2);line(curve([[Math.PI,.05],[Math.PI,.98]]),3);line(curve([[-Math.PI,.05],[-Math.PI,.98]]),3);
  // off-centre molten fault running from the collarbone to the ribs
  crack(curve([[-.95,.06],[-.62,.16],[-.74,.27],[-.3,.33],[-.4,.47],[-.72,.56],[-.62,.72]]));crack(curve([[-.62,.16],[-.25,.13],[-.1,.2],[.2,.17]]),.85);crack(curve([[-.4,.47],[-.14,.55],[-.2,.63]]),.8);crack(curve([[.62,.6],[.78,.7],[.62,.8]]),.8);
  crack(curve([[-2.2,.15],[-2.5,.3],[-2.3,.45],[-2.7,.62]]),.95);}});
}
function belt(j,p){const a=p.lean*.8,V=o=>add(j.pel,rot(o,a));part(blob([V({x:-39,y:-17}),V({x:0,y:-11}),V({x:39,y:-17}),V({x:41,y:3}),V({x:0,y:11}),V({x:-41,y:3})],7),P.cop,{s:6,in(){
  const q=new Path2D();for(const x of [-26,-12,2,16,30]){const m=V({x,y:-18}),n=V({x:x+1,y:12});q.moveTo(m.x,m.y);q.lineTo(n.x,n.y);}line(q,2.2);}});}
function cloth(ch,w,c){const n=ch.length,A=[],B=[];for(let i=0;i<n;i++){const p=ch[Math.max(0,i-1)],q=ch[Math.min(n-1,i+1)],a=Math.atan2(q.y-p.y,q.x-p.x),k=w(i/(n-1));A.push({x:ch[i].x+Math.sin(a)*k,y:ch[i].y-Math.cos(a)*k});B.unshift({x:ch[i].x-Math.sin(a)*k,y:ch[i].y+Math.cos(a)*k});}
 const e=ch[n-1],f=ch[n-2],a=Math.atan2(e.y-f.y,e.x-f.x);A.push({x:e.x+Math.cos(a)*13,y:e.y+Math.sin(a)*13});
 part(blob([...A,...B],8),c,{s:6,in(){const q=new Path2D();q.moveTo(ch[0].x-4,ch[0].y);ch.slice(1).forEach(z=>q.lineTo(z.x-3,z.y));line(q,2,c[1]);const m=new Path2D();const z=ch[n-1];m.arc(z.x,z.y-4,5,0,7);line(m,2.4,P.cop[2]);}});}
function draw(ctx,p,ch){g=ctx;GL=p.fl;const j=solve(p);g.save();const farBehind=!p.ff;
 if(farBehind)arm(j.sf,j.ef,j.hf,FAR,p.op);
 leg(j.pf,j.kf,j.af,p.fa,FAR);leg(j.pn,j.kn,j.an,p.na,P);
 torso(j,p);belt(j,p);cloth(ch.flap,t=>15-3*t,P.teal);
 flames([ch.c4,ch.c3,ch.c2,ch.c1,ch.c0],[7,8.5,10,9.5,7.5].map(w=>w*p.fl));head(j,p,ch);
 if(!farBehind)arm(j.sf,j.ef,j.hf,FAR,p.op);
 arm(j.sn,j.en,j.hn,P,p.op);g.restore();return j;}

const BASE={px:-4,ph:158,lean:9,cu:5,bend:0,st:1,yaw:.45,shr:0,head:-7,a1:124,a2:14,as:1,b1:62,b2:-62,bs:1,nx:-66,ny:0,na:0,fx:56,fy:0,fa:0,ex:0,ff:0,op:0,tr:0,fl:1};
const E={io:t=>t*t*(3-2*t),out:t=>1-(1-t)**2.4,in:t=>t**2.2,lin:t=>t};
const gait=(u,c,st,h,d=.56)=>{u=((u%1)+1)%1;if(u<d){const k=u/d;return [c+st/2-st*k,0,k<.14?-14*(1-k/.14):k>.72?(k-.72)/.28*36:0];}const k=(u-d)/(1-d),e=E.io(k);return [c-st/2+st*e,Math.sin(k*Math.PI)*h,lerp(36,-14,k)];};
const walk=(t,st,o)=>{const q={};[q.nx,q.ny,q.na]=gait(t,-6,st,24);[q.fx,q.fy,q.fa]=gait(t+.5,6,st,24);const w=2*Math.PI*t,b=Math.cos(2*w);
 q.ph=166-5.5*Math.cos(2*(w-.35));q.px=3*Math.sin(2*w);q.lean=11+1.5*b;q.cu=4-b;q.yaw=.45+.16*Math.cos(w+Math.PI);q.head=-9+1.5*Math.sin(2*w-.8);q.shr=1.8*b;q.a1=120+12*Math.cos(w);q.a2=14+14*Math.cos(w-.5);q.b1=64+9*Math.cos(w);q.b2=-58+8*Math.cos(w-.5);return {...q,...o};};
const LIE={px:44,ph:45,lean:-88,cu:0,head:4,yaw:1.4,a1:170,a2:176,b1:-14,b2:14,nx:156,ny:0,na:-62,fx:190,fy:0,fa:-70,ex:2,shr:0,st:1,bend:0};
const ANIMS={
 idle:{n:12,fps:12,loop:1,fn(t){const w=t*2*Math.PI,s=Math.sin(w),c=Math.cos(w),d=Math.sin(w-.9);return {ph:158-3.5*(1-c),px:-4+2.5*s,lean:9+1.3*s,cu:5-1.8*c,st:1+.012*c,shr:-2.6*c,head:-7+1.8*d,a1:124+3*d,a2:14+5*d,b1:62-3*d,b2:-62+5*d,yaw:.45+.03*s};}},
 walk_forward:{n:12,fps:14,loop:1,stride:108,fn:t=>walk(t,108)},
 walk_backward:{n:12,fps:13,loop:1,stride:-86,fn:t=>{const q=walk(1-t,86);return {...q,lean:q.lean-9,ph:q.ph-6,b1:q.b1-14,b2:q.b2-14,a2:q.a2-22};}},
 run:{n:10,fps:18,loop:1,stride:190,duty:.38,fn(t){const q={};[q.nx,q.ny,q.na]=gait(t,-10,190,62,.38);[q.fx,q.fy,q.fa]=gait(t+.5,-10,190,62,.38);const w=2*Math.PI*t,c=Math.cos(w-.4);q.ph=158+7*Math.cos(2*w-1.4);q.lean=27+2*Math.cos(2*w);q.cu=8;q.head=-27;q.yaw=.55-.42*c;q.a1=98+52*c;q.a2=8+46*c;q.b1=92-52*c;q.b2=2-46*c;q.shr=2*Math.cos(2*w);return q;}},
 jump_start:{n:4,fps:16,keys:[[0,{ph:150}],[1,{ph:122,lean:26,cu:9,head:-22,a1:138,a2:92,b1:118,b2:70,shr:4,st:.97}],[2,{ph:112,lean:30,a1:152,a2:120,b1:134,b2:98,st:.95}],[3,{ph:182,lean:8,cu:0,head:-8,a1:60,a2:-20,b1:30,b2:-60,na:44,fa:30,st:1.06}],[4,{}]]},
 jump_air:{n:8,fps:12,keys:[[0,{ph:186,lean:8,cu:0,head:-8,st:1.05,a1:20,a2:-60,b1:-10,b2:-70,nx:-48,ny:22,na:52,fx:26,fy:30,fa:40}],[3,{ph:192,lean:16,cu:8,head:-14,st:1,a1:70,a2:-30,b1:36,b2:-54,nx:-36,ny:84,na:40,fx:62,fy:104,fa:14}],[5,{ph:190,lean:12,a1:40,a2:-20,b1:12,b2:-40,nx:-46,ny:62,na:30,fx:56,fy:74,fa:4}],[8,{ph:184,lean:6,cu:3,a1:20,a2:-34,b1:-16,b2:-44,nx:-56,ny:22,na:22,fx:54,fy:24,fa:10}]]},
 landing:{n:5,fps:16,ev:{ground_contact:0},keys:[[0,{ph:146,a1:60,a2:20,b1:30,b2:-20,shr:-3}],[1,{ph:104,lean:32,cu:14,head:-26,a1:112,a2:66,b1:92,b2:36,st:.92,shr:8,nx:-74,fx:70}],[2,{ph:108,lean:30,a1:114,a2:60,st:.95}],[5,{...BASE}]]},
 crouch:{n:5,fps:16,keys:[[0,{ph:150}],[2,{ph:104,lean:24,cu:12,head:-24,a1:92,a2:-46,b1:58,b2:-76,nx:-74,fx:62,shr:3}],[3,{ph:98,st:.98}],[4,{ph:102,st:1}],[5,{}]]},
 dash:{n:7,fps:18,keys:[[0,{ph:140,lean:20,px:-12}],[1,{ph:124,lean:30,px:-18,a1:140,a2:80,b1:100,b2:20}],[2,{px:18,ph:122,lean:46,cu:10,head:-42,yaw:.9,a1:148,a2:120,b1:54,b2:-44,nx:-104,na:52,fx:78,fy:10,fa:-10}],[4,{px:26,ph:118,lean:44,nx:-104,na:50,fx:84,fy:0,fa:0}],[7,{...BASE}]]},
 attack_light:{n:8,fps:18,ev:{anticipation_start:0,attack_start:2,impact:3,attack_end:4,recovery_start:5,recovery_end:7},keys:[[0,{}],[1,{px:-12,yaw:.72,lean:4,b1:96,b2:-78,a2:-24,tr:1}],[2,{px:12,yaw:.2,lean:14,b1:26,b2:-22,fx:74,fy:8,fa:-12,bs:1.06}],[3,{px:26,ph:152,yaw:-.12,lean:18,cu:4,head:-15,b1:-2,b2:-3,bs:1.16,a1:122,a2:-24,fx:86,fy:0,fa:0,na:22,ex:1}],[4,{px:27,bs:1.08,b1:2}],[5,{px:20,yaw:.1,b1:26,b2:-24,bs:1,ex:0,na:12}],[8,{...BASE}]]},
 attack_combo_02:{n:10,fps:18,ev:{anticipation_start:0,attack_start:3,impact:4,attack_end:5,recovery_start:6,recovery_end:9},keys:[[0,{}],[1,{px:-8,yaw:.2,lean:6,a1:138,a2:-20}],[2,{px:-14,ph:150,yaw:.05,lean:2,cu:0,a1:168,a2:-14,b1:44,b2:-50}],[3,{px:18,yaw:.9,lean:16,a1:70,a2:0,b1:80,b2:-60,na:20,fx:76,fy:6,fa:-10}],[4,{px:42,ph:142,yaw:1.72,lean:25,cu:8,head:-24,a1:0,a2:2,as:1.18,b1:124,b2:-60,nx:-60,na:44,fx:96,fy:0,fa:0,ex:1}],[5,{px:45,yaw:1.86,a1:6,a2:8,as:1.08}],[6,{px:40,yaw:1.6,a1:24,a2:4,as:1,ex:0}],[10,{...BASE}]]},
 attack_combo_03:{n:13,fps:18,ev:{anticipation_start:0,attack_start:4,impact:5,attack_end:7,recovery_start:8,recovery_end:12},keys:[[0,{}],[2,{px:-12,ph:146,lean:16,yaw:.6,a1:100,a2:-50,b1:70,b2:-80}],[4,{px:16,ph:166,lean:-6,yaw:.95,head:2,nx:46,ny:104,na:-4,a1:128,a2:60,b1:50,b2:-60,fx:40}],[5,{px:34,ph:168,lean:-28,cu:-4,head:22,yaw:1.25,nx:182,ny:168,na:-74,a1:140,a2:104,b1:84,b2:-40,ex:1,st:1.03}],[6,{px:36,nx:188,ny:166}],[7,{px:34,nx:178,ny:158,lean:-25}],[9,{px:30,ph:158,lean:4,head:-6,yaw:.8,nx:74,ny:66,na:-8,ex:0,a1:110,a2:20}],[11,{px:26,ph:148,lean:16,yaw:.45,nx:-12,ny:14,na:18,fx:62}],[13,{...BASE}]]},
 attack_heavy:{n:17,fps:18,ev:{anticipation_start:0,attack_start:8,impact:9,attack_end:10,recovery_start:13,recovery_end:16},keys:[[0,{}],[2,{px:-8,ph:128,lean:30,cu:10,head:-22,a1:120,a2:84,b1:100,b2:50,shr:5}],[4,{px:-18,ph:164,lean:-6,cu:-6,head:4,a1:20,a2:-70,b1:0,b2:-80,shr:-4}],[6,{px:-28,ph:166,lean:-18,cu:-12,head:12,a1:-70,a2:-112,b1:-62,b2:-106,na:0,fx:44,fy:14,fa:-10,st:1.05,shr:-10}],[7,{px:-30,lean:-20,a1:-74,a2:-124,b1:-66,b2:-118,head:14}],[8,{px:18,ph:182,lean:14,cu:6,head:-10,a1:-34,a2:-44,b1:-28,b2:-40,na:40,nx:-54,fx:84,fy:26,fa:-14,ex:1,st:1.07,as:1.1,bs:1.1}],[9,{px:44,ph:104,lean:58,cu:18,head:-46,a1:44,a2:47,b1:36,b2:44,as:1.08,bs:1.08,nx:-70,na:46,fx:104,fy:0,fa:0,st:.98,shr:6}],[10,{px:46,ph:98,st:.95,as:1,bs:1}],[11,{ph:104,st:.98,as:1.04,bs:1.04}],[13,{ph:106,ex:0}],[15,{px:20,ph:132,lean:26,cu:8,head:-18,a1:98,a2:30,b1:78,b2:-10,na:16,fx:78,as:1,bs:1,st:1,shr:2}],[17,{...BASE}]]},
 uppercut:{n:13,fps:18,ev:{anticipation_start:0,attack_start:4,impact:5,attack_end:7,recovery_start:8,recovery_end:12},keys:[[0,{}],[2,{px:0,ph:112,lean:30,cu:12,head:-24,yaw:.3,a1:136,a2:70,b1:62,b2:-66,shr:5,st:.97}],[3,{ph:106,a1:128,a2:58,yaw:.4}],[4,{px:22,ph:142,lean:18,yaw:1.1,a1:46,a2:-28,b1:90,b2:-50,na:24,fx:66}],[5,{px:34,ph:186,lean:-4,cu:-6,head:4,yaw:1.2,a1:-34,a2:-70,as:1.14,b1:118,b2:20,na:50,fa:18,st:1.08,shr:-6,ex:1,nx:-44}],[6,{ph:192,a1:-50,a2:-80,lean:-8}],[7,{ph:190,a1:-54,a2:-84,as:1.06}],[9,{ph:168,px:26,lean:2,yaw:1,a1:-14,a2:-70,as:1,ex:0,na:20,fa:0,st:1,shr:0,b1:84,b2:-30}],[13,{...BASE}]]},
 block:{n:5,fps:18,ev:{guard_active:2},keys:[[0,{px:-8}],[1,{px:-14,ph:148,lean:12,a1:70,a2:-50,b1:40,b2:-84}],[2,{px:-20,ph:140,lean:15,cu:12,head:-6,yaw:.5,a1:34,a2:-98,b1:28,b2:-104,shr:-8,nx:-78}],[3,{ph:138}],[4,{px:-19,ph:140}],[5,{}]]},
 block_reaction:{n:6,fps:18,ev:{impact:0},keys:[[0,{px:-30,ph:136,lean:6,cu:8,yaw:.5,head:-2,a1:42,a2:-108,b1:34,b2:-116,shr:-9,nx:-84,fx:44}],[1,{px:-42,ph:130,lean:-1,a1:50,a2:-116,b1:42,b2:-124,ex:2,fx:38,fa:-8}],[3,{px:-34,lean:8}],[6,{px:-19,ph:140,lean:15,cu:12,head:-6,a1:34,a2:-98,b1:28,b2:-104,shr:-8,nx:-78,fx:56,fa:0,ex:0}]]},
 hit_reaction:{n:8,fps:16,ev:{hit:0,peak:1,recovery_start:4,recovery_end:7},keys:[[0,{px:-14,lean:-5,cu:-6,head:-28,bend:-5,ex:2,a1:100,a2:30,b1:36,b2:-40}],[1,{px:-36,ph:144,lean:-20,cu:-16,head:-40,bend:-14,yaw:.75,a1:66,a2:6,b1:4,b2:-52,fx:42,fy:10,fa:-22,st:.96,shr:-6}],[2,{px:-42,ph:142,lean:-23,a1:74,a2:-2,b1:16,b2:-64,fx:38,fy:6}],[4,{px:-32,ph:142,lean:6,cu:14,head:14,bend:8,yaw:.4,a1:106,a2:24,b1:72,b2:-18,fx:44,fy:0,fa:0,st:.97,shr:4}],[6,{px:-14,ph:152,ex:0,lean:10,cu:6,head:-2,bend:2,a1:112,a2:0,b1:64,b2:-54,st:1,shr:0}],[8,{...BASE}]]},
 knockdown:{n:12,fps:16,ev:{launch:1,ground_contact:6,grounded:11},keys:[[0,{px:-16,lean:-10,cu:-10,head:-30,ex:2,a1:80,a2:20,b1:20,b2:-40}],[1,{px:-20,ph:160,lean:-30,cu:-16,head:-30,bend:-12,yaw:.7,a1:46,a2:-4,b1:-6,b2:-34,nx:-40,ny:12,na:-14,fx:70,fy:34,fa:-34}],[3,{px:8,ph:142,lean:-58,cu:-10,head:-10,yaw:1.05,a1:24,a2:-16,b1:-30,b2:-44,nx:106,ny:66,na:-40,fx:144,fy:98,fa:-54}],[5,{px:34,ph:84,lean:-80,yaw:1.3,a1:-30,a2:-60,b1:-56,b2:-70,nx:168,ny:76,na:-60,fx:186,fy:100,fa:-66,bend:-4}],[6,{...LIE,ph:42,st:.95,head:16,a1:30-0,a2:0,b1:-50,b2:-60,nx:174,ny:52,fx:182,fy:80}],[8,{...LIE,ph:58,lean:-84,a1:100,a2:120,b1:-34,b2:-20,nx:166,ny:22,fx:192,fy:34,cu:4}],[10,{...LIE,ph:44,ny:2,fy:3}],[12,{...LIE}]]},
 get_up:{n:12,fps:15,ev:{invulnerable_start:0,invulnerable_end:9},keys:[[0,{...LIE}],[2,{...LIE,ph:48,lean:-68,cu:18,head:16,yaw:1.15,a1:150,a2:110,b1:30,b2:10,nx:136,na:0,fx:170,fa:-20,ex:0}],[4,{px:26,ph:52,lean:-26,cu:22,head:4,a1:126,a2:96,b1:40,b2:0,nx:84,ny:0,na:0,fx:128,fy:0,fa:0,yaw:.5}],[6,{px:12,ph:72,lean:36,cu:20,head:-30,a1:98,a2:70,b1:62,b2:30,nx:-10,na:34,fx:88}],[8,{px:2,ph:104,lean:36,cu:14,head:-32,a1:102,a2:50,b1:72,b2:6,nx:-48,na:18,fx:66}],[10,{ph:142,lean:18,cu:8,head:-14,a1:112,a2:6,b1:64,b2:-48,na:0,nx:-66,fx:56}],[12,{...BASE}]]},
 victory:{n:16,fps:14,keys:[[0,{}],[3,{ph:138,lean:26,cu:12,head:-6,a1:104,a2:60,b1:88,b2:50,shr:5,yaw:.35}],[6,{px:-6,ph:176,lean:-8,cu:-8,head:2,yaw:.2,a1:212,a2:280,b1:-28,b2:-76,shr:-6,nx:-58,fx:52,ex:1,st:1.04}],[8,{lean:-12,cu:-12,head:8,a1:216,a2:286,b1:-34,b2:-80,st:1.05}],[10,{lean:-9,head:4}],[12,{lean:-12,head:8}],[15,{px:-4,ph:174,lean:0,cu:0,head:-4,a1:126,a2:46,b1:52,b2:-128,ex:0,st:1,shr:0,yaw:.35}],[16,{}]]},
 defeat:{n:12,fps:12,keys:[[0,{}],[2,{px:-10,ph:146,lean:-4,cu:-4,head:-14,a1:104,a2:60,b1:70,b2:20,ex:2}],[5,{px:0,ph:100,lean:20,cu:14,head:10,a1:100,a2:82,b1:82,b2:60,nx:-60,na:34,fx:50}],[8,{px:4,ph:74,lean:34,cu:24,head:26,a1:92,a2:84,b1:78,b2:66,nx:-84,na:58,fx:52,shr:6,st:.97}],[10,{ph:76,lean:32,st:.98}],[12,{ph:74}]]},
 idle_combat:{n:10,fps:15,loop:1,fn(t){const w=t*2*Math.PI,s=Math.sin(w),c=Math.cos(w);return {ph:140-5*c,px:2+4*s,lean:18+1.5*s,cu:9,head:-19+2*Math.sin(w-.8),shr:-2*c,a1:108+4*s,a2:-26+7*Math.sin(w-.7),b1:50-4*s,b2:-66+7*Math.sin(w-.7),nx:-76,fx:64,na:5+5*c};}},
 heavy_hit:{n:10,fps:16,ev:{hit:0,peak:2,recovery_start:6,recovery_end:9},keys:[[0,{px:10,ph:140,lean:30,cu:20,head:20,bend:-12,ex:2,a1:70,a2:40,b1:40,b2:20,shr:6,st:.96}],[1,{px:-14,ph:136,lean:42,cu:24,head:26,a1:52,a2:34,b1:28,b2:14,nx:-80,na:20}],[2,{px:-36,ph:138,lean:30,cu:20,head:20,bend:-16,a1:60,a2:44,fx:34,fa:-12}],[4,{px:-44,ph:142,lean:-16,cu:-12,head:-26,bend:-8,yaw:.7,a1:96,a2:40,b1:40,b2:-30,nx:-92,na:0,fx:28,fy:10,shr:0,st:1}],[7,{px:-26,ph:138,lean:16,cu:10,head:-2,bend:4,yaw:.45,a1:116,a2:36,b1:72,b2:-20,nx:-80,fx:46,fy:0,fa:0,ex:0}],[10,{...BASE}]]},
 knockback:{n:9,fps:16,ev:{launch:0,recovery_start:6,recovery_end:8},keys:[[0,{px:-18,ph:148,lean:-14,cu:-10,head:-22,ex:2,a1:76,a2:10,b1:10,b2:-30,fa:-20,na:-12}],[2,{px:-26,ph:128,lean:26,cu:14,head:-14,a1:50,a2:6,b1:18,b2:-20,nx:-104,na:0,fx:52,fa:0,yaw:.7}],[4,{px:-30,ph:114,lean:34,cu:14,head:-26,a1:66,a2:44,b1:36,b2:16,nx:-112,fx:50}],[6,{px:-24,ph:118,lean:30,a1:90,a2:40,b1:56,b2:-10,nx:-104,ex:0,yaw:.5}],[9,{...BASE}]]},
 special_attack:{n:18,fps:18,ev:{charge_start:2,anticipation_start:0,attack_start:9,projectile_spawn:10,attack_end:11,recovery_start:13,recovery_end:17},keys:[[0,{}],[3,{px:-18,ph:134,lean:0,yaw:.1,a1:150,a2:52,b1:88,b2:148,head:-2,shr:3,op:1,nx:-80}],[6,{px:-28,ph:126,lean:-7,cu:-4,yaw:0,a1:158,a2:44,b1:96,b2:158,head:4,op:1}],[8,{px:-30,ph:124,lean:-8,op:1}],[9,{px:16,ph:140,lean:16,cu:4,yaw:.7,a1:70,a2:8,b1:60,b2:20,na:24,fx:80,fy:8,fa:-10,op:1,ex:1}],[10,{px:44,ph:134,lean:27,cu:8,head:-24,yaw:.95,a1:4,a2:-4,b1:8,b2:4,as:1.14,bs:1.12,na:42,fx:100,fy:0,fa:0,op:1}],[11,{px:40,lean:23,as:1.04,bs:1.04,op:1}],[13,{px:38,lean:22,as:1,bs:1,op:1,ex:0}],[18,{...BASE}]]},
 ultimate_attack:{n:28,fps:18,ev:{anticipation_start:0,charge_start:4,roar:9,leap:14,attack_start:18,impact:19,attack_end:21,recovery_start:23,recovery_end:27},keys:[[0,{}],[4,{px:-6,ph:112,lean:32,cu:16,head:2,a1:112,a2:62,b1:96,b2:52,yaw:.3,shr:6,fl:1.05,nx:-78,fx:66}],[7,{ph:106,lean:35,cu:18,fl:1.1,st:.97}],[9,{px:-8,ph:168,lean:-14,cu:-12,head:6,a1:150,a2:110,b1:22,b2:64,yaw:.15,shr:-6,ex:1,fl:1.55,st:1.05}],[11,{lean:-12,head:3,fl:1.45}],[12,{lean:-15,head:7,fl:1.6}],[14,{px:0,ph:104,lean:34,cu:12,head:-22,a1:132,a2:90,b1:112,b2:72,ex:0,yaw:.45,shr:4,fl:1.2,st:.96}],[15,{px:10,ph:212,lean:6,cu:-4,head:-4,a1:20,a2:-50,b1:-10,b2:-70,nx:-40,ny:40,na:50,fx:40,fy:46,fa:36,st:1.06,shr:-6}],[17,{px:4,ph:230,lean:-20,cu:-12,head:12,a1:-66,a2:-116,b1:-58,b2:-108,nx:-70,ny:92,na:60,fx:58,fy:120,fa:14,ex:1}],[18,{px:26,ph:204,lean:20,cu:8,head:-14,a1:-20,a2:-30,b1:-14,b2:-24,nx:-66,ny:56,fx:88,fy:54,as:1.1,bs:1.1}],[19,{px:46,ph:100,lean:58,cu:18,head:-46,a1:44,a2:47,b1:36,b2:44,as:1.08,bs:1.08,nx:-78,ny:0,na:46,fx:108,fy:0,fa:0,st:.97,shr:6,fl:1.5}],[20,{ph:95,st:.94,as:1,bs:1}],[21,{ph:101,st:.98,as:1.04,bs:1.04}],[23,{ph:103,ex:0,fl:1.2}],[25,{px:18,ph:128,lean:28,cu:10,head:-18,a1:104,a2:36,b1:82,b2:0,as:1,bs:1,na:16,nx:-70,fx:78,st:1,shr:2,fl:1}],[28,{...BASE}]]},
 death:{n:18,fps:12,ev:{hit:0,ground_contact:12,grounded:17},keys:[[0,{px:-16,lean:-8,cu:-10,head:-28,ex:2,a1:86,a2:20,b1:24,b2:-34}],[2,{px:-24,ph:148,lean:8,cu:16,head:18,a1:104,a2:50,b1:76,b2:30,fl:.85}],[5,{px:-20,ph:140,lean:14,cu:18,head:22,a1:96,a2:80,b1:80,b2:64,fl:.7,fx:44}],[7,{px:-22,ph:150,lean:-12,cu:-10,head:-18,yaw:.7,a1:70,a2:40,b1:30,b2:0,fl:.75,fa:-14}],[9,{px:6,ph:128,lean:-48,cu:-12,head:-14,yaw:1.05,a1:40,a2:10,b1:-20,b2:-30,nx:64,ny:0,na:-10,fx:128,fy:26,fa:-40,fl:.6}],[11,{px:34,ph:76,lean:-76,yaw:1.3,a1:20,a2:0,b1:-40,b2:-56,nx:140,ny:8,na:-30,fx:178,fy:44,fa:-60,fl:.5}],[12,{...LIE,ph:42,st:.95,head:14,a1:60,a2:80,b1:-40,b2:-50,ny:10,fy:30,fl:.4}],[14,{...LIE,ph:50,a1:130,a2:150,fl:.25}],[18,{...LIE,fl:0}]]}};
function pose(an,f){const A=ANIMS[an];if(A.fn)return {...BASE,...A.fn(((f/A.n)%1+1)%1)};let acc={...BASE};const K=A.keys.map(([k,o,e])=>[k,acc={...acc,...o},e]);let i=0;while(i<K.length-2&&f>=K[i+1][0])i++;const [a,A0]=K[i],[b,B0,e]=K[i+1];let t=Math.max(0,Math.min(1,(f-a)/(b-a)));t=(b-a>1?E[e||'io']:E.lin)(t);const o={};for(const k in BASE)o[k]=k=='ex'?(t<.999?A0.ex:B0.ex):k=='tr'||k=='ff'||k=='op'?A0[k]:lerp(A0[k],B0[k],t);return o;}
/* flame crest rises, cloth falls */
const CH={c0:{n:6,l:7,w:-1,gy:-.32,cap:7,k:.12},c1:{n:7,l:9.5,w:-1.3,gy:-.32,cap:7,k:.12},c2:{n:7,l:10.5,w:-1.6,gy:-.26,cap:7,k:.12},c3:{n:7,l:9.5,w:-1.9,gy:-.18,cap:7,k:.12},c4:{n:6,l:8,w:-2,gy:-.06,cap:7,k:.12},flap:{n:5,l:14,w:-.25,gy:.24,cap:8}};
function simulate(an){const A=ANIMS[an],sub=6,out=[],c={},anc=p=>{const j=solve(p);return {c0:j.c0,c1:j.c1,c2:j.c2,c3:j.c3,c4:j.c4,flap:j.flap};};
 const step=(an,tm)=>{for(const k in CH){const D=CH[k],q=c[k];q[0].x=q[0].px=an[k].x;q[0].y=q[0].py=an[k].y;for(let i=1;i<D.n;i++){const m=q[i];let vx=(m.x-m.px)*.84,vy=(m.y-m.py)*.84;const v=Math.hypot(vx,vy);if(v>D.cap){vx*=D.cap/v;vy*=D.cap/v;}m.px=m.x;m.py=m.y;const fl=k=='flap'?.07:.24;if(D.k){const h=Math.hypot(D.w*.16,D.gy);m.x+=(q[0].x+D.w*.16/h*D.l*i-m.x)*D.k;m.y+=(q[0].y+D.gy/h*D.l*i-m.y)*D.k;}m.x+=vx+D.w*.16+fl*Math.sin(2*tm-i*1.1);m.y+=vy+D.gy+fl*.7*Math.sin(2*tm-i*1.3+1);}
  for(let r=0;r<14;r++)for(let i=1;i<D.n;i++){const a=q[i-1],b=q[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,e=(d-D.l)/d,h=i==1?0:.5;a.x+=dx*e*h;a.y+=dy*e*h;b.x-=dx*e*(1-h);b.y-=dy*e*(1-h);}
  for(let i=1;i<D.n;i++)if(q[i].y>-9)q[i].y=-9;}};
 const p0=A.loop?pose(an,0):(an=='get_up'?LIEP():BASE),a0=anc(p0);for(const k in CH)c[k]=Array.from({length:CH[k].n},(_,i)=>{const x=a0[k].x-i*4,y=a0[k].y+i*CH[k].l*Math.sign(CH[k].gy);return {x,y,px:x,py:y};});
 const W=2*Math.PI/(A.loop?A.n*sub:72);if(!A.loop)for(let i=-288;i<=0;i++)step(a0,i*W);
 const laps=A.loop?9:1;for(let l=0;l<laps;l++)for(let f=0;f<A.n;f++){for(let s=1;s<=sub;s++)step(anc(pose(an,A.loop?f-1+s/sub:Math.max(0,f-1+s/sub))),((l*A.n+f)*sub+s)*W);if(l==laps-1){const o={};for(const k in CH)o[k]=c[k].map(m=>({x:m.x,y:m.y}));out[f]=o;}}return out;}
const LIEP=()=>({...BASE,...LIE});
const CACHE={};
function renderFrame(an,f,ctx){const s=CACHE[an]??=simulate(an);ctx.save();ctx.translate(OX,OY);ctx.scale(S,S);const j=draw(ctx,pose(an,f),s[f]);ctx.restore();return j;}
function rng(s){return()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;}
function poly(pts){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));p.closePath();return p;}
/* slash follows the true blade path of its attack, so it lines up at the character origin */
function slash(ctx,an,t0,t1,f,n,cols,thick){const N=60,u=f/(n-1);const head=Math.min(1,.5+f*.5),tail=f<1?0:Math.min(.97,(f-.6)/(n-1)*1.0);const raw=t=>{const q=solve(pose(an,lerp(t0,t1,Math.max(0,Math.min(1,t)))));return [mix(q.base,q.tip,1.02),q.base];};const pt=t=>{let a={x:0,y:0},b={x:0,y:0},w=0;const h=Math.min(.13,t+.02,1.02-t);for(let i=-4;i<=4;i++){const [m,n]=raw(t+h*i/4),k=5-Math.abs(i);a.x+=m.x*k;a.y+=m.y*k;b.x+=n.x*k;b.y+=n.y*k;w+=k;}return [{x:a.x/w,y:a.y/w},{x:b.x/w,y:b.y/w}];};
 const band=(o,i,a,b)=>{const A=[],B=[];for(let k=0;k<=N;k++){const s=k/N,t=lerp(a,b,s),[tp,bs]=pt(t);const pr=Math.pow(Math.sin(Math.PI*Math.min(1,s*.86+.02)),.75)*Math.min(1,(1-s)*9+.02);A.push(mix(tp,bs,o));B.unshift(mix(tp,bs,o+(i-o)*pr));}return poly([...A,...B]);};
 const k=thick*(1-u*.72);ctx.save();ctx.translate(OX,OY);ctx.scale(S,S);ctx.lineJoin='round';
 ctx.globalAlpha=f==n-1?.75:1;
 ctx.fillStyle=cols[0];ctx.fill(band(-.03,k,tail,head));ctx.fillStyle=cols[1];ctx.fill(band(.0,k*.72,lerp(tail,head,.05),head));ctx.fillStyle=cols[2];ctx.fill(band(.02,k*.4,lerp(tail,head,.12),head));
 // breaking streaks
 if(f>0){ctx.globalCompositeOperation='destination-out';for(let i=0;i<4;i++){const o=k*(.3+.17*i);const w=.02+.05*u;const a=lerp(tail,head,.04*i),b=lerp(tail,head,Math.min(.95,.2+u*.85-.08*i));if(b>a)ctx.fill(band(o,o+w,a,b));}}
 ctx.restore();}
const FIRE=['#8f1f14','#ff7a1c','#fff0b8'];
function rocks(c,n,seed,u,sp,up,sz){const r=rng(seed);for(let i=0;i<n;i++){const a=-Math.PI*(.08+.84*(i+.5*r())/n),v=sp*(.55+.6*r()),x=Math.cos(a)*v*u*1.15,y=Math.sin(a)*v*u*up+u*u*sp*.75,z=sz*(.5+.7*r())*(1-u*.55),w=r()*6+u*5;const q=[];for(let k=0;k<6;k++){const b=w+k*Math.PI/3,l=z*(.7+.45*r());q.push({x:x+Math.cos(b)*l,y:y+Math.sin(b)*l});}c.fillStyle='#17101c';c.strokeStyle='#17101c';c.lineWidth=5;c.lineJoin='round';const p=poly(q);if(y>4)continue;c.stroke(p);c.fillStyle=i%3?'#4a4656':'#ff8a24';c.fill(p);}}
function star(c,R0,k,n,col,ph,sd=11){const q=[],rr=rng(sd);for(let i=0;i<n*2;i++){const a=i*Math.PI/n+ph,l=i%2?R0*k:R0*(.55+.55*rr());q.push({x:Math.cos(a)*l,y:Math.sin(a)*l});}c.fillStyle=col;c.fill(poly(q));}
const VFX={
 punch_burst:{n:5,fps:24,cell:512,ox:330,oy:256,draw(c,f){const u=f/5;c.save();c.translate(330,256);const len=[150,300,270,190,90][f],h=[34,58,46,28,12][f],back=[0,10,60,110,150][f];
  for(const [m,col] of [[1,FIRE[0]],[.78,FIRE[1]],[.42,FIRE[2]]]){const q=[{x:40*m-back*.3,y:0},{x:4-back*.3,y:-h*m}];const rr=rng(19);for(let i=0;i<5;i++){const y=lerp(-h,h,(i+.5)/5)*m;q.push({x:-back-len*m*(.55+.45*rr())*(1-Math.abs(i-2)*.16),y});if(i<4)q.push({x:-back-len*m*.24,y:lerp(-h,h,(i+1)/5)*m});}q.push({x:4-back*.3,y:h*m});c.fillStyle=col;c.fill(poly(q));}
  if(f>0&&f<4){c.lineWidth=[0,11,7,3][f];for(const [w,col] of [[1.7,FIRE[0]],[1,FIRE[1]]]){c.strokeStyle=col;c.lineWidth=[0,11,7,3][f]*w;c.beginPath();c.ellipse(10,0,26+f*10,70+f*22,0,-1.9,1.9);c.stroke();}}c.restore();}},
 charge_aura:{n:8,fps:16,loop:1,cell:384,ox:192,oy:192,draw(c,f){const u=f/8;c.save();c.translate(192,192);const pulse=1+.1*Math.sin(u*6.283);
  for(let i=0;i<14;i++){const r=rng(100+i*7);for(let k=0;k<3;k++)r();const a=i*.449+r()*.3,ph=(u+r())%1,d=lerp(165,38,ph),x=Math.cos(a),y=Math.sin(a),l=34*Math.sin(ph*3.14)+3,w=7*Math.sin(ph*3.14);for(const [m,col] of [[1.6,FIRE[1]],[.7,FIRE[2]]]){c.fillStyle=col;c.fill(poly([{x:x*(d+l),y:y*(d+l)},{x:x*d-y*w*m*.6,y:y*d+x*w*m*.6},{x:x*(d-l*.3),y:y*(d-l*.3)},{x:x*d+y*w*m*.6,y:y*d-x*w*m*.6}]));}}
  c.rotate(u*6.283/9);for(const [m,col] of [[1,FIRE[0]],[.8,FIRE[1]],[.5,FIRE[2]]]){const q=[];for(let i=0;i<18;i++){const a=i*Math.PI/9,l=(i%2?36:54)*m*pulse;q.push({x:Math.cos(a)*l,y:Math.sin(a)*l});}c.fillStyle=col;c.fill(poly(q));}c.restore();}},
 meteor_projectile:{n:8,fps:18,loop:1,cell:512,ox:360,oy:256,draw(c,f){const u=f/8,w=u*6.283;c.save();c.translate(360,256);
  for(const [m,col] of [[1,FIRE[0]],[.8,FIRE[1]],[.48,FIRE[2]]]){const q=[];for(let i=0;i<=12;i++){const a=-1.35+2.7*i/12;q.push({x:Math.cos(a)*72*m,y:Math.sin(a)*72*m});}for(let i=0;i<6;i++){const y=lerp(66,-66,(i+.5)/6),l=(190+90*Math.sin(i*2.1)+36*Math.sin(w+i*1.9))*(1-Math.abs(i-2.5)*.13);q.push({x:-l*m,y:y*m*.8+8*Math.sin(w*1+i)});if(i<5)q.push({x:-l*m*.42,y:lerp(66,-66,(i+1)/6)*m});}c.fillStyle=col;c.fill(poly(q));}
  c.rotate(w);const R0=rng(8),q=[];for(let i=0;i<9;i++){const a=i*.698;q.push({x:Math.cos(a)*44*(.85+.3*R0()),y:Math.sin(a)*44*(.85+.3*R0())});}const p=poly(q);c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#17101c';c.stroke(p);c.fillStyle='#4a4656';c.fill(p);c.lineWidth=6;c.lineCap='round';const k=new Path2D('M-26,-12 L-8,-4 L-12,14 L10,24 M-8,-4 L12,-22 M10,24 L28,8');c.strokeStyle=FIRE[1];c.stroke(k);c.lineWidth=2.6;c.strokeStyle=FIRE[2];c.stroke(k);c.restore();}},
 trail_uppercut:{n:4,fps:24,cell:768,ox:OX,oy:OY,draw:(c,f)=>slash(c,'uppercut',3,6.6,f,6,FIRE,.6)},
 trail_heavy:{n:5,fps:20,cell:768,ox:OX,oy:OY,draw:(c,f)=>slash(c,'attack_heavy',7,9.1,f,6,FIRE,.7)},
 impact_small:{n:5,fps:24,cell:384,ox:192,oy:192,draw(c,f){const u=f/5,r=rng(7);c.save();c.translate(192,192);
  const star=(R0,k,n,col,ph)=>{const q=[];const rr=rng(11);for(let i=0;i<n*2;i++){const a=i*Math.PI/n+ph,l=i%2?R0*k:R0*(.62+.5*rr());q.push({x:Math.cos(a)*l,y:Math.sin(a)*l});}c.fillStyle=col;c.fill(poly(q));};
  const sz=[70,135,120,86,46,0][f],kk=[.5,.36,.26,.17,.1,0][f];if(sz){star(sz*1.12,kk,9,'#c8481f',.2);star(sz*.92,kk,9,'#ffb62e',.2);star(sz*.62,kk*1.1,9,'#fffbe0',.2);}
  if(f>=2){c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,[0,0,16,34,40,0][f],0,7);c.fill();c.globalCompositeOperation='source-over';}
  for(let i=0;i<13;i++){const a=r()*6.283,sp=.6+r()*.6,d=24+122*sp*E.out(u)*.98,l=(1-u)*46*sp+5,w=(1-u*.8)*7*sp;if(f<1)continue;const x=Math.cos(a),y=Math.sin(a);const Y=y*d+u*u*22;
   for(const [m,col] of [[1.7,'#c8481f'],[1,'#ffe58a']]){c.fillStyle=col;c.fill(poly([{x:x*(d+l),y:Y+y*l},{x:x*d-y*w*m/2,y:Y+x*w*m/2},{x:x*(d-l*.4),y:Y-y*l*.4},{x:x*d+y*w*m/2,y:Y-x*w*m/2}]));}}
  c.restore();}},
 dust:{n:8,fps:16,cell:512,ox:256,oy:440,draw(c,f){const u=(f+.6)/8;c.save();c.translate(256,440);const mk=(sh)=>{const r=rng(23),o=[];for(let i=0;i<15;i++){const s=i%2?1:-1,q=r(),v=r(),d=(20+165*q)*E.out(u),R0=(17+25*v)*(1-q*.35)*Math.min(1,.55+u*2.2)*(1-Math.max(0,u-.45)*1.45);if(R0<2)continue;o.push({x:s*d,y:-R0*.72-(12+74*v*(1-q*.5))*E.out(u)*.8,r:R0,v});}return o;};
  const B=mk();c.lineWidth=5;c.strokeStyle='#5a4350';for(const b of B){c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.stroke();}
  for(const b of B){c.fillStyle='#a98a80';c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();}
  for(const b of B){c.save();c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.clip();c.fillStyle='#e2cbb2';c.beginPath();c.arc(b.x+b.r*.2,b.y-b.r*.26,b.r*.92,0,7);c.fill();c.fillStyle='#fbeeda';c.beginPath();c.arc(b.x+b.r*.38,b.y-b.r*.46,b.r*.5,0,7);c.fill();c.restore();}
  if(u>.5){c.globalCompositeOperation='destination-out';for(const b of B){c.beginPath();c.arc(b.x-b.r*(.75-u*.4),b.y+b.r*(.7-u*.4),b.r*(u-.5)*2.5,0,7);c.fill();}}
  c.restore();}},
 impact_heavy:{n:6,fps:20,cell:640,ox:320,oy:320,draw(c,f){const u=f/7;c.save();c.translate(320,320);const sz=[110,250,235,185,120,60,0,0][f],k=[.55,.42,.3,.2,.13,.09,0,0][f];
  if(sz){star(c,sz*1.1,k,13,FIRE[0],.1,5);star(c,sz*.95,k,13,FIRE[1],.1,5);star(c,sz*.62,k*1.15,13,FIRE[2],.1,5);}
  if(f>1){c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,[0,0,22,46,60,60,0,0][f],0,7);c.fill();c.globalCompositeOperation='source-over';}
  if(f>0&&f<7){const r=70+165*E.out(u),w=26*(1-u)**1.4+1;for(const [m,col] of [[1.6,FIRE[0]],[1,FIRE[1]],[.4,FIRE[2]]]){c.strokeStyle=col;c.lineWidth=w*m;c.beginPath();c.ellipse(0,0,r,r*.92,0,0,7);c.stroke();}}
  const r=rng(31);for(let i=0;i<16;i++){const a=r()*6.283,v=.6+.5*r(),d=60+215*v*E.out(u),z=(1-u)*13*v+1.5;if(!f)continue;c.fillStyle=i%2?'#ffb23c':'#3d3947';c.fill(poly([0,1,2,3,4].map(k=>({x:Math.cos(a)*d+Math.cos(k*1.257+a)*z,y:Math.sin(a)*d+Math.sin(k*1.257+a)*z}))));}
  c.restore();}},
 ground_burst:{n:9,fps:18,cell:768,ox:384,oy:640,draw(c,f){const u=(f+.4)/9;c.save();c.translate(384,640);
  const open=Math.min(1,u*3.2),fade=1-Math.max(0,u-.55)*2.1;c.save();c.scale(1,.24);for(const [m,col] of [[1.25,'#1b1019'],[.9,FIRE[0]],[.62,FIRE[1]],[.3,FIRE[2]]])star(c,265*open*m*(m>1?1:fade),.2,11,col,.15,17);c.restore();
  const h=[150,330,390,330,220,110,40,0,0][f];const r=rng(3);if(h)for(const [m,col] of [[1.18,FIRE[0]],[1,FIRE[1]],[.55,FIRE[2]]]){const rr=rng(3),q=[{x:-105*m*open,y:0}];for(let i=0;i<7;i++){const x=lerp(-100,100,i/6)*m*open,t=1-Math.abs(i-3)/3.6;q.push({x:x*1.12,y:-h*m*t*(.72+.4*rr())});if(i<6)q.push({x:x+16*m*open,y:-h*m*t*.38});}q.push({x:105*m*open,y:0});c.fillStyle=col;c.fill(poly(q));}
  rocks(c,13,41,u*1.05,420,1.25,24);c.restore();}},
 block_sparks:{n:4,fps:24,cell:384,ox:192,oy:192,draw(c,f){const u=f/5;c.save();c.translate(192,192);const s=[60,120,96,52,0][f];if(s){for(const [m,col] of [[1.15,'#17555f'],[.9,'#4fd0c8'],[.5,'#f2fffc']]){c.save();c.scale(.42,1);star(c,s*m*1.25,.3-u*.2,6,col,.52,9);c.restore();}}
  const r=rng(77);for(let i=0;i<11;i++){const a=Math.PI+(r()-.5)*2.5,v=.5+.7*r(),d=20+130*v*E.out(u),l=(1-u)*30*v+4;if(!f)continue;const x=Math.cos(a),y=Math.sin(a);c.strokeStyle='#4fd0c8';c.lineWidth=6*(1-u);c.lineCap='round';c.beginPath();c.moveTo(x*d,y*d);c.lineTo(x*(d+l),y*(d+l));c.stroke();c.strokeStyle='#f2fffc';c.lineWidth=2.4*(1-u);c.stroke();}c.restore();}}};
if(typeof module!=='undefined')module.exports={ANIMS,VFX};
