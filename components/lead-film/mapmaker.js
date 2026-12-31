// 《画地图的人》:一只手想用红墨从圣经直接画一条线到战争,断了三次,每次底下涌出一条河。
// 96 拍/分钟,时间全部以「拍」写:b_(16) = 第 16 拍。draw 只由秒数决定,同一秒永远同一帧。
// 画面里不写字,话只在字幕;不画人,只画一只手;战争只画废墟与烟,不画旗、宗教符号、武器。
// 改剪辑 → EDIT;手的走位 → WAY 与 DRAWS;声音 → score()。数字(82%、40%)照文章,文章改了这里跟着改。
import { renderScore, rnd } from './sound.js';

export const DUR=93.75;
export const STILL=50.3;
const W=960,H=720,VH=316,BEAT=60/96,b_=n=>n*BEAT;

export function createLeadFilm(g,FONT='"Noto Serif SC","Songti SC",serif'){
const INK='#1d2433',PAPER='#e9dcc0',RED='#b23a26',GOLD='#c99a35';
const COL=['#b07a1c','#2c4f8c','#23665a'],PALE=['#ecd08f','#b4c6e0','#a9d0c2']; // 三条河的深浅色
let en=false;const T=(z,e)=>en?e:z;

/* ---------- 小工具 ---------- */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};                                  // 缓入缓出
const back=(a,b,x)=>{x=clamp((x-a)/(b-a));return x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2};        // 冲过头再落定
const vis=(a,b,t)=>ss(a,a+.45,t)*(1-ss(b-.4,b,t));                                           // 出现再消失
const keyed=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;return mix(K[i][1],K[i+1][1],ss(K[i][0],K[i+1][0],t))};


const B=1850,S8=2760,PG=[1200,3420],RUIN=[2600,30],BK=[-150,-10],POT=[118,-46];   // 桥、石头、白页、废墟、书、墨水瓶
/* ---------- 河:一条中线,左右各展开几股水 ---------- */
const PATHS=['M400,150 C290,400 650,560 520,800 S1115,1040 1115,1300 L1115,3260','M1200,150 C1290,350 1110,550 1200,800 S1200,1100 1200,1300 L1200,3260','M2000,150 C2110,400 1750,560 1880,800 S1285,1040 1285,1300 L1285,3260'];
const LATE=[[b_(70),1040],[b_(74),1700],[b_(80),1700],[b_(82),3300],[b_(200),3300]];
const FLOW=[22.2,38.2,66.2].map(a=>[[b_(a),150],[b_(a+4.5),1040],...LATE]);      // 每条河:从断口涌出 → 汇流
const STR=[-30,-20,-10,0,10,20,30];
const RIV=PATHS.map(d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const L=p.getTotalLength(),N=230,c=[];
  for(let i=0;i<=N;i++){const a=p.getPointAtLength(L*i/N),b=p.getPointAtLength(Math.min(L,L*i/N+2)),z=p.getPointAtLength(Math.max(0,L*i/N-2)),l=Math.hypot(b.x-z.x,b.y-z.y)||1;c.push([a.x,a.y,-(b.y-z.y)/l,(b.x-z.x)/l])}
  const at=o=>c.map((q,i)=>{const w=o*Math.min(1,.25+i/16);return[q[0]+q[2]*w,q[1]+q[3]*w]});
  return{c,N,bank:[at(-42),at(42)],str:STR.map(at)}});
const reach=(i,y)=>{const c=RIV[i].c;for(let k=1;k<c.length;k++)if(c[k][1]>=y)return k-1+(y-c[k-1][1])/((c[k][1]-c[k-1][1])||1);return c.length-1};
const trace=(q,n)=>{g.beginPath();const m=Math.floor(n);for(let i=0;i<=m;i++)g.lineTo(q[i][0],q[i][1]);if(q[m+1]){const k=n-m;g.lineTo(mix(q[m][0],q[m+1][0],k),mix(q[m][1],q[m+1][1],k))}};
let NOW=0;
function river(i,t){const y=keyed(FLOW[i],t);if(t<FLOW[i][0][0]||y<=151)return;const r=RIV[i],n=reach(i,y),m=Math.floor(n);g.lineJoin='round';g.lineCap='butt';
  g.beginPath();for(let k=0;k<=m;k++)g.lineTo(...r.bank[0][k]);for(let k=m;k>=0;k--)g.lineTo(...r.bank[1][k]);g.closePath();g.fillStyle=PALE[i];g.fill();
  g.strokeStyle=INK;g.lineWidth=3;for(const b of r.bank){trace(b,n);g.stroke()}
  g.strokeStyle=COL[i];r.str.forEach((s,k)=>{g.lineWidth=k%2?2:3.2;g.setLineDash(k%2?[34,16,8,16]:[70,22]);g.lineDashOffset=-NOW*(120+k%3*22)-k*31;trace(s,n);g.stroke()});g.setLineDash([])}

/* ---------- 地貌:旧地图的小山与树,避开河与场景 ---------- */
const KEEP=[[-420,2900,-230,130],[2380,2900,-420,260],[60,860,130,700],[820,1620,100,700],[1680,2380,60,680],[700,1700,1640,2000],[640,1760,2480,3040],[700,1700,3080,3800]];
const LAND=(()=>{const q=rnd(41),o=[];let n=0;while(o.length<330&&n++<14000){const x=-250+q()*2900,y=-520+q()*5500,s=34+q()*44;
  if(RIV.some(r=>r.c.some(c=>Math.hypot(c[0]-x,(c[1]-y)*.9)<s+78)))continue;
  if(KEEP.some(k=>x>k[0]-s&&x<k[1]+s&&y>k[2]&&y<k[3]+s)||o.some(b=>Math.hypot(b.x-x,b.y-y)<(b.s+s)*1.05))continue;
  o.push({x,y,s,k:q()<.62?0:1,r:q()})}return o.sort((a,b)=>a.y-b.y)})();
function hill(h){const s=h.s,x=h.x,y=h.y;g.lineWidth=2.2;g.strokeStyle='#5b5140';
  if(h.k){for(const [a,b] of [[-.5,0],[.1,-.3],[.6,.1]]){const X=x+a*s,Y=y+b*s;tree(X,Y,.75,'#8a8a5c')}return}
  g.fillStyle='#dfcfac';g.beginPath();g.moveTo(x-s,y);g.quadraticCurveTo(x-s*.45,y-s*(.9+h.r*.5),x-s*.05,y-s*(.95+h.r*.5));g.quadraticCurveTo(x+s*.5,y-s*.7,x+s,y);g.fill();g.stroke();
  g.lineWidth=1.3;g.beginPath();for(let i=0;i<6;i++){const a=x+s*(.05+i*.15),T0=y-s*(.86+h.r*.42)*(1-i*.13);g.moveTo(a,T0);g.quadraticCurveTo(a+s*.09,mix(T0,y,.5),a+s*.07,mix(T0,y,.86))}g.stroke()}
function tree(x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,-20);g.stroke();g.fillStyle=c;g.lineWidth=2;g.beginPath();g.arc(-9,-26,11,0,7);g.arc(9,-26,11,0,7);g.fill();g.beginPath();g.arc(0,-36,14,0,7);g.fill();g.stroke();g.restore()}
const sh=(d,f,w=2.6)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(w){g.strokeStyle=INK;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(p)}};
const put=(x,y,s,fn,r=0)=>{if(s<=0)return;g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()};

/* ---------- 物件 ---------- */
function book(t){const f=Math.sin(clamp((t-.6)/.9)*Math.PI);
  sh('M-172,58 L-164,-62 L164,-62 L172,58 Q90,34 0,64 Q-90,34 -172,58 Z','#6b2a1c',4);
  for(const m of [-1,1]){g.save();g.scale(m,1);sh('M0,48 Q78,12 158,40 L150,-74 Q72,-98 0,-64 Z','#f6ecd2',3);g.strokeStyle='#6c614c';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.moveTo(16,-44+i*13);g.quadraticCurveTo(76,-74+i*13,138-(i===6?50:0),-56+i*13);g.stroke()}g.restore()}
  sh('M0,-64 L0,48','',3);if(f>0){g.save();g.scale(Math.cos(clamp((t-.6)/.9)*Math.PI),1);sh('M0,48 Q78,-10 158,14 L150,-100 Q72,-122 0,-64 Z','#fbf4e0',2.4);g.restore()}
  sh('M20,-66 L20,70 L30,60 L40,70 L40,-72 Z',RED,2)}
function house(k){sh('M-22,0 L-22,-28 L10,-28 L10,0 Z','#f7efd9');sh('M10,0 L10,-28 L26,-34 L26,-7 Z','#cdbb93');sh('M-27,-26 L-14,-46 L18,-46 L12,-26 Z',k%3?'#b8502f':'#a3432a');sh('M12,-26 L18,-46 L30,-33 Z','#8c3823');sh('M-12,0 L-12,-14 L-4,-14 L-4,0 Z',INK,1);sh('M0,-20 h6 v7 h-6 Z','#7f8fa8',1.6)}
function church(){sh('M-70,0 L-70,-62 L52,-62 L52,0 Z','#f7efd9',3);sh('M-78,-58 L-58,-98 L42,-98 L60,-58 Z','#5a6b8c',3);sh('M26,0 L26,-112 L74,-112 L74,0 Z','#fbf5e4',3);sh('M20,-110 L50,-196 L80,-110 Z','#46587b',3);sh('M40,0 L40,-30 Q50,-44 60,-30 L60,0 Z','#6b2a1c',2);for(let i=0;i<3;i++)sh(`M${-56+i*28},-16 v-22 q7,-12 14,0 v22 Z`,'#d9a63a',2);g.strokeStyle=INK;g.lineWidth=1.3;for(let i=0;i<6;i++){g.beginPath();g.moveTo(-52+i*17,-95);g.lineTo(-60+i*20,-61);g.stroke()}}
function derrick(){sh('M-34,0 L-9,-150 L9,-150 L34,0','',4);g.lineWidth=2.4;g.beginPath();for(let i=0;i<5;i++){const a=34-i*5.2,b=34-(i+1)*5.2,y=-i*30;g.moveTo(-a,y);g.lineTo(b,y-30);g.moveTo(a,y);g.lineTo(-b,y-30);g.moveTo(-b,y-30);g.lineTo(b,y-30)}g.stroke();sh('M-14,-150 h28 v-14 h-28 Z','#23665a')}
function pump(t){const a=Math.sin(t*2.6)*.26;sh('M-26,0 L0,-62 L26,0 Z','#d8c79f',3.4);g.save();g.translate(0,-64);g.rotate(a);sh('M-64,-6 L58,-6 L58,6 L-64,6 Z','#23665a',3);sh('M56,-20 Q84,0 56,24 Z','#1b4d44',3);sh('M-78,-16 h22 v32 h-22 Z','#8f5a26',3);g.restore();const y=-64+Math.sin(a)*66+14;sh(`M66,${y} L66,0`,'',2.6);sh('M54,0 h24 v-10 h-24 Z','#8f5a26',2.6)}
function ship(){sh('M-52,-6 L56,-6 L44,16 L-44,16 Z','#7c2f20',2.6);sh('M-50,-6 v-28 h20 v28 Z','#f7efd9',2.4);sh('M-44,-34 v-13 h9 v13 Z',RED,2);for(let i=0;i<3;i++)sh(`M${-20+i*22},-6 a9,9 0 0 1 18,0 Z`,'#c9b88f',2)}
function fort(){sh('M-58,0 v-46 h14 v-10 h14 v10 h14 v-10 h14 v10 h14 v-10 h14 v10 h14 v46 Z','#cdbb93',3);sh('M-8,0 v-20 q8,-12 16,0 v20 Z',INK,1);sh('M30,-50 L30,-118','',3.4);sh('M8,-126 Q30,-92 56,-128 Q34,-112 8,-126 Z','#f7efd9',3)}
function lamp(x,y,on){g.beginPath();g.arc(x,y,8.6,0,7);g.fillStyle=on>0?`rgba(214,150,34,${on})`:'rgba(0,0,0,0)';g.fill();g.strokeStyle=on>.5?'#7a4a08':'#8f8468';g.lineWidth=1.8;g.stroke();if(on>.5){g.fillStyle='#fff3c4';g.beginPath();g.moveTo(x,y-6);g.quadraticCurveTo(x+5,y+1,x,y+5);g.quadraticCurveTo(x-5,y+1,x,y-6);g.fill()}}
function grid(x,y,n,t0,t){const lit=n*ss(t0,t0+1.7,t);for(let i=0;i<100;i++){const c=i%10,r=9-Math.floor(i/10);lamp(x+c*24,y+r*24,clamp(lit-i))}return Math.round(lit)}
// 打碎的陶罐:「灭亚玛力」只画成毁坏,不画武器
const shards=()=>{sh('M-22,-8 L-12,-2 L-5,-12 L3,-3 L10,-10 L14,2 Q20,18 8,26 L-10,26 Q-24,16 -22,-8 Z','#c98a4e',2);sh('M-16,-26 L-2,-29 L2,-20 L-9,-15 Z','#c98a4e',2);sh('M12,-27 L25,-19 L18,-14 Z','#c98a4e',2)};
const plough=()=>{g.strokeStyle=INK;g.lineCap='round';g.lineWidth=5;g.beginPath();g.moveTo(-34,-22);g.quadraticCurveTo(-24,-20,-16,8);g.moveTo(-26,-26);g.quadraticCurveTo(-14,-20,-8,6);g.moveTo(-20,-6);g.lineTo(28,-6);g.lineTo(34,-12);g.stroke();
  g.lineWidth=3;g.beginPath();g.arc(23,9,10,0,7);g.moveTo(23,9);g.lineTo(23,-6);g.moveTo(13,9);g.lineTo(33,9);g.stroke();sh('M-22,6 L4,-2 Q6,12 14,20 L-14,20 Q-20,14 -22,6 Z','#a8652a',2.4)};

function coins(n,s=1){for(let i=0;i<n;i++)sh(`M-24,${-i*9} a24,8 0 0 0 48,0 v-8 a24,8 0 0 0 -48,0 Z`,'#d9a63a',2);sh(`M-24,${-(n-1)*9-8} a24,8 0 1 0 48,0 a24,8 0 1 0 -48,0 Z`,'#efc865',2)}
function field(){sh('M-46,0 L-30,-40 L46,-40 L30,0 Z','#9fae62',3);g.strokeStyle='#5f6d33';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-32+i*17,-2);g.lineTo(-18+i*17,-38);g.stroke()}tree(4,-18,1.1,'#7f8f45')}
function bridge(gap){for(const m of [-1,1]){g.save();g.scale(m,1);const x=gap*62;sh(`M${x},-8 Q150,-26 250,16 L250,44 Q150,2 ${x},20 Z`,'#b98a52',3.4);g.lineWidth=2;g.strokeStyle=INK;for(let i=0;i<8;i++){const u=i/8,X=mix(x+8,244,u);g.beginPath();g.moveTo(X,-10+u*u*22);g.lineTo(X,16+u*u*24);g.stroke()}sh(`M${x+4},-46 Q150,-62 250,-24`,'',4);for(let i=0;i<5;i++){const u=i/4,X=mix(x+6,246,u);sh(`M${X},${-46+Math.max(0,u-.4)*32} v34`,'',3)}g.restore()}}
function stone(k){sh('M-62,30 Q-72,-14 -40,-30 Q0,-48 44,-28 Q72,-10 60,30 Z',k?'#d8c79f':'#c9b88f',3.4);g.strokeStyle='rgba(29,36,51,.35)';g.lineWidth=1.6;for(let i=0;i<4;i++){g.beginPath();g.moveTo(34+i*7,-22+i*6);g.lineTo(30+i*7,24);g.stroke()}}
function beacon(o){sh('M-26,0 L-16,-60 L16,-60 L26,0 Z','#b9ac8c',3);sh('M-22,-60 h44 v-10 h-44 Z','#8f5a26',2.6);sh('M-15,-70 v-34 h30 v34 Z',o>.05?`rgba(247,214,120,${.35+o*.65})`:'#6f6a5c',2.6);sh('M-20,-104 L0,-124 L20,-104 Z','#8f5a26',2.6)}

/* ---------- 新物件 ---------- */
const lineY=x=>38+Math.sin(x*.009)*9;                                              // 红线走的路
const DRAWS=[{a:10,z:16,x0:62,x1:400},{a:30.5,z:36,x0:446,x1:1200},{a:54.5,z:60,x0:1246,x1:2000}]; // 三次画线:几拍到几拍、从哪到哪
const drawU=(d,t)=>{const u=clamp((t-b_(d.a))/b_(d.z-d.a));return Math.pow(u,1.25)};
const inkX=(d,t)=>mix(d.x0,d.x1,drawU(d,t));
const STAIN=t=>.22*ss(b_(16),b_(16.2),t)+.3*ss(b_(36),b_(36.2),t)+.26*ss(b_(60),b_(60.2),t)+.22*ss(b_(115),b_(116),t);
function inkpot(){sh('M-26,0 Q-32,-34 -14,-44 L-14,-56 L14,-56 L14,-44 Q32,-34 26,0 Z','#dfe6e4',3);sh('M-25,-3 Q-28,-24 -18,-32 L18,-32 Q28,-24 25,-3 Z',RED,0);sh('M-18,-56 h36 v-8 h-36 Z','#8f5a26',2.4)}
// 红线:画 → 断 → 末端碎落;第三条不是断,是整条化成烟
function inkLine(d,i,t){if(t<b_(d.a))return;const X=inkX(d,t),br=t-b_(d.z),gone=i===2?clamp((t-b_(61.8))/b_(4)):0;g.lineCap='round';g.lineJoin='round';
  const keep=br>0&&i<2?d.x1-120:X;
  if(gone<=0){g.strokeStyle=RED;g.lineWidth=11;g.beginPath();for(let x=d.x0;x<keep;x+=9)g.lineTo(x,lineY(x));g.lineTo(keep,lineY(keep));g.stroke();g.strokeStyle='rgba(255,214,196,.4)';g.lineWidth=2.4;g.setLineDash([40,26,14,30]);g.beginPath();for(let x=d.x0;x<keep;x+=9)g.lineTo(x,lineY(x)-3);g.stroke();g.setLineDash([])}
  else if(gone<1)for(let k=0;k<38;k++){const x=mix(d.x0,d.x1,(k+.5)/38),f=clamp((gone-k/38*.35)/.65),y=lineY(x)-f*f*260;if(f>=1)continue;g.globalAlpha=(1-f)*(1-f*.3);g.strokeStyle=f>.12?`rgb(${mix(178,120,f)|0},${mix(58,110,f)|0},${mix(38,98,f)|0})`:RED;g.lineWidth=11+f*16;g.beginPath();for(let u=-10;u<=10;u+=5)g.lineTo(x+u*(1+f)+Math.sin(f*5+k+u*.1)*30*f,y+Math.sin(u*.2+k+f*6)*16*f);g.stroke();g.globalAlpha=1}
  if(br>0&&i<2)for(let k=0;k<9;k++){const u=Math.max(0,br-k*.03),x=d.x1-114+k*13.5,ang=(k%2?2.6:-2.2)*u,al=1-clamp((u-.5)/.9);if(al<=0)continue;g.save();g.globalAlpha=al;g.translate(x+(k-4)*u*26,lineY(x)-90*u+330*u*u);g.rotate(ang);g.fillStyle=RED;g.fillRect(-7,-5.5,14,11);g.restore()}
  if(br>0&&i<2){g.fillStyle=RED;for(let k=0;k<11;k++){const a=k*2.4,r=(26+k*7)*back(0,.16,br);g.beginPath();g.arc(d.x1+Math.cos(a)*r,lineY(d.x1)+Math.sin(a)*r*.6,2+(k*7%5),0,7);g.fill()}}}
// 断口:纸裂开,水从这里出来
function crack(x,t0,t){const k=ss(t0,t0+.18,t),w=1+ss(t0+b_(4),t0+b_(7),t)*1.1;if(k<=0)return;const P_=[[0,34],[-15,58],[11,82],[-9,108],[6,134],[0,166]],n=k*5;g.fillStyle='#2a2119';g.beginPath();for(const m of [-1,1]){const q=m<0?P_:[...P_].reverse();q.forEach(([a,y],i)=>{const j=m<0?i:5-i,ww=Math.max(0,Math.min(1,n-j+1))*(j===0?2:7+j*2.6)*w;g.lineTo(x+a+m*ww,mix(34,y,k))})}g.fill()}
function ruin(q){sh('M-150,40 L-150,-70 L-132,-92 L-118,-74 L-104,-118 L-84,-100 L-84,40 Z','#c9bb98',3.4);sh('M-130,40 v-46 q14,-20 28,0 v46 Z','#3a3128',2);sh('M70,40 L70,-34 L88,-52 L100,-30 L124,-60 L138,-24 L138,40 Z','#c9bb98',3.4);sh('M-84,40 L-60,14 L-30,26 L-6,2 L26,24 L48,8 L70,40 Z','#a89a78',3);for(const [x,y] of [[-46,34],[-12,36],[24,32],[50,36]])sh(`M${x-13},${y} l5,-13 l14,-2 l7,13 Z`,'#d8cba8',2.2);sh('M-126,-40 h20 M-120,-24 h22 M84,-8 h22 M92,8 h26','',1.6);
  sh('M-34,14 L-66,-52 M34,18 L52,-44','',5);
  for(let k=0;k<13;k++){const u=(q*.11+k/13)%1,x=Math.sin(u*5+k*1.7)*(12+u*54)+u*46,y=-6-u*340,r=16+u*46;g.globalAlpha=Math.min(1,(1-u)*Math.min(1,u*7)*1.5);g.fillStyle=k%2?'#6f675b':'#857c6d';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#2c2720';g.lineWidth=2;g.beginPath();g.arc(x,y,r,2.2+k,4.6+k);g.stroke()}g.globalAlpha=1}
/* ---------- 手 ---------- */
const SK='#c88f63',SD='#a66f47',LT='#dcab80';
const limb=(p,w,c=SK)=>{g.lineCap='round';g.lineJoin='round';for(const [lw,col] of [[w+6,INK],[w,c]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(...p[0]);if(p.length===3){const [a,b,c_]=p;g.lineTo(mix(a[0],b[0],.62),mix(a[1],b[1],.62));g.quadraticCurveTo(b[0],b[1],mix(b[0],c_[0],.4),mix(b[1],c_[1],.4));g.lineTo(...c_)}else g.lineTo(...p[1]);g.stroke()}};
const blot=(x,y,r,k)=>{if(k<=0)return;const n=9,p=[];for(let i=0;i<n;i++){const a=i/n*6.283,R_=r*k*(1+.17*Math.sin(i*2.3+x*.7)+.09*Math.cos(i*4.1+y));p.push([x+Math.cos(a)*R_,y+Math.sin(a)*R_*.88])}g.fillStyle=RED;g.beginPath();for(let i=0;i<=n;i++){const a=p[i%n],c=p[(i+1)%n];if(!i)g.moveTo((p[n-1][0]+a[0])/2,(p[n-1][1]+a[1])/2);if(i<n)g.quadraticCurveTo(a[0],a[1],(a[0]+c[0])/2,(a[1]+c[1])/2)}g.fill();
  for(let i=0;i<3;i++){const a=x+i*2.1;g.beginPath();g.arc(x+Math.cos(a)*r*k*1.45,y+Math.sin(a)*r*k*1.3,r*k*(.1+i*.05),0,7);g.fill()}};
function pen(){sh('M0,0 L20,-36 L31,-30 Z','#d9d2bd',2.4);sh('M2,-3 L15,-22','',1.4);sh('M18,-38 L33,-29 L44,-46 L28,-56 Z','#c99a35',2.6);sh('M28,-56 L44,-46 L192,-268 Q196,-282 184,-284 Z','#7a3b22',3);sh('M40,-60 L176,-262','',1.2);g.fillStyle=RED;g.beginPath();g.moveTo(0,0);g.lineTo(9,-17);g.lineTo(15,-13);g.fill()}
// 握笔的手:笔尖在 (0,0),手从右下伸进来;st = 沾了多少红墨;noPen = 空手捏
function hand(st,noPen,bend=0){
  sh('M262,28 L640,262 L540,430 L206,150 Z','#2f3f63',4);g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(300+i*34,66+i*34);g.lineTo(600+i*6,258+i*36);g.stroke()}
  sh('M246,14 L286,42 L228,172 L184,146 Z','#efe4c8',3.4);
  limb([[176,92],[104,96],[78,60]],27,SD);limb([[176,66],[92,68],[62,28]],30,SD);
  sh('M150,-62 Q196,-66 236,-4 L262,40 L206,150 Q150,142 128,96 Q112,30 150,-62 Z',SK,3.4);
  limb([[158,30],[82,34],[44,-14]],31);
  if(!noPen)pen();
  limb([[170,-40],[112,-104-bend],[42,-52]],32);                                      // 食指
  limb([[176,74],[112,40],[58,-26]],34,LT);                                           // 拇指
  g.fillStyle=SK;g.beginPath();g.ellipse(184,30,44,60,.5,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=2.2;g.beginPath();g.moveTo(148,72);g.quadraticCurveTo(172,64,186,34);g.moveTo(200,-20);g.quadraticCurveTo(222,8,232,42);g.stroke();
  sh('M40,-60 q10,-9 18,-3 q-4,12 -13,13 Z','#f0cfae',1.8);sh('M54,-34 q12,-6 18,3 q-7,10 -16,8 Z','#f3d6b8',1.8);
  blot(45,-42,13,Math.min(1,st*2));blot(62,-18,15,clamp(st*2.2-.5));blot(48,-2,11,clamp(st*2.4-1));blot(96,-84,8,clamp(st*3-1.6))}
// 摊开的手掌:u = 张开多少
function palm(u,st){sh('M-74,150 L74,150 L96,470 L-96,470 Z','#2f3f63',4);sh('M-80,150 h160 v-26 h-160 Z','#efe4c8',3.4);sh('M-60,126 L-58,96 L58,96 L60,126 Z',SK,3);
  const L=mix(.36,1,u);[[-62,-34,-.2,118],[-22,-52,-.06,142],[20,-52,.06,134],[60,-36,.2,104]].forEach(([x,y,a,l])=>limb([[x,y+22],[x+Math.sin(a)*l*L,y-Math.cos(a)*l*L]],35));
  limb([[64,54],[mix(70,122,u),mix(26,10,u)],[mix(30,148,u),mix(6,-46,u)]],37,LT);
  sh('M-84,-34 Q-90,70 -54,104 L56,104 Q88,70 82,-26 Q40,-62 0,-60 Q-46,-60 -84,-34 Z',SK,3.4);g.fillStyle=SK;g.beginPath();g.ellipse(64,44,24,40,.4,0,7);g.fill();
  g.strokeStyle=SD;g.lineWidth=3.2;for(const d of ['M-68,-4 Q-20,26 44,-26','M-70,28 Q-10,50 34,6','M30,-14 Q-6,40 14,96'])g.stroke(new Path2D(d));
  if(st>0){const k=st;[[-62,-34,-.2,118],[-22,-52,-.06,142],[20,-52,.06,134]].forEach(([x,y,a,l],i)=>blot(x+Math.sin(a)*(l*L-4),y-Math.cos(a)*(l*L-4),17-i,k));blot(mix(30,146,u),mix(6,-40,u),18,k);blot(-12,34,30,k*u);blot(-44,8,13,k*u);blot(22,62,12,k*u);blot(8,-8,9,k*u);sh('','',0);g.strokeStyle=RED;g.lineWidth=7*k*u;g.lineCap='round';g.beginPath();g.moveTo(-6,56);g.quadraticCurveTo(-2,92,-10,118);g.stroke()}}
function print_(k){g.strokeStyle=RED;g.lineCap='round';for(let i=0;i<8;i++){const r=5+i*7.4;g.lineWidth=4.1;g.setLineDash(i%3===1?[46,7,24,9]:i%3===2?[70,8]:[]);g.globalAlpha=k*(.94-i*.035);g.beginPath();g.ellipse(Math.sin(i)*1.6,-i*.6,r*.78,r,.12,i*.7,i*.7+(i>5?4.9:5.9));g.stroke()}g.setLineDash([]);g.globalAlpha=1}
/* 手(笔尖)的走位:[拍, x, y];画线那几段由 DRAWS 接管 */
const WAY=[[0,900,520],[4.6,900,520],[7.4,POT[0]+6,POT[1]-96],[8,POT[0],POT[1]-34],[9,POT[0],POT[1]-30],[9.6,POT[0]-14,POT[1]-80],[10,62,38],[16,400,38],[16.35,452,-34],[22,456,-30],[24,1000,-420],[28.5,900,-300],[30.4,446,38],[36,1200,38],[36.35,1256,-36],[38,1262,-34],[40,1900,-420],[52.5,1700,-300],[54.4,1246,38],[60,2000,38],[62,2004,34],[62.6,2050,-26],[66,2090,-34],[68,2700,-600],[91,1900,3300],[92.6,1700,3000],[95.4,1160,2790],[96,1152,2762],[96.8,1152,2764],[97.7,2100,3300],[99.35,2100,3300],[99.95,1152,2764],[100.6,1156,2766],[102.4,1900,3300],[108,900,520],[111.6,500,300],[112.8,-60,-6],[113.7,-238,-14],[114.6,-64,-6],[116,-62,0],[118,900,500],[137.4,PG[0]+620,PG[1]+520],[138.8,PG[0]-46,PG[1]+20],[139,PG[0]-52,PG[1]+34],[140.6,PG[0]-52,PG[1]+34],[142.4,PG[0]+800,PG[1]+640],[200,PG[0]+800,PG[1]+640]];
function tip(t){const n=t/BEAT;for(const d of DRAWS)if(n>=d.a&&n<=d.z){const x=inkX(d,t);return[x,lineY(x)]}let i=0;while(i<WAY.length-2&&n>WAY[i+1][0])i++;const a=WAY[i],c=WAY[i+1],k=ss(a[0],c[0],n);return[mix(a[1],c[1],k),mix(a[2],c[2],k)]}

/* ---------- 剪辑表 ----------  b:拍数  sub:[中,英,来源]  c:[[拍数,机位起,机位止,方式]…]
   at:[起,止] = 这一刀重放前面第几拍的画面(高潮快剪用)   hush = 鼓停              */
const fol=(dx,y,z)=>t=>[tip(t)[0]+dx,y,z];
const EDIT=[
{b:4,sub:['伊拉克这场仗，是从哪来的？','Where did the Iraq war come from?'],c:[[2,[2610,-120,1.25],[2610,-110,1.3]],[2,[2590,-30,1.9],[2590,-40,2]]]},
{b:4,sub:['画地图的人说：一笔就够。','The mapmaker says: one stroke will do.'],c:[[4,[2500,-40,.9],[-20,0,1.35],'w2']]},
{b:2,c:[[2,[POT[0]+30,POT[1]-40,2.4],[POT[0]+30,POT[1]-38,2.5]]]},
{b:6,sub:['从圣经，直接画到那场仗。','Straight from the Bible to that war.'],c:[[2,[0,20,1.3],[60,20,1.35],'l'],[4,fol(60,30,1.75),fol(60,30,1.9),'l']]},
{b:2,sub:['断了。','It snaps.'],hush:1,c:[[2,[400,60,2.3],[400,62,2.2]]]},
{b:4,sub:0,title:1,c:[[4,[0,0,1],[0,0,1]]]},
{b:4,sub:['断口底下，涌出一条河。','Under the break, a river rises.'],c:[[4,[400,90,2],[480,380,1.2],'w']]},
{b:4,sub:['在以色列，信念盖成了房子。','In Israel, belief became houses.',2],c:[[2,[230,380,1.9],[240,385,2]],[2,[480,480,1.12],[480,485,1.16]]]},
{b:6,sub:['他不信。挪过去，再画。','He moves over and tries again.'],c:[[2,[640,40,1.3],[600,40,1.35]],[4,fol(40,40,1.5),fol(80,40,1.2),'l']]},
{b:2,sub:['又断了。','It snaps again.'],hush:1,c:[[2,[1200,60,2.3],[1200,62,2.2]]]},
{b:4,sub:['第二条河，在美国。','A second river, in America.'],c:[[4,[1200,90,2],[1190,370,1.2],'w']]},
{b:4,sub:['82% 美国白人福音派信：地是神给的。','82% of white US evangelicals: God gave the land.',5],c:[[2,[965,560,2.6],[965,510,2.6],'l'],[2,[980,440,1.6],[980,440,1.66]]]},
{b:4,sub:['美国犹太人，只有 40%。','Among American Jews, only 40%.',5],c:[[2,[1420,570,2.6],[1420,545,2.6],'l'],[2,[1420,440,1.6],[1420,440,1.66]]]},
{b:4,sub:['最相信的，原来是基督徒。','The strongest believers are Christians.'],c:[[4,[1200,420,1.02],[1200,400,1.12]]]},
{b:4,sub:['有人说，是神叫布什打的。','Some say God told Bush to do it.',7],c:[[4,fol(120,30,1.35),fol(120,30,1.5),'l']]},
{b:4,sub:['这一次，差一点就到了。','This time, he almost gets there.'],c:[[2,fol(260,0,1),fol(300,0,1),'l'],[2,[2280,-20,1.05],[2320,-20,1.12]]]},
{b:4,sub:['传话的人后来说：那是比喻。','The minister later called it a figure of speech.',7],hush:1,c:[[4,[1720,-20,.95],[1760,-60,1]]]},
{b:4,sub:['第三条河，不靠经文。','The third river needs no scripture.'],c:[[2,[2000,90,1.7],[1990,330,1.15],'w'],[2,[2190,440,1.7],[2190,445,1.78]]]},
{b:4,sub:['它要航道、基地、盟友。','It wants sea lanes, bases, allies.'],c:[[4,t=>{const s=shipAt(t);return[s[0]+30,s[1]-20,1.7]},t=>{const s=shipAt(t);return[s[0],s[1],1.45]},'l']]},
{b:4,sub:['三条河，流到了一起。','The three rivers run together.'],c:[[4,[1200,1240,1.2],[1200,680,.41],'w']]},
{b:4,sub:['汇流，不等于控制。','Confluence is not control.'],c:[[2,[1200,1230,.95],[1200,1230,1]],[2,[1200,680,.41],[1200,690,.43]]]},
{b:4,sub:['钱的事，可以各让一半。','Money can meet halfway.'],c:[[4,[1200,B-400,1.1],[1200,B-50,1.3],'w']]},
{b:2,sub:['神给的地，','Land given by God'],c:[[2,[1430,B-40,2.1],[1430,B-42,2.2]]]},
{b:4,sub:['没有一半。','has no half.'],hush:1,c:[[4,[1200,B-20,1.6],[1200,B-20,1.25]]]},
{b:4,sub:['他想：那把宗教擦掉呢？','So he thinks: what if we erase religion?'],c:[[2,[1200,B+400,1.1],[1200,S8-20,1.12],'w'],[2,[1200,2720,2],[1200,2718,2.1]]]},
{b:4,sub:['难民、边界、水，都还在。','Refugees, borders, water: still there.'],hush:1,c:[[4,[880,S8+10,1.7],[1520,S8+10,1.7],'l']]},
{b:4,sub:['灯一亮，影子全变大了。','Light it again, and the shadows grow.'],c:[[4,[1200,S8,1.7],[1200,S8+10,.95],'w']]},
{b:4,sub:['宗教更像灯，不像石头。','Religion is more the lamp than the stones.'],c:[[4,[1200,S8+10,.95],[1200,S8+10,1.05]]]},
{b:4,sub:['同一本书，有犁，也有灭绝。','One book: a plowshare, and annihilation.'],c:[[2,[-230,-20,2.7],[-230,-22,2.8]],[2,[-66,-20,2.7],[-66,-22,2.8]]]},
{b:4,sub:['挑哪一页，看人想做什么。','Which page you pick depends on what you want.'],c:[[4,[-130,-10,1.5],[-140,-10,1.75]]]},
{b:8,sub:['他又画，又断。再画，再断。','He draws, it breaks. Again. Again.'],mont:1,c:[[14,15],[15.75,16.75],[34,35],[35.75,36.75],[57.5,58.5],[62.4,63.4],[95.7,96.7],[88,89]].map((r,i)=>[1,[fol(40,30,2),[400,60,2],fol(60,40,1.7),[1200,60,2],fol(160,20,1.4),[1700,-20,1.1],[1200,2720,2.2],[1200,B-20,1.5]][i],[fol(40,30,2.1),[400,60,2.1],fol(60,40,1.8),[1200,60,2.1],fol(160,20,1.5),[1700,-30,1.15],[1200,2720,2.3],[1200,B-20,1.6]][i],'l',r])},
{b:4,sub:['他放下笔。','He puts down the pen.'],hush:1,c:[[4,[PG[0],PG[1],1.35],[PG[0],PG[1],1.45]]]},
{b:4,sub:['这才看见，自己的手。','Only then does he see his own hand.'],hush:1,c:[[4,[PG[0],PG[1]+60,1.15],[PG[0],PG[1]+40,1.3]]]},
{b:4,sub:0,hush:1,c:[[4,[PG[0]-10,PG[1]+20,2.1],[PG[0]-10,PG[1]-10,2.5]]]},
{b:6,sub:['地图上，没有纯白的地方。','There is no pure white on this map.'],hush:1,c:[[6,[PG[0]+60,PG[1]+20,1.3],[PG[0]+40,PG[1]+20,1.45]]]},
{b:8,sub:['画地图的人，也一样。','Nor in the one who drew it.'],hush:1,c:[[8,[PG[0],PG[1],1.6],[PG[0],PG[1],2.3]]]}];
const CUTS=[],SUB=[];let acc=0;
for(const e of EDIT){e.a=acc;if(e.sub)SUB.push([b_(acc),b_(acc+e.b),...e.sub]);else if(e.sub===undefined)SUB[SUB.length-1][1]=b_(acc+e.b);let k=acc;for(const [n,a,c,m,r] of e.c){CUTS.push({t:b_(k),end:b_(k+n),a,b:c,m,r,e});k+=n}if(k-acc!==e.b)console.error('拍数对不上',e.sub);acc+=e.b}
SUB[SUB.length-1][1]=DUR+1;
const shotAt=x=>{let i=CUTS.length-1;while(i&&CUTS[i].t>x+1e-6)i--;return CUTS[i]};
const sceneT=(c,x)=>c.r?b_(mix(c.r[0],c.r[1],clamp((x-c.t)/(c.end-c.t)))):x;
const HITS=[[16,1,'crack'],[36,1.1,'crack'],[88,1,'crack'],[96,.4,'off'],[100,.6,'boom'],[108,.4,'thud'],[110,.6,'break'],[125,.5,'pen'],[139,.8,'thud']].map(h=>[b_(h[0]),h[1],h[2]]);
function cam(x,t){const c=shotAt(x),v=q=>typeof q==='function'?q(t):q,a=v(c.a),d=v(c.b),u=clamp((x-c.t)/(c.end-c.t)),w=c.m==='w'||c.m==='w2',len=c.m==='w2'?BEAT*2:BEAT*1.15;
  const k=w?(c.m==='w2'?ss(0,1,(x-c.t)/len):1-Math.pow(1-clamp((x-c.t)/len),4)):c.m==='l'?u:u*(2-u);let z=Math.exp(mix(Math.log(a[2]),Math.log(d[2]),k));if(w)z*=1+.035*ss(BEAT,c.end-c.t,x-c.t);if(!c.e.hush)z*=1+.013*Math.exp(-((x/BEAT/2)%1)*2*BEAT*7);
  let dx=0,dy=0;for(const [h,p] of HITS)for(const q of c.r?[t]:[x]){const e=q-h;if(e>=0&&e<.5){const s=p*11*Math.exp(-e*9);dx+=Math.sin(e*95)*s;dy+=Math.cos(e*80)*s}}
  return[mix(a[0],d[0],k)+dx/z,mix(a[1],d[1],k)+dy/z,z]}
const shipAt=t=>{const n=mix(28,92,clamp((t-b_(68))/b_(9))),c=RIV[2].c,i=Math.floor(n),k=n-i;return[mix(c[i][0],c[i+1][0],k),mix(c[i][1],c[i+1][1],k)]};

/* ---------- 几幕 ---------- */
const HOUSES=[[226,318],[278,340],[184,348],[244,374],[640,370],[690,392],[606,412],[660,438],[716,448],[300,560],[352,588],[262,596],[318,626],[372,650],[700,620],[752,644]].map((h,i)=>({x:h[0],y:h[1],i})).sort((a,c)=>a.y-c.y);
const ICON=[()=>sh('M-26,14 L0,-22 L26,14 Z M0,-22 L-6,14 M0,-22 L8,14','',3.4),()=>sh('M-28,14 V-14 M-10,14 V-14 M10,14 V-14 M28,14 V-14 M-32,-4 L32,-10 M-32,8 L32,2','',3),()=>sh('M0,-24 Q20,4 0,16 Q-20,4 0,-24 Z','#8fb6c9',3),()=>sh('M-20,14 V-6 L0,-22 L20,-6 V14 Z M-5,14 V2 h10 V14','',3.2),()=>sh('M-26,14 V-14 h52 V14 M-12,14 V2 q12,-14 24,0 V14 M-26,-14 v-7 h10 v7 M-5,-14 v-7 h10 v7 M16,-14 v-7 h10 v7','',3),()=>sh('M-26,14 V-10 L-14,-18 L-6,-4 L4,-14 L10,2 L20,-6 L26,14 Z','',3),()=>sh('M-12,16 V-22 L20,-14 L-12,-4','',3.4),()=>sh('M-28,0 H-16 M-8,0 H4 M12,0 H24 M-22,-12 V12 M18,-12 V12','',3.4)];
const STONES_=[0,1,2,3,4,5,6,7].map(i=>{const l=i<4;return{x:l?[968,812][i%2]:[1432,1588][i%2],y:S8+(i%4<2?-70:110)+(i%2?14:0),i}});
function shadow(x,y,k){if(k<=0)return;g.save();g.translate(x,y);g.fillStyle=`rgba(30,22,12,${.2*k})`;g.beginPath();g.ellipse(150,120,190,74,.62,0,7);g.fill();g.restore()}

/* ---------- 一帧 ---------- */
function draw(tau){const C=shotAt(tau),K=g.canvas.width/W;NOW=tau;g.lineCap='butt';g.lineJoin='miter';g.setLineDash([]);g.lineDashOffset=0;if(C.e.title)return titleCard(tau-C.t);
  const t=sceneT(C,tau),q=C.r?t:Math.floor(t*12+1e-6)/12,[cx,cy,z]=cam(tau,t),n=t/BEAT,white=ss(b_(132.5),b_(136),t);
  g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.fillStyle=PAPER;g.fillRect(0,0,W,H);g.setTransform(K*z,0,0,K*z,K*(W/2-cx*z),K*(VH-cy*z));
  const x0=cx-W/2/z,x1=cx+W/2/z,y0=cy-VH/z,y1=cy+(H-VH)/z,on=(a,d)=>y1>a&&y0<d,pop=(a,k=1)=>back(b_(a),b_(a)+.32,q)*k;
  if(on(-200,1100))for(const [x,y,c] of [[480,450,'214,165,60'],[1200,450,'90,125,190'],[1960,450,'70,150,125'],[2600,0,'120,70,50']]){const s=g.createRadialGradient(x,y,40,x,y,560);s.addColorStop(0,`rgba(${c},.26)`);s.addColorStop(1,`rgba(${c},0)`);g.fillStyle=s;g.fillRect(x-560,y-560,1120,1120)}
  g.strokeStyle='rgba(91,81,64,.2)';g.lineWidth=1.4;g.beginPath();for(let x=-1200;x<=3900;x+=300){g.moveTo(x,y0);g.lineTo(x,y1)}for(let y=Math.floor(y0/300)*300;y<=y1;y+=300){g.moveTo(x0,y);g.lineTo(x1,y)}g.stroke();
  for(const h of LAND)if(h.x>x0-110&&h.x<x1+110&&h.y>y0-60&&h.y<y1+110)hill(h);
  // 夜:把灯灭掉的那几拍
  const lampOn=n<96?1:n<100?1-ss(b_(96),b_(96)+.12,t):ss(b_(100),b_(100)+.12,t),amp=ss(b_(100),b_(103),t);
  if(on(60,300))[[16,400],[36,1200],[62,2000]].forEach(([a,x])=>crack(x,b_(a),t));
  if(n<120)for(let i=0;i<3;i++)river(i,t);
  if(on(-520,1100)){                                                                      // 上半张图:书、线、废墟、三条河两岸
    put(...BK,1,()=>book(9));put(...RUIN,1.15,()=>ruin(q));put(...POT,1,inkpot);
    for(const h of HOUSES)put(h.x,h.y,back(b_(26+h.i*.5),b_(26+h.i*.5)+.22,q)*1.12,()=>house(h.i));
    put(1098,250,pop(39.5,.7),church);for(const [x,c,a] of [[872,82,42],[1312,40,46]])if(n>a-1.6){g.save();g.globalAlpha=ss(b_(a-1.6),b_(a-1),t);grid(x,372,c,b_(a),t);g.restore()}
    put(1800,300,pop(66.6,1.05),derrick);put(1722,380,pop(67,.9),derrick);put(2210,362,pop(67.5,1.15),()=>pump(q));put(2170,560,pop(68,1.25),fort);
    if(n>69){const s=shipAt(t);put(s[0],s[1]+Math.sin(q*3)*2,.72,ship,Math.sin(q*2)*.05)}
    if(n>107.5){const p=(x,a,fn)=>{const k=pop(a);if(k>0){g.fillStyle='rgba(246,236,210,.94)';g.beginPath();g.ellipse(x,-20,56*k,40*k,0,0,7);g.fill();put(x,-20,k*1.35,fn)}};p(-230,108,plough);p(-66,110,shards);
      const d=t-b_(114.8);if(d>0){const y=Math.min(0,-6+d*d*900);if(d<.1){g.fillStyle=RED;g.beginPath();g.arc(-64,-6+d*200,5,0,7);g.fill()}else blot(-66,6,16,back(.1,.24,d))}}
    DRAWS.forEach((d,i)=>inkLine(d,i,t))}
  if(on(1500,2100)&&n>78){const gap=ss(b_(88),b_(88)+.3,t),go=ss(b_(82.8),b_(84),t)*(1-ss(b_(85.4),b_(86),t)),sw=n<86?0:1;
    put(1200,B,1,()=>bridge(gap));put(mix(985,1165,go)-gap*0,B-mix(2,8,go),1.1,()=>coins(5));if(!sw)put(mix(1415,1235,go),B-mix(2,8,go),1.1,()=>coins(10));else put(1420,B+2,1.35*pop(86),field)}
  if(on(2400,3120)&&n>84&&n<120){
    const dark=1-lampOn;if(dark>0){g.fillStyle=`rgba(17,22,38,${.62*dark})`;g.fillRect(x0,y0,x1-x0,y1-y0)}
    if(lampOn>0){const r=420+amp*330,G=g.createRadialGradient(1200,2703,10,1200,2703,r);G.addColorStop(0,`rgba(255,214,110,${.62*lampOn})`);G.addColorStop(1,'rgba(255,214,110,0)');g.fillStyle=G;g.fillRect(1200-r,2703-r,r*2,r*2)}
    for(const s of STONES_){const dx=s.x-1200,dy=s.y-2703,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,L=(50+amp*330*(1+.06*Math.sin(q*9)))*lampOn;if(L>2){g.fillStyle=`rgba(28,20,10,${.3+.26*amp})`;const w=52+amp*0,W2=52+amp*74;g.beginPath();g.moveTo(s.x-uy*w,s.y+16+ux*w*.6);g.lineTo(s.x+ux*L-uy*W2,s.y+16+uy*L+ux*W2*.6);g.quadraticCurveTo(s.x+ux*L*1.18,s.y+16+uy*L*1.18,s.x+ux*L+uy*W2,s.y+16+uy*L-ux*W2*.6);g.lineTo(s.x+uy*w,s.y+16-ux*w*.6);g.fill()}}
    for(const s of STONES_)put(s.x,s.y,1.06,()=>{stone(s.i%2);put(0,-2,1,ICON[s.i])});
    put(1200,S8+60,1.35,()=>{sh('M-60,14 Q0,-16 60,14 Q0,30 -60,14 Z','#cdbb93',3);beacon(lampOn)})}
  // 白页、放下的笔、摊开的手、指印
  if(on(3000,3900)&&n>120){const wash=mix(.45,1,white);const G=g.createRadialGradient(PG[0],PG[1],120,PG[0],PG[1],900);G.addColorStop(0,`rgba(255,253,246,${wash})`);G.addColorStop(.6,`rgba(255,253,246,${wash})`);G.addColorStop(1,`rgba(255,253,246,${white})`);g.fillStyle=G;g.fillRect(x0,y0,x1-x0,y1-y0);
    if(n<128){const f=clamp((n-124)/1),y=mix(-420,40,f*f),bo=n>125?Math.abs(Math.sin((n-125)*2.6))*26*Math.exp(-(n-125)*1.8):0,ro=mix(-1.5,.52,f)+(n>125?Math.sin((n-125)*3)*.08*Math.exp(-(n-125)):0);put(PG[0]-70,PG[1]+60+y-40-bo,1,pen,ro);if(n>125&&n<128)for(let i=0;i<6;i++)blot(PG[0]-86-i*17,PG[1]+66+(i%3)*13-6,3+i%3*2,back(b_(125),b_(125)+.15,t))}
    if(n>=128&&n<136){const u=ss(b_(128.6),b_(130.4),q);put(PG[0],PG[1]+mix(330,60,ss(b_(127.6),b_(129),t)),1.05,()=>palm(u,1),Math.sin(q*1.3)*.015)}
    if(n>139)put(PG[0],PG[1],1,()=>print_(1))}
  // 写字的手
  const T_=tip(t),dr=DRAWS.some(d=>n>=d.a&&n<=d.z),none=n>=91&&n<104||n>=136;if((n<118&&n>=4||n>=136)&&T_[0]>x0-700&&T_[0]<x1+60&&T_[1]>y0-480&&T_[1]<y1+300){const jit=dr?Math.sin(q*31)*2.4:0,bob=dr?Math.sin(q*7)*.025:Math.sin(q*1.7)*.012,lift=n>16&&n<16.4||n>36&&n<36.4?0:1;shadow(T_[0]+20,T_[1]+34,lift);put(T_[0]+(dr?0:jit),T_[1],.92,()=>hand(n>=136?1:STAIN(t),none,dr?Math.sin(q*9)*7:0),bob)}
  g.setTransform(K,0,0,K,0,0);
  if(white<1){const v=g.createRadialGradient(480,300,300,480,330,640);v.addColorStop(0,'rgba(50,32,12,0)');v.addColorStop(1,`rgba(50,32,12,${.46*(1-white)})`);g.fillStyle=v;g.fillRect(0,0,W,H)}
  caption(tau);const f=1-ss(0,.25,tau);if(f>0){g.fillStyle=`rgba(23,28,40,${f})`;g.fillRect(0,0,W,H)}}
// 字幕:画面往下淡进底色,不套框
function caption(tau){const G=g.createLinearGradient(0,560,0,640);G.addColorStop(0,'rgba(23,28,40,0)');G.addColorStop(1,'rgba(23,28,40,1)');g.globalAlpha=1;g.fillStyle=G;g.fillRect(0,560,W,80);g.fillStyle='#171c28';g.fillRect(0,639,W,81);
  for(const s of SUB){const o=Math.min(ss(s[0]-.02,s[0]+.1,tau),1-ss(s[1]-.08,s[1],tau));if(o<=0)continue;g.globalAlpha=o;g.textAlign='center';g.fillStyle='#f3e8cf';const x=T(s[2],s[3]);let f=42;g.font=`700 ${f}px ${FONT}`;const w=g.measureText(x).width;if(w>850){f*=850/w;g.font=`700 ${f}px ${FONT}`}g.fillText(x,480,684);if(s[4]){g.font=`700 20px ${FONT}`;g.textAlign='right';g.fillStyle=GOLD;g.fillText(`[${s[4]}]`,W-14,662)}g.globalAlpha=1}}
function titleCard(x){const K=g.canvas.width/W;g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.fillStyle='#171c28';g.fillRect(0,0,W,H);g.strokeStyle=RED;g.lineCap='round';g.lineWidth=10;const u=ss(0,.6,x);g.beginPath();for(let i=0;i<=30*u;i++)g.lineTo(230+i*11,250+Math.sin(i*.3)*5);g.stroke();
  if(x>.6)for(let k=0;k<4;k++){const e=x-.6;g.save();g.globalAlpha=1-clamp(e/1.2);g.translate(585+k*24+k*e*30,252+e*e*150*(1+k*.3));g.rotate(e*(k%2?3:-3));g.fillStyle=RED;g.fillRect(-9,-5,18,10);g.restore()}
  g.globalAlpha=ss(.5,.72,x);g.textAlign='center';g.fillStyle='#f3e8cf';g.font=`700 ${en?74:88}px ${FONT}`;g.fillText(T('画地图的人','The Mapmaker'),480,410);g.globalAlpha=1}
if(Math.abs(b_(acc)-DUR)>1e-6)console.error('剪辑表的总拍数和 DUR 对不上',b_(acc));
const score=()=>renderScore(DUR,({osc,noise,doum,tak,shk,lute,pad,whoosh,fx,scratch,rn,D})=>{
  const M=[['D3','A3','D4','C4','Bb3','A3','G3','A3'],['F3','A3','C4','D4','C4','A3','G3','F3'],['D3','D3','F3','D3','G3','F3','E3','D3']];
  const line=(t,m,v,oct=1)=>M[m].forEach((n,i)=>{if(i%2===0||i===3||i===7)lute(t+i*BEAT/2,D[n]*oct,v)});
  // 强弱:开场 → 三次画线一次比一次密 → 安静 → 快剪 → 全停
  const lv=n=>n<4?.55:n<22?.8:n<54?.85:n<74?1:n<82?.95:n<92?.5:n<108?.5:n<116?.65:1.1,dense=n=>(n>=30&&n<36)||(n>=54&&n<60)||n>=116;
  for(let n=0;n<acc;n++){const t=b_(n),e=shotAt(t+.01).e,v=lv(n);if(e.hush||e.title)continue;if(n%2===0)doum(t,v);else if(n<82||n>=108)tak(t,v*.8);if(n>=4&&(n<82||n>=112)){shk(t+BEAT/2,v*1.2);if(n%4===2)doum(t+BEAT*.75,v*.5)}if(dense(n)){shk(t+BEAT/4,v);shk(t+BEAT*.75,v);tak(t+BEAT/2,v*.45);doum(t+BEAT/2,v*.45)}}
  for(let n=0;n<acc;n+=2){const t=b_(n),e=shotAt(t+.01).e;if(e.hush||e.title)continue;const m=n<38?0:n<66?1:2,h=(n%4)/2;const half=(k,v,oct=1)=>M[k].slice(h*4,h*4+4).forEach((x,i)=>{if(i%2===0||i===3)lute(t+i*BEAT/2,D[x]*oct,v)});
    if(n>=74&&n<82){half(0,.15,2);half(1,.12);half(2,.16);if(n%4===2)pad(t,[73.4,110,146.8,220],.05,.1,2.4)}else if(n>=82&&n<108){if(n%4===2)pad(t,[73.4,110,174.6],.05,.4,2.6);lute(t,D[['D3','F3','A3','G3'][n/2%4]],.13)}else half(m,n<4?.1:.17);
    if(n>=116&&n<124)half(0,.13,2)}
  // 笔划纸:一路沙沙响,越画越急
  for(const d of DRAWS)scratch(b_(d.a),b_(d.z),.12);
  // 水
  for(const a of [22,38,66]){for(let k=0;k<16;k++)noise(b_(a)+k*.14,.16*Math.sin((k+1)/17*3.1),.08,.22,'bandpass',420+rn()*500,900,1.2,1);osc(b_(a),58,.4,.05,.9,'sine',44)}
  for(let i=0;i<16;i++)if(26+i*.5<30.6){const t=b_(26+i*.5);osc(t,250+i%4*35,.34,.001,.07,'triangle',150);noise(t,.16,.001,.03,'bandpass',1300)}
  for(const a of [42,46])for(let i=0;i<12;i++)osc(b_(a)+i*BEAT/4,880+i*(a===42?60:30),i<(a===42?12:7)?.06:0.0002,.001,.1,'sine',0,1);
  for(const a of [39.5,66.6,67,67.5,68])osc(b_(a),190,.32,.001,.12,'triangle',90);
  noise(b_(62),.2,.5,1.7,'bandpass',900,3800,.7,1);pad(b_(62),[440,587],.03,.6,1.5);                       // 红线化成烟
  fx.coins(b_(84));osc(b_(86),150,.4,.001,.16,'sine',60);noise(b_(9),.12,.01,.2,'lowpass',900);osc(b_(8.1),900,.12,.001,.08,'sine',500,1);                                          // 硬币;蘸墨
  osc(b_(114.8)+.1,700,.2,.001,.12,'sine',320,1);
  for(const [t,v,n] of HITS)fx[n](t);
  CUTS.forEach((c,i)=>{if(!i||c.e.title)return;if(c.m==='w'||c.m==='w2')whoosh(c.t+(c.m==='w2'?.35:0),c.e.hush?.6:1);else if(!c.e.hush)noise(c.t,.12,.001,.05,'bandpass',1500,0,1,1);
    if(c.r){osc(c.t,150,.45,.001,.16,'sine',62);if([1,3,7].includes(i-CUTS.findIndex(x=>x.r)))fx.crack(c.t+.12);else scratch(c.t,c.end,.16)}});
  const tt=CUTS.find(c=>c.e.title).t;scratch(tt,tt+.6,.14);osc(tt+.6,70,.8,.004,1.3,'sine',34,1);noise(tt+.6,.4,.001,.08,'highpass',1500,0,1,1);
  pad(b_(128),[146.8,220],.03,1.2,1.6);pad(b_(132),[73.4,146.8,174.6],.05,1,1.8);osc(b_(139),66,.6,.003,1.4,'sine',38,1);lute(b_(142),D.D3,.17);lute(b_(143),D.A3,.13);lute(b_(144),D.D4,.12);lute(b_(146),D.A2,.14);pad(b_(142),[73.4,110,146.8],.045,.6,3.6);
});
return{draw(t,language='zh'){en=language==='en';draw(t)},score};
}
