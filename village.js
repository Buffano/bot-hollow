// Bot Hollow: an original top-down pixel village. All art is drawn in code.
const W=400,H=288,T=8,COLS=W/T,ROWS=H/T;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const low=document.createElement('canvas');low.width=W;low.height=H;const g=low.getContext('2d');
const bg=document.createElement('canvas');bg.width=W;bg.height=H;const b=bg.getContext('2d');
let S=3;
let MOBILE=false,K=1; // K = canvas backing px per CSS px (1 on desktop)
const MQ=window.matchMedia('(max-width: 800px), (max-height: 500px)');
const RMQ=window.matchMedia('(prefers-reduced-motion: reduce)');let RM=RMQ.matches;if(RMQ.addEventListener)RMQ.addEventListener('change',()=>{RM=RMQ.matches;}); // reduced motion: no bouncing, strobing, confetti or fireworks
function fit(){const st=document.getElementById('stage');MOBILE=MQ.matches;
 if(!MOBILE){ // desktop: fill the stage at any (non-integer) scale; the pixels stay sharp (nearest-neighbour + image-rendering:pixelated), backing store at devicePixelRatio
  const sc=Math.max(1,Math.min((st.clientWidth-16)/W,(st.clientHeight-16)/H)),cssW=Math.floor(W*sc),cssH=Math.round(cssW*H/W),dpr=window.devicePixelRatio||1;
  cv.width=Math.round(cssW*dpr);cv.height=Math.round(cssH*dpr);cv.style.width=cssW+'px';cv.style.height=cssH+'px';S=cv.width/W;K=cv.width/cssW;return;}
 // mobile: fill container width, keep aspect, fit viewport height, crisp at devicePixelRatio
 const bw=6,avail=Math.max(160,st.clientWidth-bw);const vh=(window.visualViewport?window.visualViewport.height:window.innerHeight);
 const cssW=Math.floor(Math.min(avail,Math.max(200,(vh-24)*W/H)));const dpr=window.devicePixelRatio||1;
 S=Math.max(1,Math.ceil(cssW*dpr/W));cv.width=W*S;cv.height=H*S;cv.style.width=cssW+'px';cv.style.height=Math.round(cssW*H/W)+'px';K=cv.width/cssW;}
window.addEventListener('resize',fit);window.addEventListener('orientationchange',()=>setTimeout(fit,150));
if(window.visualViewport)window.visualViewport.addEventListener('resize',fit);
if(MQ.addEventListener)MQ.addEventListener('change',fit);
// seeded rng
let seed=1337;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
function px(c,x,y,w=1,h=1,col){c.fillStyle=col;c.fillRect(x|0,y|0,w,h);}
const P={g1:'#5fae4a',g2:'#6fbe52',g3:'#4e9a40',g4:'#89cf5e',d1:'#e2c387',d2:'#c9a565',d3:'#f0d9a2',w1:'#3f8fd8',w2:'#5cb0ec',w3:'#2c6fb4',out:'#2a1d14',
 t1:'#2f7a3a',t2:'#3f9446',t3:'#5bb04e',t4:'#1f5a2c',tr:'#6b4526',skin:'#f6c9a0',stone:'#b8b0a0',stone2:'#8f8778'};
// ---- map ----
// Layout (from the project's direction): top row = Friday's command center, Clima's weather station,
// communal garden, Coach's dojo + running track. Middle row = Luke's cottage, Mark's cafe, fountain plaza,
// Dos's newsstand, outdoor kitchen + fire pit. Bottom row = Gladdus's library, ResI's office, chopping area,
// hammocks, pond with a little dock. Two streets (rows 10-11 and 20-21) tie everything together.
// Round 3: the map is 48px taller; the pond is much bigger (fishing + swimming), with a long dock and a little beach.
const map=[];for(let y=0;y<ROWS;y++){map.push(new Array(COLS).fill(0));}
const HOUSES={ // px coords of top-left, size in px
 Friday:{x:24,y:36,w:52,h:40},Clima:{x:96,y:36,w:36,h:40},Coach:{x:240,y:36,w:44,h:38},
 Luke:{x:24,y:116,w:38,h:38},Mark:{x:84,y:114,w:42,h:36},Dos:{x:262,y:114,w:40,h:34},
 Gladdus:{x:24,y:186,w:46,h:36},ResI:{x:104,y:188,w:42,h:34},
 Peter:{x:74,y:184,w:26,h:38,winY:193}}; // round 5: Peter's Build-ing, in the gap between the library and the ResI-dence
function door(h){return {x:h.x+h.w/2,y:h.y+h.h};}
const winY=h=>h.winY||h.y+Math.floor(h.h*.5)+3; // window row (the tall Build-ing sets its own)
function homeOf(h){const d=door(h);return d.y>200?{x:d.x,y:168}:{x:d.x,y:d.y+12};} // bottom-row houses use the lower street
function carve(x0,y0,x1,y1){for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)if(map[y]&&map[y][x]!==undefined&&map[y][x]!==3&&map[y][x]!==2)map[y][x]=1;}
// forest border
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){if(y<3||x<2||x>=COLS-2||(y>=ROWS-1))map[y][x]=3;}
for(let x=0;x<COLS;x++){if(rnd()<.5)map[3][x]=3;}
// pond (bottom right) + dock
const pond={cx:330,cy:230,rx:50,ry:34};
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const dx=(x*T+4-pond.cx)/pond.rx,dy=(y*T+4-pond.cy)/pond.ry;if(dx*dx+dy*dy<1)map[y][x]=2;}
const DOCK={x:319,y:190,w:11,h:36},DOCK_END={x:324,y:223},CANNON_LAND={x:324,y:241};
// streets and plaza
carve(2,10,COLS-3,11);carve(2,20,COLS-3,21);
const plaza={x:200,y:128};carve(21,13,28,18);carve(24,12,25,12);carve(24,19,25,19);
for(const k in HOUSES){const d=door(HOUSES[k]);const tx=Math.floor(d.x/T),ty=Math.floor(d.y/T);
 if(ty<=10)carve(tx,ty,tx,10);else if(ty<=20)carve(tx,ty,tx,20);else carve(tx,21,tx,ty);}
carve(40,22,40,24);for(let y=25;y<=27;y++)map[y][40]=1; // street to the long dock
carve(41,12,42,13); // street to kitchen
carve(38,9,38,9);   // street to track
carve(2,28,33,28);carve(19,22,19,27);carve(33,29,33,31); // round 3b: south lane under the bottom-row houses, to mini golf, the market and the beach
// props that block walking (garden, fountain, kitchen, woodpile, hammocks, stands)
const GARDEN={x:148,y:40,w:78,h:34};
const TRACK={cx:338,cy:58,rx:32,ry:16};
const FIRE={x:340,y:132};
const OBST=[GARDEN,{x:326,y:104,w:30,h:10},{x:166,y:194,w:42,h:14},{x:214,y:190,w:32,h:8},{x:236,y:210,w:32,h:8},
 {x:244,y:134,w:12,h:12},{x:132,y:134,w:16,h:12},{x:150,y:98,w:14,h:10},
 {x:359,y:121,w:20,h:19}, // picnic table + benches (bots only enter at the seats)
 {x:183,y:214,w:15,h:11},{x:238,y:112,w:20,h:9}]; // chopping stump, news bench
const TABLE={x:360,y:126,w:18,h:6};
function walkable(x,y){const tx=Math.floor(x/T),ty=Math.floor(y/T);if(!map[ty]||map[ty][tx]===undefined)return false;if(map[ty][tx]>=2)return false;
 for(const k in HOUSES){const h=HOUSES[k];if(x>h.x-3&&x<h.x+h.w+3&&y>h.y-2&&y<h.y+h.h+2)return false;}
 for(const o of OBST){if(x>o.x-2&&x<o.x+o.w+2&&y>o.y-1&&y<o.y+o.h+2)return false;}
 if(Math.hypot(x-plaza.x,(y-plaza.y)*1.5)<17)return false;
 if(Math.hypot(x-FIRE.x,(y-FIRE.y)*1.3)<10)return false;return true;}
// tile pathfinding (8-way, no corner cutting) + line-of-sight smoothing
const PASS=[];function buildPass(){for(let y=0;y<ROWS;y++){PASS[y]=[];for(let x=0;x<COLS;x++)PASS[y][x]=walkable(x*T+4,y*T+4);}}
function clearLine(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/2);for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!walkable(x,y))return false;}return true;}
function nearTile(x,y){const tx=Math.floor(x/T),ty=Math.floor(y/T);for(let r=0;r<4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const a=tx+dx,c=ty+dy;if(PASS[c]&&PASS[c][a])return [a,c];}return null;}
function findPath(from,to){const s=nearTile(from.x,from.y),e=nearTile(to.x,to.y);if(!s||!e)return null;
 const key=(x,y)=>y*COLS+x,prev=new Map([[key(s[0],s[1]),-1]]),q=[s];let found=false;
 while(q.length){const [x,y]=q.shift();if(x===e[0]&&y===e[1]){found=true;break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx,ny=y+dy;if(!PASS[ny]||!PASS[ny][nx]||prev.has(key(nx,ny)))continue;
   if(dx&&dy&&(!PASS[y][nx]||!PASS[ny][x]))continue;prev.set(key(nx,ny),key(x,y));q.push([nx,ny]);}}
 if(!found)return null;const pts=[];let k=key(e[0],e[1]);while(k!==-1){pts.unshift({x:(k%COLS)*T+4,y:Math.floor(k/COLS)*T+4});k=prev.get(k);}
 pts.push({x:to.x,y:to.y});const out=[];let cur={x:from.x,y:from.y},i=0;
 while(i<pts.length){let j=pts.length-1;while(j>i&&!clearLine(cur,pts[j]))j--;out.push(pts[j]);cur=pts[j];i=j+1;}return out;}
// ---- background render ----
function tileAt(x,y){return map[y]&&map[y][x]!==undefined?map[y][x]:3;}
function drawGround(){
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const X=x*T,Y=y*T;
  px(b,X,Y,T,T,P.g1);
  for(let i=0;i<5;i++)px(b,X+rnd()*8,Y+rnd()*8,1,1,rnd()<.5?P.g2:P.g3);
  if(rnd()<.18){const a=X+rnd()*5,c=Y+rnd()*5;px(b,a,c+1,1,2,P.g3);px(b,a+2,c,1,3,P.g3);px(b,a+1,c+1,1,2,P.g4);} }
 // paths with soft edges
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(map[y][x]===1){const X=x*T,Y=y*T;px(b,X,Y,T,T,P.d1);
  for(let i=0;i<4;i++)px(b,X+rnd()*8,Y+rnd()*8,1,1,rnd()<.5?P.d2:P.d3);
  if(tileAt(x,y-1)!==1){px(b,X,Y,T,1,P.d2);for(let i=0;i<8;i+=2)px(b,X+i,Y-1,1,1,P.g3);}
  if(tileAt(x,y+1)!==1){px(b,X,Y+7,T,1,P.d2);}
  if(tileAt(x-1,y)!==1)px(b,X,Y,1,T,P.d2);
  if(tileAt(x+1,y)!==1)px(b,X+7,Y,1,T,P.d2);}
 // plaza stones
 for(let y=13;y<=18;y++)for(let x=21;x<=28;x++){const X=x*T,Y=y*T;px(b,X,Y,T,T,'#d9cdb2');px(b,X,Y,T,1,'#c2b494');px(b,X,Y,1,T,'#c2b494');px(b,X+(y%2?4:0),Y+4,1,4,'#c2b494');}
 // pond
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(map[y][x]===2){const X=x*T,Y=y*T;px(b,X,Y,T,T,P.w1);
  if(tileAt(x,y-1)!==2){px(b,X,Y,T,2,'#9a7a4a');px(b,X,Y+2,T,1,P.w3);}
  if(tileAt(x,y+1)!==2)px(b,X,Y+7,T,1,'#2c6fb4');if(tileAt(x-1,y)!==2)px(b,X,Y,1,T,'#9a7a4a');if(tileAt(x+1,y)!==2)px(b,X+7,Y,1,T,'#9a7a4a');}
 // water under the dock, then lily pads
 px(b,320,200,8,24,P.w1);
 [[288,232],[340,258],[368,240]].forEach(([x,y])=>{px(b,x,y,5,3,'#3f9a3a');px(b,x+1,y-1,3,1,'#3f9a3a');px(b,x+2,y,1,1,P.w1);});px(b,369,239,2,1,'#f5a0c0');
 // flowers
 const fc=['#f5e050','#ff8fb0','#ffffff','#ff6a5a','#b98cf0'];
 for(let i=0;i<185;i++){const x=rnd()*W,y=rnd()*H;if(!walkable(x,y)||tileAt(Math.floor(x/T),Math.floor(y/T))!==0)continue;
  if(Math.abs(((x-TRACK.cx)/TRACK.rx)**2+((y-TRACK.cy)/TRACK.ry)**2-1)<.45)continue;const c=fc[(rnd()*fc.length)|0];
  px(b,x,y+1,1,2,P.g3);px(b,x-1,y,1,1,c);px(b,x+1,y,1,1,c);px(b,x,y-1,1,1,c);px(b,x,y+1,1,1,c);px(b,x,y,1,1,'#f8d040');}
 drawBeach();
 // reeds on the pond banks
 [[284,206],[286,222],[374,210],[378,222],[304,264],[358,262]].forEach(([x,y])=>{px(b,x,y,1,6,'#3f7a30');px(b,x+2,y+1,1,5,'#4e9a40');px(b,x,y-2,1,2,'#7a4a24');px(b,x+2,y-1,1,2,'#7a4a24');});
}
function fencePost(x,y){px(b,x,y,2,6,'#a8703c');px(b,x,y,2,1,'#c89058');px(b,x,y+5,2,1,P.out);}
function tree(c,x,y,s=1){ // round canopy tree, original design
 px(c,x-6*s,y+9*s,12*s,3*s,'rgba(0,0,0,.18)');
 px(c,x-1*s,y+4*s,3*s,7*s,P.tr);px(c,x-1*s,y+4*s,1*s,7*s,'#8a5a34');
 const r=8*s,pl=treePal(x,y);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const d=dx*dx+dy*dy*1.15;if(d<=r*r){let col=pl.t2;if(d>r*r*.72)col=pl.t4;else if(dx+dy<-r*.6)col=pl.t3;else if(dx+dy>r*.5)col=pl.t1;px(c,x+dx,y+dy-2*s,1,1,col);treeDot(c,x,y,dx,dy,r,s);}}
 px(c,x-4*s,y-6*s,2,1,pl.hi);px(c,x-2*s,y-7*s,2,1,pl.hi);
}function drawForest(){const list=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(map[y][x]===3&&rnd()<.55)list.push([x*T+4+rnd()*4-2,y*T+rnd()*4]);
 for(let x=0;x<W;x+=11)list.push([x+rnd()*4,-2+rnd()*6]);
 list.sort((a,b)=>a[1]-b[1]).forEach(([x,y])=>tree(b,x,y));
 // a few interior trees
 [[84,206],[308,104],[374,132]].forEach(([x,y])=>{if(walkable(x,y+8))tree(b,x,y);});
}
// houses: distinct roofs, all original
function house(c,name,h,look){const {x,y,w,h:hh}=h;const roofH=Math.floor(hh*.5),wallY=y+roofH,wallH=hh-roofH;
 px(c,x+2,y+hh-1,w,3,'rgba(0,0,0,.22)');
 if(look.house==='build'){buildHouse(c,h);return;} // Peter's Build-ing has its own (unfinished) look
 // walls
 const wall={build:'#e4d2b0',library:'#efe2c4',gym:'#f0d8b8',tower:'#e8e4dc',workshop:'#d8b48a',cafe:'#f4e0d0',shop:'#f2e6c8',manor:'#f6ead0',study:'#e9e2d6',studio:'#f3ead6'}[look.house]||'#efe2c4';
 px(c,x+2,wallY,w-4,wallH,wall);px(c,x+2,wallY,1,wallH,P.out);px(c,x+w-3,wallY,1,wallH,P.out);px(c,x+2,wallY+wallH-1,w-4,1,P.out);
 for(let i=wallY+3;i<wallY+wallH-1;i+=4)px(c,x+3,i,w-6,1,'rgba(120,80,40,.12)');
 if(look.house==='workshop')for(let i=x+4;i<x+w-4;i+=5)px(c,i,wallY,1,wallH-1,'#b8915e');
 // roof: rounded thatch/shingle rows
 const rc=look.roof,dark=shade(rc,-30),lite=shade(rc,30);
 for(let r=0;r<roofH;r++){const inset=Math.max(0,Math.floor((roofH-r)*0.35)-1);const rx=x+inset,rw=w-inset*2;px(c,rx,y+r,rw,1,r%4===3?dark:rc);
  for(let i=rx+((r>>2)%2?2:0);i<rx+rw;i+=4)if(r%4===3)px(c,i,y+r-1,1,1,dark);
  px(c,rx,y+r,1,1,P.out);px(c,rx+rw-1,y+r,1,1,P.out);}
 px(c,x+Math.floor(roofH*.35),y,w-2*Math.floor(roofH*.35),1,P.out);
 px(c,x+4,y+2,w-8,1,lite);px(c,x,wallY-1,w,2,dark);px(c,x,wallY+1,w,1,'rgba(0,0,0,.25)');
 // door
 const dx=x+w/2-3,dy=y+hh-9;px(c,dx-1,dy-1,8,10,P.out);px(c,dx,dy,6,9,'#8a5228');px(c,dx,dy,6,1,'#a86a38');px(c,dx+4,dy+4,1,1,'#f0d060');
 px(c,dx-2,y+hh,10,2,P.stone);
 // windows (glow at night handled in overlay)
 const wy=wallY+3;[[x+6,wy],[x+w-12,wy]].forEach(([a,bq])=>{if(wallH<12)return;px(c,a-1,bq-1,8,7,P.out);px(c,a,bq,6,5,'#8fd0f0');px(c,a+3,bq,1,5,P.out);px(c,a,bq+2,6,1,P.out);px(c,a,bq,2,1,'#d8f4ff');px(c,a-1,bq+5,8,2,'#7a4a24');px(c,a,bq+5,1,1,'#ff8fb0');px(c,a+3,bq+5,1,1,'#f5e050');px(c,a+5,bq+5,1,1,'#ff6a5a');});
 // chimney + per-house flair
 if(look.house!=='tower'&&look.house!=='study'){px(c,x+w-12,y-4,5,8,'#9a6a4a');px(c,x+w-13,y-5,7,2,'#6b4526');}
 if(look.house==='tower'){px(c,x+w/2-1,y-10,2,10,'#6a6a70');px(c,x+w/2-5,y-10,10,1,'#6a6a70');px(c,x+w/2+4,y-12,3,3,'#f0f0f0');px(c,x+w/2-7,y-12,3,3,'#f0f0f0');} // anemometer
 if(look.house==='library'){px(c,x+w/2-6,wallY-6,12,5,'#f6ead0');px(c,x+w/2-6,wallY-6,12,1,P.out);px(c,x+w/2-4,wallY-5,3,3,'#c84a3a');px(c,x+w/2,wallY-5,3,3,'#3a72c8');}
 if(look.house==='gym'){px(c,x+w/2-7,wallY-5,14,3,'#555');px(c,x+w/2-9,wallY-7,3,7,'#333');px(c,x+w/2+6,wallY-7,3,7,'#333');}
 if(look.house==='cafe'){for(let i=x+2;i<x+w-2;i+=4){px(c,i,wallY+1,2,3,'#ffffff');px(c,i+2,wallY+1,2,3,rc);}}
 if(look.house==='shop'){px(c,x+w+1,wallY+4,6,6,'#e8d090');px(c,x+w+1,wallY+4,6,1,P.out);px(c,x+w+3,wallY+6,2,2,'#c83a50');}
 if(look.house==='manor'){px(c,x+w/2-1,y-8,2,8,'#7a5a3a');px(c,x+w/2+1,y-8,6,4,'#ffd34a');px(c,x+w/2+1,y-8,6,1,'#c8962a');}
 if(look.house==='study'){ // little stone study house: a clock in the gable, square window, book sign
  const cx=x+w/2;px(c,cx-2,y+1,5,9,P.out);px(c,cx-3,y+2,7,7,P.out);px(c,cx-4,y+3,9,5,P.out); // clock face (round-ish, 9px)
  px(c,cx-1,y+2,3,7,'#f8f2e2');px(c,cx-2,y+3,5,5,'#f8f2e2');px(c,cx-3,y+4,7,3,'#f8f2e2');px(c,cx,y+2,1,1,'#b8a888');px(c,cx-3,y+5,1,1,'#b8a888');px(c,cx+3,y+5,1,1,'#b8a888');px(c,cx,y+8,1,1,'#b8a888');
  px(c,cx-2,y+4,1,1,'#2a1d14');px(c,cx-1,y+5,1,1,'#2a1d14');px(c,cx+1,y+5,1,1,'#2a1d14');px(c,cx+2,y+4,1,1,'#2a1d14');px(c,cx,y+5,1,1,'#c84a3a'); // hands at ten past ten
  px(c,cx-3,wallY+1,6,5,P.out);px(c,cx-2,wallY+2,4,3,'#9ad0f0');px(c,cx-1,wallY+2,1,3,P.out);px(c,cx-2,wallY+3,4,1,P.out);px(c,cx-2,wallY+2,1,1,'#d8f4ff'); // square window
  px(c,x+w+1,wallY+3,2,12,'#7a4a24');px(c,x+w-1,wallY+3,8,1,'#7a4a24'); // sign post + arm
  px(c,x+w+2,wallY+5,8,6,P.out);px(c,x+w+3,wallY+6,3,4,'#ffffff');px(c,x+w+6,wallY+6,3,4,'#f4eee0');px(c,x+w+6,wallY+6,1,4,'#b84a3a');px(c,x+w+4,wallY+7,1,1,'#8a8a8a');px(c,x+w+7,wallY+8,1,1,'#8a8a8a');} // open book
 if(look.house==='workshop'){px(c,x-6,y+hh-8,6,6,'#b07a40');px(c,x-6,y+hh-8,6,1,P.out);px(c,x-5,y+hh-5,4,1,'#8a5a30');px(c,x-10,y+hh-4,4,4,'#9a9aa0');}
}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,g2=((n>>8)&255)+amt,bb=(n&255)+amt;r=Math.max(0,Math.min(255,r));g2=Math.max(0,Math.min(255,g2));bb=Math.max(0,Math.min(255,bb));return '#'+((1<<24)+(r<<16)+(g2<<8)+bb).toString(16).slice(1);}// ---- village props (all original, drawn in code) ----
function drawTrack(c){const {cx,cy,rx,ry}=TRACK;
 for(let y=-ry-3;y<=ry+3;y++)for(let x=-rx-3;x<=rx+3;x++){const o=(x/(rx+3))**2+(y/(ry+3))**2,i=(x/(rx-4))**2+(y/(ry-4))**2;if(o<=1&&i>1)px(c,cx+x,cy+y,1,1,(o>.82||i<1.12)?'#a8503a':'#c8664a');}
 for(let a=0;a<Math.PI*2;a+=0.22)px(c,cx+Math.cos(a)*(rx-0.5),cy+Math.sin(a)*(ry-0.5),2,1,'#f4e6d0'); // lane dashes
 px(c,cx-1,cy+ry-4,2,8,'#ffffff');px(c,cx,cy+ry-4,1,1,P.out);px(c,cx,cy+ry-2,1,1,P.out);px(c,cx,cy+ry,1,1,P.out); // start line
 // infield: tiny bench + water cooler
 px(c,cx-10,cy-1,14,2,'#8a5a30');px(c,cx-9,cy+1,1,2,'#6b4526');px(c,cx+2,cy+1,1,2,'#6b4526');
 px(c,cx+8,cy-5,5,7,'#3a72c8');px(c,cx+8,cy-5,5,1,'#ffffff');px(c,cx+9,cy-7,3,2,'#a8d8f8');}
function drawGarden(c){const {x,y,w,h}=GARDEN;px(c,x+2,y+2,w-4,h-4,'#7a5232');
 for(let r=0;r<4;r++){const ry=y+5+r*7;px(c,x+4,ry+3,w-8,1,'#5e3e22');
  for(let i=x+6;i<x+w-8;i+=6){if(r===0){px(c,i,ry-3,1,6,'#3f8a30');px(c,i-1,ry-5,3,3,'#f5c830');px(c,i,ry-4,1,1,'#7a4a24');} // sunflowers
   else if(r===1){px(c,i-1,ry,4,3,'#9ad86a');px(c,i,ry+1,2,1,'#6fb04a');} // cabbages
   else if(r===2){px(c,i,ry-1,1,2,'#4ea040');px(c,i+1,ry-2,1,2,'#4ea040');px(c,i,ry+1,2,2,'#f08a30');} // carrots
   else if((i<156||i>178)&&(i<196||i>218)){px(c,i-1,ry,3,2,'#3f9446');px(c,i,ry-1,1,1,'#e84040');px(c,i+1,ry+1,1,1,'#e84040');}}} // tomatoes
 for(const q of [165,199]){px(c,q,62,10,6,'#5e3e22');for(let j=0;j<3;j++)px(c,q+1,63+j*2,8,1,'#4a2e18');} // tilled work plots (crops drawn live)
 for(let i=x;i<=x+w;i+=6)if(i<x+w/2-6||i>x+w/2+4){fencePost(i,y-2);} for(let i=x;i<=x+w;i+=6)if(i!==160&&i!==214)fencePost(i,y+h-4); // two little gates
 for(let j=y+4;j<y+h-4;j+=6){fencePost(x,j);fencePost(x+w-2,j);}
 px(c,x,y,w/2-6,1,'#8a5a30');px(c,x+w/2+6,y,w/2-6,1,'#8a5a30');px(c,x,y+h-2,8,1,'#8a5a30');px(c,165,y+h-2,44,1,'#8a5a30');px(c,219,y+h-2,x+w-219,1,'#8a5a30');
 // scarecrow
 const sx=x+w/2,sy=y+16;px(c,sx,sy,1,14,'#7a4a24');px(c,sx-6,sy+4,13,1,'#7a4a24');px(c,sx-3,sy+3,7,6,'#3a72c8');px(c,sx-2,sy-4,5,6,'#f0d9a2');
 px(c,sx-4,sy-5,9,2,'#c89a30');px(c,sx-2,sy-7,5,2,'#c89a30');px(c,sx-1,sy-2,1,1,P.out);px(c,sx+1,sy-2,1,1,P.out);px(c,sx-7,sy+4,1,2,'#f5e050');px(c,sx+7,sy+4,1,2,'#f5e050');
 // (the cheeky crow is drawn live now)
}
function drawFountain(c){const x=plaza.x,y=plaza.y;
 for(let dy=-9;dy<=9;dy++)for(let dx=-16;dx<=16;dx++){const d=(dx/16)**2+(dy/9)**2;if(d<=1)px(c,x+dx,y+dy,1,1,d>.62?(dy>2?P.stone2:P.stone):P.w1);}
 for(let dx=-16;dx<=16;dx++){const dy=Math.round(Math.sqrt(Math.max(0,1-(dx/16)**2))*9);px(c,x+dx,y+dy,1,1,P.out);px(c,x+dx,y-dy,1,1,'#d8d0c0');}
 px(c,x-2,y-10,4,10,P.stone);px(c,x-2,y-10,1,10,P.stone2);px(c,x-6,y-12,12,3,P.stone);px(c,x-6,y-12,12,1,'#d8d0c0');px(c,x-5,y-10,10,1,P.stone2);px(c,x-4,y-12,8,1,P.w2);
 px(c,x-18,y+8,36,3,'rgba(0,0,0,.18)');}
function drawKitchen(c){const fx=FIRE.x,fy=FIRE.y;
 // prep counter with cutting board, pots, spice jars
 px(c,327,106,28,8,'#a8703c');px(c,327,106,28,1,'#c89058');px(c,327,113,28,1,P.out);px(c,328,114,2,4,'#6b4526');px(c,352,114,2,4,'#6b4526');
 px(c,331,103,8,3,'#e8d090');px(c,333,102,1,1,'#f08a30');px(c,335,102,2,1,'#9ad86a');px(c,342,101,6,5,'#5a5a64');px(c,342,101,6,1,'#8a8a94');px(c,349,103,2,3,'#c83a50');px(c,352,103,2,3,'#f5e050');
 // stone ring + logs
 for(let a=0;a<Math.PI*2;a+=0.5)px(c,fx+Math.cos(a)*8-1,fy+Math.sin(a)*4,3,2,a>Math.PI?P.stone:P.stone2);
 px(c,fx-5,fy-1,10,2,'#6b4526');px(c,fx-3,fy-2,6,1,'#8a5a34');px(c,fx-1,fy,2,1,'#3a2416');
 // tripod + hanging pot
 px(c,fx-7,fy-13,1,13,'#5a3a20');px(c,fx+7,fy-13,1,13,'#5a3a20');px(c,fx-7,fy-14,15,1,'#5a3a20');px(c,fx,fy-14,1,4,'#9a9aa0');
 px(c,fx-4,fy-10,9,6,'#3a3a44');px(c,fx-5,fy-10,11,1,'#5a5a64');px(c,fx-3,fy-5,7,1,'#24242c');
 // log seats
 px(c,fx-20,fy+12,10,4,'#8a5a30');px(c,fx-20,fy+12,10,1,'#a8703c');px(c,fx-21,fy+12,2,4,'#c89058');
 px(c,fx+10,fy+12,10,4,'#8a5a30');px(c,fx+10,fy+12,10,1,'#a8703c');px(c,fx+19,fy+12,2,4,'#c89058');}
function hammock(c,x,y,col){px(c,x,y-10,2,14,'#6b4526');px(c,x+30,y-10,2,14,'#6b4526');px(c,x,y-11,2,1,'#8a5a30');px(c,x+30,y-11,2,1,'#8a5a30');
 px(c,x-1,y+3,4,2,'rgba(0,0,0,.18)');px(c,x+29,y+3,4,2,'rgba(0,0,0,.18)');
 for(let i=0;i<24;i++){const s=Math.round(Math.sin(i/23*Math.PI)*5);px(c,x+16-12+i,y+s+1,1,2,'rgba(0,0,0,.12)');}
 for(let i=0;i<4;i++){px(c,x+2+i,y-9+i*2,1,2,'#d8c8a0');px(c,x+29-i,y-9+i*2,1,2,'#d8c8a0');}
 for(let i=0;i<24;i++){const s=Math.round(Math.sin(i/23*Math.PI)*5),X=x+4+i,Y=y-4+s;px(c,X,Y,1,1,col);px(c,X,Y+1,1,1,'#fff6dc');px(c,X,Y+2,1,1,col);px(c,X,Y+3,1,1,'rgba(0,0,0,.25)');}}
function drawDock(c){const {x,y,w,h}=DOCK;px(c,x+1,y+h,w,2,'rgba(0,0,0,.25)');for(let j=y;j<y+h;j+=3){px(c,x,j,w,3,'#b07a44');px(c,x,j+2,w,1,'#8a5a30');}
 px(c,x-1,y+h-3,2,5,'#6b4526');px(c,x+w-1,y+h-3,2,5,'#6b4526');px(c,x+w-4,y+4,3,4,'#c8a060');px(c,x+w-4,y+4,3,1,'#8a5a30');} // bait bucket
function drawStands(c){ // Dos's newsstand rack + Mark's cafe table + signpost + Clima's rain gauge
 px(c,244,134,12,12,'#7a4a24');px(c,245,135,10,3,'#f4eee0');px(c,245,139,10,3,'#e8e0c8');px(c,245,143,10,2,'#f4eee0');
 for(let i=0;i<3;i++){px(c,246,136+i*4,3,1,'#8a8a8a');px(c,250,136+i*4,4,1,['#c83a50','#3a72c8','#8a4cc8'][i]);}
 px(c,244,131,12,3,'#8a4cc8');px(c,244,131,12,1,P.out);
 px(c,132,141,16,2,'#c89058');px(c,139,143,2,4,'#6b4526');px(c,139,128,1,13,'#7a7a80');for(let i=0;i<5;i++)px(c,133+i,129-i+4,14-2*i,1,i%2?'#ffffff':'#c83a50');
 px(c,135,139,2,2,'#ffffff');px(c,143,139,2,2,'#f4eee0');px(c,129,142,3,4,'#8a5a30');px(c,148,142,3,4,'#8a5a30');
 px(c,156,100,2,9,'#7a4a24');px(c,150,98,14,5,'#c89058');px(c,150,98,14,1,P.out);px(c,152,100,9,1,'#7a4a24');px(c,163,99,2,3,'#c89058');
 px(c,136,62,1,12,'#6a6a70');px(c,135,73,3,1,'#6a6a70'); // windsock pole (sock animates)
}
function drawPicnic(c){const {x,y,w,h}=TABLE; // original picnic table: plank top, gingham cloth, two benches, soft shadow
 px(c,x+2,y+h+2,w,3,'rgba(0,0,0,.2)');px(c,x+2,y+13,w,2,'rgba(0,0,0,.18)');px(c,x+2,y-1,w,1,'rgba(0,0,0,.12)');
 const bench=(by,legs)=>{px(c,x,by,w,2,'#b07a44');px(c,x,by,w,1,'#c89058');px(c,x,by+2,w,1,'#7a4a24');if(legs){px(c,x+1,by+3,2,2,'#6b4526');px(c,x+w-3,by+3,2,2,'#6b4526');}};
 bench(y-4,false);
 px(c,x,y,w,h,'#b07a44');for(let i=x+4;i<x+w;i+=5)px(c,i,y,1,h,'#9a6438');px(c,x,y,w,1,'#c89058');px(c,x,y+h,w,2,'#7a4a24');px(c,x,y+h+1,w,1,P.out);
 px(c,x+1,y+h+2,2,2,'#6b4526');px(c,x+w-3,y+h+2,2,2,'#6b4526');
 for(let j=0;j<4;j++)for(let i=0;i<6;i++)px(c,x+6+i,y+1+j,1,1,(i+j)%2?'#ffffff':'#e05060'); // gingham cloth
 px(c,x+2,y+1,2,3,'#a8d8f8');px(c,x+2,y+1,2,1,'#ffffff'); // jug
 bench(y+10,true);}
function lamp(c,x,y){px(c,x,y,2,10,'#3a3030');px(c,x-1,y-3,4,4,'#3a3030');px(c,x,y-2,2,2,'#ffe080');}
const LAMPS=[[86,70],[236,70],[298,70],[76,150],[158,150],[236,150],[312,150]];
function buildBG(cfg){seed=1337;drawGround();drawTrack(b);drawGarden(b);drawKitchen(b);drawWoodpile(b);hammock(b,214,198,'#3f9a7a');hammock(b,236,218,'#c83a50');drawDock(b);drawStands(b);drawBench(b);drawGolf(b);drawMarket(b);
 drawForest();drawPicnic(b);drawFountain(b);for(const k in HOUSES){const look=(cfg[k]&&cfg[k].look)||{house:'shop',roof:'#a85a3a'};house(b,k,HOUSES[k],look);}
 LAMPS.forEach(([x,y])=>lamp(b,x,y));
 const f=HOUSES.Friday;px(b,f.x+8,f.y-7,1,8,'#5a5a64');px(b,f.x+6,f.y-7,5,1,'#5a5a64'); // command-center antenna (tip blinks)
}
// ---- characters ----
function drawChar(c,ch,t){const L=ch.look,x=Math.round(ch.x),y=Math.round(ch.y),f=ch.dir<0;const walk=ch.moving?Math.floor(t/140)%2:0,bob=ch.moving?0:(Math.floor(t/600+ch.phase)%2);
 const X=(dx)=>f?x-dx-1:x+dx; const p=(dx,dy,w,h,col)=>{for(let i=0;i<w;i++)px(c,X(dx+i),y+dy,1,h,col);};
 p(-5,-1,10,2,'rgba(0,0,0,.25)');
 // feet
 p(-3,-2-(walk?1:0),3,2,'#5a3a20');p(1,-2-(walk?0:1),3,2,'#5a3a20');
 // body
 const sh=L.shirt||'#4a8a3a';p(-4,-8+bob,8,6,P.out);p(-3,-8+bob,6,5,sh);p(-3,-4+bob,6,1,shade(sh,-40));p(-3,-5+bob,6,1,'#7a4a24');
 p(-5,-7+bob+(walk?1:0),2,3,P.skin);p(3,-7+bob+(walk?0:1),2,3,P.skin);
 if(L.scarf){p(-3,-9+bob,6,2,'#ffcc40');p(1,-8+bob,2,3,'#ffcc40');}
 if(L.satchel){p(2,-7+bob,3,4,'#8a5a30');p(-3,-8+bob,6,1,'#6b4526');}
 if(L.book){p(-3,-7+bob,6,5,P.out);p(-2,-6+bob,4,4,'#b84a3a');p(-2,-6+bob,4,1,'#d86a50');p(-1,-5+bob,1,3,'#f4eee0');p(1,-5+bob,1,3,'#e8c050');} // carried book
 if(L.hoodie){p(-3,-8+bob,6,1,shade(sh,-28));p(-3,-5+bob,6,1,sh);p(-2,-6+bob,4,1,shade(sh,-18));} // hood bunched at the neck, front pocket (no belt)
 if(L.stripe){p(-3,-8+bob,6,1,L.stripe);p(-3,-6+bob,6,1,L.stripe);p(-3,-4+bob,6,1,L.stripe);} // Breton stripes
 if(L.vest){p(-3,-8+bob,1,4,'#f08a30');p(2,-8+bob,1,4,'#f08a30');p(-3,-6+bob,1,1,'#fff0a0');p(2,-6+bob,1,1,'#fff0a0');} // orange safety vest
 // head
 const hy=-17+bob;p(-5,hy,10,9,P.out);p(-4,hy+1,8,7,P.skin);p(-4,hy+6,8,1,shade(P.skin,-18));
 const blink=(Math.floor(t/90+ch.phase*37)%60)===0;
 if(!blink){p(f?-2:-2,hy+4,1,2,'#2a1d14');p(1,hy+4,1,2,'#2a1d14');}else{p(-2,hy+5,1,1,'#2a1d14');p(1,hy+5,1,1,'#2a1d14');}
 p(-3,hy+6,1,1,'#f39a8a');p(2,hy+6,1,1,'#f39a8a');
 // hair / hats
 const hat=L.hat||'#6b4526';
 if(L.hardhat){p(-5,hy-1,10,4,hat);p(-6,hy+2,12,1,shade(hat,-40));p(-1,hy-2,2,1,hat);p(-4,hy,2,1,'#fff6a0');}
 else if(L.band){p(-4,hy,8,3,'#5a3a20');p(-5,hy+2,10,1,hat);p(4,hy+2,2,3,hat);}
 else if(L.umbrella){p(-4,hy,8,3,'#d0d8e0');p(-5,hy+1,1,2,'#d0d8e0');p(4,hy+1,1,2,'#d0d8e0');
   p(0,hy-9,1,9,'#4a4a50');for(let r=0;r<4;r++)p(-6+r,hy-11+r-1,13-2*r,1,r%2?'#5a8ad8':'#ffd34a');p(-7,hy-8,15,1,'#2c4a80');}
 else if(L.beret){p(-4,hy-2,8,1,hat);p(-5,hy-1,10,3,hat);p(3,hy,3,2,hat);p(-3,hy-2,2,1,shade(hat,45));p(-5,hy+1,10,1,shade(hat,-35));p(0,hy-3,1,1,shade(hat,-70));p(-5,hy+2,1,3,'#2a1d14');p(4,hy+2,1,3,'#2a1d14');} // artist's beret
 else if(L.glasses){p(-4,hy,8,3,'#6b4526');p(-2,hy-2,4,2,'#6b4526');p(-3,hy+4,3,2,'#e0f0ff');p(1,hy+4,3,2,'#e0f0ff');p(-3,hy+3,7,1,'#3a2a20');}
 else {p(-5,hy-1,10,4,hat);p(-3,hy-2,6,1,hat);p(-5,hy+3,2,2,hat);p(2,hy-1,3,1,shade(hat,40));if(L.house==='manor')p(-1,hy-3,2,1,'#fff3a0');}
 if(L.headset){p(-4,hy-2,8,1,'#f08a30');p(-5,hy-1,1,3,'#f08a30');p(4,hy-1,1,3,'#f08a30');p(-6,hy+2,2,3,'#f08a30');p(4,hy+2,2,3,'#f08a30');p(3,hy+5,1,1,'#3a3a40');p(2,hy+6,1,1,'#3a3a40');} // orange headset + mic
 if(ch.active&&Math.floor(t/250)%2){p(6,hy-2,1,1,'#fff6a0');p(-7,hy+1,1,1,'#fff6a0');}
}// ---- state ----
const LOOKS={
 Friday:{hat:'#e8b830',shirt:'#d9a020',house:'manor',roof:'#c8962a'},
 Gladdus:{hat:'#5a3e8c',shirt:'#7a5aa8',house:'library',roof:'#6b4c9a',glasses:true},
 Coach:{hat:'#d04030',shirt:'#e05a3a',house:'gym',roof:'#b83a2a',band:true},
 Clima:{hat:'#7d8a99',shirt:'#9fb0c0',house:'tower',roof:'#5f7385',umbrella:true},
 ResI:{hat:'#f0c020',shirt:'#3a72c8',house:'workshop',roof:'#2f5fa8',hardhat:true},
 Dos:{hat:'#8a4cc8',shirt:'#a86ad8',house:'shop',roof:'#7a3cb0',scarf:true},
 Mark:{hat:'#c83a50',shirt:'#d85a6a',house:'cafe',roof:'#a83040',satchel:true},
 Luke:{hat:'#6b4a2a',shirt:'#3f9a7a',house:'study',roof:'#b8683a',book:true},
 Peter:{hat:'#5a3a22',shirt:'#3f8a3a',house:'build',roof:'#e07a2a',hoodie:true,headset:true,vest:true}};
let bots=[],selected=null,lastData=null;
const CHATTER={Friday:['Checking the schedule','Coffee for the team?','Morning huddle!'],Gladdus:['Shelving books','Indexing…','Shh, reading'],Coach:['Stretch first!','Hydrate!','Go for a walk?'],
 Clima:['Clouds rolling in','Checking radar','Wind check'],ResI:['Reading the news','Fresh headlines','Site walk'],Dos:["What's hot today?",'Scouting trends','Ooh, new idea'],Mark:['Ad trends…','Taking notes','Market stroll'],Luke:['Reading up','Making notes','Study time!'],Peter:['Pushing pixels','Fixing a typo','Ship it! 🚀','One more tweak…']};
const STATE_LABEL={working:'● working now',filed:'📜 filed a report',idle:'idle',asleep:'asleep'};
let pollRetry=0;
function netMsg(bad){let el=document.getElementById('net');if(!el){if(!bad)return;const l=document.getElementById('list');if(!l)return;el=document.createElement('div');el.id='net';el.setAttribute('role','status');l.parentNode.insertBefore(el,l);}
 el.textContent=bad?'⚠️ Couldn\'t reach the village, retrying…':'';el.classList.toggle('hide',!bad);}
async function poll(){clearTimeout(pollRetry);try{const r=await fetch('status.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('status '+r.status);const d=await r.json();if(!Array.isArray(d))throw new Error('bad status');lastData=d;netMsg(false);sync();}
 catch(e){netMsg(true);pollRetry=setTimeout(poll,30000);}} // the village keeps running; the list says we are retrying
function sync(){lastData.forEach((d,i)=>{if(!d||!(HOUSES[d.name]||d.name==='Picasso'))return;let ch=bots.find(c=>c.key===d.name);
  if(!ch){const h=HOUSES[d.name],hm=h?homeOf(h):{x:GATEIN.x,y:GATEIN.y};ch={key:d.name,x:hm.x+(i%2?6:-6),y:hm.y-2,tx:0,ty:0,dir:1,moving:false,wait:(DEMO?300:Math.random()*2000),phase:i*1.7,home:hm,look:LOOKS[d.name],
   act:null,path:null,cool:DEMO?0:10000+Math.random()*50000};bots.push(ch);if(d.name==='Picasso')picInit(ch);}
  ch.name=String(d.name);ch.role=String(d.role||'');ch.state=String(d.state||'idle');ch.bucket=String(d.last_active_bucket||'');ch.active=ch.state==='working';});
 const u=lastData[0]&&lastData[0].updated_at;document.getElementById('upd').textContent=u?('Status updated '+new Date(u).toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' ET'):'';
 renderList();}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
// ---- daily life: idle activities (fishing, cooking, Coach's laps) ----
const QS=new URLSearchParams(location.search),DEMO=QS.has('demo')||QS.has('fast'),FORCE=DEMO?QS.get('force'):null; // ?demo/?fast: testing only, activities start right away
const ACT_LINES={fish:['🎣 Gone fishin\'','Here fishy fishy…','Bobber watch','Patience…','🎣 Any bites?'],cook:['🍲 Stew time!','Needs more salt…','Smells great!','Taste test… 😋','Secret recipe 🤫'],
 laps:['🏃 One more lap!','Keep the pace!','Lap time!','Feel the burn 💪'],walk:['🚶 Nice day for a walk','Fresh air!','Steady pace','Lovely out here'],
 seat:['🥪','😂','☕','🍎','😄'],nap:['Zzz…','💤','Zzz…'],toss:['✨','🤞','Make a wish…','✨ Lucky token'],inside:['…']};
const SPOTS={fish:[{x:324,y:208,dir:1,bob:{x:342,y:214}},{x:278,y:214,dir:1,bob:{x:298,y:222}}],cook:[{x:324,y:137,dir:1},{x:354,y:137,dir:-1}],
 // picnic seats: x,y = where the bot steps off the path; sx,sy = the seat itself (inside the blocked table area)
 seat:[{x:364,y:117,sx:364,sy:131,row:'n',dir:1},{x:374,y:117,sx:374,sy:131,row:'n',dir:-1},{x:364,y:146,sx:364,sy:138,row:'s',dir:1},{x:374,y:146,sx:374,sy:138,row:'s',dir:-1}],
 nap:[{x:230,y:204,sx:230,sy:203,hx:214,hy:198,col:'#3f9a7a'},{x:252,y:206,sx:252,sy:223,hx:236,hy:218,col:'#c83a50'}],
 toss:[{x:182,y:131,dir:1,tx:193,ty:129},{x:218,y:131,dir:-1,tx:207,ty:130}]};
const WL={rx:TRACK.rx+1,ry:TRACK.ry+1},MAX_WALKERS=3; // walkers use the outer lane, Coach jogs the inner one
let lapsBy=null,clock=0;const fx=[],smoke=[];
function rint(a,b){return a+Math.random()*(b-a);}
function freeSpots(type){return SPOTS[type].filter(s=>!s.by&&(!s.need||s.need()));}
function users(type){return bots.filter(o=>o.act&&o.act.type===type).length;}
// a bot sitting or napping leaves through its step-off point first, so paths never cut through the table or hammock
function route(ch,to){const e=ch.exit,p=findPath(e||ch,to);if(!p)return null;if(e){ch.exit=null;p.unshift({x:e.x,y:e.y});}return p;}
function trySpot(ch,type,spot,target){const path=route(ch,target||spot);if(!path)return false;spot.by=ch.key;if(spot.inner)path.push({x:spot.sx,y:spot.sy});
 ch.act={type,spot,phase:'go',until:0,next:0,say:null,sayUntil:0,item:null,itemUntil:0,dip:0};ch.path=path;ch.moving=true;return true;}
function lanePoint(ch,R){const a=Math.atan2((ch.y-TRACK.cy)/R.ry,(ch.x-TRACK.cx)/R.rx);return {x:TRACK.cx+Math.cos(a)*R.rx,y:TRACK.cy+Math.sin(a)*R.ry,a};}
function tryActivity(ch,skip){const opts=[];if(ch.key==='Picasso')return false; // Picasso has his own routine (beach studio, town painting trips)
 for(const k of ['fish','cook','seat','nap','toss','farm','chop','news','swim','golf','vend','shop','lemon','board','park','snowman','snowball','beach'])if(SPOTS[k]&&freeSpots(k).length&&!(raining()&&(k==='swim'||k==='nap')))opts.push(k);
 if(ch.key==='Coach'){if(!lapsBy)opts.push('laps');}else if(users('walk')<MAX_WALKERS)opts.push('walk');
 if(ch.key==='Peter'&&SPOTS.build&&freeSpots('build').length)opts.push('build'); // only Peter works on the Build-ing
 opts.push('inside');
 // least-busy activity first (random tie-break) so the village stays varied
 let order=opts.filter(k=>k!==skip).map(k=>({k,n:(k==='build'&&Math.random()<.6)||((k==='snowman'||k==='snowball')&&Math.random()<.4)||(k==='beach'&&Math.random()<.25)?-1:users(k)+Math.random()*.9})).sort((p,q)=>p.n-q.n).map(o=>o.k);
 if(FORCE){const fl=FORCE.split(',').map(f=>f==='cannon'?'swim':f).filter(f=>order.includes(f));order=[...fl,...order.filter(k=>!fl.includes(k))];} // ?demo&force=swim or a list like force=vend,golf (testing only)
 for(const type of order){
  if(type==='laps'){const p=lanePoint(ch,{rx:TRACK.rx-1,ry:TRACK.ry-1});if(walkable(p.x,p.y)&&trySpot(ch,'laps',p)){lapsBy=ch.key;return true;}continue;}
  if(type==='walk'){const p=lanePoint(ch,WL);if(walkable(p.x,p.y)&&trySpot(ch,'walk',p))return true;continue;}
  if(type==='inside'){const d=door(HOUSES[ch.key]);if(trySpot(ch,'inside',{x:d.x,y:d.y+4,dir:1})){ch.act.house=HOUSES[ch.key];return true;}continue;}
  if(type==='swim'){const fr=freeSpots('swim'),s=fr[(Math.random()*fr.length)|0];const cannon=(FORCE==='cannon'||Math.random()<.35)&&!bots.some(o=>o.act&&o.act.cannon);
   if(trySpot(ch,'swim',s,cannon?DOCK_END:null)){ch.act.cannon=cannon;return true;}continue;}
  const fr=freeSpots(type);const s=fr[(Math.random()*fr.length)|0];if(trySpot(ch,type,s))return true;}
 return false;}
function say(ch,s,ms){ch.act.say=s;ch.act.sayUntil=clock+(ms||3500);}
function endAct(ch,force){const a=ch.act;if(!a)return;if(a.type==='chop'){if(a.hold==='log'||a.log)WOOD.logs++;if(a.hold==='halves'||a.cs==='split')WOOD.halves=Math.min(20,WOOD.halves+2);}if(a.type==='golf'&&GOLF.turn===ch.key)GOLF.turn=null;if(a.spot)a.spot.by=null;if(a.type==='laps')lapsBy=null;
 const doing=a.phase==='do',wasCook=doing&&a.type==='cook';
 if(doing&&(a.type==='seat'||a.type==='nap'))ch.exit={x:a.spot.x,y:a.spot.y};
 else if(a.spot&&a.spot.x!=null&&['farm','news','swim','vend'].includes(a.type)&&!walkable(ch.x,ch.y))ch.exit={x:a.spot.x,y:a.spot.y}; // step out of the garden, off the bench, or swim to shore
 if(a.type==='inside'&&ch.inside){ch.inside=false;fx.push({k:'door',h:a.house,t0:clock,d:700});}
 ch.act=null;ch.carry=null;if(a.bought){ch.carry=a.bought;ch.carryUntil=clock+30000;}ch.cool=clock+(DEMO?20000:rint(60000,150000));ch.wait=1500;
 if(!force&&!ch.active&&ch.state!=='asleep'){
  // a cook may carry a bowl over to the picnic table; otherwise sometimes pick another activity right away
  if(wasCook&&Math.random()<.6){const fr=freeSpots('seat');if(fr.length){ch.carry='bowl';if(trySpot(ch,'seat',fr[(Math.random()*fr.length)|0]))return;ch.carry=null;}}
  if(Math.random()<.35&&tryActivity(ch,a.type))return;}
 ch.path=route(ch,ch.home);ch.moving=!!ch.path;}
function startDoing(ch){const a=ch.act,s=a.spot;if(ch.carry&&ch.carry!=='bowl')ch.carry=null;a.phase='do';a.until=clock+rint(20000,60000);a.next=clock+rint(3000,7000);ch.moving=a.type==='laps'||a.type==='walk';
 if(s.dir)ch.dir=s.dir;a.ang=s.a||0;a.lap=1;
 if(a.type==='seat'||a.type==='nap'){ch.x=s.sx;ch.y=s.sy;}
 if(a.type==='fish')say(ch,'🎣 Gone fishin\'',3000);else if(a.type==='cook'){say(ch,'🍲 Stew time!',3000);WOOD.halves=Math.max(0,WOOD.halves-2);}else if(a.type==='laps')say(ch,'🏃 Laps!',3000);
 else if(a.type==='walk'){say(ch,'🚶 Walk time!',3000);a.hold=!walkGap(ch);}
 else if(a.type==='seat'){if(ch.carry==='bowl'){a.bowl=true;ch.carry=null;say(ch,'🥣 Soup\'s on!',3000);}else say(ch,['🥪','☕','😄'][(Math.random()*3)|0],2500);}
 else if(a.type==='nap')say(ch,'💤',2500);
 else if(a.type==='toss'){a.next=clock+rint(1200,2500);}
 else if(a.type==='farm'){a.next=clock+rint(800,1600);say(ch,'🌱 Garden time!',2500);}
 else if(a.type==='chop'){a.cs='get';a.goals=[CHOPPTS.get];a.log=false;a.hit=false;a.hold=null;say(ch,'🪓 Chop chop!',2500);}
 else if(a.type==='news'){a.next=clock+rint(3000,6000);say(ch,'📰 Extra! Extra!',2500);}
 else if(a.type==='swim'){a.sub=a.cannon?'jump':'swimto';a.j0=clock;a.jx=ch.x;a.jy=ch.y;a.ang=Math.random()*Math.PI*2;say(ch,a.cannon?'CANNONBALL!':'🏊 Splish splash!',2200);}
 else if(a.type==='golf')initGolf(ch,a);
 else if(a.type==='vend'){a.start=clock;a.lines=VLINES[s.stall];a.next=clock+rint(5000,9000);say(ch,a.lines[0],2600);}
 else if(a.type==='shop'){a.until=clock+rint(20000,35000);a.buyAt=a.until-3500;a.next=clock+rint(2500,4500);say(ch,'🛍️ Market time!',2200);}
 else if(a.type==='lemon'){a.pourAt=clock+rint(800,1600);a.next=clock+rint(4000,6000);say(ch,'🍋 One lemonade, please!',2200);}
 else if(a.type==='build'){a.t0=clock;a.k=0;a.rest=0;a.next=clock+rint(4000,8000);say(ch,'🔨 Back to building!',2500);}
 else if(a.type==='inside'){ch.inside=true;a.until=clock+rint(10000,30000);a.next=clock+rint(1500,3000);fx.push({k:'door',h:a.house,t0:clock,d:700});}}
function angOf(o){return ((o.act.ang%(Math.PI*2))+Math.PI*2)%(Math.PI*2);}
function walkGap(ch){const me=angOf(ch);return !bots.some(o=>o!==ch&&o.act&&o.act.type==='walk'&&o.act.phase==='do'&&!o.act.hold&&(d=>Math.min(d,Math.PI*2-d))(Math.abs(angOf(o)-me))<1.7);}
const WISH=['✨','🤞','✨ Make a wish','🍀','🤞 Fingers crossed'];
function tickAct(ch,dt){const a=ch.act;
 if(clock>a.until){if((a.type==='fish'||a.type==='farm')&&a.item)return;if(a.type==='chop'&&a.phase==='do'&&a.cs&&a.cs!=='get'&&a.cs!=='ret'&&clock-a.until<20000){tickChop(ch,a,dt);return;}if(a.type==='swim'&&a.sub==='jump'){tickSwim(ch,a,dt);return;}
  if(a.type==='inside'&&!a.out){a.out=true;ch.inside=false;fx.push({k:'door',h:a.house,t0:clock,d:700});a.until=clock+700;return;}
  endAct(ch);return;}
 if(a.type==='fish'){const bob=a.spot.bob;
  if(a.dip&&clock>a.dip){a.dip=0;const r=Math.random();
   if(r<.12){a.item='boot';say(ch,Math.random()<.5?'👢 …a boot?!':'👢 Not again!');}
   else if(r<.62){a.item='fish';say(ch,['🐟 Got one!','🐟 A whopper!','Tiny fish, big pride'][(Math.random()*3)|0]);fx.push({k:'splash',x:bob.x,y:bob.y,t0:clock,d:600});}
   else say(ch,['So close!','It got away…','Nibble…'][(Math.random()*3)|0],2500);
   a.itemUntil=clock+2500;}
  if(a.item&&clock>a.itemUntil)a.item=null;
  if(clock>a.next&&!a.dip&&!a.item){if(Math.random()<.55){a.dip=clock+1200;}
   else fx.push({k:'jump',x:bob.x+(Math.random()<.5?-9:9),y:bob.y+(Math.random()*4-2),t0:clock,d:800,dir:Math.random()<.5?-1:1});
   a.next=clock+rint(5000,10000);}}
 else if(a.type==='cook'){if(clock>a.next){if(Math.random()<.22){fx.push({k:'flare',t0:clock,d:1300});say(ch,'🔥 Whoa, too hot!',2500);
    smoke.push({x:FIRE.x,y:FIRE.y-14,t0:clock,dark:true});}else say(ch,ACT_LINES.cook[(Math.random()*5)|0],3000);a.next=clock+rint(7000,13000);}}
 else if(a.type==='laps'||a.type==='walk'){const jog=a.type==='laps',R=jog?{rx:TRACK.rx-1,ry:TRACK.ry-1}:WL;
  if(a.hold){ch.moving=false;if(walkGap(ch)){a.hold=false;ch.moving=true;}else{if(clock>a.next){say(ch,'Stretching…',2000);a.next=clock+4000;}return;}}
  const sp=(DEMO?2:1)*(jog?26:14)*dt/1000,L=Math.PI*(R.rx+R.ry);const pa=a.ang;a.ang+=sp/L*Math.PI*2;
  const nx=TRACK.cx+Math.cos(a.ang)*R.rx,ny=TRACK.cy+Math.sin(a.ang)*R.ry;if(Math.abs(nx-ch.x)>.05)ch.dir=nx<ch.x?-1:1;ch.x=nx;ch.y=ny;
  if(Math.floor(pa/(Math.PI*2))!==Math.floor(a.ang/(Math.PI*2))){a.lap++;say(ch,(jog?'🏃 Lap ':'🚶 Lap ')+a.lap+'!',2500);}}
 else if(a.type==='seat'){if(clock>a.next){say(ch,['🥪','😂','☕','🍎','😄','🥤'][(Math.random()*6)|0],2500);a.next=clock+rint(5000,11000);}}
 else if(a.type==='nap'){if(clock>a.next){if(Math.random()<.4)say(ch,'💤',2000);a.next=clock+rint(8000,14000);}}
 else if(a.type==='toss'){
  if(clock>a.next){a.toss=clock;fx.push({k:'token',x0:ch.x+ch.dir*5,y0:ch.y-15,x1:a.spot.tx,y1:a.spot.ty,t0:clock+250,d:700});
   a.wish=Math.random()<.6?clock+1300:0;a.next=clock+rint(6000,11000);}
  if(a.wish&&clock>a.wish){a.wish=0;say(ch,WISH[(Math.random()*WISH.length)|0],2800);}}
 else if(a.type==='farm')tickFarm(ch,a);else if(a.type==='chop')tickChop(ch,a,dt);else if(a.type==='board')tickBoard(ch,a);else if(a.type==='news')tickNews(ch,a);else if(a.type==='swim')tickSwim(ch,a,dt);
 else if(a.type==='build')tickBuild(ch,a);
 else if(a.type==='golf')tickGolf(ch,a,dt);else if(a.type==='vend')tickVend(ch,a);else if(a.type==='shop')tickShop(ch,a);else if(a.type==='lemon')tickLemon(ch,a);
 else if(a.type==='inside'&&ch.inside){if(clock>a.next){const h=a.house;if(ch.look.house!=='tower'&&ch.look.house!=='study'&&ch.look.house!=='build')smoke.push({x:h.x+h.w-10,y:h.y-6,t0:clock});a.next=clock+rint(1800,3200);}}}
// wandering + real state always wins (working = busy near the house, asleep = home, Zzz; a napping bot may keep sleeping in its hammock)
function followPath(ch,dt){const p=ch.path[0],dx=p.x-ch.x,dy=p.y-ch.y,d=Math.hypot(dx,dy),sp=(DEMO?2.5:1)*(ch.active?22:14)*dt/1000;
 if(d<=sp){ch.x=p.x;ch.y=p.y;ch.path.shift();}else{ch.x+=dx/d*sp;ch.y+=dy/d*sp;}if(Math.abs(dx)>.3)ch.dir=dx<0?-1:1;ch.moving=true;
 if(!ch.path.length){ch.path=null;ch.moving=false;if(ch.act&&ch.act.phase==='go')startDoing(ch);else ch.wait=1500+Math.random()*3000;}}
function update(dt){clock+=dt;petsUpdate(dt);if(clock<DANCE.until)return;for(const ch of bots){
 const napping=ch.act&&ch.act.type==='nap'&&ch.act.phase==='do';
 if(ch.act&&(ch.state==='working'||(ch.state==='asleep'&&!napping)))endAct(ch,true);
 if(napping&&ch.state==='asleep')ch.act.until=clock+60000; // asleep in the hammock: stay put
 if(ch.path){followPath(ch,dt);continue;}
 if(ch.act){tickAct(ch,dt);continue;}
 if(ch.state==='asleep'){ch.moving=false;if(Math.hypot(ch.x-ch.home.x,ch.y-ch.home.y)>14){ch.path=route(ch,ch.home);}continue;}
 if(ch.exit){ch.path=route(ch,ch.home);if(ch.path)continue;}
 if(ch.moving){const dx=ch.tx-ch.x,dy=ch.ty-ch.y,d=Math.hypot(dx,dy),sp=(ch.active?22:12)*dt/1000;
  if(d<1){ch.moving=false;ch.wait=1500+Math.random()*4000;continue;}const nx=ch.x+dx/d*sp,ny=ch.y+dy/d*sp;if(!walkable(nx,ny)){ch.moving=false;ch.wait=500;continue;}
  ch.x=nx;ch.y=ny;if(Math.abs(dx)>.3)ch.dir=dx<0?-1:1;}else{ch.wait-=dt;if(ch.wait<=0){
  if(!ch.active&&(ch.state==='idle'||ch.state==='filed')&&clock>ch.cool&&Math.random()<(DEMO?1:.05)&&tryActivity(ch))continue;
  for(let k=0;k<12;k++){const base=Math.random()<.2?{x:plaza.x,y:plaza.y+20}:ch.home;const tx=base.x+(Math.random()-.5)*60,ty=base.y+(Math.random()-.5)*30;
   if(walkable(tx,ty)&&clearLine(ch,{x:tx,y:ty})){ch.tx=tx;ch.ty=ty;ch.moving=true;break;}}if(!ch.moving)ch.wait=800;}}}}
// ---- animated overlays ----
function line(c,x0,y0,x1,y1,col){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=n;i++)px(c,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,1,1,col);}
function drawActProps(c,ch,t){drawCarry(c,ch,t);const a=ch.act;if(!a||a.phase!=='do')return;const x=Math.round(ch.x),y=Math.round(ch.y),f=ch.dir;
 if(a.type==='fish'){const hx=x+f*5,hy=y-6,tx=x+f*12,ty=y-16,bob=a.spot.bob;
  const bend=a.dip?2:0;line(c,hx,hy,tx,ty+bend,'#7a4a24');px(c,hx-1,hy,2,2,'#5a3a20');
  const by=bob.y+(a.dip?2:(Math.floor(t/500)%2));
  for(let i=1;i<10;i++){const p=i/10,lx=tx+(bob.x-tx)*p,ly=ty+bend+(by-ty-bend)*p+Math.sin(p*Math.PI)*3;px(c,lx,ly,1,1,'rgba(255,255,255,.75)');}
  px(c,bob.x-1,by-1,3,2,'#e83a3a');px(c,bob.x-1,by+1,3,1,'#ffffff');
  if(a.dip){px(c,bob.x-3,by+2,1,1,P.w2);px(c,bob.x+3,by+2,1,1,P.w2);}
  if(a.item){const ix=x,iy=y-26;if(a.item==='fish'){px(c,ix-3,iy,6,3,'#f0903a');px(c,ix-3,iy+1,6,1,'#ffb060');px(c,ix+3,iy-1,2,5,'#e07020');px(c,ix-2,iy,1,1,P.out);}
   else{px(c,ix-2,iy-3,3,5,'#6b4526');px(c,ix-2,iy+2,6,2,'#6b4526');px(c,ix-2,iy+3,6,1,'#3a2416');px(c,ix-2,iy-3,3,1,'#8a5a34');px(c,ix-4,iy+3,1,2,P.w2);}
   px(c,ix,iy+4,1,(y-6)-(iy+4),'rgba(255,255,255,.6)');}}
 if(a.type==='cook'){const sx=x+f*5,s=Math.floor(t/300)%2;line(c,sx,y-6,sx+f*(3+s),y-12+s,'#c89058');}
 if(a.type==='golf')drawPutter(c,ch,a,x,y,f);if(a.type==='shop'&&a.item)drawItem(c,x,y-27,a.item);if(a.type==='lemon')drawLemonCup(c,ch,a,x,y,f);if(a.type==='vend')drawPitcher(c,ch,a,x,y,f);
 if(a.type==='build')drawHammer(c,ch,a,x,y,f);
 if(a.type==='farm')drawFarmTool(c,ch,a,x,y,f,t);if(a.type==='chop')drawAxe(c,ch,a,x,y,f,t);if(a.type==='news'&&a.phase==='do')drawPaper(c,ch,a,x,y,f,t);
 if(a.type==='toss'&&a.toss&&clock-a.toss<800){const dt=clock-a.toss,ax=x+(f>0?3:-5),ay=dt<250?y-13:y-16;px(c,ax,ay,2,5,P.skin);if(dt<250)px(c,ax,ay-2,2,2,'#ffd34a');}}
function drawCarry(c,ch,t){if(!ch.carry||ch.inside)return;if(ch.carry!=='bowl'){if(clock>ch.carryUntil){ch.carry=null;return;}if(!ch.act||ch.act.phase!=='do')drawItem(c,Math.round(ch.x)+ch.dir*5,Math.round(ch.y)-9,ch.carry);return;}const x=Math.round(ch.x)+ch.dir*2-2,y=Math.round(ch.y)-8;px(c,x,y,5,2,'#b05a30');px(c,x,y,5,1,'#f0c060');px(c,x+1,y+2,3,1,'#8a4020');
 if(Math.floor(t/400)%2)px(c,x+2,y-2,1,1,'rgba(255,255,255,.7)');}
function hairOf(L){return L.glasses||L.hardhat?'#6b4526':L.band?'#5a3a20':L.umbrella?'#d0d8e0':(L.hat||'#6b4526');}
function drawBot(c,ch,t){const a=ch.act,doing=a&&a.phase==='do';
 const posed=doing&&['nap','seat','news','swim','vend'].includes(a.type)||inWater(ch),oy=ch.y,od=ch.dir,R=ch.react&&clock-ch.react.t0<ch.react.d?ch.react:null;
 if(!posed){const rp=R?(clock-R.t0)/R.d:0;
  if(R&&R.k==='jump')ch.y-=Math.abs(Math.sin(rp*Math.PI*2))*6;if(R&&R.k==='spin')ch.dir=Math.floor(rp*10)%2?-od:od;
  if(clock<DANCE.until&&!RM){ch.y-=Math.abs(Math.sin(t/140+ch.phase))*3;ch.dir=Math.floor(t/350+ch.phase)%2?-1:1;}}
 drawBot0(c,ch,t,a,doing);if(rainUmb(ch))drawUmb(c,ch,t);
 if(R&&R.k==='wave'&&!posed){const x=Math.round(ch.x),y=Math.round(ch.y),up=Math.floor((clock-R.t0)/180)%2;px(c,ch.dir>0?x+3:x-5,y-13-(up?3:1),2,4,P.skin);px(c,ch.dir>0?x+3+(up?1:0):x-5-(up?1:0),y-16-(up?3:1),2,2,P.skin);}
 ch.y=oy;ch.dir=od;}
function drawBot0(c,ch,t,a,doing){
 if(doing&&a.type==='swim'&&a.sub==='jump'){drawBall(c,ch,t);return;}
 if(inWater(ch)){drawSwim(c,ch,t);return;}
 if(doing&&a.type==='news'){c.save();c.beginPath();c.rect(0,0,W,120);c.clip();drawChar(c,ch,t);c.restore();return;}
 if(doing&&a.type==='vend'){c.save();c.beginPath();c.rect(0,0,W,247);c.clip();drawChar(c,ch,t);c.restore();return;} // the stall counter hides the legs
 if(doing&&a.type==='lemon'&&clock<a.sour){const ox=ch.x;ch.x+=Math.floor(t/60)%2?.6:-.6;drawChar(c,ch,t);drawSour(c,ch,t);ch.x=ox;return;} // sour face + shiver
 if(doing&&a.type==='nap'){drawNap(c,ch,t);return;}
 if(doing&&a.type==='seat'){const n=a.spot.row==='n';c.save();c.beginPath();c.rect(0,0,W,n?TABLE.y:TABLE.y+10);c.clip();drawChar(c,ch,t); // the table (north) or bench (south) hides the legs
  if(!n){const x=Math.round(ch.x),y=Math.round(ch.y),bob=Math.floor(t/600+ch.phase)%2,hy=y-17+bob;px(c,x-4,hy+1,8,5,hairOf(ch.look));px(c,x-4,hy+6,8,1,shade(P.skin,-18));} // seen from behind
  c.restore();return;}
 drawChar(c,ch,t);}
function drawNap(c,ch,t){const s=ch.act.spot,L=ch.look,sw=Math.round(Math.sin(t/900+ch.phase)),bx=s.hx+7+sw,by=s.hy;
 px(c,bx+6,by-5,13,6,P.out);px(c,bx+7,by-4,11,4,L.shirt||'#4a8a3a');px(c,bx+7,by-1,11,1,shade(L.shirt||'#4a8a3a',-40));px(c,bx+11,by-4,3,2,P.skin); // body, hands on tummy
 px(c,bx+18,by-4,3,2,'#5a3a20');px(c,bx+18,by-2,3,2,'#5a3a20'); // feet
 px(c,bx-1,by-8,9,8,P.out);px(c,bx,by-7,7,6,P.skin);px(c,bx,by-7,2,6,hairOf(L));px(c,bx-1,by-8,3,8,shade(hairOf(L),-20)); // head, hair on the pillow side
 px(c,bx+4,by-6,1,2,'#2a1d14');px(c,bx+4,by-3,1,2,'#2a1d14');px(c,bx+6,by-6,1,1,'#f39a8a'); // closed eyes
 for(let i=2;i<22;i++){const q=Math.round(Math.sin(i/23*Math.PI)*5),X=s.hx+4+i,Y=s.hy-4+q;px(c,X,Y+1,1,1,'#fff6dc');px(c,X,Y+2,1,1,s.col);px(c,X,Y+3,1,1,'rgba(0,0,0,.25)');} // hammock wraps round
 for(let i=0;i<3;i++){const p=((t/2600)+i/3)%1,zx=bx+3+p*7+Math.sin(p*6+i)*1.5,zy=by-11-p*14,a=(1-p).toFixed(2),col=`rgba(255,255,255,${a})`,sh=`rgba(40,30,60,${(a*.6).toFixed(2)})`;
  if(p<.45){px(c,zx+1,zy+1,2,1,sh);px(c,zx,zy,2,1,col);px(c,zx,zy+1,1,1,col);px(c,zx,zy+2,2,1,col);}
  else{px(c,zx+1,zy+1,3,1,sh);px(c,zx,zy,3,1,col);px(c,zx+1,zy+1,1,1,col);px(c,zx,zy+2,3,1,col);}}}
function drawTableItems(c,t){for(const s of SPOTS.seat){const o=s.by&&bots.find(b2=>b2.key===s.by);if(!o||!o.act||o.act.phase!=='do'||!o.act.bowl)continue;
 const x=s.sx-2,y=s.row==='n'?TABLE.y+2:TABLE.y+4;px(c,x,y,5,2,'#b05a30');px(c,x,y,5,1,'#f0c060');px(c,x+1,y+2,3,1,'#8a4020');
 if(Math.floor(t/400)%2)px(c,x+2,y-2,1,1,'rgba(255,255,255,.7)');else px(c,x+1,y-3,1,1,'rgba(255,255,255,.6)');}}
function drawHouseFx(c,t){for(const e of fx){if(e.k!=='door'||clock<e.t0||clock>e.t0+e.d)continue;const h=e.h,dx=h.x+h.w/2-3,dy=h.y+h.h-9; // door swings open
  px(c,dx,dy,6,9,'#2a1d14');px(c,dx+1,dy+3,4,6,'#6a4422');px(c,dx+1,dy+7,4,2,'#c89050');px(c,dx-2,dy,2,9,'#8a5228');px(c,dx-2,dy,2,1,'#a86a38');}
 for(const ch of bots){if(!ch.inside||!ch.act||!ch.act.house)continue;const h=ch.act.house,wallH=h.h-Math.floor(h.h*.5),wy=winY(h);if(wallH<12)continue;
  const f=.35+.25*Math.sin(t/180+ch.phase)+.12*Math.sin(t/53);[[h.x+6,wy],[h.x+h.w-12,wy]].forEach(([x,y])=>{c.fillStyle=`rgba(255,214,110,${f.toFixed(2)})`;c.fillRect(x,y,6,5);});}}
function drawFire(c,t){const cooking=SPOTS.cook.some(s=>s.by&&bots.find(b2=>b2.key===s.by&&b2.act&&b2.act.phase==='do'));
 const flare=fx.some(e=>e.k==='flare');const fx0=FIRE.x,fy0=FIRE.y-1;
 if(cooking){const hgt=flare?10:4;for(let i=-3;i<=3;i++){const h=Math.max(1,Math.round(hgt-Math.abs(i)*.9+Math.sin(t/90+i*2.1)*1.6));px(c,fx0+i,fy0-h,1,h,Math.abs(i)<2?'#ffd34a':'#ff7a2a');px(c,fx0+i,fy0-h,1,1,'#ff4a1a');}
  for(let i=0;i<3;i++){const p=((t/1400+i/3)%1);px(c,fx0-2+i*2+Math.sin(t/400+i)*1.5,FIRE.y-16-p*6,1,1,'rgba(255,255,255,'+(.8-p*.7).toFixed(2)+')');} // steam
  if(!smoke.lastT||clock-smoke.lastT>800){smoke.push({x:fx0+rint(-2,2),y:FIRE.y-16,t0:clock});smoke.lastT=clock;}}
 else if(Math.floor(t/700)%2)px(c,fx0-1,fy0,2,1,'#ff6a2a');}
function drawSmoke(c){for(let i=smoke.length-1;i>=0;i--){const s=smoke[i],p=(clock-s.t0)/3200;if(p>=1){smoke.splice(i,1);continue;}
 const r=Math.round(1+p*3),x=s.x+Math.sin(p*5+s.t0)*3+p*6,y=s.y-p*26;c.fillStyle=s.dark?`rgba(60,50,50,${(.7-p*.6).toFixed(2)})`:`rgba(220,220,225,${(.6-p*.55).toFixed(2)})`;c.fillRect(Math.round(x-r),Math.round(y-r),r*2,r*2);}}
function drawFx(c){for(let i=fx.length-1;i>=0;i--){const e=fx[i],p=(clock-e.t0)/e.d;if(p<0)continue;
 if(p>=1){fx.splice(i,1);if(e.k==='token'){fx.push({k:'ripple',x:e.x1,y:e.y1,t0:clock,d:1000},{k:'sparkle',x:e.x1,y:e.y1-4,t0:clock,d:900},{k:'splash',x:e.x1,y:e.y1,t0:clock,d:400});}continue;}
 if(FX3[e.k]){FX3[e.k](c,e,p);continue;}
 if(e.k==='door')continue;
 if(e.k==='token'){const x=e.x0+(e.x1-e.x0)*p,y=e.y0+(e.y1-e.y0)*p-Math.sin(p*Math.PI)*10;px(c,x-1,y-1,2,2,'#ffd34a');px(c,x-1,y-1,1,1,'#fff6a0');px(c,x,y,1,1,'#c8962a');}
 else if(e.k==='ripple'){const r=1+p*6,a=(.85-p*.8).toFixed(2);for(let k=0;k<14;k++){const q=k/14*Math.PI*2;px(c,e.x+Math.cos(q)*r,e.y+Math.sin(q)*r*.45,1,1,`rgba(230,248,255,${a})`);}}
 else if(e.k==='sparkle'){const on=Math.floor(p*6)%2===0,r=on?2:1;px(c,e.x,e.y-r,1,r*2+1,'#fff6a0');px(c,e.x-r,e.y,r*2+1,1,'#fff6a0');px(c,e.x,e.y,1,1,'#ffffff');if(on){px(c,e.x+4,e.y-3,1,1,'#ffe68a');px(c,e.x-4,e.y+2,1,1,'#ffe68a');}}
 if(e.k==='jump'){const x=e.x+e.dir*(p*10-5),y=e.y-Math.sin(p*Math.PI)*9;px(c,x-2,y-1,4,2,'#f0903a');px(c,x-e.dir*3,y-2,1,3,'#e07020');px(c,x+e.dir*1,y-1,1,1,P.out);
  if(p<.15||p>.85){const sx=e.x+e.dir*(p<.5?-5:5);px(c,sx-2,e.y,1,1,'#ffffff');px(c,sx+2,e.y,1,1,'#ffffff');px(c,sx,e.y-2,1,1,'#ffffff');}}
 else if(e.k==='splash'){const r=Math.round(2+p*5);px(c,e.x-r,e.y,1,1,'#ffffff');px(c,e.x+r,e.y,1,1,'#ffffff');px(c,e.x,e.y-r+1,1,1,P.w2);px(c,e.x-r+1,e.y-2,1,1,P.w2);px(c,e.x+r-1,e.y-2,1,1,P.w2);}}}
function drawAmbient(c,t){ // fountain spray, duck, windsock, antenna blink
 const x=plaza.x,y=plaza.y-12;for(let i=0;i<6;i++){const p=((t/900)+i/6)%1,d=i%2?1:-1,ax=x+d*(1+p*7),ay=y-2-Math.sin(p*Math.PI)*5+p*8;px(c,ax,ay,1,1,i%3?P.w2:'#ffffff');}
 px(c,x-1,y-4+Math.floor(t/250)%2,2,2,'#d8f0ff');
 const da=t/9000+DUCKX.off,dx=362+Math.cos(da)*10,dy=226+Math.sin(da)*5,dd=-Math.sin(da)>=0?1:-1;DUCK.x=dx;DUCK.y=dy-1;
 if(clock<EGGFX.ducklings)for(let k=1;k<=3;k++){const q=da-k*.32,kx=362+Math.cos(q)*10,ky=226+Math.sin(q)*5,kd=-Math.sin(q)>=0?1:-1;px(c,kx-1,ky-1,3,2,'#f8e060');px(c,kx+kd*2,ky-2,2,2,'#f8e060');px(c,kx+kd*3,ky-1,1,1,'#f0a020');px(c,kx-1,ky+1,3,1,P.w3);}
 px(c,dx-3,dy-2,6,3,'#ffffff');px(c,dx+dd*2,dy-4,3,3,'#ffffff');px(c,dx+dd*4,dy-3,2,1,'#f0a020');px(c,dx+dd*3,dy-4,1,1,P.out);px(c,dx-3,dy+1,6,1,P.w3);
 const w=Math.floor(t/220)%3;for(let i=0;i<6;i++)px(c,137+i,62+Math.round(Math.sin(t/200+i*.9)*(i/3))+(i>3?w>>1:0),1,2,i%2?'#ffffff':'#ff7a2a');
 const f=HOUSES.Friday;if(Math.floor(t/600)%2)px(c,f.x+8,f.y-8,1,1,'#ff4040');else px(c,f.x+8,f.y-8,1,1,'#7a2020');}
// sky / tint by ET hour
function etHour(){const q=DEMO?QS.get('hour'):null;if(q!==null&&q!==''&&!isNaN(+q))return +q;return +new Date().toLocaleString('en-US',{timeZone:'America/New_York',hour:'numeric',hour12:false})%24;}
function tint(h){if(h>=7&&h<17)return null;if(h>=17&&h<19)return 'rgba(255,140,60,.16)';if(h>=5&&h<7)return 'rgba(255,170,120,.14)';return 'rgba(30,40,110,.38)';}
let last=0;
function frame(t){requestAnimationFrame(frame); // schedule first so the loop never stops, even if a frame throws or status.json hasn't loaded
 if((MOBILE||RM)&&t-last<28)return; // phones (and reduced motion) run at ~30 fps: plenty for pixel art, kinder to batteries
 const dt=Math.max(0,Math.min(100,t-last));last=t;update(dt);
 g.drawImage(bg,0,0);
 // water shimmer
 for(let i=0;i<14;i++){const a=(t/900+i*1.3),sx=pond.cx-44+((i*29+Math.floor(a*3))%88),sy=pond.cy-22+(i*7)%46;if(tileAt(Math.floor(sx/T),Math.floor(sy/T))===2&&tileAt(Math.floor((sx+3)/T),Math.floor(sy/T))===2&&!(sx>316&&sx<332&&sy<228))px(g,sx,sy,3,1,P.w2);}
 drawPlots(g,t);drawChopArea(g,t);drawBuildLive(g,t);drawGolfLive(g,t);drawGround4(g,t);drawCrow(g,t);drawAmbient(g,t);drawFire(g,t);drawFx(g);
 // characters sorted by y
 drawHouseFx(g,t);drawTableItems(g,t);
 [...bots,...PETS,...R6.act].sort((a,c)=>a.y-c.y).forEach(ch=>{if(ch.r6d){ch.r6d(g,ch,t);return;}if(ch.pet){drawPet(g,ch,t);return;}if(ch.inside)return;drawBot(g,ch,t);drawActProps(g,ch,t);});
 drawSmoke(g);drawEggFx(g,t);drawSky4(g,t);
 const h=etHour(),tn=tint(h);if(tn){g.fillStyle=tn;g.fillRect(0,0,W,H);
  if(h>=18||h<6){g.globalCompositeOperation='lighter';LAMPS.forEach(([x,y])=>glow(g,x+1,y-1,14,'rgba(255,200,90,.35)'));
   for(const k in HOUSES){const hh=HOUSES[k],wy=winY(hh);if(hh.h*.5>=12){glow(g,hh.x+9,wy+2,6,'rgba(255,210,110,.5)');glow(g,hh.x+hh.w-9,wy+2,6,'rgba(255,210,110,.5)');}}
   glow(g,plaza.x,plaza.y-2,22,clock<EGGFX.show?`hsla(${(t/8)%360|0},90%,60%,.55)`:'rgba(110,190,255,.45)');glow(g,plaza.x,plaza.y-12,8,'rgba(200,240,255,.5)'); // fountain lights
   glow(g,FIRE.x,FIRE.y-3,SPOTS.cook.some(s=>s.by)?22:8,'rgba(255,140,50,.45)');
   g.globalCompositeOperation='source-over';if(fliesOK())for(let i=0;i<8;i++){const fx2=(i*53+Math.sin(t/1500+i)*12)%W,fy=60+(i*37)%200+Math.cos(t/1200+i)*6;px(g,fx2,fy,1,1,'#f8ff90');}}}
 drawNight4(g,t,h);ctx.imageSmoothingEnabled=false;ctx.drawImage(low,0,0,W*S,H*S);
 // labels and bubbles at screen res
 ctx.textAlign='center';ctx.textBaseline='middle';const fs=Math.round(Math.max(MOBILE?11:10,S/K*3.6)*K);ctx.font=`bold ${fs}px "Trebuchet MS",Verdana,sans-serif`;
 const placedL=[];drawSigns(placedL);bots.filter(ch=>!ch.inside).sort((a,c)=>(c===selected)-(a===selected)||a.y-c.y).forEach(ch=>label(ch.name,ch.x*S,ch.y*S+fs*0.9,ch===selected,null,placedL,true));
 const placed=placedL.map(r=>({x:r.x-r.w/2,y:r.y-r.h/2,w:r.w,h:r.h}));bots.filter(ch=>!ch.inside).sort((a,c)=>(c===selected)-(a===selected)||c.y-a.y).forEach(ch=>{const sx=ch.x*S,sy=ch.y*S;
  const bt=bubbleText(ch,t),evt=(ch.act&&ch.act.say&&clock<ch.act.sayUntil)||(ch.quip&&clock<ch.quip.until);
  if(bt&&(!MOBILE||ch===selected||ch.active||evt||bots.indexOf(ch)===Math.floor(t/6000)%Math.max(1,bots.length)))bubble(bt.length>30?bt.slice(0,29)+'…':bt,sx,sy-bubOff(ch)*S,fs,ch.active,placed);});
 petBubbles(fs,placed);drawTexts(fs,placed);
 ctx.font=`bold ${fs}px "Trebuchet MS",Verdana,sans-serif`;placedL.forEach(r=>{if(!r.sign)drawLabel(r.x,r.y,r.w,r.h,r.s,r.sel,r.col);}); // names on top so bubble tails never hide them
 // title
 ctx.font=`bold ${Math.round(fs*1.1)}px "Trebuchet MS",Verdana,sans-serif`;label('Bot Hollow',W*S/2,13*S,false,'#ffe68a');placeCard();}
const GLOWS=new Map(); // radial-gradient sprites cached by radius+colour (night glows used to rebuild gradients every frame)
function glow(c,x,y,r,col){r=Math.max(1,Math.round(r));const key=r+'|'+col;let sp=GLOWS.get(key);
 if(!sp){if(GLOWS.size>320)GLOWS.clear();sp=document.createElement('canvas');sp.width=sp.height=r*2;const q=sp.getContext('2d'),gr=q.createRadialGradient(r,r,0,r,r,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,r*2,r*2);GLOWS.set(key,sp);}
 c.drawImage(sp,x-r,y-r);}
function label(s,x,y,sel,col,placed,defer){const w=ctx.measureText(s).width+12,h=parseInt(ctx.font.match(/(\d+)px/)[1])+6;x=Math.min(Math.max(x,w/2+2),cv.width-w/2-2);y=Math.min(y,cv.height-h/2-2);
 if(placed){for(let n=0;n<6;n++){const o=placed.find(r=>Math.abs(r.x-x)<(r.w+w)/2+2&&Math.abs(r.y-y)<(r.h+h)/2+1);if(!o)break;y=o.y+(o.h+h)/2+2;if(y>cv.height-h/2-2)y=o.y-(o.h+h)/2-2;}placed.push({x,y,w,h,s,sel,col});if(defer)return;}drawLabel(x,y,w,h,s,sel,col);}
function drawLabel(x,y,w,h,s,sel,col){ctx.fillStyle=sel?'rgba(120,70,10,.9)':'rgba(30,20,10,.72)';rr(x-w/2,y-h/2,w,h,h/2);ctx.fill();ctx.fillStyle=col||(sel?'#ffe68a':'#fff6dc');ctx.fillText(s,x,y+1);}
function bubble(s,x,y,fs,act,placed){ctx.font=`${Math.round(fs*0.9)}px "Trebuchet MS",Verdana,sans-serif`;const w=ctx.measureText(s).width+16*K,h=fs*1.6;const tx=x,ty=y;x=Math.min(Math.max(x,w/2+2),cv.width-w/2-2);y=Math.max(y,h+3);const y0=y;
 // nudge up (or, at the top edge, down) so bubbles never cover each other
 if(placed){for(let n=0;n<8;n++){const o=placed.find(r=>x-w/2<r.x+r.w+3&&x+w/2>r.x-3&&y-h<r.y+r.h+3&&y>r.y-3);if(!o)break;y=o.y-4;if(y-h<2)y=o.y+o.h+h+4;}
  if(!act&&Math.abs(y-y0)>h*2.2)return; // too crowded: skip this bubble for now (bubbles rotate, it comes back later)
  placed.push({x:x-w/2,y:y-h,w,h});}
 const c2=8*K+Math.max(0,ty-y);
 ctx.fillStyle=act?'#fff6c0':'#fffdf4';ctx.strokeStyle='#3a2a1a';ctx.lineWidth=Math.max(2,S*.7);rr(x-w/2,y-h,w,h,6);ctx.fill();ctx.stroke();
 {const a=5*K,c=Math.min(c2,8*K+h*3),q=Math.min(Math.max(tx,x-w/2+a+4),x+w/2-a-4);ctx.beginPath();ctx.moveTo(q-a,y-1);ctx.lineTo(q,y+c);ctx.lineTo(q+a,y-1);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(q-a,y);ctx.lineTo(q,y+c);ctx.lineTo(q+a,y);ctx.stroke();}
 ctx.fillStyle='#3a2a1a';ctx.fillText(s,x,y-h/2+1);ctx.font=`bold ${fs}px "Trebuchet MS",Verdana,sans-serif`;}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
(function(){const p=document.getElementById('panel'),l=document.getElementById('list');if(!p||!l)return;const b=document.createElement('button');b.id='tgl';b.type='button';
 const set=c=>{p.classList.toggle('collapsed',c);b.textContent=c?'Show villagers ▾':'Hide villagers ▴';b.setAttribute('aria-expanded',String(!c));};set(false);b.onclick=()=>set(!p.classList.contains('collapsed'));l.parentNode.insertBefore(b,l);})();
// ===================== Round 3 =====================
// farming, wood chopping, the news bench, swimming + cannonballs, house signs, bot cards, and six easter eggs
const SIGNS={Friday:"Friday's Command Center",Clima:'Cloud Nine Station',Coach:"Coach's Corner Dojo",Luke:"Luke's Lookout",Mark:'On Your Mark Café',Dos:"Dos & Don'ts Newsstand",Gladdus:'Glad You Came Library',ResI:'The ResI-dence',Peter:"Peter's Build-ing"};
const FARM={plots:[{stage:2},{stage:0}]},CHOP={x:190,y:216},DUCK={x:362,y:226},CROW={x:197,y:50},FROGPAD={x:370,y:240};
const DANCE={until:0},EGGFX={crowAway:0,ducklings:0,show:0,ufo:0,frog:0},TEXTS=[],SIGNSHOW={};
const LSEQ=LAMPS.filter(l=>l[1]===150).sort((p,q)=>p[0]-q[0]),LFL=[],ANT={taps:[],flash:0},LS={i:0,t:0};
Object.assign(ACT_LINES,{farm:['🌱 Grow, little buddy!','Hoe hoe hoe! 😄','Garden time','Weeds, begone!','🥕 Looking good!'],
 chop:['🪓 Chop chop!','Timber!','Firewood for the stew 🔥','Splinters!','One more log…'],
 news:['📰 Duck wins pond race!','📰 Crow steals hat… again','📰 Wishes up 12%!','📰 Hammock shortage!','📰 Carrots: bigger than ever','Hmm, interesting…','No way! 😮','Crossword time ✏️'],
 swim:['🏊 Splish splash!','Water\'s great!','Doggy paddle!','Float break 😎','Brr, refreshing!']});
Object.assign(SPOTS,{farm:[{x:160,y:84,sx:160,sy:67,dir:1,plot:0,px:166,inner:true},{x:214,y:84,sx:214,sy:67,dir:-1,plot:1,px:200,inner:true}],
 chop:[{x:204,y:223,dir:-1}],
 news:[{x:246,y:128,sx:243,sy:123,dir:1,inner:true},{x:252,y:128,sx:253,sy:123,dir:-1,inner:true}],
 swim:[{x:282,y:256,cx:306,cy:246,rx:11,ry:4},{x:346,y:270,cx:346,cy:248,rx:11,ry:4}]});
function inWater(ch){const tx=Math.floor(ch.x/T),ty=Math.floor(ch.y/T);return !!(map[ty]&&map[ty][tx]===2);}
// ---- static props ----
function drawBench(c){const x=238,y=112; // news bench beside the newsstand: backrest, seat, legs
 px(c,x+1,y+11,20,2,'rgba(0,0,0,.18)');px(c,x,y,20,2,'#8a5a30');px(c,x,y,20,1,'#a8703c');px(c,x,y+3,20,2,'#8a5a30');px(c,x,y+3,20,1,'#a8703c');
 px(c,x+1,y+1,1,7,'#6b4526');px(c,x+18,y+1,1,7,'#6b4526');px(c,x-1,y+7,22,3,'#b07a44');px(c,x-1,y+7,22,1,'#c89058');px(c,x-1,y+9,22,1,'#7a4a24');
 px(c,x+1,y+10,2,3,'#5a3a20');px(c,x+17,y+10,2,3,'#5a3a20');}
function drawBeach(){ // little sandy beach on the south-west shore, with a towel and a beach ball
 for(let y=240;y<274;y++)for(let x=258;x<300;x++){const d=((x-284)/24)**2+((y-262)/13)**2;if(d>1||tileAt(Math.floor(x/T),Math.floor(y/T))===2)continue;px(b,x,y,1,1,d>.8?'#e8d49a':((x*7+y*13)%11?'#f2e0a8':'#e0c88a'));}
 for(let i=0;i<10;i++)px(b,276+i,252,1,6,i%4<2?'#e05060':'#ffffff');px(b,276,252,10,1,'rgba(0,0,0,.12)');
 px(b,268,247,5,5,'#ffffff');px(b,268,247,2,2,'#e84040');px(b,271,249,2,3,'#3a72c8');px(b,268,251,5,1,'rgba(0,0,0,.2)');}
// ---- farming ----
function tickFarm(ch,a){const pl=FARM.plots[a.spot.plot];
 if(a.tool&&clock>a.toolEnd){const tool=a.tool;a.tool=null;
  if(tool==='hoe')pl.stage=1;
  else if(tool==='water'){pl.stage=Math.min(3,pl.stage+1);fx.push({k:'sparkle',x:a.spot.px+4,y:61,t0:clock,d:800});}
  else{pl.stage=0;const r=Math.random();a.item=r<.12?'giant':r<.55?'carrot':r<.8?'beet':'pumpkin';a.itemUntil=clock+2600;
   say(ch,a.item==='giant'?'🥕 WHOA, a giant one!':['🥕 Fresh!','Look at this one!','Dinner! 😋'][(Math.random()*3)|0],2600);}}
 if(a.item&&clock>a.itemUntil)a.item=null;
 if(!a.tool&&!a.item&&clock>a.next){a.tool=pl.stage===0?'hoe':pl.stage<3?'water':'pull';a.toolT=clock;a.toolEnd=clock+(a.tool==='pull'?900:2100);
  if(Math.random()<.45)say(ch,a.tool==='hoe'?(Math.random()<.5?'Hoe hoe hoe! 😄':'Tilling…'):a.tool==='water'?(Math.random()<.5?'💧 Drink up!':'🌱 Grow, little buddy!'):'Heave-ho!',2200);
  a.next=clock+rint(3200,5600);}}
function drawPlots(c,t){SPOTS.farm.forEach((s,i)=>{const st=FARM.plots[i].stage,x=s.px,y=64;
 if(st>=1){px(c,x,y+1,8,2,'#6e4626');px(c,x+1,y,6,1,'#8a5a34');}
 if(st===1){px(c,x+3,y-1,1,1,'#7fcc62');px(c,x+5,y-1,1,1,'#7fcc62');}
 if(st===2){for(const q of [1,4,7]){px(c,q+x-1,y-2,1,2,'#4ea040');px(c,q+x,y-3,1,2,'#6fbe52');}}
 if(st===3){for(const q of [1,4,7]){px(c,q+x-1,y-4,1,4,'#3f8a30');px(c,q+x,y-5,1,5,'#5bb04e');px(c,q+x-1,y,2,2,'#f08a30');}}});}
function drawVeg(c,x,y,k){if(k==='carrot'){px(c,x-1,y,3,2,'#f08a30');px(c,x,y+2,2,2,'#f08a30');px(c,x,y+4,1,1,'#d06a20');px(c,x-1,y-2,1,2,'#4ea040');px(c,x+1,y-3,1,3,'#4ea040');}
 else if(k==='giant'){px(c,x-3,y-4,7,4,'#f08a30');px(c,x-2,y,5,4,'#f08a30');px(c,x-1,y+4,3,3,'#e07a28');px(c,x,y+7,1,2,'#d06a20');px(c,x-2,y-3,1,6,'#ffb060');px(c,x-3,y-9,2,5,'#4ea040');px(c,x,y-10,2,6,'#3f8a30');px(c,x+2,y-8,2,4,'#4ea040');}
 else if(k==='beet'){px(c,x-2,y,5,4,'#a83a6a');px(c,x-1,y+4,3,1,'#a83a6a');px(c,x,y+5,1,1,'#7a2a4a');px(c,x-1,y-3,1,3,'#4ea040');px(c,x+1,y-3,1,3,'#3f8a30');}
 else{px(c,x-3,y,7,5,'#f08a30');px(c,x-3,y,7,1,'#ffb060');px(c,x-1,y,1,5,'#d06a20');px(c,x+1,y,1,5,'#d06a20');px(c,x,y-2,1,2,'#5a3a20');}}
function drawFarmTool(c,ch,a,x,y,f,t){const hx=x+f*5,hy=y-7,plx=a.spot.px+4,ply=65;
 if(a.tool==='hoe'){const p=((clock-a.toolT)%700)/700,up=p<.55;const ex=up?hx+f*1:plx,ey=up?y-21:ply;line(c,hx,hy,ex,ey,'#8a5a30');px(c,ex-1,ey,3,1,'#a8a8b0');px(c,hx-1,hy,2,2,P.skin);
  if(!up&&p<.8){px(c,plx-2,ply-2,1,1,'#5e3e22');px(c,plx+3,ply-3,1,1,'#5e3e22');px(c,plx+1,ply-4,1,1,'#7a5232');}}
 else if(a.tool==='water'){const cx=hx,cy=y-11;px(c,cx-2,cy,5,4,'#7aa0c0');px(c,cx-2,cy,5,1,'#a8c8e0');line(c,cx+f*2,cy+1,cx+f*5,cy-1,'#7aa0c0');px(c,cx-f*3,cy+1,1,2,'#5a7a98');
  for(let i=0;i<3;i++){const q=((t/320)+i/3)%1;px(c,cx+f*5+(i-1),cy+q*(ply-cy),1,1,'#8fd0f0');}}
 else if(a.tool==='pull'){px(c,x+f*4,y-5+(Math.floor(t/120)%2),2,3,P.skin);px(c,x+f*6,y-3,2,2,'#4ea040');}
 if(a.item)drawVeg(c,x,y-27,a.item);}
// ---- chopping wood ----
// ---- the news bench ----
function tickNews(ch,a){if(a.blown&&clock>a.blown){a.blown=0;say(ch,'Good thing I had a spare 😅',2200);}
 if(clock>a.next){const r=Math.random();
  if(r<.1&&!a.blown){a.blown=clock+3000;fx.push({k:'paper',x:ch.x,y:ch.y-12,t0:clock,d:2600});say(ch,'Hey! Come back! 📰',2500);}
  else if(r<.45){a.peek=clock+2500;say(ch,['Hmm, interesting…','No way! 😮','Psst, did you hear?'][(Math.random()*3)|0],2200);}
  else say(ch,ACT_LINES.news[(Math.random()*5)|0],3000);
  a.next=clock+rint(5000,9000);}}
function drawPaper(c,ch,a,x,y,f,t){if(a.blown)return;const low=clock<a.peek,py=low?y-10:y-15;
 px(c,x-6,py,12,8,P.out);px(c,x-5,py+1,10,6,'#f4eee0');px(c,x,py+1,1,6,'#c8c0b0');px(c,x-4,py+2,3,1,'#c83a50');px(c,x+2,py+2,3,1,'#3a3a44');
 for(let i=0;i<2;i++){px(c,x-4,py+4+i,3,1,'#9a9a9a');px(c,x+2,py+4+i,3,1,'#9a9a9a');}px(c,x-7,py+3,2,2,P.skin);px(c,x+5,py+3,2,2,P.skin);}
// ---- swimming + cannonballs ----
function tickSwim(ch,a,dt){const s=a.spot;
 if(a.sub==='jump'){const p=(clock-a.j0)/750,L=CANNON_LAND;
  if(p>=1){ch.x=L.x;ch.y=L.y;a.sub='swimto';fx.push({k:'bigsplash',x:L.x,y:L.y,t0:clock,d:900},{k:'ripple',x:L.x,y:L.y+1,t0:clock+100,d:1400},{k:'ripple',x:L.x,y:L.y+1,t0:clock+450,d:1400});
   say(ch,'💦 SPLASH!',2200);for(const o of bots)if(o!==ch&&o.act&&o.act.phase==='do'&&Math.hypot(o.x-L.x,o.y-L.y)<80&&Math.random()<.75)o.quip={s:o.act.type==='fish'?'Hey, the fish! 😂':'Ha! Nice one! 👏',until:clock+2500};return;}
  ch.x=a.jx+(L.x-a.jx)*p;ch.y=a.jy+(L.y-a.jy)*p-Math.sin(p*Math.PI)*12;return;}
 const tx=s.cx+Math.cos(a.ang)*s.rx,ty=s.cy+Math.sin(a.ang)*s.ry;
 if(a.sub==='swimto'){const dx=tx-ch.x,dy=ty-ch.y,d=Math.hypot(dx,dy),sp=(DEMO?2:1)*9*dt/1000;ch.moving=true;if(d<=sp){ch.x=tx;ch.y=ty;a.sub='paddle';}else{ch.x+=dx/d*sp;ch.y+=dy/d*sp;if(Math.abs(dx)>.3)ch.dir=dx<0?-1:1;}return;}
 ch.moving=false;
 if(!(a.float&&clock<a.float)){const sp=(DEMO?2:1)*7*dt/1000,Lp=Math.PI*(s.rx+s.ry);a.ang+=sp/Lp*Math.PI*2;const nx=s.cx+Math.cos(a.ang)*s.rx;if(Math.abs(nx-ch.x)>.02)ch.dir=nx<ch.x?-1:1;ch.x=nx;ch.y=s.cy+Math.sin(a.ang)*s.ry;
  if(!a.rip||clock-a.rip>1100){a.rip=clock;fx.push({k:'ripple',x:ch.x,y:ch.y+1,t0:clock,d:1200});}}
 if(clock>a.next){if(Math.random()<.25){a.float=clock+4000;say(ch,'Float break 😎',3000);}else say(ch,ACT_LINES.swim[(Math.random()*5)|0],2600);a.next=clock+rint(6000,11000);}}
function drawSwim(c,ch,t){const x=Math.round(ch.x),y=Math.round(ch.y),oy=ch.y,om=ch.moving;
 c.save();c.beginPath();c.rect(0,0,W,y+1);c.clip();ch.y=y+9;ch.moving=false;drawChar(c,ch,t);ch.y=oy;ch.moving=om;c.restore();
 const k=Math.floor(t/260+ch.phase)%2;px(c,x-6,y+1,12,1,'rgba(225,246,255,.85)');px(c,x-5,y+2,10,1,P.w3);
 px(c,x-7,y-1+k,2,2,P.skin);px(c,x+5,y-k,2,2,P.skin);px(c,x-8,y+(k?0:1),1,1,'#ffffff');px(c,x+7,y+(k?1:0),1,1,'#ffffff');}
function drawBall(c,ch,t){const x=Math.round(ch.x),y=Math.round(ch.y),oy=ch.y,om=ch.moving;
 c.save();c.beginPath();c.rect(0,0,W,y-6);c.clip();ch.y=y+2;ch.moving=false;drawChar(c,ch,t);ch.y=oy;ch.moving=om;c.restore();
 const sh=ch.look.shirt||'#4a8a3a';px(c,x-5,y-7,10,8,P.out);px(c,x-4,y-6,8,6,sh);px(c,x-4,y-2,8,2,shade(sh,-40));px(c,x-5,y-5,2,3,P.skin);px(c,x+3,y-5,2,3,P.skin);px(c,x-2,y,4,2,'#5a3a20');}
// ---- click reactions + the bot card ----
const REACTS=['wave','jump','spin','heart','notes','surprise'];
const QUIPS={wave:['Hi there! 👋','Hey hey! 👋','Howdy! 👋'],jump:['Boing!','Whoa, hi!','Jump for joy!'],spin:['Wheee!','Ta-da! ✨','Spin move!'],heart:['Aww, thanks! 💛','You\'re sweet! 💛','💛💛💛'],
 notes:['♪ La la la ♪','♪ Hum-de-dum ♪','♪ Doo-bee-doo ♪'],surprise:['Oh! You startled me!','Eep!','Boop! 😄']};
function reactBot(ch){const a=ch.act,posed=a&&a.phase==='do'&&['nap','seat','news','swim','vend'].includes(a.type)||inWater(ch);const pool=posed?['heart','notes','surprise']:REACTS;
 let k=pool[(Math.random()*pool.length)|0];if(k===ch.lastReact)k=pool[(pool.indexOf(k)+1)%pool.length];ch.lastReact=k;ch.react={k,t0:clock,d:1500};
 let s=QUIPS[k][(Math.random()*QUIPS[k].length)|0];
 if(a&&a.phase==='do'){if(a.type==='nap')s='Five more minutes… 😴';else if(a.type==='swim'&&Math.random()<.5)s='Come on in, the water\'s fine!';else if(a.type==='news'&&Math.random()<.5)s='Shh, I\'m reading! 📰';else if(a.type==='vend'&&Math.random()<.5)s='Fresh today! 😊';else if(a.type==='golf'&&Math.random()<.5)s='Shh, I\'m putting! ⛳';else if(a.type==='lemon'&&Math.random()<.4)s='Want a sip? 🍋';}
 if(ch.state==='working'&&Math.random()<.5)s='Busy busy! 💼';
 ch.quip={s,until:clock+2600};const hx=ch.x,hy=ch.y-(inWater(ch)?12:22);
 if(k==='heart')for(let i=0;i<3;i++)fx.push({k:'heart',x:hx+(i-1)*5,y:hy,t0:clock+i*180,d:1300});
 if(k==='notes')for(let i=0;i<3;i++)fx.push({k:'note',x:hx+(i-1)*5,y:hy,t0:clock+i*220,d:1300});
 if(k==='surprise')fx.push({k:'bang',ch,t0:clock,d:1200});
 if(k==='spin'||k==='jump'||k==='wave')fx.push({k:'sparkle',x:hx+7,y:hy+2,t0:clock,d:900});}
const ACT_DESC={fish:'Fishing at the pond',cook:'Cooking at the fire pit',seat:'Hanging out at the picnic table',nap:'Napping in a hammock',toss:'Tossing a token in the fountain',laps:'Jogging laps',walk:'Walking the track',
 inside:'Popping home',farm:'Farming in the garden',chop:'Chopping wood',news:'Reading the news',swim:'Swimming in the pond',build:'Building the Build-ing (still)'};
const ACT_GO={fish:'the pond',cook:'the fire pit',seat:'the picnic table',nap:'the hammocks',toss:'the fountain',laps:'the track',walk:'the track',inside:'home',farm:'the garden',chop:'the woodpile',news:'the news bench',swim:'the pond',build:'the building site'};
function actText(ch){if(ch.state==='working')return 'Working on a task';const a=ch.act;
 if(ch.state==='asleep')return a&&a.type==='nap'?'Asleep in a hammock':'Asleep';if(ch.inside)return 'Popped inside for a bit';
 if(!a)return inWater(ch)?'Swimming back to shore':ch.carry&&ITEM_NAME[ch.carry]?'Strolling home with '+ITEM_NAME[ch.carry]:'Strolling around the village';
 if(a.phase==='do'&&ACT_TXT[a.type])return ACT_TXT[a.type](ch,a);
 if(a.type==='swim'&&a.cannon)return a.phase==='go'?'Heading to the dock (cannonball!)':'Swimming (after a cannonball!)';
 return a.phase==='go'?'Heading to '+ACT_GO[a.type]:ACT_DESC[a.type];}
let card,toast,eggEl,cardFor=null,cardTxt='';
function selectBot(ch,react){selected=ch;cardFor=ch;renderList();if(react&&!ch.inside)reactBot(ch);cardTxt='';card.classList.remove('hide');fillCard();placeCard();}
function closeCard(){if(!cardFor&&!selected)return;cardFor=null;selected=null;card.classList.add('hide');renderList();}
function placeCard(){if(!cardFor||!card)return;if(Math.floor(clock/400)!==placeCard.k){placeCard.k=Math.floor(clock/400);fillCard();}
 const ch=cardFor,st=card.parentNode,r=cv.getBoundingClientRect(),sr=st.getBoundingClientRect();
 let bx=ch.x,by=ch.y-(inWater(ch)?12:22);if(ch.inside){if(ch.bch&&SCENE==='beach'){bx=ch.bch.x;by=ch.bch.y-22;}else if(ch.bch){bx=GATE.x+14;by=GATE.y+34;}else{const d=door(HOUSES[ch.key]);bx=d.x;by=d.y-10;}}
 const X=r.left-sr.left+cv.clientLeft+bx/W*cv.clientWidth,Y=r.top-sr.top+cv.clientTop+by/H*cv.clientHeight,cw=card.offsetWidth,chh=card.offsetHeight;
 const below=r.top-sr.top+cv.clientTop+(ch.inside?by+12:ch.y+9)/H*cv.clientHeight+6; // under the name tag, so the reaction bubble above the bot stays visible
 let L=X-cw/2,Tp=below;if(Tp+chh>Math.max(st.clientHeight,r.bottom-sr.top)-2)Tp=Y-chh-(8+bubOff(ch)/H*cv.clientHeight*1.1);L=Math.max(2,Math.min(st.clientWidth-cw-2,L));if(Tp<2)Tp=2; // never above the top edge (small phone beach)
 const k=Math.round(L)+','+Math.round(Tp);if(card._k!==k){card._k=k;card.style.left=Math.round(L)+'px';card.style.top=Math.round(Tp)+'px';}}
// ---- house signs (desktop: always shown; phones: tap a house to show its sign for a few seconds) ----
function drawSigns(placedL){const sfs=Math.round(Math.max(11,S/K*(MOBILE?3.4:3.3))*K);ctx.font=`bold ${sfs}px "Trebuchet MS",Verdana,sans-serif`;
 const R=[];for(const k in HOUSES){if(MOBILE&&!(SIGNSHOW[k]>clock))continue;const h=HOUSES[k],s=SIGNS[k],w=ctx.measureText(s).width+10*K,hh=sfs+6*K;
  R.push({k,s,w,hh,x:(h.x+h.w/2+(k==='Dos'?16:0))*S,y:(h.y+(k==='Luke'?12:6))*S});}
 for(let n=0;n<3;n++)for(let i=0;i<R.length;i++)for(let j=0;j<R.length;j++){if(i===j)continue;const A=R[i],B=R[j];if(A.x>B.x||Math.abs(A.y-B.y)>(A.hh+B.hh)/2+2*K)continue;
  const ov=(A.w+B.w)/2+6*K-(B.x-A.x);if(ov>0){A.x-=ov/2;B.x+=ov/2;}} // push neighbouring signs apart so they never touch
 for(const r of R){const {s,w,hh,y}=r;const x=Math.min(Math.max(r.x,w/2+4*K),cv.width-w/2-4*K);const L=Math.round(x-w/2),Tq=Math.round(y-hh/2);
  ctx.fillStyle='#2a1d14';ctx.fillRect(L-K*2,Tq-K*2,w+K*4,hh+K*4);ctx.fillStyle='#8a5a30';ctx.fillRect(L,Tq,w,hh);ctx.fillStyle='#a8703c';ctx.fillRect(L,Tq,w,Math.max(1,K*2));
  ctx.fillStyle='#5a3a20';ctx.fillRect(L,Tq+hh-Math.max(1,K*2),w,Math.max(1,K*2));ctx.fillStyle='#d8c49a';ctx.fillRect(L+K*2,Tq+hh/2-K,K*2,K*2);ctx.fillRect(L+w-K*4,Tq+hh/2-K,K*2,K*2);
  ctx.fillStyle='#2a1d14';ctx.fillText(s,x+K,y+K*2);ctx.fillStyle='#ffe9b0';ctx.fillText(s,x,y+K);placedL.push({x,y,w:w+K*4,h:hh+K*4,sign:true});}
 drawPlaque(placedL);
 ctx.font=`bold ${Math.round(Math.max(MOBILE?11:10,S/K*3.6)*K)}px "Trebuchet MS",Verdana,sans-serif`;}
// ---- floating texts (egg moments) ----
function ftext(s,x,y,d){TEXTS.push({s,x,y,t0:clock,d:d||1800});}
// ---- extra effects (hooked into drawFx) ----
const FX3={
 chips(c,e,p){for(let i=0;i<5;i++){const q=i/5*Math.PI*2+1;px(c,e.x+Math.cos(q)*p*9,e.y-Math.abs(Math.sin(q))*p*7+p*p*6,1,1,'#e0b878');}},
 bonk(c,e,p){const x=e.ch.x,y=e.ch.y-21;for(let i=0;i<3;i++){const q=p*Math.PI*4+i*2.1;px(c,x+Math.cos(q)*6,y+Math.sin(q)*2,1,1,'#ffe040');px(c,x+Math.cos(q)*6-1,y+Math.sin(q)*2,3,1,'rgba(255,224,64,.6)');}},
 paper(c,e,p){const x=e.x+p*70,y=e.y-p*40+Math.sin(p*20)*4;const w=Math.floor(p*12)%2;px(c,x-3,y-2,6+w,4-w,'#f4eee0');px(c,x-2,y-1,3,1,'#9a9a9a');},
 bigsplash(c,e,p){const r=3+p*16,a=(1-p).toFixed(2);for(let k=0;k<20;k++){const q=k/20*Math.PI*2,h=Math.sin(p*Math.PI)*(k%2?14:22)*Math.abs(Math.sin(q*1.5+1));px(c,e.x+Math.cos(q)*r,e.y-h,2,2,k%3?`rgba(230,248,255,${a})`:`rgba(92,176,236,${a})`);}
  px(c,e.x-3,e.y-Math.sin(p*Math.PI)*22,2,3,'#ffffff');px(c,e.x+2,e.y-Math.sin(p*Math.PI)*20,2,3,'#ffffff');},
 heart(c,e,p){const x=e.x+Math.sin(p*8)*2,y=e.y-p*12;c.globalAlpha=1-p*p;px(c,x-2,y,2,1,'#ff5a7a');px(c,x+1,y,2,1,'#ff5a7a');px(c,x-2,y+1,5,1,'#ff5a7a');px(c,x-1,y+2,3,1,'#ff5a7a');px(c,x,y+3,1,1,'#ff5a7a');c.globalAlpha=1;},
 note(c,e,p){const x=e.x+Math.sin(p*7)*3,y=e.y-p*12;c.globalAlpha=1-p*p;px(c,x,y,1,4,'#3a2a8a');px(c,x-2,y+3,2,2,'#3a2a8a');px(c,x+1,y,2,1,'#3a2a8a');c.globalAlpha=1;},
 bang(c,e,p){const x=e.ch.x,y=e.ch.y-(inWater(e.ch)?16:26)-Math.min(1,p*5)*2;px(c,x,y,2,5,'#ff4040');px(c,x,y+6,2,2,'#ff4040');},
 confetti(c,e,p){if(RM)return;const C=['#ff5a7a','#ffe040','#5cb0ec','#7fcc62','#c87af0','#ffffff'];for(let i=0;i<34;i++){const q=i*2.4,v=8+(i*7)%22;px(c,e.x+Math.cos(q)*v*p,e.y-Math.sin(q)*v*p*.8-18*p+40*p*p,2,1+(i%2),C[i%6]);}},
 feather(c,e,p){const x=e.x+Math.sin(p*9)*5,y=e.y+p*20;px(c,x-1,y,3,1,P.out);px(c,x,y+1,2,1,'#4a4a58');}};
function crowPos(t){const p=EGGFX.crowAway?(clock-EGGFX.crowAway)/25000:1;if(p<1){const f=Math.min(1,p*25000/2500);if(f>=1)return null;return {x:CROW.x+f*170,y:CROW.y-f*48+Math.sin(f*12)*3,fly:true};}
 return {x:CROW.x,y:CROW.y,fly:false};}
function drawCrow(c,t){const q=crowPos(t);if(!q)return;const x=Math.round(q.x),y=Math.round(q.y);
 if(q.fly){const up=Math.floor(t/110)%2;px(c,x-1,y,4,2,P.out);px(c,x+3,y-1,2,2,P.out);px(c,x+5,y,1,1,'#e0a020');px(c,x-4,y-(up?2:-1),4,1,P.out);px(c,x+1,y-(up?3:-2),3,1,P.out);return;}
 const hop=Math.floor(t/2700)%5===0?1:0;px(c,x-1,y-hop,3,2,P.out);px(c,x+1,y-1-hop,1,1,P.out);px(c,x+2,y-hop,1,1,'#e0a020');px(c,x-2,y+1-hop,1,1,P.out);}
const DISCO=['#ff5a7a','#ffe040','#5cb0ec','#7fcc62','#c87af0'];
function drawEggFx(c,t){
 // fountain light show
 if(clock<EGGFX.show){const x=plaza.x,y=plaza.y-12;for(let i=0;i<16;i++){const p=((t/700)+i/16)%1,a=i/16*Math.PI*2,r=2+p*16;px(c,x+Math.cos(a)*r,y-Math.sin(p*Math.PI)*16+p*10,1,2,`hsl(${(i*22+t/6)%360|0},95%,65%)`);}}
 // disco lamps while the whole village dances
 if(clock<DANCE.until){LAMPS.forEach(([x,y],i)=>{const col=DISCO[((RM?0:Math.floor(t/220))+i)%5];px(c,x-1,y-9,4,3,col);c.globalAlpha=.35;px(c,x-5,y-12,12,10,col);c.globalAlpha=1;});}
 LFL.forEach(l=>{if(clock<l.until){px(c,l.x-1,l.y-9,4,3,'#fff6a0');c.globalAlpha=.4;px(c,l.x-4,l.y-12,10,9,'#fff6a0');c.globalAlpha=1;}});
 if(clock<ANT.flash){const on=Math.floor(t/120)%2;px(c,31,23,3,3,on?'#ff4040':'#ffe040');}
 // UFO borrowing a cabbage
 if(EGGFX.ufo){const p=(clock-EGGFX.ufo)/7000;if(p>=1)EGGFX.ufo=0;else{const cx=176,cy=50;let ux,uy,cabY=cy;
   if(p<.2){const f=p/.2;ux=-20+f*(cx+20);uy=8+f*10;}else if(p<.8){ux=cx+Math.sin(t/300);uy=18;}else{const f=(p-.8)/.2;ux=cx+f*260;uy=18-f*20;}
   if(p>=.25&&p<.75){c.globalAlpha=.35;for(let yy=uy+3;yy<cy+2;yy++){const w=4+(yy-uy)*.35;px(c,ux-w/2,yy,w,1,'#b8ffb0');}c.globalAlpha=1;}
   if(p>=.3&&p<.5)cabY=cy-(cy-uy-4)*((p-.3)/.2);else if(p>=.5&&p<.6)cabY=uy+4;else if(p>=.6&&p<.72)cabY=uy+4+(cy-uy-4)*((p-.6)/.12);
   if(p>=.3&&p<.72){px(c,ux-2,cabY-2,5,4,'#7fcc62');px(c,ux-1,cabY-2,3,1,'#b0e890');px(c,ux,cabY-1,1,2,'#4ea040');}
   px(c,ux-8,uy,16,3,'#9aa8b8');px(c,ux-8,uy+2,16,1,'#5a6878');px(c,ux-3,uy-3,6,3,'#8fe0ff');px(c,ux-2,uy-3,2,1,'#ffffff');
   const bl=Math.floor(t/150)%3;for(let i=0;i<3;i++)px(c,ux-6+i*5,uy+1,2,1,i===bl?'#ffe040':'#ff5a7a');}}
 // the frog prince (just a frog)
 if(EGGFX.frog&&clock-EGGFX.frog<14000){const x=FROGPAD.x,y=FROGPAD.y,hop=Math.floor((clock-EGGFX.frog)/1800)%3===0&&(clock-EGGFX.frog)%1800<300?2:0;
  px(c,x-3,y-2-hop,6,3,'#4ea040');px(c,x-3,y-4-hop,2,2,'#4ea040');px(c,x+1,y-4-hop,2,2,'#4ea040');px(c,x-3,y-4-hop,1,1,P.out);px(c,x+2,y-4-hop,1,1,P.out);px(c,x-1,y-hop,2,1,'#ff8080');
  px(c,x-2,y-7-hop,5,2,'#ffd34a');px(c,x-2,y-8-hop,1,1,'#ffd34a');px(c,x,y-8-hop,1,1,'#ffd34a');px(c,x+2,y-8-hop,1,1,'#ffd34a');px(c,x,y-7-hop,1,1,'#e84040');}
 else if(EGGFX.frog)EGGFX.frog=0;}
// ---- easter eggs ----
const EGG_NAMES={build:'Grand opening (for 10 seconds)',crow:'Crow-ccupied!',duck:'Make way for ducklings!',fountain:'Fountain light show',ufo:'Cabbage abduction',shuffle:'The Bot Hollow Shuffle',frog:'Frog royalty',scarecrow:'Scarecrow\'s big moment',trophy:'Acceptance speech',bottle:'Message in a bottle',fetch:'Fetch!',catsplash:'Cat-astrophe',duet:'Meow-woof duet',fox:'Dawn patrol',train:'Toot-toot tune',sock:'The missing sock',balloon:'Lost balloon',owl:'Night owl',crane:'Crane statue',bottle2:'Message in a bottle 2',rare:'Rare visitor spotted'};
let EGGS=[];try{if(DEMO&&QS.has('eggreset'))localStorage.removeItem('bhEggs');EGGS=JSON.parse(localStorage.getItem('bhEggs')||'[]').filter(k=>EGG_NAMES[k]);}catch(e){EGGS=[];}
function showToast(s,ms){toast.textContent=s;toast.classList.remove('hide');clearTimeout(showToast.t);showToast.t=setTimeout(()=>toast.classList.add('hide'),ms||3200);}
function isNight(){const h=etHour();return h>=19||h<6;}
function eggTap(mx,my,hs){const near=(x,y,r)=>Math.hypot(mx-x,my-y)<r*hs;
 const cq=crowPos(clock);if(cq&&!cq.fly&&near(CROW.x+1,CROW.y,6)){EGGFX.crowAway=clock;fx.push({k:'feather',x:CROW.x,y:CROW.y,t0:clock+200,d:2200});ftext('CAW!',CROW.x+6,CROW.y-6);foundEgg('crow',CROW.x,CROW.y);return true;}
 if(near(DUCK.x,DUCK.y,6)){EGGFX.ducklings=clock+40000;ftext('QUACK!',DUCK.x,DUCK.y-8);fx.push({k:'ripple',x:DUCK.x,y:DUCK.y+2,t0:clock,d:1000});foundEgg('duck',DUCK.x,DUCK.y);return true;}
 if(near(32,27,5)){ANT.taps=ANT.taps.filter(q=>clock-q<3000);ANT.taps.push(clock);ANT.flash=clock+400;
  if(ANT.taps.length>=5&&!EGGFX.ufo){ANT.taps=[];EGGFX.ufo=clock;snd('ufo');setTimeout(()=>ftext('👽 Just borrowing a cabbage!',176,30,2600),1800);setTimeout(()=>ftext('👽 …never mind, it\'s too leafy.',176,30,2400),4500);foundEgg('ufo',176,40);}return true;}
 for(let i=0;i<LSEQ.length;i++){const [lx,ly]=LSEQ[i];if(near(lx+1,ly-5,6)){LFL.push({x:lx,y:ly,until:clock+500});if(LFL.length>8)LFL.shift();
   if(i===LS.i&&(LS.i===0||clock-LS.t<4000)){LS.i++;LS.t=clock;}else{LS.i=i===0?1:0;LS.t=clock;}
   if(LS.i>=LSEQ.length){LS.i=0;DANCE.until=clock+6500;snd('hio');ftext('💃 The Bot Hollow Shuffle! 🕺',200,40,3500);for(const o of bots)if(!o.inside)o.quip={s:['Shuffle! 🕺','Dance break! 💃','♪ Boogie! ♪','Look at my moves!'][(Math.random()*4)|0],until:clock+6500};foundEgg('shuffle',200,150);}
   return true;}}
 if(Math.hypot(mx-plaza.x,(my-(plaza.y-4))*1.4)<14*hs){if(isNight()){EGGFX.show=clock+8000;ftext('✨ Ooooh! ✨',plaza.x,plaza.y-26);foundEgg('fountain',plaza.x,plaza.y-10);}
  else{fx.push({k:'splash',x:plaza.x+(Math.random()*10-5),y:plaza.y-4,t0:clock,d:400});}return true;}
 return false;}
// ---- pointer input: bots, eggs, houses, water ----
let down=null;
function toLow(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
function pickBot(mx,my,lim){let best=null,bd=lim;for(const ch of bots){if(ch.inside)continue;const d=Math.hypot(ch.x-mx,ch.y-(inWater(ch)?3:8)-my);if(d<bd){bd=d;best=ch;}}return best;}
cv.addEventListener('pointerdown',e=>{const q=toLow(e);down={x:e.clientX,y:e.clientY,lx:q.x,ly:q.y,held:false};
 if(Math.hypot(q.x-FROGPAD.x,q.y-FROGPAD.y)<6*(MOBILE?1.8:1)){const d=down;d.hold=setTimeout(()=>{if(down!==d)return;d.held=true;
   EGGFX.frog=clock;snd('ribbit');ftext('Ribbit! 👑',FROGPAD.x,FROGPAD.y-14,2200);setTimeout(()=>ftext('Frog prince? Nope, just a frog.',FROGPAD.x-30,FROGPAD.y-14,2800),2300);
   fx.push({k:'ripple',x:FROGPAD.x,y:FROGPAD.y+1,t0:clock,d:1200});foundEgg('frog',FROGPAD.x,FROGPAD.y);},1400);}});
cv.addEventListener('pointerup',e=>{const d=down;down=null;if(!d)return;clearTimeout(d.hold);if(d.held)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12)return;handleTap(d.lx,d.ly);});
cv.addEventListener('pointercancel',()=>{if(down)clearTimeout(down.hold);down=null;});
cv.addEventListener('contextmenu',e=>{if(down&&down.hold)e.preventDefault();});
(function(){const st=document.getElementById('stage');
 card=document.createElement('div');card.id='card';card.className='hide';card.setAttribute('role','dialog');card.setAttribute('aria-label','Villager card');
 card.innerHTML='<button class="cx" type="button" aria-label="Close">×</button><div class="cn"><i></i><b></b></div><div class="cr"></div><div class="ca"></div><div class="cs"></div><div class="ch"></div>';
 st.appendChild(card);card.querySelector('.cx').onclick=e=>{e.stopPropagation();closeCard();};
 toast=document.createElement('div');toast.id='toast';toast.className='hide';toast.setAttribute('aria-live','polite');st.appendChild(toast);
 eggEl=document.createElement('div');eggEl.id='eggs';const sub=document.querySelector('#panel .sub');if(sub)sub.after(eggEl);else document.getElementById('panel').prepend(eggEl);eggCount();
 document.addEventListener('pointerdown',e=>{if(!cardFor)return;if(card.contains(e.target)||e.target===cv||e.target.closest('#list'))return;closeCard();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCard();});})();
// ===================== Round 3b: mini golf, market stalls + lemonade stand =====================
// The southern strip (below the library, the ResI-dence, the woodpile and the hammocks) gets a lane, a 3-hole mini golf
// course (windmill, water hazard, flags, putter rack) and a little market: a bakery stall, a flower & veggie stall and a lemonade stand.
const HOLES=[{tee:{x:26,y:250},cup:{x:52,y:248},wait:{x:38,y:269},flag:'#e84040'},
 {tee:{x:66,y:250},cup:{x:95,y:250},wait:{x:92,y:269},flag:'#3a72c8',mill:true},
 {tee:{x:108,y:246},cup:{x:135,y:247},wait:{x:110,y:269},flag:'#f5c830',haz:{x:122,y:256}}];
const GOLF={hole:0,turn:null},WM={a:0,fast:0,last:0,x:81,y:240};
const STALLS=[{x:152,w:26,stripe:'#e05060',items:['loaf','pie'],name:'bakery stall',desc:'Running the bakery stall'},
 {x:186,w:26,stripe:'#3f9a5a',items:['flowers','bag'],name:'flower & veggie stall',desc:'Running the flower & veggie stall'},
 {x:222,w:22,stripe:'#f0c020',items:['cup'],name:'lemonade stand',desc:'Selling lemonade'}];
const VLINES=[['🍞 Fresh bread!','🥧 Pies! Warm pies!','Just out of the oven!','Crusty and fresh 😋'],
 ['💐 Fresh flowers!','🥕 Garden-fresh veggies!','Flowers for a friend?','Picked this morning 🌼'],
 ['🍋 Lemonade! Ice cold!','One smile per cup 😊','Fresh-squeezed!','🍋 Get it while it\'s cold!']];
const ITEM_NAME={loaf:'a fresh loaf',pie:'a pie',flowers:'some flowers',bag:'a bag of veggies',cup:'a lemonade'};
const BUYQ={loaf:['🍞 Mmm, still warm!','Bread for the picnic!'],pie:['🥧 Pie for dessert!','Smells amazing! 🥧'],flowers:['💐 So pretty!','For the library desk 💐'],bag:['🥕 Veggies for the stew!','Crunchy! 🥕']};
OBST.push({x:77,y:238,w:10,h:15},{x:143,y:244,w:7,h:12}); // windmill, putter rack
STALLS.forEach(s=>OBST.push({x:s.x,y:246,w:s.w,h:9})); // stall counters (the vendor steps in behind)

Object.assign(ACT_LINES,{golf:['⛳ Mini golf time!','Fore! ⛳','Watch this putt…','Easy does it','Respect the windmill 😤'],vend:VLINES[0],
 shop:['Hmm… 🤔','Ooh, that looks good!','So many choices…','Just browsing 😊','What do you recommend?'],
 lemon:['🍋 Refreshing!','Ahh, that hits the spot','*sip*','Perfect day for this 😎']});
const vendorOf=i=>bots.find(o=>o.act&&o.act.type==='vend'&&o.act.phase==='do'&&o.act.spot.stall===i);
const staffed=i=>!!SPOTS.vend[i].by;
Object.assign(SPOTS,{golf:[{x:30,y:228,dir:1},{x:40,y:228,dir:1}],
 vend:STALLS.map((s,i)=>({x:s.x+s.w/2,y:240,sx:s.x+s.w/2,sy:250,dir:i?-1:1,inner:true,stall:i})),
 shop:[{x:163,y:270,dir:1,stall:0,need:()=>staffed(0)},{x:197,y:270,dir:1,stall:1,need:()=>staffed(1)}],
 lemon:[{x:226,y:270,dir:1,stall:2,need:()=>staffed(2)},{x:243,y:270,dir:-1,stall:2,need:()=>staffed(2)}]});
Object.assign(ACT_DESC,{golf:'Playing mini golf',vend:'Running a market stall',shop:'Browsing the market stalls',lemon:'Sipping lemonade'});
Object.assign(ACT_GO,{golf:'the mini golf course',vend:'the market',shop:'the market',lemon:'the lemonade stand'});
const ACT_TXT={golf:(ch,a)=>'Playing mini golf (hole '+(a.hole+1)+(golfPartner(ch)?', taking turns':'')+')',vend:(ch,a)=>a.spot.desc||STALLS[a.spot.stall].desc,
 shop:(ch,a)=>a.bought?'Just bought '+ITEM_NAME[a.bought]:'Browsing the '+STALLS[a.spot.stall].name,lemon:(ch,a)=>a.cup?'Sipping lemonade':'Ordering a lemonade'};
SPOTS.vend.forEach((s,i)=>s.desc=STALLS[i].desc);
// ---- static art ----
function drawGolf(c){const X0=18,Y0=236,X1=142,Y1=264;
 px(c,X0+1,Y1+1,X1-X0+1,2,'rgba(0,0,0,.2)');px(c,X0,Y0,X1-X0+1,Y1-Y0+1,'#a8703c');px(c,X0+1,Y0+1,X1-X0-1,Y1-Y0-1,'#4fb04a');
 for(let i=0;i<70;i++){const x=X0+2+((i*37)%(X1-X0-4)),y=Y0+2+((i*53)%(Y1-Y0-4));px(c,x,y,1,1,i%2?'#62c05a':'#43a040');}
 px(c,X0,Y0,X1-X0+1,1,'#c89058');px(c,X0,Y1,X1-X0+1,1,P.out);px(c,24,Y0,21,2,'#4fb04a'); // entrance gap on hole 1
 for(const dx of [59,101]){px(c,dx,Y0,2,Y1-Y0,'#a8703c');px(c,dx,Y0,1,Y1-Y0,'#c89058');}
 // hole 1: a little hill
 for(let dy=-3;dy<=3;dy++)for(let dx=-5;dx<=5;dx++)if((dx/5)**2+(dy/3)**2<=1)px(c,40+dx,250+dy,1,1,dy<0?'#68c862':'#43a040');
 // hole 3: water hazard
 for(let dy=-4;dy<=4;dy++)for(let dx=-7;dx<=7;dx++){const d=(dx/7)**2+(dy/4)**2;if(d<=1)px(c,122+dx,256+dy,1,1,d>.7?'#9a7a4a':P.w1);}px(c,119,255,3,1,P.w2);
 HOLES.forEach(H=>{const t=H.tee,u=H.cup;px(c,t.x-3,t.y-2,6,4,'#2f6a3a');px(c,t.x-3,t.y-2,6,1,'#3f8a4a');px(c,u.x-2,u.y-1,5,3,'#3f9a3a');px(c,u.x-1,u.y,3,1,'#1a1a1a');});
 // windmill (blades spin live)
 for(let y=238;y<=252;y++){const ins=Math.floor((252-y)/6),x=77+ins,w=10-ins*2;px(c,x,y,w,1,(y>=243&&y<=244)?'#c83a50':'#f0e6d8');px(c,x,y,1,1,P.out);px(c,x+w-1,y,1,1,P.out);}
 for(let r=0;r<4;r++)px(c,79+r,236-r,8-2*r,1,r%2?'#a83040':'#c83a50');px(c,78,237,10,1,'#7a2030');
 px(c,79,247,5,6,'#3a2416');px(c,80,246,3,1,'#3a2416');px(c,81,241,2,2,'#8fd0f0');px(c,76,252,12,1,P.out);
 // putter rack + a little course sign
 px(c,143,246,7,2,'#8a5a30');px(c,143,254,7,2,'#8a5a30');px(c,143,246,1,10,'#6b4526');px(c,149,246,1,10,'#6b4526');
 [144,146,148].forEach((x,i)=>{px(c,x,243,1,11,'#9a9aa0');px(c,x,254,2,1,['#c83a50','#3a72c8','#f5c830'][i]);px(c,x,243,1,2,'#3a3a44');});
 px(c,146,234,1,8,'#6b4526');px(c,142,233,9,6,'#c89058');px(c,142,233,9,1,P.out);px(c,142,238,9,1,'#8a5a30');px(c,145,234,1,4,'#ffffff');px(c,146,234,2,2,'#e84040');}
function drawMarket(c){STALLS.forEach((s,i)=>{const {x,w}=s;
 px(c,x+1,255,w,2,'rgba(0,0,0,.2)');px(c,x,233,1,22,'#6b4526');px(c,x+w-1,233,1,22,'#6b4526');
 px(c,x-1,231,w+2,1,P.out);for(let k=0;k<w+2;k++){const col=Math.floor(k/3)%2?'#ffffff':s.stripe;px(c,x-1+k,232,1,6,col);if(k%3!==2)px(c,x-1+k,238,1,1,col);}px(c,x-1,237,w+2,1,'rgba(0,0,0,.12)');
 px(c,x,246,w,2,'#c89058');px(c,x,248,w,7,i===2?'#f5d84a':'#a8703c');for(let k=x+4;k<x+w;k+=5)px(c,k,248,1,7,i===2?'#ffffff':'#8a5a30');px(c,x,254,w,1,P.out);px(c,x,246,w,1,'#e0b070');
 const cx=x+w/2;
 if(i===0){[[x+2,243],[x+6,244]].forEach(([a,b2])=>{px(c,a,b2,5,3,'#c8803a');px(c,a,b2,5,1,'#e0a050');px(c,a+1,b2+1,1,1,'#a05a20');px(c,a+3,b2+1,1,1,'#a05a20');});
  [[x+w-10,244],[x+w-5,244]].forEach(([a,b2])=>{px(c,a,b2,5,2,'#b8703a');px(c,a,b2,5,1,'#e8b060');px(c,a+1,b2,1,1,'#a04030');px(c,a+3,b2,1,1,'#a04030');});
  px(c,cx-3,249,7,4,'#2a3a2a');px(c,cx-2,250,2,1,'#e8e8e8');px(c,cx+1,251,2,1,'#e8e8e8');}
 if(i===1){[[x+2,'#ff8fb0'],[x+6,'#f5e050'],[x+w-8,'#b98cf0']].forEach(([a,col],j)=>{if(j===2){px(c,a,243,6,3,'#8a5a30');px(c,a+1,242,1,2,'#f08a30');px(c,a+3,242,2,2,'#9ad86a');px(c,a+5,241,1,2,'#f08a30');return;}
   px(c,a,243,4,3,'#7a8a9a');px(c,a+1,241,1,2,'#3f8a30');px(c,a+2,240,1,3,'#3f8a30');px(c,a,239,2,2,col);px(c,a+2,238,2,2,col);px(c,a+1,240,1,1,'#ffffff');});
  px(c,cx-1,249,3,3,'#ff8fb0');px(c,cx,250,1,1,'#f8d040');px(c,cx,252,1,2,'#3f8a30');}
 if(i===2){px(c,x+2,239,5,7,P.out);px(c,x+3,240,3,6,'#d8f0ff');px(c,x+3,242,3,4,'#ffe860');px(c,x+6,241,1,3,'#d8f0ff');
  for(let k=0;k<3;k++)px(c,x+w-6,241+k*0,3,5,'#ffffff');px(c,x+w-6,241,3,1,'#d8d8d8');px(c,x+w-3,243,3,3,'#ffffff');
  px(c,cx-2,249,5,4,'#ffe040');px(c,cx-3,250,1,2,'#ffe040');px(c,cx+3,250,1,2,'#ffe040');px(c,cx-1,249,2,1,'#fff6a0');px(c,cx+1,248,2,1,'#4ea040');}});
 px(c,180,249,5,6,'#8a5a30');px(c,180,249,5,1,'#a8703c');px(c,180,252,5,1,'#5a3a20');px(c,181,247,3,2,'#e84040'); // apple barrel
 px(c,216,251,4,4,'#c8925a');px(c,216,251,4,1,'#e8c48a');} // crate
function drawItem(c,x,y,k){x=Math.round(x);y=Math.round(y);
 if(k==='loaf'){px(c,x-3,y,6,3,'#c8803a');px(c,x-3,y,6,1,'#e0a050');px(c,x-2,y+1,1,1,'#a05a20');px(c,x+1,y+1,1,1,'#a05a20');}
 else if(k==='pie'){px(c,x-3,y+1,7,2,'#b8703a');px(c,x-3,y,7,1,'#e8b060');px(c,x-2,y,1,1,'#a04030');px(c,x+1,y,1,1,'#a04030');px(c,x-3,y+3,7,1,'#d8d8e0');}
 else if(k==='flowers'){px(c,x-1,y+1,3,4,'#f4eee0');px(c,x,y-1,1,3,'#3f8a30');px(c,x-2,y-3,2,2,'#ff8fb0');px(c,x+1,y-3,2,2,'#f5e050');px(c,x-1,y-4,2,2,'#b98cf0');}
 else if(k==='bag'){px(c,x-2,y,5,5,'#c8a070');px(c,x-2,y,5,1,'#a8804a');px(c,x-1,y-2,1,2,'#4ea040');px(c,x+1,y-3,1,3,'#4ea040');px(c,x+2,y-1,1,2,'#f08a30');}
 else if(k==='cup'){px(c,x-1,y,3,4,'#ffffff');px(c,x-1,y,3,1,'#ffe860');px(c,x+1,y-2,1,2,'#e05060');px(c,x-1,y+3,3,1,'#d8d8d8');}}
// ---- live art: windmill blades, flags, balls, the lemonade pitcher ----
function drawGolfLive(c,t){const d=WM.last?Math.min(100,clock-WM.last):0;WM.last=clock;WM.a+=d*(clock<WM.fast?.014:.0013);
 for(let k=0;k<4;k++){const q=WM.a+k*Math.PI/2,cs=Math.cos(q),sn=Math.sin(q);line(c,WM.x,WM.y,WM.x+cs*9,WM.y+sn*9,'#5a3a20');
  for(let i=3;i<=9;i++)px(c,WM.x+cs*i-sn*1.5,WM.y+sn*i+cs*1.5,1,1,'#f4eee0');}
 px(c,WM.x-1,WM.y-1,2,2,'#c83a50');
 HOLES.forEach((H,i)=>{const u=H.cup;px(c,u.x,u.y-10,1,10,'#e8e8e8');for(let k=0;k<4;k++)px(c,u.x+1+k,u.y-10+(Math.floor(t/300+i+k*.5)%2&&k>1?1:0),1,3,H.flag);});
 for(const o of bots){const a=o.act;if(!a||a.type!=='golf'||a.phase!=='do')continue;const b=ballPos(a);if(!b)continue;px(c,b.x-1,b.y,3,1,'rgba(0,0,0,.25)');px(c,b.x-1,b.y-2,2,2,'#ffffff');px(c,b.x,b.y-2,1,1,'#e8e8f0');}}
FX3.give=function(c,e,p){drawItem(c,e.x0+(e.x1-e.x0)*p,e.y0+(e.y1-e.y0)*p-Math.sin(p*Math.PI)*8,e.item);};
// ---- mini golf ----
function golfPartner(ch){return bots.find(o=>o!==ch&&o.act&&o.act.type==='golf'&&o.act.phase==='do');}
const holeOf=x=>x<59?0:x<101?1:2,stand=b=>({x:b.x-6,y:b.y+1});
function golfGo(ch,a,to){const direct=holeOf(ch.x)===holeOf(to.x)&&!(holeOf(to.x)===1&&(ch.x-81)*(to.x-81)<0)&&ch.y<266;
 a.goals=(direct?[to]:[{x:ch.x,y:266},{x:to.x,y:266},to]).filter((g,i,l)=>Math.hypot(g.x-(i?l[i-1].x:ch.x),g.y-(i?l[i-1].y:ch.y))>.5);}
function initGolf(ch,a){const pa=golfPartner(ch);a.hole=GOLF.hole;a.ball={...HOLES[a.hole].tee};a.st='wait';a.strokes=0;a.t=clock+900;
 if(!pa)GOLF.turn=ch.key;golfGo(ch,a,pa?HOLES[a.hole].wait:stand(a.ball));say(ch,pa?'Mind if I join? ⛳':'⛳ Mini golf time!',2400);
 if(pa&&Math.random()<.7)pa.quip={s:'Sure! You\'re up next 😄',until:clock+2400};}
function ballPos(a){if(a.st==='sunk'||!a.ball)return null;if(a.st!=='roll')return a.ball;const R=a.roll,p=Math.min(1,(clock-R.t0)/R.d),e=1-(1-p)*(1-p);
 const seg=[];let L=0;for(let i=1;i<R.pts.length;i++){const l=Math.hypot(R.pts[i].x-R.pts[i-1].x,R.pts[i].y-R.pts[i-1].y);seg.push(l);L+=l;}
 let s=L*e;for(let i=0;i<seg.length;i++){if(s<=seg[i]||i===seg.length-1){const f=seg[i]?Math.min(1,s/seg[i]):1,A=R.pts[i],B=R.pts[i+1];return {x:A.x+(B.x-A.x)*f,y:A.y+(B.y-A.y)*f};}s-=seg[i];}return R.pts[R.pts.length-1];}
function golfShot(ch,a,H){snd('putt');const r=Math.random(),b=a.ball,u=H.cup,d=Math.hypot(u.x-b.x,u.y-b.y);let res;
 if(a.strokes>=4)res='in';else if(d<9)res=r<.88?'in':'lip';else if(H.mill&&b.x<76&&r<.28)res='bonk';else if(H.haz&&b.x<116&&r<.28)res='splash';
 else if(a.strokes===1&&r>.86)res='in';else res=r>.72?'lip':'near';
 let pts;if(res==='in')pts=[b,u];else if(res==='near')pts=[b,{x:u.x-rint(3,6),y:u.y+rint(-2,2)}];else if(res==='lip')pts=[b,{x:u.x,y:u.y},{x:u.x+rint(2,4),y:u.y+(Math.random()<.5?-3:3)}];
 else if(res==='bonk')pts=[b,{x:75,y:250},{x:b.x+3,y:b.y+2}];else pts=[b,{x:H.haz.x,y:H.haz.y}];
 let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);a.roll={pts,t0:clock,d:700+L*28,res};a.st='roll';}
function tickGolf(ch,a,dt){
 if(a.goals&&a.goals.length){const g=a.goals[0],dx=g.x-ch.x,dy=g.y-ch.y,d=Math.hypot(dx,dy),sp=(DEMO?2:1)*16*dt/1000;ch.moving=true;
  if(d<=sp){ch.x=g.x;ch.y=g.y;a.goals.shift();if(!a.goals.length){ch.moving=false;ch.dir=HOLES[a.hole].cup.x>=ch.x?1:-1;}}else{ch.x+=dx/d*sp;ch.y+=dy/d*sp;if(Math.abs(dx)>.3)ch.dir=dx<0?-1:1;}return;}
 ch.moving=false;const H=HOLES[a.hole],P2=golfPartner(ch),pa=P2&&P2.act.hole===a.hole?P2.act:null;
 if(a.st==='wait'){const busy=pa&&['aim','swing','roll'].includes(pa.st);
  const mine=!busy&&(!pa||pa.st==='sunk'||GOLF.turn===ch.key||!bots.some(o=>o.key===GOLF.turn&&o.act&&o.act.type==='golf'&&o.act.phase==='do'));
  if(mine){if(clock>a.t){GOLF.turn=ch.key;a.st='aim';a.t=clock+rint(900,1600);golfGo(ch,a,stand(a.ball));
    if(Math.random()<.4)say(ch,['Steady…','Fore! ⛳','Watch this!','Easy does it…'][(Math.random()*4)|0],1800);}}
  else{const w=H.wait;if(Math.hypot(ch.x-w.x,ch.y-w.y)>2)golfGo(ch,a,w);}}
 else if(a.st==='aim'){ch.dir=1;if(clock>a.t){a.st='swing';a.t=clock+500;}}
 else if(a.st==='swing'){if(clock>a.t){a.strokes++;golfShot(ch,a,H);}}
 else if(a.st==='roll'){const R=a.roll;if(clock<R.t0+R.d)return;const end=R.pts[R.pts.length-1];
  if(R.res==='in'){snd(a.strokes===1?'hio':'cup');a.ball=null;a.st='sunk';a.t=clock+1800;fx.push({k:'sparkle',x:H.cup.x,y:H.cup.y-3,t0:clock,d:900});
   if(a.strokes===1){say(ch,'⛳ HOLE IN ONE! 🎉',3000);ch.react={k:'jump',t0:clock,d:1500};fx.push({k:'confetti',x:H.cup.x,y:H.cup.y-4,t0:clock,d:1600});
    for(const o of bots)if(o!==ch&&!o.inside&&Math.hypot(o.x-ch.x,o.y-ch.y)<70&&Math.random()<.8)o.quip={s:['Whoa! 👏','No way! 😮','Show-off! 😄'][(Math.random()*3)|0],until:clock+2500};}
   else say(ch,['In! ⛳','Nice putt!','Got it! 😄','Sunk it!'][(Math.random()*4)|0],2200);}
  else if(R.res==='bonk'){a.ball=end;say(ch,'Bonk! The windmill wins 😤',2600);fx.push({k:'sparkle',x:75,y:248,t0:clock-500,d:900});}
  else if(R.res==='splash'){a.ball={...H.tee};fx.push({k:'splash',x:H.haz.x,y:H.haz.y,t0:clock,d:500},{k:'ripple',x:H.haz.x,y:H.haz.y,t0:clock,d:1100});say(ch,'Splash! 💦 Into the drink!',2600);
   if(P2&&Math.random()<.6)P2.quip={s:'Need a snorkel? 🤿',until:clock+2400};}
  else if(R.res==='lip'){a.ball=end;say(ch,'Lipped out! 😩',2200);}
  else{a.ball=end;if(Math.random()<.5)say(ch,['So close!','Tap-in time','Almost!'][(Math.random()*3)|0],2000);}
  if(a.st!=='sunk'){a.st='wait';a.t=clock+rint(600,1200);}
  GOLF.turn=pa&&pa.st!=='sunk'?P2.key:ch.key;}
 else if(a.st==='sunk'){if(!pa||pa.st==='sunk'){if(clock>a.t){const h=(a.hole+1)%3;GOLF.hole=h;GOLF.turn=ch.key;
    for(const o of [ch,pa?P2:null]){if(!o)continue;const q=o.act;q.hole=h;q.ball={...HOLES[h].tee};q.st='wait';q.strokes=0;q.t=clock+700;golfGo(o,q,o===ch?stand(q.ball):HOLES[h].wait);}
    if(Math.random()<.5)say(ch,'Next hole! ⛳',1800);}}
  else{const w=H.wait;if(Math.hypot(ch.x-w.x,ch.y-w.y)>2)golfGo(ch,a,w);}}}
function drawPutter(c,ch,a,x,y,f){const b=a.ball;
 if((a.st==='aim'||a.st==='swing')&&b&&!(a.goals&&a.goals.length)){const p=a.st==='swing'?Math.min(1,1-(a.t-clock)/500):0,back=Math.sin(Math.min(1,p*1.25)*Math.PI)*5;
  const hx=b.x-2-back,hy=b.y-1;line(c,x+4,y-7,hx,hy,'#9a9aa0');px(c,hx-1,hy,3,1,'#3a3a44');px(c,x+3,y-8,2,2,P.skin);}
 else{line(c,x+f*5,y-8,x+f*6,y-1,'#9a9aa0');px(c,x+f*6-(f<0?1:0),y-1,2,1,'#3a3a44');}}
// ---- market ----
function tickVend(ch,a){const i=a.spot.stall;if(!a.start)a.start=clock;
 const cust=bots.some(o=>o!==ch&&o.act&&o.act.spot&&o.act.spot.stall===i&&(o.act.type==='shop'||o.act.type==='lemon')&&!o.act.bought&&!(o.act.type==='lemon'&&o.act.cup));
 if(cust&&a.until-clock<1500&&clock-a.start<58000)a.until=clock+1500; // finish serving, but never past a minute
 if(i===2){if(a.pour){if(clock>a.pour.t0+1400){const o=a.pour.o;a.pour=null;if(o.act&&o.act.type==='lemon'&&!o.act.cup){o.act.cup=true;o.act.next=clock+1500;if(Math.random()<.5)o.act.bought='cup';
     fx.push({k:'give',x0:ch.x+ch.dir*5,y0:ch.y-10,x1:o.x+o.dir*4,y1:o.y-10,item:'cup',t0:clock,d:450});say(ch,['Here you go! 🍋','One lemonade!','Enjoy! 😊'][(Math.random()*3)|0],2200);}}}
  else{const o=bots.find(q=>q.act&&q.act.type==='lemon'&&q.act.phase==='do'&&!q.act.cup&&clock>q.act.pourAt);if(o){a.pour={o,t0:clock};if(Math.random()<.6)say(ch,'Coming right up! 🍋',1800);}}}
 if(clock>a.next){if(!a.pour)say(ch,a.lines[(Math.random()*a.lines.length)|0],2600);a.next=clock+rint(6000,11000);}}
function tickShop(ch,a){const i=a.spot.stall;if(a.item&&clock>a.itemUntil)a.item=null;if(a.bought)return;
 if(clock>a.buyAt){const v=vendorOf(i),it=STALLS[i].items[(Math.random()*STALLS[i].items.length)|0];a.bought=it;a.item=it;a.itemUntil=clock+2600;a.until=Math.max(a.until,clock+3200);
  if(v){say(v,['Here you go! 😊','Enjoy!','Thanks for stopping by!'][(Math.random()*3)|0],2200);fx.push({k:'give',x0:v.x,y0:v.y-14,x1:ch.x,y1:ch.y-24,item:it,t0:clock,d:500});
   a.say=null;setTimeout(()=>{if(ch.act===a)say(ch,BUYQ[it][(Math.random()*2)|0],2400);},500);}else say(ch,'Honor box! 🪙',2400);return;}
 if(clock>a.next){say(ch,ACT_LINES.shop[(Math.random()*5)|0],2400);a.next=clock+rint(5000,9000);}}
function tickLemon(ch,a){if(!a.cup){if(!staffed(2)&&clock>a.pourAt+3000){a.cup=true;a.next=clock+1500;say(ch,'Self-serve! 🍋',2000);}return;}
 if(a.sip&&clock>a.sip)a.sip=0;
 if(clock>a.next&&!a.sip){a.sip=clock+900;
  if(Math.random()<.22){a.sour=clock+1800;say(ch,['SOUR! 😖','Whoa, puckery! 😖','Lemony!! 😵'][(Math.random()*3)|0],2200);const v=vendorOf(2);if(v&&Math.random()<.6)setTimeout(()=>{if(v.act&&v.act.type==='vend')say(v,'Oops, extra lemons today 🍋',2400);},700);}
  else if(Math.random()<.5)say(ch,ACT_LINES.lemon[(Math.random()*4)|0],2400);a.next=clock+rint(4000,7000);}}
function drawLemonCup(c,ch,a,x,y,f){if(!a.cup)return;const up=clock<a.sip||clock<a.sour;drawItem(c,x+f*(up?3:5),up?y-13:y-8,'cup');px(c,x+f*(up?3:5)-(f<0?1:0),(up?y-10:y-5),2,2,P.skin);}
function drawPitcher(c,ch,a,x,y,f){if(!a.pour)return;const p=(clock-a.pour.t0)/1400,px0=x+f*6,py0=y-14;px(c,px0-2,py0,4,5,'#d8f0ff');px(c,px0-2,py0+2,4,3,'#ffe860');px(c,px0-2,py0,4,1,P.out);
 if(p>.2&&p<.9)for(let k=0;k<3;k++)px(c,px0+f*2,py0+5+k*2+(Math.floor(clock/80)%2),1,1,'#ffe040');px(c,px0+f*2-(f<0?1:0),y-6,3,3,'#ffffff');}
function drawSour(c,ch,t){const x=Math.round(ch.x),y=Math.round(ch.y),bob=ch.moving?0:(Math.floor(t/600+ch.phase)%2),hy=y-17+bob,d='#2a1d14';
 px(c,x-3,hy+4,3,3,P.skin);px(c,x+1,hy+4,3,3,P.skin);px(c,x-3,hy+4,1,1,d);px(c,x-2,hy+5,1,1,d);px(c,x-3,hy+6,1,1,d);px(c,x+3,hy+4,1,1,d);px(c,x+2,hy+5,1,1,d);px(c,x+3,hy+6,1,1,d);
 px(c,x-1,hy+6,2,2,'#c05050');px(c,x-5,hy+3,1,1,'#ffe040');px(c,x+5,hy+2,1,1,'#ffe040');}

// ======================= ROUND 4: woodpile chores, 12 eggs + clues, live weather, seasons, pets, bulletin board, sounds =======================
const hash2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
// ---- Eastern calendar date (?date=YYYY-MM-DD previews another day) ----
function etDate(){const q=DEMO?QS.get('date'):null;if(q&&/^\d{4}-\d{2}-\d{2}$/.test(q)){const [y,m,d]=q.split('-').map(Number);return {y,m,d};}
 const [y,m,d]=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'}).split('-').map(Number);return {y,m,d};}
const DT=etDate(),MD=DT.m*100+DT.d,DAYN=Math.floor(Date.UTC(DT.y,DT.m-1,DT.d)/864e5),WEEKN=Math.floor((DAYN+3)/7);
function thanksDay(y){const f=new Date(Date.UTC(y,10,1)).getUTCDay();return 1+((4-f+7)%7)+21;} // 4th Thursday of November
const SEASON=MD>=1201||MD<301?'winter':MD<601?'spring':MD<922?'summer':'fall';
const HOL=MD>=1231||MD<=102?'newyear':MD>=207&&MD<=214?'valentine':MD>=310&&MD<=317?'stpat':MD>=701&&MD<=704?'july4':MD>=1018&&MD<=1031?'halloween':MD>=1101&&MD<=1100+thanksDay(DT.y)?'harvest':MD>=1201?'winterlights':null;
const LIGHTS=MD>=1201||MD<=228,SNOWMAN=MD>=1201||MD<=228,FWDATE=MD===703||MD===704||MD===1231||MD===101;
const SEASON_LINES={fall:['🍂 Crunchy leaves!','Sweater weather 🍂'],winter:['❄️ Cozy season','Hot cocoa time ☕'],spring:['🌸 Spring is here!','Achoo! Pollen 🌼'],summer:['☀️ Sunscreen on!','Ice pop time 🍦'],
 halloween:['🎃 Happy Halloween!','Boo! 👻'],harvest:['🥧 Pie season!','Grateful for snacks 🍂'],winterlights:['✨ Pretty lights!','☃️ The snowman says hi'],newyear:['🎉 Happy New Year!','New year, new naps'],
 valentine:['💌 Happy Valentine\'s!','You\'re all sweet 💛'],stpat:['🍀 Feeling lucky!','Wear green! 🍀'],july4:['🎆 Fireworks tonight!','Happy 4th! 🎆']};
// seasonal tree colours (picked by position so the forest is stable)
const FALLPAL=[{t1:'#a84a1c',t2:'#d0662a',t3:'#f09a3a',t4:'#7a3216',hi:'#ffc060'},{t1:'#b88a14',t2:'#dcb02c',t3:'#f6d85a',t4:'#8a6410',hi:'#fff09a'},{t1:'#8a2418',t2:'#b8382a',t3:'#e06a44',t4:'#601810',hi:'#ff9a70'}];
function treePal(x,y){const base={t1:P.t1,t2:P.t2,t3:P.t3,t4:P.t4,hi:'#7fcc62'};if(SEASON!=='fall')return base;const r=hash2(x,y);return r<.3?FALLPAL[0]:r<.55?FALLPAL[1]:r<.75?FALLPAL[2]:base;}
function treeDot(c,x,y,dx,dy,r,s){if(SEASON==='winter'&&dy<-r*.3&&hash2(x+dx,y+dy)<.5+(-dy/r)*.45)px(c,x+dx,y+dy-2*s,1,1,dy<-r*.65?'#ffffff':'#e4eef8');
 else if(SEASON==='spring'&&hash2(x+dx,y+dy)<.06)px(c,x+dx,y+dy-2*s,1,1,'#ffc0d8');}
const chatterFor=ch=>{const a=CHATTER[ch.key]||['Hello!'],w=WX.rain>.15?['☔ Lovely weather for ducks','Puddle jumping later?','Pitter patter ☔']:WX.snow>0?['❄️ Snow day!','Brr! ❄️']:[];return [...a,...w,...(SEASON_LINES[HOL]||SEASON_LINES[SEASON]||[])];};
function bubbleText(ch,t){if(ch.quip&&clock<ch.quip.until)return ch.quip.s;if(ch.state==='working')return 'Working…';if(ch.state==='asleep')return 'Zzz…';
 const slot=Math.floor((t/1000+ch.phase*4)/7)%3;
 if(ch.act){if(ch.act.say&&clock<ch.act.sayUntil)return ch.act.say;if(ch.act.phase==='do'){if(ch.state==='filed'&&slot===2)return '📜 Filed a report';
   if(slot!==1){const a=ch.act.lines||ACT_LINES[ch.act.type];return a[Math.floor(t/9000+ch.phase)%a.length];}return null;}}
 if(ch.state==='filed'&&slot!==2)return '📜 Filed a report';
 if(slot===1){const a=chatterFor(ch);return a[Math.floor(t/21000+ch.phase)%a.length];}return null;}

// ---- sound: tiny WebAudio synth, muted by default ----
const SND={on:false,ctx:null,last:{},amb:null};try{SND.on=localStorage.getItem('bhSound')==='1';}catch(e){}
function sndCtx(){if(SND.ctx)return SND.ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{const c=new AC();SND.ctx=c;SND.out=c.createGain();SND.out.gain.value=.3;SND.out.connect(c.destination);
 const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SND.noise=nb;}catch(e){SND.ctx=null;}return SND.ctx;}
function tone(f,dur,type,vol,f2,d){const c=SND.ctx,t0=c.currentTime+(d||0),o=c.createOscillator(),gn=c.createGain();o.type=type||'sine';
 if(Array.isArray(f)){o.frequency.setValueAtTime(f[0],t0);f.slice(1).forEach((q,i)=>o.frequency.linearRampToValueAtTime(q,t0+dur*(i+1)/(f.length-1)));}else{o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);}
 gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(vol,t0+.012);gn.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(gn);gn.connect(SND.out);o.start(t0);o.stop(t0+dur+.05);}
function noise(dur,vol,freq,type,d,q){const c=SND.ctx,t0=c.currentTime+(d||0),s=c.createBufferSource(),fl=c.createBiquadFilter(),gn=c.createGain();s.buffer=SND.noise;fl.type=type||'lowpass';fl.frequency.value=freq||1200;if(q)fl.Q.value=q;
 gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(vol,t0+.01);gn.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(fl);fl.connect(gn);gn.connect(SND.out);s.start(t0,Math.random()*.5);s.stop(t0+dur+.05);}
const SFX={
 splash:d=>{noise(.35,.2,1400,'lowpass',d);noise(.18,.07,3500,'bandpass',d+.03,1);},
 bigsplash:d=>{noise(.8,.3,900,'lowpass',d);noise(.4,.1,2500,'bandpass',d+.05,1);},
 quack:d=>{tone(560,.1,'square',.045,360,d);tone(520,.12,'square',.045,330,d+.14);},
 caw:d=>{tone([760,520],.22,'sawtooth',.035,null,d);tone([700,480],.2,'sawtooth',.03,null,d+.28);},
 chop:d=>{noise(.07,.26,2600,'bandpass',d,2);tone(150,.14,'sine',.2,70,d);},
 thud:d=>{tone(110,.15,'sine',.15,60,d);noise(.06,.07,900,'lowpass',d);},
 putt:d=>{tone(1900,.05,'triangle',.11,null,d);noise(.03,.05,5000,'highpass',d);},
 cup:d=>{tone(1320,.1,'sine',.09,null,d);tone(1980,.16,'sine',.06,null,d+.07);},
 hio:d=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',.08,null,d+i*.09));},
 egg:d=>{[784,988,1175,1568].forEach((f,i)=>tone(f,.22,'sine',.09,null,d+i*.08));},
 finale:d=>{[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>tone(f,.3,'triangle',.075,null,d+i*.13));[262,330,392,523].forEach(f=>tone(f,1.5,'sine',.04,null,d+1.05));},
 meow:d=>{tone([620,900,560],.42,'sine',.08,null,d);tone([1240,1800,1120],.42,'sine',.015,null,d);},
 woof:d=>{tone(300,.11,'square',.045,130,d);noise(.08,.06,700,'lowpass',d);tone(280,.11,'square',.045,120,d+.18);noise(.08,.06,700,'lowpass',d+.18);},
 ribbit:d=>{tone(320,.07,'square',.04,220,d);tone(300,.09,'square',.04,200,d+.1);},
 boing:d=>{tone(200,.3,'sine',.09,600,d);},
 tap:d=>{tone(1650,.05,'square',.03,1200,d);noise(.03,.05,4500,'highpass',d);},
 clank:d=>{tone(330,.16,'square',.035,220,d);tone(990,.08,'triangle',.04,null,d);},
 ufo:d=>{tone([500,900,500,900,500],1.2,'sine',.045,null,d);},
 pop:d=>{noise(.3,.12,500,'lowpass',d);tone(90,.25,'sine',.08,40,d);},
 coin:d=>{tone(988,.08,'square',.025,null,d);tone(1319,.2,'square',.025,null,d+.08);},
 duet:d=>{[[659,330],[784,392],[880,440],[784,392],[1047,523]].forEach(([a,q],i)=>{tone([a,a*1.06,a],.3,'sine',.07,null,d+i*.3);tone(q,.28,'square',.025,null,d+i*.3);});}};
function snd(k,delayMs){if(!SND.on||!SND.ctx||!SFX[k])return;const now=performance.now();if(SND.last[k]&&now-SND.last[k]<200)return;SND.last[k]=now;
 try{if(SND.ctx.state==='suspended')SND.ctx.resume();SFX[k](Math.max(0,delayMs||0)/1000);}catch(e){}}
const FXSND={splash:'splash',bigsplash:'bigsplash',chips:'chop',token:'coin'};
fx.push=function(...a){for(const e of a){const k=e&&FXSND[e.k];if(k)snd(k,(e.t0||clock)-clock);}return Array.prototype.push.apply(this,a);};
function rainAmb(){if(!SND.ctx)return;const want=SND.on&&WX.rain>.15?.03+WX.rain*.04:0;
 if(!SND.amb&&want){const c=SND.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),h2=c.createBiquadFilter(),gn=c.createGain();s.buffer=SND.noise;s.loop=true;f.type='lowpass';f.frequency.value=1800;h2.type='highpass';h2.frequency.value=400;gn.gain.value=0;
  s.connect(f);f.connect(h2);h2.connect(gn);gn.connect(SND.out);s.start();SND.amb={s,gn};}
 if(SND.amb)SND.amb.gn.gain.setTargetAtTime(want,SND.ctx.currentTime,.5);}

// ---- live weather (Open-Meteo, no key; cached ~30 min; clear if it fails) ----
const WX={rain:0,snow:0,cloud:0,wind:0,temp:null,code:null,src:'clear (default)',wet:0};
const WXQ=DEMO?QS.get('weather'):null;
function wxSet(d,src){Object.assign(WX,{rain:0,snow:0,cloud:0,wind:0,temp:null,code:null,src});if(!d)return;
 const c=+d.weather_code,pr=+d.precipitation||0;WX.code=c;WX.temp=d.temperature_2m==null?null:+d.temperature_2m;WX.cloud=Math.max(0,Math.min(1,(+d.cloud_cover||0)/100));WX.wind=+d.wind_speed_10m||0;
 const snowC=(c>=71&&c<=77)||c===85||c===86,rainC=(c>=51&&c<=67)||(c>=80&&c<=82)||c>=95;
 if(snowC)WX.snow=c===75||c===86?1:.6;else if(rainC||pr>.05)WX.rain=(c>=95||c===65||c===67||c===82)?1:(c>=61||c>=80)?.7:.4;
 if(WX.rain&&WX.wet<.5)WX.wet=.5;}
function wxLoad(){
 if(WXQ){const o={rain:{weather_code:63,precipitation:2,cloud_cover:95,wind_speed_10m:9,temperature_2m:61},clear:{weather_code:0,cloud_cover:0,wind_speed_10m:4,temperature_2m:70},
   warmnight:{weather_code:0,cloud_cover:5,wind_speed_10m:3,temperature_2m:78},snow:{weather_code:73,cloud_cover:95,wind_speed_10m:6,temperature_2m:29},cloudy:{weather_code:3,cloud_cover:85,wind_speed_10m:18,temperature_2m:58}}[WXQ];
  if(o){wxSet(o,'test override: '+WXQ);if(WX.rain)WX.wet=1;return;}}
 try{const c=JSON.parse(localStorage.getItem('bhWx')||'null');if(c&&c.d&&Date.now()-c.t<30*60e3){wxSet(c.d,'live (cached)');return;}}catch(e){}
 fetch('https://api.open-meteo.com/v1/forecast?latitude=33.8&longitude=-84.4&current=temperature_2m,precipitation,weather_code,cloud_cover,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph')
  .then(r=>{if(!r.ok)throw new Error('wx '+r.status);return r.json();})
  .then(j=>{if(!j||!j.current)throw new Error('wx');try{localStorage.setItem('bhWx',JSON.stringify({t:Date.now(),d:j.current}));}catch(e){}wxSet(j.current,'live');})
  .catch(()=>wxSet(null,'clear (fallback)'));}
const raining=()=>WX.rain>.15;function lightsOn(){return LIGHTS||WX.snow>0;}
const fliesOK=()=>!raining()&&!WX.snow&&SEASON!=='winter'&&!(WX.temp!=null&&WX.temp<50);
function rainUmb(ch){if(!raining()||ch.inside||ch.look.umbrella||inWater(ch))return false;const a=ch.act;return !(a&&a.phase==='do'&&['nap','vend','swim','inside','chop','farm','golf','build'].includes(a.type));}
function bubOff(ch){const a=ch.act;if(a&&a.type==='swim'&&a.sub==='jump')return 22;const u=ch.look.umbrella||rainUmb(ch);if(inWater(ch))return u?19:12;return u?28:(a&&a.item?31:21);}
function drawUmb(c,ch,t){const x=Math.round(ch.x),y=Math.round(ch.y),col=ch.look.shirt||'#c84a3a',dk=shade(col,-40),lt=shade(col,40);
 px(c,x,y-23,1,11,'#4a3020');px(c,x+1,y-13,1,1,'#4a3020');
 px(c,x-1,y-28,3,1,lt);px(c,x-4,y-27,9,1,col);px(c,x-6,y-26,13,1,col);px(c,x-7,y-25,15,1,col);px(c,x-7,y-24,15,1,dk);
 px(c,x-3,y-27,2,1,lt);px(c,x-5,y-26,2,1,lt);for(let i=-7;i<=7;i+=4)px(c,x+i,y-24,1,1,P.out);px(c,x,y-29,1,1,P.out);}

// ---- bigger woodpile: fetch a log, chop it on the stump, stack the halves ----
const WOOD={logs:7,halves:6};
const CHOPPTS={get:{x:202,y:213},stack:{x:176,y:213}};
function drawWoodpile(c){ // rack with a little roof (whole logs right, split halves left) + a big stump
 px(c,163,212,50,2,'rgba(0,0,0,.2)');px(c,167,192,42,19,'#4a3220');for(let i=168;i<208;i+=3)px(c,i,193,1,17,'#3e2a1a');
 px(c,165,190,2,23,'#6b4526');px(c,209,190,2,23,'#6b4526');px(c,186,192,1,19,'#5a3a20');px(c,165,211,46,2,'#5a3a20');px(c,165,211,46,1,'#7a4a24');
 px(c,161,186,54,4,'#8a5a30');px(c,161,186,54,1,'#b07a44');for(let i=163;i<214;i+=5)px(c,i,187,1,3,'#6b4526');px(c,161,189,54,1,P.out);px(c,161,186,1,4,P.out);px(c,214,186,1,4,P.out);
 px(c,182,226,17,2,'rgba(0,0,0,.22)');px(c,183,217,15,9,'#8a5a30');[185,189,193,196].forEach(i=>px(c,i,219,1,6,'#6b4526'));px(c,181,223,2,3,'#8a5a30');px(c,198,223,2,3,'#8a5a30');px(c,183,225,15,1,P.out);
 px(c,184,213,13,1,'#6b4526');px(c,183,214,15,4,'#e0b878');px(c,183,214,1,3,'#6b4526');px(c,197,214,1,3,'#6b4526');px(c,186,215,9,2,'#c89058');px(c,188,215,5,1,'#b08048');px(c,190,216,1,1,'#8a5a30');px(c,183,217,15,1,'#6b4526');
 [[179,227],[202,226],[177,230],[201,230],[192,229],[186,230],[206,228]].forEach(([x,y])=>px(c,x,y,2,1,'#e0b878'));}
function logEnd(c,x,y){px(c,x+1,y,3,1,'#3a2414');px(c,x,y+1,5,3,'#3a2414');px(c,x+1,y+4,3,1,'#3a2414');px(c,x+1,y+1,3,3,'#e0b878');px(c,x+2,y+2,1,1,'#a87840');px(c,x+1,y+1,1,1,'#f4d8a0');}
function halfEnd(c,x,y,up){px(c,x,y,5,3,'#3a2414');if(up){px(c,x+1,y+1,3,2,'#e0b878');px(c,x+1,y,3,1,'#f0d098');}else{px(c,x+1,y,3,2,'#e0b878');px(c,x+2,y+1,1,1,'#a87840');}}
function drawChopArea(c,t){const chopper=bots.find(o=>o.act&&o.act.type==='chop'&&o.act.phase==='do'),a=chopper&&chopper.act;
 let n=0;for(const [cnt,ly,x0] of [[4,206,188],[3,201,190],[2,196,193],[1,191,195]])for(let i=0;i<cnt;i++){if(n>=WOOD.logs)break;n++;logEnd(c,x0+i*5,ly);}
 for(let i=0;i<WOOD.halves;i++){const r=Math.floor(i/4),k=i%4;halfEnd(c,167+k*5,208-r*3,(r+k)%2===0);}
 if(a&&(a.log||a.stuck)){px(c,CHOP.x-3,CHOP.y-8,7,8,P.out);px(c,CHOP.x-2,CHOP.y-8,5,8,'#8a5a30');px(c,CHOP.x-2,CHOP.y-8,5,2,'#e0b878');px(c,CHOP.x-1,CHOP.y-7,3,1,'#b08048');px(c,CHOP.x,CHOP.y-5,1,4,'#6b4526');}
 if(a&&a.cs==='split'){const o=Math.min(3,Math.floor((clock-(a.t-1000))/90));px(c,CHOP.x-3-o,CHOP.y-7+o,3,7-o,'#8a5a30');px(c,CHOP.x-1-o,CHOP.y-7+o,1,7-o,'#e0b878');px(c,CHOP.x+1+o,CHOP.y-7+o,3,7-o,'#8a5a30');px(c,CHOP.x+1+o,CHOP.y-7+o,1,7-o,'#e0b878');}
 if(!a||(a.cs!=='chop'&&a.cs!=='split')){line(c,CHOP.x+1,CHOP.y-1,CHOP.x+6,CHOP.y-10,'#7a4a24');px(c,CHOP.x-2,CHOP.y-2,4,3,'#a8a8b0');px(c,CHOP.x-2,CHOP.y-2,4,1,'#e0e0e8');}}
function drawAxe(c,ch,a,x,y,f,t){if(a.phase!=='do')return;
 if(a.hold==='log'){const lx=x-5,ly=y-13;px(c,lx,ly,11,5,'#3a2414');px(c,lx+1,ly+1,9,3,'#8a5a30');px(c,lx+1,ly+1,9,1,'#b07a44');const ex=f>0?lx+8:lx;px(c,ex,ly,3,5,'#3a2414');px(c,ex+1,ly+1,1,3,'#e0b878');px(c,x-6,y-11,2,2,P.skin);px(c,x+5,y-11,2,2,P.skin);return;}
 if(a.hold==='halves'){halfEnd(c,x-6,y-14,true);halfEnd(c,x+1,y-14,true);halfEnd(c,x-3,y-11,false);px(c,x-7,y-10,2,2,P.skin);px(c,x+6,y-10,2,2,P.skin);return;}
 if(a.cs!=='chop'&&a.cs!=='split')return;const p=a.cs==='split'?1200:clock-a.cyc;
 const u=a.stuck||p<0||p>=1100?0:p<900?Math.min(1,p/500):1-(p-900)/200;const hx=x+f*4,hy=y-9;
 const dn={x:CHOP.x+(a.stuck?Math.round(Math.sin(t/50)):0),y:CHOP.y-(a.log||a.stuck?8:1)},up={x:x-f*3,y:y-25};
 const ex=dn.x+(up.x-dn.x)*u,ey=dn.y+(up.y-dn.y)*u;line(c,hx,hy,ex,ey,'#7a4a24');px(c,ex-2,ey-1,4,3,'#a8a8b0');px(c,ex-2,ey-1,4,1,'#e0e0e8');px(c,hx-1,hy,2,2,P.skin);}
function chopWalk(ch,a,dt){const g=a.goals[0],dx=g.x-ch.x,dy=g.y-ch.y,d=Math.hypot(dx,dy),sp=(DEMO?2:1)*(a.hold?12:15)*dt/1000;ch.moving=true;
 if(d<=sp){ch.x=g.x;ch.y=g.y;a.goals.shift();if(!a.goals.length)ch.moving=false;}else{ch.x+=dx/d*sp;ch.y+=dy/d*sp;if(Math.abs(dx)>.3)ch.dir=dx<0?-1:1;}}
function tickChop(ch,a,dt){if(!a.cs){a.cs='get';a.goals=[CHOPPTS.get];}
 if(a.goals&&a.goals.length){chopWalk(ch,a,dt||16);return;}
 ch.moving=false;const S0=a.spot;
 if(a.cs==='get'){if(!a.t){a.t=clock+700;ch.dir=1;return;}if(clock<a.t)return;a.t=0;
  if(WOOD.logs<=0){WOOD.logs=8;say(ch,'🪵 Fresh logs delivered!',2600);fx.push({k:'sparkle',x:198,y:200,t0:clock,d:900});snd('thud');}
  WOOD.logs--;a.hold='log';a.cs='back';a.goals=[{x:S0.x,y:S0.y}];if(Math.random()<.35)say(ch,['Heave-ho! 🪵','Got a big one','Oof, heavy!'][(Math.random()*3)|0],2000);return;}
 if(a.cs==='back'){a.hold=null;a.log=true;ch.dir=-1;a.cs='chop';a.cyc=clock+300;a.hit=false;snd('thud');return;}
 if(a.cs==='chop'){ch.dir=-1;const p=clock-a.cyc;
  if(a.stuck){if(clock>a.stuck){a.stuck=0;a.cyc=clock+500;a.hit=false;say(ch,'Got it! 💪',1800);}return;}
  if(p>=1100&&!a.hit){a.hit=true;const r=Math.random();
   if(r<.1){a.stuck=clock+2600;say(ch,'Stuck! 😅',2400);snd('thud');}
   else{a.log=false;a.cs='split';a.t=clock+1000;fx.push({k:'chips',x:CHOP.x,y:CHOP.y-2,t0:clock,d:500});
    if(r<.17){fx.push({k:'bonk',ch,t0:clock+250,d:1600});say(ch,'Ouch! ⭐',2200);snd('boing',250);}else if(Math.random()<.35)say(ch,ACT_LINES.chop[(Math.random()*5)|0],2400);}}
  return;}
 if(a.cs==='split'){if(clock<a.t)return;a.t=0;a.hold='halves';a.cs='stack';a.goals=[CHOPPTS.get,CHOPPTS.stack];return;}
 if(a.cs==='stack'){if(!a.t){a.t=clock+700;ch.dir=-1;return;}if(clock<a.t)return;a.t=0;a.hold=null;
  if(WOOD.halves>=20)say(ch,'That\'s a LOT of firewood!',2600);else{WOOD.halves=Math.min(20,WOOD.halves+2);if(Math.random()<.3)say(ch,['Stacked! 🪵','Neat and tidy','Ready for the stew 🔥'][(Math.random()*3)|0],2000);}
  fx.push({k:'sparkle',x:176,y:204,t0:clock,d:500});a.cs='ret';a.goals=[CHOPPTS.get,{x:S0.x,y:S0.y}];return;}
 if(a.cs==='ret'){a.cs='get';a.goals=[CHOPPTS.get];}}

// ---- bulletin board in the plaza: daily headline + Bot of the Week ----
const BOARD={x:193,y:136,w:16,h:18};OBST.push({x:193,y:142,w:16,h:11});
const HEADLINES=['Duck re-elected Pond Mayor for the 9th year in a row','Local crow denies stealing hat; hat unavailable for comment','Windmill remains undefeated against mini golfers',
 'Lemonade declared "extra lemony" by puckered taste testers','Scarecrow asks for a day off; request "still being considered"','Hammock shortage leaves everyone "very relaxed about it"',
 'Fountain wishes up 12% this week; fountain "a little tired"','Giant carrot spotted in garden; size of carrot disputed','Cat naps for 14 hours, calls it "a light day"',
 'Dog fetches stick, refuses to give stick back','Golf ball found in pond; fish say "finders keepers"','Woodpile reaches new heights, axe asks for a raise',
 'Market sells out of pies by noon, again, somehow','Weather station predicts weather, is correct','Breaking: nothing happened today and it was lovely',
 'Village votes 98 to 2 in favor of more snacks','News bench sets a new record for sitting','Frog claims to be royalty; offers no proof',
 'Newsstand sells out of newspapers about newspapers','Picnic table hosts surprise sandwich summit','Study partner reads 400 pages, asks for more pages',
 'Coach runs 50 laps; track reported "a little dizzy"','Mystery stew ingredient revealed: more stew','Bot tries to relax, gets very bored in 4 minutes',
 'Flowers bloom early; gardener takes all the credit','Antenna picks up strange signal; it was the toaster','Puddle stomping contest ends in a tie (and wet socks)',
 'Local ducks start a band called "The Quacktet"','Survey: the fountain is "the shiniest thing ever"','Mini golf windmill to be renamed "The Destroyer"',
 'Market adds exciting new item: slightly bigger bread','Cat and dog sign peace treaty; treaty already chewed','Fireflies vote to keep the night shift',
 'Village record: 3 bots in one hammock (briefly)','Leaf pile jumped in 47 times before lunch','Bobber watcher sees bobber; bobber sees bobber watcher',
 'Survey says 10 out of 10 bots prefer naps','Lost: one sock. Found: a different sock','Sandwich declared "perfectly fine" by expert panel',
 'Snail wins race against nobody, still very proud','Local bot says "beep"; neighbors agree'];
const HEADLINE=HEADLINES[((DAYN*31+7)%HEADLINES.length+HEADLINES.length)%HEADLINES.length];
// the original 8-bot rotation decides every week up to round 5 (week 2966), so adding Peter never changes a past or current winner; later weeks rotate through everyone
const BOTW_OLD=['Coach','Mark','Clima','Gladdus','Friday','Dos','Luke','ResI'],BOTW_R5=2966,BOTW_ORDER=[...BOTW_OLD,'Peter'].filter(k=>HOUSES[k]);
function botwFor(w){const m=(a,n)=>((a%n)+n)%n;if(w<=BOTW_R5)return BOTW_OLD[m(w,BOTW_OLD.length)];const s0=BOTW_ORDER.indexOf(BOTW_OLD[m(BOTW_R5,BOTW_OLD.length)]);return BOTW_ORDER[m(s0+w-BOTW_R5,BOTW_ORDER.length)];}
const BOTW=botwFor(WEEKN);
const BOTW_WHYS=['for catching (and releasing) the most fish','for world-class hammock technique','for never once losing to the windmill (allegedly)','for the tidiest woodpile in history',
 'for the friendliest wave in the village','for 1,000 cheerful hellos','for heroic snack sharing','for always holding the door','for reading every single headline',
 'for the happiest happy dance','for a record-breaking pie purchase','for keeping the fountain extra shiny'];
const BOTW_WHY=BOTW_WHYS[((WEEKN*7)%BOTW_WHYS.length+BOTW_WHYS.length)%BOTW_WHYS.length];
const botwName=()=>{const o=bots.find(q=>q.key===BOTW);return o?o.name:BOTW;};
function trophyPos(){const h=HOUSES[BOTW];return {x:Math.round(h.x+h.w/2+9),y:h.y+h.h-1};}
function drawBoard(c){const x=BOARD.x,y=BOARD.y;px(c,x+1,y+18,15,1,'rgba(0,0,0,.2)');px(c,x+2,y+11,1,8,'#5a3a20');px(c,x+13,y+11,1,8,'#5a3a20');
 px(c,x-1,y,18,2,'#8a5a30');px(c,x-1,y,18,1,'#b07a44');px(c,x,y+2,16,11,'#6b4526');px(c,x+1,y+3,14,9,'#c8965a');
 for(let i=0;i<9;i++)px(c,x+1+((i*5)%14),y+3+((i*3)%9),1,1,'#b08048');
 px(c,x+2,y+4,5,6,'#f4eee0');px(c,x+3,y+5,3,1,'#3a2a1a');px(c,x+3,y+7,3,1,'#9a9a9a');px(c,x+3,y+8,2,1,'#9a9a9a');
 px(c,x+8,y+4,4,4,'#fff0a0');px(c,x+9,y+5,2,2,'#e8b020');px(c,x+12,y+6,2,5,'#ffc0d0');px(c,x+8,y+9,3,2,'#c0e8ff');
 px(c,x+4,y+4,1,1,'#e84040');px(c,x+9,y+4,1,1,'#3a72c8');px(c,x+12,y+6,1,1,'#40a040');}
Object.assign(ACT_LINES,{board:['📌 What\'s new today?','Ha! 😂','Hmm, interesting…','No way! 😮','Good headline 📰']});
SPOTS.board=[{x:187,y:155,dir:1},{x:216,y:155,dir:-1}];
Object.assign(ACT_DESC,{board:'Reading the bulletin board'});Object.assign(ACT_GO,{board:'the bulletin board'});
function tickBoard(ch,a){if(!a.b){a.b=1;a.until=Math.min(a.until,clock+rint(16000,26000));say(ch,'📌 Ooh, village news!',2400);a.next=clock+4500;}
 if(clock>a.next){a.next=clock+rint(6000,9000);const L=[...ACT_LINES.board,ch.key===BOTW?'🏆 Bot of the Week? Me?! 😊':'🏆 Go, '+botwName()+'!','📰 "'+HEADLINE.split(/[;:,]/)[0]+'"'];say(ch,L[(Math.random()*L.length)|0],2800);}}

// ---- seasonal + holiday background decorations ----
const LEAFPILES=[[156,180],[150,113],[232,181],[70,104]];
function decoDoor(c,h){const cx=Math.round(h.x+h.w/2),by=h.y+h.h,L=h.w<30?cx+20:cx-6,wallY=h.y+Math.floor(h.h*.5);
 const pumpkin=(x,y,jack)=>{px(c,x,y+1,6,4,'#e07a20');px(c,x+1,y,4,6,'#e07a20');px(c,x+1,y+1,1,4,'#f09a3a');px(c,x+3,y,1,6,'#c86010');px(c,x+2,y-1,2,1,'#4a7a32');
  if(jack){px(c,x+1,y+2,1,1,'#3a1a08');px(c,x+4,y+2,1,1,'#3a1a08');px(c,x+1,y+4,4,1,'#3a1a08');}};
 if(HOL==='halloween'){pumpkin(L-7,by-6,true);pumpkin(L-13,by-5,false);}
 else if(HOL==='harvest'){px(c,L-14,by-4,9,4,'#e8c050');px(c,L-14,by-4,9,1,'#f6dc80');px(c,L-14,by-2,9,1,'#c89a30');px(c,L-14,by-1,9,1,'#a87a20');pumpkin(L-12,by-10,false);
  px(c,L-3,by-11,1,11,'#c8a040');px(c,L-4,by-9,1,9,'#d8b050');px(c,L-2,by-8,1,8,'#b89030');px(c,L-4,by-6,3,1,'#c83a30');}
 else if(SEASON==='fall')pumpkin(L-7,by-6,false);
 if(HOL==='winterlights'||HOL==='newyear'&&DT.m===12){const wx=cx-3,wy=by-8;px(c,wx+1,wy,4,1,'#2a7a3a');px(c,wx,wy+1,1,3,'#2a7a3a');px(c,wx+5,wy+1,1,3,'#2a7a3a');px(c,wx+1,wy+4,4,1,'#2a7a3a');px(c,wx+2,wy+1,1,1,'#e84040');px(c,wx+2,wy+5,2,1,'#e84040');}
 if(HOL==='valentine'){const x=cx-2,y=by-7;px(c,x,y,2,1,'#ff5a7a');px(c,x+3,y,2,1,'#ff5a7a');px(c,x,y+1,5,1,'#ff5a7a');px(c,x+1,y+2,3,1,'#ff5a7a');px(c,x+2,y+3,1,1,'#ff5a7a');}
 if(HOL==='stpat'){const x=cx-1,y=by-7;px(c,x,y,2,2,'#3aa040');px(c,x-2,y+1,2,2,'#3aa040');px(c,x+2,y+1,2,2,'#3aa040');px(c,x+1,y+3,1,3,'#2a7a30');}
 if(HOL==='july4'||HOL==='newyear'){const C=HOL==='july4'?['#e84040','#ffffff','#3a72c8']:['#ffd34a','#c87af0','#5cb0ec','#ff5a7a'];for(let i=h.x+3,k=0;i<h.x+h.w-4;i+=3,k++){px(c,i,wallY+1,3,1,C[k%C.length]);px(c,i+1,wallY+2,1,1,C[k%C.length]);}}}
function drawSeasonBG(c){const cw=c.canvas.width,chh=c.canvas.height;
 if(SEASON==='winter'||SEASON==='fall'){const id=c.getImageData(0,0,cw,chh),d=id.data,G=new Set([P.g1,P.g2,P.g3,P.g4].map(h=>parseInt(h.slice(1),16))),LF=[[214,110,40],[232,150,50],[190,70,40],[240,190,70]];
  for(let y=0;y<chh;y++)for(let x=0;x<cw;x++){const i=(y*cw+x)*4,v=(d[i]<<16)|(d[i+1]<<8)|d[i+2];if(!G.has(v))continue;const r=hash2(x,y);
   if(SEASON==='winter'){if(r<.3+hash2(x>>2,y>>2)*.35){const w=r<.12?255:236;d[i]=w;d[i+1]=w;d[i+2]=255;}}else if(r<.035){const L=LF[(r*1000|0)%4];d[i]=L[0];d[i+1]=L[1];d[i+2]=L[2];}}
  c.putImageData(id,0,0);}
 if(SEASON==='winter')for(const k in HOUSES){const h=HOUSES[k],roofH=Math.floor(h.h*.5);for(let r=0;r<3;r++){const ins=Math.max(0,Math.floor((roofH-r)*.35)-1);px(c,h.x+ins+1,h.y+r,h.w-2*ins-2,1,r<2?'#f6faff':'#dce8f4');}
  for(let i=h.x+3;i<h.x+h.w-3;i+=5)px(c,i,h.y+3,1,1+(i%3),'#e8f2ff');}
 if(SEASON==='fall'){const C=['#d0662a','#f09a3a','#b8382a','#dcb02c','#a84a1c'];for(const [x,y] of LEAFPILES){px(c,x-6,y+2,13,1,'rgba(0,0,0,.18)');
  for(let dy=-3;dy<=1;dy++)for(let dx=-6;dx<=6;dx++){if((dx/6.5)**2+((dy+1)/2.6)**2>1)continue;px(c,x+dx,y+dy,1,1,C[(hash2(x+dx,y+dy)*5)|0]);}}}
 for(const k in HOUSES)decoDoor(c,HOUSES[k]);
 if(SNOWMAN){const x=294,y=60;px(c,x-5,y,11,2,'rgba(0,0,0,.18)');const ball=(cy,r)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+1)px(c,x+dx,cy+dy,1,1,dx+dy>r*.6?'#c8d8ec':'#f8fbff');};
  ball(y-4,5);ball(y-12,4);ball(y-18,3);px(c,x-1,y-19,1,1,P.out);px(c,x+1,y-19,1,1,P.out);px(c,x+1,y-18,3,1,'#f08a2a');px(c,x-3,y-15,7,2,'#e84040');px(c,x+2,y-14,2,3,'#e84040');
  px(c,x,y-12,1,1,P.out);px(c,x,y-10,1,1,P.out);line(c,x-4,y-12,x-8,y-15,'#6b4526');line(c,x+4,y-12,x+8,y-15,'#6b4526');px(c,x-3,y-22,7,1,P.out);px(c,x-2,y-25,5,3,'#2a2a30');}
 drawBoard(c);}
if(SNOWMAN)OBST.push({x:288,y:42,w:13,h:18});
{const _bb=buildBG;buildBG=function(cfg){_bb(cfg);drawSeasonBG(b);};}

// ---- live ground layer: puddles, bottle, trophy, lights, sunbeams ----
const PUDS=[[60,88],[140,90],[226,86],[312,92],[30,168],[118,170],[214,166],[290,172],[350,168],[222,139],[172,122],[150,84]].filter(([x,y])=>tileAt(Math.floor(x/T),Math.floor(y/T))===1);
const R4={scare:-1e9,trophy:-1e9,bottle:null,bottleNext:DEMO?6000:rint(60000,150000),stick:null,lastPet:null,rip:0,fwNext:0,party:-1e9};
const FW=[],FWCOL=['#ff5a7a','#ffe040','#5cb0ec','#7fcc62','#c87af0','#ffffff','#ff9a3a'];
function bottlePos(){const B=R4.bottle;if(!B)return null;const p=(clock-B.t0)/B.d;if(p>=1){R4.bottle=null;R4.bottleNext=clock+(DEMO?20000:rint(120000,240000));return null;}return {x:296+p*64,y:238+Math.sin(p*9)*1.5,p};}
function drawGround4(c,t){
 if(WX.wet>.03)for(const [x,y] of PUDS){const s=WX.wet*(.6+hash2(x,y)*.6),rx=Math.round(2+5*s),ry=Math.max(1,Math.round(1+1.6*s));
  for(let dy=-ry;dy<=ry;dy++){const w=Math.round(rx*Math.sqrt(1-(dy/(ry+.5))**2));px(c,x-w,y+dy,w*2+1,1,'rgba(80,130,190,.55)');}
  px(c,x-rx+2,y-ry+1,Math.max(1,rx-1),1,'rgba(220,240,255,.6)');if(raining()&&Math.floor(t/300+x)%5===0)px(c,x+((t/97+x)%(rx*2))-rx,y,1,1,'#e8f6ff');}
 const tp=trophyPos(),tb=Math.floor(t/2400)%3===0&&(t%2400)<300?1:0;px(c,tp.x-3,tp.y,7,1,'rgba(0,0,0,.25)');px(c,tp.x-2,tp.y-1,5,1,'#8a6420');px(c,tp.x-1,tp.y-2,3,1,'#c8962a');px(c,tp.x,tp.y-4,1,2,'#c8962a');
 px(c,tp.x-2,tp.y-7,5,3,'#ffd34a');px(c,tp.x-1,tp.y-5,3,1,'#e8b020');px(c,tp.x-3,tp.y-7,1,2,'#e8b020');px(c,tp.x+3,tp.y-7,1,2,'#e8b020');px(c,tp.x-1,tp.y-7,1,1,'#fff6c0');if(tb){px(c,tp.x+3,tp.y-10,1,3,'#fffbe0');px(c,tp.x+2,tp.y-9,3,1,'#fffbe0');}
 if(!R4.bottle&&clock>R4.bottleNext)R4.bottle={t0:clock,d:35000};const bp=bottlePos();
 if(bp){const x=Math.round(bp.x),y=Math.round(bp.y);px(c,x-3,y+1,8,1,P.w3);px(c,x-3,y-1,6,3,'#4a8a6a');px(c,x+3,y,2,1,'#4a8a6a');px(c,x+5,y,1,1,'#a87a40');px(c,x-2,y,3,1,'#f4eee0');px(c,x-2,y-1,4,1,'#8ad0b0');
  if(Math.floor(t/600)%3===0)px(c,x-1,y-3,1,1,'#ffffff');}
 if(R4.stick){const S2=R4.stick,p=Math.min(1,(clock-S2.t0)/S2.d),x=S2.x0+(S2.x1-S2.x0)*p,y=S2.y0+(S2.y1-S2.y0)*p-Math.sin(p*Math.PI)*14;if(p<1){const r=Math.floor(p*8)%2;if(r)px(c,x-1,y-2,2,5,'#7a4a24');else px(c,x-3,y,6,1,'#7a4a24');}else px(c,x-3,y-1,6,1,'#7a4a24');}
 for(const p of PETS)if(p.mode==='nap'&&!raining()){const h=etHour();if(h>=7&&h<18){c.globalAlpha=.35;px(c,p.x-6,p.y-5,12,1,'#fff0a0');px(c,p.x-8,p.y-4,16,5,'#fff0a0');px(c,p.x-6,p.y+1,12,1,'#fff0a0');c.globalAlpha=1;}}
 if(lightsOn()){const C=['#ff4a4a','#ffd34a','#4ac8ff','#7fea6a','#ff8ad8'];for(const k in HOUSES){const h=HOUSES[k],wy=h.y+Math.floor(h.h*.5)+1;let n=0;for(let i=h.x+2;i<h.x+h.w-2;i+=3,n++){const on=(Math.floor(t/600)+n)%3!==0;px(c,i,wy,1,1,on?C[n%5]:shade(C[n%5],-90));}}}
 if(clock-R4.scare<2600){const p=(clock-R4.scare)/2600,lift=Math.round(Math.sin(p*Math.PI)*10),sx=187,sy=56;px(c,sx-4,sy-5,9,2,'#f5e050');px(c,sx-3,sy-6,1,1,'#f5e050');px(c,sx+2,sy-6,1,1,'#f5e050');
  px(c,sx-4,sy-5-lift,9,2,'#c89a30');px(c,sx-2,sy-7-lift,5,2,'#c89a30');}}

// ---- sky layer (after characters): clouds, wind, rain, snow, leaves ----
function drawSky4(c,t){const wind=Math.min(30,WX.wind||0),sl=1+wind/12;
 if(WX.cloud>.2){const n=Math.round(2+WX.cloud*3);for(let i=0;i<n;i++){const x=((i*131+t/1000*(3+wind*.5))%(W+80))-40,y=40+(i*67)%200;glow(c,x,y,26+(i%3)*8,`rgba(20,30,60,${(.06+WX.cloud*.08).toFixed(3)})`);}
  for(let i=0;i<n;i++){const x=((i*97+40+t/1000*(4+wind*.6))%(W+60))-30,y=8+(i*11)%14;c.globalAlpha=.55+WX.cloud*.35;for(const [dx,dy,r] of [[0,0,6],[7,-2,5],[13,1,5],[-6,2,4]])for(let yy=-r;yy<=r;yy++){const w=Math.round(Math.sqrt(r*r-yy*yy)*1.4);px(c,x+dx-w,y+dy+yy,w*2,1,raining()?'#c8ccd4':'#ffffff');}c.globalAlpha=1;}}
 if(wind>10)for(let i=0;i<4;i++){const x=(i*113+t/6*(1+wind/20))%(W+40)-20,y=50+(i*59)%190;c.globalAlpha=.35;px(c,x,y,8+(i%3)*3,1,'#ffffff');c.globalAlpha=1;}
 if(raining()){const n=Math.round(40+WX.rain*70);for(let i=0;i<n;i++){const sp=.3+(i%5)*.04,x=(i*37.7+hash2(i,3)*W+t*sp*.25*sl)%W,y=(i*53+hash2(i,7)*H+t*sp)%H;px(c,x,y,1,3,'rgba(200,220,255,.5)');px(c,x+sl*.6,y+3,1,1,'rgba(200,220,255,.35)');}
  c.fillStyle=`rgba(40,60,90,${(.12+WX.rain*.08).toFixed(3)})`;c.fillRect(0,0,W,H);
  if(clock>R4.rip){R4.rip=clock+200/WX.rain;const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*.85;fx.push({k:'ripple',x:pond.cx+Math.cos(a)*pond.rx*r,y:pond.cy+Math.sin(a)*pond.ry*r,t0:clock,d:900});}}
 const snowN=WX.snow?Math.round(40+WX.snow*50):SEASON==='winter'?24:0;for(let i=0;i<snowN;i++){const sp=.012+(i%4)*.004,y=(i*53+hash2(i,11)*H+t*sp)%H,x=(i*71+hash2(i,5)*W+Math.sin(t/900+i)*6+t*sp*.4*sl)%W;px(c,x,y,i%5===0?2:1,i%5===0?2:1,'#ffffff');}
 if(SEASON==='fall'&&!raining())for(let i=0;i<9;i++){const sp=.008+(i%3)*.003,y=(i*41+hash2(i,2)*H+t*sp)%H,x=(i*89+hash2(i,9)*W+Math.sin(t/700+i*2)*9+t*sp*.5*sl)%W,C=['#d0662a','#f09a3a','#b8382a','#dcb02c'];px(c,x,y,2,1,C[i%4]);if(Math.floor(t/400+i)%2)px(c,x+1,y+1,1,1,C[(i+1)%4]);}
 if(SEASON==='spring'&&!raining())for(let i=0;i<6;i++){const sp=.01,y=(i*61+t*sp)%H,x=(i*97+Math.sin(t/800+i)*8+t*sp*.6)%W;px(c,x,y,1,1,'#ffc0d8');}}

// ---- night layer: warm fireflies, holiday lights, jack-o-lanterns, fireworks ----
function drawNight4(c,t,h){const night=h>=19||h<6;
 if(night){c.globalCompositeOperation='lighter';
  if(lightsOn())for(const k in HOUSES){const hh=HOUSES[k];glow(c,hh.x+hh.w/2,hh.y+Math.floor(hh.h*.5)+1,hh.w*.6,'rgba(255,190,120,.18)');}
  if(HOL==='halloween')for(const k in HOUSES){const hh=HOUSES[k];glow(c,Math.round(hh.x+hh.w/2)-10,hh.y+hh.h-3,7,`rgba(255,150,40,${(.45+Math.sin(t/180+hh.x)*.12).toFixed(2)})`);}
  if(fliesOK()&&WX.temp!=null&&WX.temp>=65)for(let i=0;i<16;i++){const x=(i*61+Math.sin(t/1700+i*1.7)*16+W)%W,y=50+(i*43)%210+Math.cos(t/1300+i)*7,on=(Math.sin(t/500+i*2.3)+1)/2;if(on<.25)continue;glow(c,x,y,4,`rgba(220,255,120,${(on*.55).toFixed(2)})`);px(c,x,y,1,1,'#f8ffb0');}
  c.globalCompositeOperation='source-over';
  if(HOL==='halloween')for(let i=0;i<3;i++){const x=(i*140+t/40)%(W+40)-20,y=30+i*14+Math.sin(t/300+i)*5,w=Math.floor(t/120+i)%2;px(c,x-1,y,3,2,'#1a1020');px(c,x-4,y-w,3,1,'#1a1020');px(c,x+2,y-w,3,1,'#1a1020');}
  if(FWDATE&&(h>=20||h<1)&&clock>R4.fwNext){R4.fwNext=clock+rint(500,1200);FW.push({x:40+Math.random()*320,y:20+Math.random()*60,t0:clock,d:1700,col:FWCOL[(Math.random()*FWCOL.length)|0]});}}
 if(RM)FW.length=0;for(let i=FW.length-1;i>=0;i--){const f=FW[i],p=(clock-f.t0)/f.d;if(p<0)continue;if(p>=1){FW.splice(i,1);continue;}
  if(p<.3){const q=p/.3,y=H*.7+(f.y-H*.7)*q;px(c,f.x,y,1,2,'#fff0c0');px(c,f.x,y+2,1,1,'rgba(255,200,120,.5)');}
  else{if(!f.pop){f.pop=1;snd('pop');}const q=(p-.3)/.7,r=4+q*24;c.globalAlpha=Math.max(0,1-q*q);if(q<.35){c.globalCompositeOperation='lighter';glow(c,f.x,f.y,10+q*30,'rgba(255,230,160,.35)');c.globalCompositeOperation='source-over';}for(let k=0;k<24;k++){const a=k/24*Math.PI*2,rr=k%2?r:r*.7;px(c,Math.round(f.x+Math.cos(a)*rr),Math.round(f.y+Math.sin(a)*rr+q*q*10),2,2,k%3?f.col:'#ffffff');}c.globalAlpha=1;}}}

// ---- pets: Mochi the cat and Waffles the dog ----
const PETQ=DEMO?QS.get('pet'):null;
const PETS=[{pet:'cat',name:'Mochi',x:214,y:158,dir:-1,sp:12,mode:'idle',until:2500,phase:.3},{pet:'dog',name:'Waffles',x:120,y:178,dir:1,sp:15,mode:'idle',until:4000,phase:.7}];
const PNAP={cat:[[262,250],[214,158],[94,100],[230,104]],dog:[[316,156],[62,180],[138,182],[190,96]]};
const RUNTO=[[240,178],[150,178],[300,176],[222,272],[110,100]];
let CHASE=null;
function petInit(){for(const k in PNAP)PNAP[k]=PNAP[k].filter(([x,y])=>walkable(x,y)).map(([x,y])=>({x,y}));
 for(const x of [382,378,386,374])for(const y of [228,224,232]){if(walkable(x,y)&&findPath({x:300,y:176},{x,y})){CHASE={x,y};break;}}if(CHASE)return;CHASE={x:300,y:176};}
function petGo(p,to,goal,sp){const path=findPath(p,to);if(!path||!path.length)return false;path[path.length-1]={x:to.x,y:to.y};p.path=path;p.goal=goal;p.spd=sp||p.sp;p.mode='walk';return true;}
function petNext(p){const cat=p.pet==='cat',other=PETS.find(o=>o!==p);p.mode='idle';p.target=null;
 let k=null;if(PETQ&&!p.q&&(PETQ!=='fetch')){p.q=1;k=PETQ;}
 const fisher=bots.find(b=>!b.inside&&b.act&&b.act.type==='fish'&&b.act.phase==='do'&&other.target!==b);
 if(k==='beg'&&!fisher){p.q=0;p.until=clock+1500;return;}
 if(!k){const r=Math.random();if(fisher&&r<(cat?.3:.18))k='beg';else if(r<.48&&clock>(p.chaseCool||0)&&other.mode!=='chase'&&other.goal!=='chase')k='chase';else if(r<.72)k='nap';else k='wander';}
 if(k==='chase'){if(petGo(p,CHASE,'chase',p.sp*1.6))return;k='wander';}
 if(k==='beg'){const s=fisher.act.spot,c0=s.x===324?[[-14,-10],[14,-10],[-1,9]]:[[-9,-1],[-7,4],[7,5],[-10,2],[0,6],[10,2],[9,-1]];for(const [ox,oy] of c0){const to={x:s.x+ox,y:s.y+oy};if(walkable(to.x,to.y)&&petGo(p,to,'beg',p.sp*1.3)){p.target=fisher;return;}}if(PETQ==='beg')p.q=0;k='wander';}
 if(k==='nap'&&!raining()){const L=PNAP[p.pet].filter(s=>Math.hypot(s.x-other.x,s.y-other.y)>14);const s=L[(Math.random()*L.length)|0];if(s&&petGo(p,s,'nap'))return;}
 for(let i=0;i<10;i++){const to={x:Math.round(Math.max(24,Math.min(376,p.x+rint(-80,80)))),y:Math.round(Math.max(30,Math.min(276,p.y+rint(-50,50))))};if(walkable(to.x,to.y)&&petGo(p,to,'wander'))return;}
 p.until=clock+3000;}
function petArrive(p){const g=p.goal,cat=p.pet==='cat';p.goal=null;p.moving=false;
 if(g==='chase'){p.mode='chase';p.until=clock+rint(7000,10000);p.chaseCool=clock+(DEMO?15000:rint(90000,180000));p.quip={s:cat?'😼 Ducks…':'🐶 DUCKS!!',until:clock+2000};DUCKX.boost=p.until;snd(cat?'meow':'woof');p.nextQ=clock+2200;return;}
 if(g==='beg'){if(!p.target){petNext(p);return;}p.mode='beg';p.until=clock+rint(30000,45000);p.dir=p.target.x>p.x?1:-1;p.nextQ=clock+2000;p.seen=p.target.act&&p.target.act.itemUntil;return;}
 if(g==='nap'){p.mode='nap';p.until=clock+rint(20000,40000);return;}
 if(g==='run'){p.mode='eat';p.until=clock+4500;p.quip={s:cat?'😼 Nom nom nom':'🐶 *chomp chomp*',until:clock+2600};return;}
 if(g==='fetch'){p.carry='stick';R4.stick=null;p.quip={s:'🐶 Got it!!',until:clock+1500};if(!petGo(p,p.back,'fetchback',p.sp*2.2)){p.carry=null;p.fetching=false;p.mode='idle';p.until=clock+2500;}return;}
 if(g==='fetchback'){p.carry=null;p.fetching=false;p.quip={s:'🐶 Again? AGAIN?!',until:clock+2600};p.react={t0:clock,d:1500};p.mode='idle';p.until=clock+3000;return;}
 p.mode='idle';p.until=clock+rint(2500,7000);}
function petSteal(p,b){const cat=p.pet==='cat';b.act.item=null;say(b,cat?'HEY! My fish! 😤':'Hey! Come back with that! 😂',2800);b.react={k:'jump',t0:clock,d:1200};
 p.carry='fish';p.target=null;p.quip={s:cat?'😼 Mine now!':'🐶 Thank youuu!',until:clock+2200};snd(cat?'meow':'woof');
 const far=RUNTO.map(([x,y])=>({x,y})).filter(q=>walkable(q.x,q.y)).sort((q,r)=>Math.hypot(r.x-b.x,r.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y));for(const q of far)if(petGo(p,q,'run',p.sp*2.4))return;p.mode='eat';p.until=clock+4000;}
function petTick(p,dt){const cat=p.pet==='cat',k=(DEMO?2:1)*dt/1000;
 if(p.mode==='splash'){catSplashTick(p);return;}
 if(p.path&&p.path.length){const g=p.path[0],dx=g.x-p.x,dy=g.y-p.y,d=Math.hypot(dx,dy),sp=p.spd*k;p.moving=true;if(Math.abs(dx)>.3)p.dir=dx<0?-1:1;
  if(d<=sp){p.x=g.x;p.y=g.y;p.path.shift();if(!p.path.length){p.path=null;petArrive(p);}}else{p.x+=dx/d*sp;p.y+=dy/d*sp;}return;}
 p.moving=false;
 if(p.mode==='chase'){const ty=Math.max(CHASE.y-8,Math.min(CHASE.y+8,DUCK.y+1)),dy=ty-p.y,sp=30*k;if(Math.abs(dy)>1&&walkable(p.x,p.y+Math.sign(dy)*2)){p.y+=Math.sign(dy)*Math.min(sp,Math.abs(dy));p.moving=true;}p.dir=DUCK.x<p.x?-1:1;
  if(clock>p.nextQ){p.nextQ=clock+rint(1800,2600);const L=cat?['😼 Hsssss…','Here, ducky ducky…','*wiggles butt*']:['Woof! Woof!','🐶 Ducks! Ducks!','Bark bark! 🦆'];p.quip={s:L[(Math.random()*3)|0],until:clock+1500};snd(cat?'meow':'woof');snd('quack',350);fx.push({k:'ripple',x:DUCK.x,y:DUCK.y+2,t0:clock,d:900});}}
 if(p.mode==='beg'){const b=p.target;if(!b||!b.act||b.act.type!=='fish'||b.act.phase!=='do'){petNext(p);return;}p.dir=b.x>p.x?1:-1;
  if(b.act.item==='fish'&&p.seen!==b.act.itemUntil){p.seen=b.act.itemUntil;if(Math.random()<(PETQ==='beg'?1:.5)){petSteal(p,b);return;}}
  if(clock>p.nextQ){p.nextQ=clock+rint(7000,11000);const L=cat?['😺 *stares at bobber*','Mrrrow? 🐟','Is that for me?']:['🐶 *puppy eyes*','Fish? For me? 🥺','*tail wag wag wag*'];p.quip={s:L[(Math.random()*3)|0],until:clock+2200};}}
 if(clock>p.until&&!p.fetching)petNext(p);}
function petsUpdate(dt){if(!CHASE)petInit();DUCKX.off+=clock<DUCKX.boost?dt/9000*2.2:0;
 if(raining())WX.wet=Math.min(1,WX.wet+dt/60000);else WX.wet=Math.max(0,WX.wet-dt/240000);
 for(const p of PETS){if(p.quip&&clock>p.quip.until)p.quip=null;petTick(p,dt);if(p.carry==='fish'&&p.mode==='idle')p.carry=null;if(p.mode!=='eat'&&p.carry==='fish'&&!p.path)p.carry=null;}}
const DUCKX={off:0,boost:0};
function catSplash(p){p.mode='splash';p.path=null;p.t0=clock;p.sx=p.x;p.sy=p.y;p.quip={s:'😼 !!!',until:clock+900};DUCKX.boost=0;}
function catSplashTick(p){const e=clock-p.t0,wx=p.sx-10;
 if(e<600){const q=e/600;p.x=p.sx+(wx-p.sx)*q;p.y=p.sy-Math.sin(q*Math.PI)*7;p.inWater=false;return;}
 if(!p.inWater&&e<2400){p.inWater=true;p.x=wx;p.y=p.sy+2;fx.push({k:'bigsplash',x:wx,y:p.sy+1,t0:clock,d:900});ftext('SPLASH!',wx,p.sy-14,1600);setTimeout(()=>ftext('🦆 Quack quack! 😂',DUCK.x,DUCK.y-12,1800),700);snd('quack',700);snd('meow',300);foundEgg('catsplash',wx,p.sy-6);}
 if(e<2400){p.y=p.sy+2+Math.round(Math.sin(e/160));return;}
 if(e<3000){const q=(e-2400)/600;p.inWater=false;p.x=wx+(p.sx-wx)*q;p.y=p.sy;return;}
 p.x=p.sx;p.y=p.sy;p.mode='idle';p.until=clock+5000;p.wet=clock+15000;p.quip={s:'😾 …I meant to do that.',until:clock+3200};}
function petDuet(){const [c0,d0]=PETS;c0.quip={s:'🎵 Meeeooow~',until:clock+3200};d0.quip={s:'🎵 Awoooo~',until:clock+3200};for(const p of PETS){p.react={t0:clock,d:1500};for(let i=0;i<4;i++)fx.push({k:'note',x:p.x+(i%2?3:-3),y:p.y-12,t0:clock+i*350,d:1400});}
 snd('duet');ftext('🎶 Meow-woof duet! 🎶',(c0.x+d0.x)/2,Math.min(c0.y,d0.y)-24,3000);foundEgg('duet',(c0.x+d0.x)/2,Math.min(c0.y,d0.y)-10);}
function petFetch(p){p.fetching=true;p.back={x:p.x,y:p.y};let to=null;for(let i=0;i<14&&!to;i++){const a=Math.random()*Math.PI*2,r=rint(30,55),q={x:Math.round(p.x+Math.cos(a)*r),y:Math.round(p.y+Math.sin(a)*r*.7)};if(q.x>20&&q.x<380&&q.y>30&&q.y<280&&walkable(q.x,q.y)&&findPath(p,q))to=q;}
 if(!to){p.fetching=false;return false;}R4.stick={x0:p.x,y0:p.y-8,x1:to.x,y1:to.y,t0:clock,d:700};p.quip={s:'🐶 STICK?! STICK!!',until:clock+1800};p.react={t0:clock,d:600};snd('woof');ftext('Fetch! 🦴',p.x,p.y-18,1600);
 setTimeout(()=>{if(!petGo(p,to,'fetch',p.sp*2.4)){p.fetching=false;R4.stick=null;}},550);foundEgg('fetch',p.x,p.y-8);return true;}
function petTap(mx,my,hs){let best=null,bd=6.5*hs;for(const p of PETS){const d=Math.hypot(mx-p.x,my-(p.y-(p.inWater?1:4)));if(d<bd){bd=d;best=p;}}if(!best)return false;
 const p=best,cat=p.pet==='cat';if(p.mode==='splash')return true;
 if(SND.on&&R4.lastPet&&R4.lastPet.p!==p&&clock-R4.lastPet.t<2500){R4.lastPet=null;petDuet();return true;}R4.lastPet={p,t:clock};
 if(cat&&p.mode==='chase'){catSplash(p);return true;}
 if(!cat&&!p.fetching){p.taps=(p.taps||[]).filter(q=>clock-q<4000);p.taps.push(clock);if(p.taps.length>=3){p.taps=[];if(petFetch(p))return true;}}
 const L=p.mode==='nap'?(cat?['…five more minutes 😾','*purrs in sleep*']:['*snore* …woof?','*sleepy tail thump*']):cat?['Meow! 😺','Mrrp?','Purrrr… 💛','*slow blink*','😺 Pet me more']:['Woof! 🐶','*tail wags*','Hi hi hi hi!','Ball? BALL?! 🎾','🐶 Good boy? Me?'];
 p.quip={s:p.name+': '+L[(Math.random()*L.length)|0],until:clock+2400};p.react={t0:clock,d:900};fx.push({k:'heart',x:p.x,y:p.y-10,t0:clock,d:1200});snd(cat?'meow':'woof');return true;}
function drawPet(c,p,t){let x=Math.round(p.x),y=Math.round(p.y);const f=p.dir,cat=p.pet==='cat';
 const R=p.react&&clock-p.react.t0<p.react.d?p.react:null;if(R&&p.mode!=='nap')y-=Math.round(Math.abs(Math.sin((clock-R.t0)/R.d*Math.PI*2))*3);
 if(clock<DANCE.until&&!RM&&p.mode!=='nap')y-=Math.round(Math.abs(Math.sin(t/140+p.phase*3))*2);
 const q=(dx,dy,w,h,col)=>px(c,f>0?x+dx:x-dx-w+1,y+dy,w,h,col),wet=clock<(p.wet||0);
 if(p.inWater){q(-3,-4,6,3,'#e8963a');q(-3,-5,1,1,'#e8963a');q(2,-5,1,1,'#e8963a');q(1,-3,1,1,P.out);px(c,x-6,y-1,13,1,'rgba(230,248,255,.8)');return;}
 if(!(p.mode==='chase'&&false))px(c,x-5,y,11,1,'rgba(0,0,0,.22)');
 const st=p.moving?Math.floor(t/110)%2:0;
 if(cat){const C=wet?'#c07a40':'#e8963a',D='#b8682a',Wt='#fff2dc';
  if(p.mode==='nap'){q(-4,-4,8,4,C);q(-3,-5,6,1,C);q(2,-6,4,3,C);q(2,-7,1,1,C);q(5,-7,1,1,C);q(3,-5,2,1,D);q(-5,-2,9,1,D);q(-2,-4,1,1,D);q(0,-4,1,1,D);q(-6,-2,2,1,C);
   const z=Math.floor(t/700)%3;px(c,x+2,y-10-z,2,1,'#ffffff');px(c,x+3,y-9-z,1,1,'#ffffff');px(c,x+2,y-8-z,2,1,'#ffffff');return;}
  q(-4,-6,7,4,C);q(-4,-3,7,1,D);q(-3,-6,1,1,D);q(-1,-6,1,1,D);
  q(-4,-2,1,2-st,D);q(-2,-2,1,1+st,D);q(1,-2,1,2-st,D);q(2,-2,1,1+st,D);
  q(2,-9,4,4,C);q(2,-10,1,1,C);q(5,-10,1,1,C);q(4,-8,1,1,P.out);q(5,-7,1,1,'#f39a8a');q(3,-6,2,1,Wt);
  const tf=Math.floor(t/400+p.phase*5)%2;q(-5,-9,1,4,C);q(tf?-6:-4,-10,1,1,C);
  if(p.carry==='fish'){q(5,-7,4,2,'#f0903a');q(9,-8,1,4,'#e07020');}
  if(wet&&Math.floor(t/300)%2)px(c,x+(f>0?-2:1),y-11,1,1,'#9ad0f0');}
 else{const C='#b07a44',E='#7a4a24',M='#f0dcc0';
  if(p.mode==='nap'){q(-5,-4,10,4,C);q(4,-5,4,3,C);q(4,-5,2,4,E);q(7,-4,1,1,P.out);q(6,-4,1,1,'#5a3a20');q(-6,-2,2,1,C);
   const z=Math.floor(t/700)%3;px(c,x+3,y-10-z,2,1,'#ffffff');px(c,x+4,y-9-z,1,1,'#ffffff');px(c,x+3,y-8-z,2,1,'#ffffff');return;}
  const sit=p.mode==='beg'||p.mode==='eat';
  if(sit){q(-3,-7,6,6,C);q(-3,-2,6,1,shade(C,-25));q(-4,-1,3,1,C);q(1,-1,3,1,C);q(2,-12,5,5,C);q(6,-9,2,2,M);q(7,-10,1,1,P.out);q(4,-11,1,1,P.out);q(2,-12,2,5,E);q(3,-7,2,1,'#e84040');}
  else{q(-5,-7,9,4,C);q(-5,-4,9,1,shade(C,-25));q(-5,-3,1,3-st,C);q(-3,-3,1,2+st,C);q(1,-3,1,3-st,C);q(3,-3,1,2+st,C);q(3,-11,5,5,C);q(7,-8,2,2,M);q(8,-9,1,1,P.out);q(5,-10,1,1,P.out);q(3,-11,2,5,E);q(3,-7,1,2,'#e84040');}
  const w=Math.floor(t/(p.mode==='beg'||R||p.fetching?90:240))%2;q(sit?-4:-6,-9+w,1,3,C);q(sit?-5:-7,-10+w*2,1,1,C);
  if(p.carry==='stick')q(5,-6,8,1,'#7a4a24');if(p.carry==='fish'){q(6,-8,4,2,'#f0903a');q(10,-9,1,4,'#e07020');}}}
function petBubbles(fs,placed){for(const p of PETS)if(p.quip&&clock<p.quip.until)bubble(p.quip.s.length>30?p.quip.s.slice(0,29)+'…':p.quip.s,p.x*S,(p.y-(p.inWater?8:14))*S,fs,false,placed);}

// ---- easter eggs (EGG_TOTAL counts them: 16 as of round 6) ----
var EGG_LVL={crow:1,duck:1,scarecrow:1,trophy:1,fountain:2,frog:2,bottle:2,fetch:2,ufo:3,shuffle:3,catsplash:3,duet:3,build:2,fox:3,train:2,sock:1,balloon:1,owl:2,crane:3,bottle2:2,rare:2},EGG_TOTAL=Object.keys(EGG_LVL).length;
const LVL_NAME={1:'Easy',2:'Medium',3:'Hard'};
function eggCount(){if(eggEl)eggEl.textContent='🥚 Eggs found: '+EGGS.length+' of '+EGG_TOTAL;}
function foundEgg(k,x,y){if(EGGS.includes(k))return;EGGS.push(k);try{localStorage.setItem('bhEggs',JSON.stringify(EGGS));}catch(e){}eggCount();
 fx.push({k:'confetti',x,y,t0:clock,d:1600},{k:'confetti',x:x+20,y:y+10,t0:clock+250,d:1600},{k:'confetti',x:x-20,y:y+6,t0:clock+500,d:1600});
 eggEl.classList.remove('pop');void eggEl.offsetWidth;eggEl.classList.add('pop');snd('egg',150);
 if(EGGS.length>=EGG_TOTAL){showToast('🎉 All '+EGG_TOTAL+' eggs found! GRAND FINALE!',7000);grandFinale();}
 else{const half=EGGS.length===Math.ceil(EGG_TOTAL/2);showToast('🥚 Egg found: '+EGG_NAMES[k]+'! ('+EGGS.length+' of '+EGG_TOTAL+')'+(half?' Halfway there! 🎉':''),half?4500:3200);}
 clueUI();}
function grandFinale(){R4.party=clock;DANCE.until=clock+12000;EGGFX.show=clock+12000;EGGFX.ducklings=clock+40000;snd('finale',300);
 for(let i=0;i<14;i++)fx.push({k:'confetti',x:30+(i%7)*56,y:50+Math.floor(i/7)*110+(i%2)*30,t0:clock+i*300,d:1800});
 for(let i=0;i<16;i++)FW.push({x:30+Math.random()*340,y:22+Math.random()*70,t0:clock+400+i*650+Math.random()*300,d:1700,col:FWCOL[i%FWCOL.length]});
 for(const o of bots)if(!o.inside)o.quip={s:['Grand finale! 🎆','We did it! 🎉','Party time! 💃','Best village ever! 🕺',EGG_TOTAL+' out of '+EGG_TOTAL+'! 🥚'][(Math.random()*5)|0],until:clock+10000};
 for(const p of PETS){p.quip={s:p.pet==='cat'?'😺 Meow-velous!':'🐶 Best. Day. EVER!',until:clock+6000};p.react={t0:clock,d:4000};}
 ftext('🎆 Grand finale! You found all '+EGG_TOTAL+'! 🎆',200,42,5000);}
function eggTap4(mx,my,hs){const near=(x,y,r)=>Math.hypot(mx-x,my-y)<r*hs;
 const cq=crowPos(clock);if(cq&&!cq.fly&&near(CROW.x+1,CROW.y,6)){snd('caw');return false;}
 if(near(DUCK.x,DUCK.y,6)){snd('quack');return false;}
 const bp=bottlePos();if(bp&&near(bp.x,bp.y,7)){R4.bottle=null;R4.bottleNext=clock+(DEMO?20000:rint(120000,240000));fx.push({k:'ripple',x:bp.x,y:bp.y+1,t0:clock,d:900},{k:'sparkle',x:bp.x,y:bp.y-4,t0:clock,d:900});
  ftext('📜 "Help! I\'m stuck in a pixel village!"',bp.x,bp.y-14,2600);setTimeout(()=>ftext('…oh wait, that\'s everyone. 😄',bp.x,bp.y-14,2600),2700);snd('cup');foundEgg('bottle',bp.x,bp.y-6);return true;}
 const tp=trophyPos();if(near(tp.x,tp.y-4,5)){const o=bots.find(q=>q.key===BOTW);const nm=botwName();
  ftext('🎤 Acceptance speech!',tp.x,tp.y-16,2200);fx.push({k:'confetti',x:tp.x,y:tp.y-6,t0:clock,d:1600},{k:'sparkle',x:tp.x,y:tp.y-8,t0:clock,d:900});
  if(o&&!o.inside){o.quip={s:'🏆 I\'d like to thank the duck…',until:clock+2800};o.react={k:'jump',t0:clock,d:1200};setTimeout(()=>{o.quip={s:'…and my mom, the toaster 🥹',until:clock+3000};},2900);}
  else setTimeout(()=>ftext('('+nm+' is inside, practicing a speech) 🎤',tp.x,tp.y-16,2600),2300);
  snd('hio');foundEgg('trophy',tp.x,tp.y-6);return true;}
 if(near(187,57,6)){if(clock-R4.scare>3000){R4.scare=clock;ftext('Finally, someone noticed me! 🌾',187,40,2600);fx.push({k:'note',x:190,y:48,t0:clock,d:1200},{k:'heart',x:184,y:48,t0:clock+300,d:1200});snd('boing');foundEgg('scarecrow',187,52);}return true;}
 return false;}
function handleTap(mx,my){const hs=MOBILE?1.8:1;
 const close=pickBot(mx,my,7);if(close){selectBot(close,true);return;}
 if(petTap(mx,my,hs))return;
 if(r6Tap(mx,my,hs))return;
 if(eggTap4(mx,my,hs))return;
 if(eggTap(mx,my,hs))return;
 if(craneTap(mx,my,hs))return;
 if(mx>=BOARD.x-2*hs&&mx<=BOARD.x+BOARD.w+2*hs&&my>=BOARD.y-3*hs&&my<=BOARD.y+BOARD.h+2*hs){openNews();return;}
 const inH=Object.keys(HOUSES).find(k=>{const h=HOUSES[k];return mx>=h.x&&mx<=h.x+h.w&&my>=h.y-6&&my<=h.y+h.h;}); // a house body wins over the wide bot pick unless a bot sprite is right there
 if(inH&&!pickBot(mx,my,MOBILE?11:9)){SIGNSHOW[inH]=clock+4000;openRoom(inH);return;}
 const ch=pickBot(mx,my,MOBILE?22:14);if(ch){selectBot(ch,true);return;}
 if(Math.hypot(mx-WM.x,my-(WM.y+4))<9*hs){WM.fast=clock+3000;fx.push({k:'sparkle',x:WM.x+6,y:WM.y-6,t0:clock,d:900});snd('boing');return;}
 for(const k in HOUSES){const h=HOUSES[k];if(mx>=h.x&&mx<=h.x+h.w&&my>=h.y-6&&my<=h.y+h.h){SIGNSHOW[k]=clock+4000;openRoom(k);return;}}
 if(tileAt(Math.floor(mx/T),Math.floor(my/T))===2)fx.push({k:'ripple',x:mx,y:my,t0:clock,d:1100},{k:'splash',x:mx,y:my,t0:clock,d:400});
 closeCard();}
// villager list + card show the Bot of the Week trophy
function renderList(){const el=document.getElementById('list'),fk=document.activeElement&&el.contains(document.activeElement)?document.activeElement.dataset.k:null;el.innerHTML=''; // rows are real buttons (keyboard + screen readers)
 bots.forEach(ch=>{const div=document.createElement('button');div.type='button';div.className='bot'+(selected===ch?' sel':'');div.dataset.k=ch.key;div.setAttribute('aria-pressed',String(selected===ch));
  div.innerHTML=`<span class="dot" style="background:${ch.look.shirt}"></span><span class="bi"><span class="nm">${esc(ch.name)}${ch.key===BOTW?' <span title="Bot of the Week">🏆</span>':''} <span class="rl">· ${esc(ch.role)}</span></span><span class="la ${ch.active?'':'old'}">${esc(STATE_LABEL[ch.state]||ch.state)} · last active ${esc(ch.bucket)}</span><span class="hn">🏠 ${esc(SIGNS[ch.key]||'')}</span></span>`;
  div.onclick=()=>{if(selected===ch)closeCard();else selectBot(ch,true);};el.appendChild(div);if(fk===ch.key)div.focus();});}
function fillCard(){const ch=cardFor;if(!ch)return;const txt=[ch.name,ch.role,actText(ch),STATE_LABEL[ch.state]||ch.state,ch.bucket].join('|');if(txt===cardTxt)return;cardTxt=txt;
 card.querySelector('.cn i').style.background=ch.look.shirt;card.querySelector('.cn b').textContent=ch.name;card.querySelector('.cr').textContent=ch.role;
 card.querySelector('.ca').textContent='🎯 '+actText(ch);card.querySelector('.cs').textContent=(STATE_LABEL[ch.state]||ch.state)+(ch.bucket?' · last active '+ch.bucket:'');
 card.querySelector('.ch').textContent='🏠 '+(SIGNS[ch.key]||'');
 let cw=card.querySelector('.cw');if(!cw){cw=document.createElement('div');cw.className='cw';card.appendChild(cw);}cw.textContent=ch.key===BOTW?'🏆 Bot of the Week, '+BOTW_WHY:'';cw.style.display=ch.key===BOTW?'':'none';}

// ---- clues: one new hint every 5 minutes (saved), easiest unfound eggs first ----
const CLUES={
 crow:['Someone in the garden isn\'t paying rent… and has feathers.','Give the bird sitting on the garden fence a little tap.'],
 duck:['The pond\'s most important resident would love some attention.','Tap the duck. Quack happens.'],
 scarecrow:['Someone in the garden has been standing still for ages, hoping to be noticed.','The scarecrow would love a tap. Just one.'],
 trophy:['This week\'s winner keeps something shiny by their front door.','Find the little gold cup next to a door and give it a tap.'],
 fountain:['The fountain puts on a show… but only after dark.','Come back at night (after 7 PM Eastern) and tap the fountain.'],
 frog:['A tiny royal lives on the pond. Royalty rewards patience.','Press and HOLD the lily pad on the right side of the pond.'],
 bottle:['Watch the pond. Every few minutes, something floats by with mail inside.','A bottle drifts across the pond now and then. Tap it before it\'s gone.'],
 fetch:['Someone with a wagging tail really, really wants to play.','Tap the dog three times, quickly.'],
 ufo:['The antenna on the top-left roof is listening for… something. Something persistent.','Tap the antenna on the top-left house five times, fast.'],
 shuffle:['The street lamps on the lower street like to light up in order.','Tap the lower-street lamps one by one, from left to right.'],
 catsplash:['The cat gets a liiittle too excited about the ducks. A distraction might be… splashy.','Tap the cat while it\'s chasing the ducks by the pond.'],
 build:['Peter\'s Build-ing has been "coming soon" forever. Maybe the crane needs some encouragement.','Tap the little crane on top of Peter\'s Build-ing five times, quickly.'],
 duet:['Turn the sound on. The two pets have been practicing a song together.','With sound on, tap the cat and then the dog, one right after the other.'],
 fox:['Early risers sometimes spot a furry visitor trotting through the village.','Around dawn (6 to 8 AM Eastern) a fox trots along the middle street. Tap it before it leaves.'],
 train:['The little train is a bit of a musician. It just needs some encouragement.','When the train is at the station, tap the locomotive three times, quickly.'],
 sock:['Someone\'s laundry never quite made it to the hamper. Try peeking inside the houses.','Look inside Coach\'s Corner Dojo and tap the sock under the bed.']};
const CLUE_MS=5*60*1000;let CL={t:0,last:null,given:{}};
try{if(DEMO&&QS.has('cluereset'))localStorage.removeItem('bhClue');const s=JSON.parse(localStorage.getItem('bhClue')||'null');if(s&&typeof s==='object')CL={t:+s.t||0,last:s.last||null,given:s.given||{}};}catch(e){}
let clueBtn,sndBtn,clueEl,newsEl;
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function clueLeft(){return Math.max(0,CL.t+CLUE_MS-Date.now());}
function pickClue(){const left=Object.keys(EGG_LVL).filter(k=>!EGGS.includes(k));if(!left.length)return null;
 left.sort((a,b2)=>(EGG_LVL[a]+2*Math.min(2,CL.given[a]||0))-(EGG_LVL[b2]+2*Math.min(2,CL.given[b2]||0))||EGG_LVL[a]-EGG_LVL[b2]);const k=left[0];return {k,l:Math.min(1,CL.given[k]||0)};}
function showClue(html){clueEl.querySelector('.cb').innerHTML=html;clueEl.classList.remove('hide');clueUI();}
function clueClick(){sndUnlock();
 if(EGGS.length>=EGG_TOTAL){if(clock-R4.party>15000){grandFinale();showClue('<b>🎉 You found all '+EGG_TOTAL+' eggs!</b><br>Enjoy an encore dance party. 💃🕺');}else showClue('<b>🎉 You found all '+EGG_TOTAL+' eggs!</b><br>The party is still going!');return;}
 const left=clueLeft();
 if(left>0){const L=CL.last&&!EGGS.includes(CL.last.k)?clueHtml(CL.last):'<b>Nice, you found that one!</b>';showClue(L+'<div class="cn2">⏳ Next clue ready in <span class="cd">'+mmss(left)+'</span>. Clues recharge every 5 minutes.</div>');return;}
 const c=pickClue();if(!c)return;CL.given[c.k]=(CL.given[c.k]||0)+1;CL.last=c;CL.t=Date.now();try{localStorage.setItem('bhClue',JSON.stringify(CL));}catch(e){}snd('coin');
 showClue(clueHtml(c)+'<div class="cn2">⏳ Next clue in <span class="cd">'+mmss(CLUE_MS)+'</span>.</div>');}
function clueHtml(c){return '<div class="cl">💡 Clue · '+LVL_NAME[EGG_LVL[c.k]]+' egg'+(c.l?' (bigger hint)':'')+'</div>'+esc(CLUES[c.k][c.l]);}
function clueUI(){if(!clueBtn)return;const left=clueLeft(),all=EGGS.length>=EGG_TOTAL;clueBtn.textContent=all?'🎉 Encore':left>0?'💡 '+mmss(left):'💡 Clue';clueBtn.classList.toggle('ready',!all&&left<=0);
 clueBtn.title=all?'All eggs found! Tap for an encore':left>0?'Next clue in '+mmss(left)+' (tap to see your last clue)':'Get a clue for an egg you haven\'t found';
 const cd=clueEl&&clueEl.querySelector('.cd');if(cd){cd.textContent=mmss(left);if(left<=0)cd.parentNode.textContent='✨ A new clue is ready. Tap 💡 Clue!';}}
// ---- sound toggle ----
function sndUnlock(){if(SND.on&&!SND.ctx)sndCtx();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume();}
function setSound(on){SND.on=on;try{localStorage.setItem('bhSound',on?'1':'0');}catch(e){}if(on){sndCtx();sndUnlock();snd('coin');}
 if(sndBtn){sndBtn.textContent=on?'🔊':'🔇';sndBtn.setAttribute('aria-pressed',String(on));sndBtn.title=on?'Sound on (tap to mute)':'Sound off (tap to turn on)';sndBtn.setAttribute('aria-label',sndBtn.title);}rainAmb();}
// ---- news popup ----
function openNews(){const dl=new Date(Date.UTC(DT.y,DT.m-1,DT.d)).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric'});
 newsEl.querySelector('.nd').textContent='📌 Village News · '+dl;newsEl.querySelector('.nh').textContent=HEADLINE;newsEl.querySelector('.nw').textContent='🏆 Bot of the Week: '+botwName()+', '+BOTW_WHY+'!';
 newsEl.classList.remove('hide');closeCard();snd('coin');}
(function(){const st=document.getElementById('stage'),pn=document.getElementById('panel');
 const row=document.createElement('div');row.id='eggrow';eggEl.after(row);row.appendChild(eggEl);
 clueBtn=document.createElement('button');clueBtn.id='cluebtn';clueBtn.type='button';clueBtn.onclick=clueClick;row.appendChild(clueBtn);
 sndBtn=document.createElement('button');sndBtn.id='sndbtn';sndBtn.type='button';sndBtn.onclick=()=>setSound(!SND.on);row.appendChild(sndBtn);
 clueEl=document.createElement('div');clueEl.id='clue';clueEl.className='hide';clueEl.setAttribute('role','status');clueEl.innerHTML='<button class="cx" type="button" aria-label="Close">×</button><div class="cb"></div>';row.after(clueEl);
 clueEl.querySelector('.cx').onclick=()=>clueEl.classList.add('hide');
 newsEl=document.createElement('div');newsEl.id='news';newsEl.className='hide';newsEl.setAttribute('role','dialog');newsEl.setAttribute('aria-label','Village bulletin board');
 newsEl.innerHTML='<button class="cx" type="button" aria-label="Close">×</button><div class="nd"></div><div class="nh"></div><div class="nw"></div><div class="nf">Pinned to the board in the plaza. New headline every day!</div>';st.appendChild(newsEl);
 newsEl.querySelector('.cx').onclick=e=>{e.stopPropagation();newsEl.classList.add('hide');};
 document.addEventListener('pointerdown',e=>{sndUnlock();if(!newsEl.classList.contains('hide')&&!newsEl.contains(e.target))newsEl.classList.add('hide');},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){newsEl.classList.add('hide');clueEl.classList.add('hide');}});
 setSound(SND.on);eggCount();clueUI();setInterval(()=>{clueUI();rainAmb();},1000);
 wxLoad();setInterval(wxLoad,30*60*1000);})();
// floating texts also avoid each other and the bubbles/labels (round 4 has more of them)
function drawTexts(fs,placed){ctx.font=`bold ${fs}px "Trebuchet MS",Verdana,sans-serif`;const R=(placed||[]).slice(),tw=ctx.measureText('Bot Hollow').width*1.1+24*K;R.push({x:W*S/2-tw/2,y:13*S-fs,w:tw,h:fs*2});
 for(let i=TEXTS.length-1;i>=0;i--){const e=TEXTS[i],p=(clock-e.t0)/e.d;if(p>=1){TEXTS.splice(i,1);continue;}}
 for(let i=0;i<TEXTS.length;i++){const e=TEXTS[i],p=(clock-e.t0)/e.d;if(p<0)continue;
  const w=ctx.measureText(e.s).width+14*K,h=fs+8*K;let x=Math.min(Math.max(e.x*S,w/2+2),cv.width-w/2-2),y=Math.max(h,(e.y-p*8)*S);
  for(let n=0;n<10;n++){const o=R.find(r=>x-w/2<r.x+r.w+3&&x+w/2>r.x-3&&y-h/2<r.y+r.h+3&&y+h/2>r.y-3);if(!o)break;y=o.y+o.h+h/2+4;}
  R.push({x:x-w/2,y:y-h/2,w,h});ctx.globalAlpha=p>.8?(1-p)*5:1;
  ctx.fillStyle='#ffe68a';ctx.strokeStyle='#3a2a1a';ctx.lineWidth=Math.max(2,S*.7);rr(x-w/2,y-h/2,w,h,h/2);ctx.fill();ctx.stroke();ctx.fillStyle='#3a2a1a';ctx.fillText(e.s,x,y+1);ctx.globalAlpha=1;}}

// ===================== Round 5 =====================
// Peter's Build-ing: forever under construction (scaffold, a tiny crane lifting blocks, a "Coming soon" board); egg 13 finishes it for 10 seconds
const BUILD={ph:0,pu:0,last:0,placed:0,fin:0,taps:[],wob:-1e9};
OBST.push({x:74,y:172,w:10,h:8}); // the block pile beside the tower
Object.assign(SPOTS,{build:[{x:68,y:180,dir:1}]});
Object.assign(ACT_LINES,{build:['🔨 Tap tap tap!','Measure twice…','🚧 Coming soon!','Just one more floor','Almost done! (not really)','Level? Level. 📐']});
function buildHouse(c,h){const {x,y,w,h:hh}=h,top=y+4,wall='#e4d2b0',mort='#c8b088';
 px(c,x+2,top,w-4,y+hh-top,wall);px(c,x+2,top,1,y+hh-top,P.out);px(c,x+w-3,top,1,y+hh-top,P.out);px(c,x+2,y+hh-1,w-4,1,P.out);
 for(let r=top+2,k=0;r<y+hh-1;r+=3,k++){px(c,x+3,r,w-6,1,mort);for(let i=x+3+(k%2?2:4);i<x+w-3;i+=5)px(c,i,r+1,1,2,mort);} // block courses
 [[x+6,h.winY],[x+w-12,h.winY]].forEach(([a,bq])=>{px(c,a-1,bq-1,8,7,P.out);px(c,a,bq,6,5,'#8fd0f0');px(c,a+3,bq,1,5,P.out);px(c,a,bq+2,6,1,P.out);px(c,a,bq,2,1,'#d8f4ff');});
 const bx=x+3,by=y+17;px(c,bx,by,w-6,10,P.out);px(c,bx+1,by+1,w-8,8,'#ffd34a');for(let i=bx+1;i<bx+w-7;i+=4){px(c,i,by+1,2,1,'#2a1d14');px(c,i+2,by+8,2,1,'#2a1d14');} // the "Coming soon" board (words drawn in drawPlaque)
 const dx=x+w/2-3,dy=y+hh-9;px(c,dx-1,dy-1,8,10,P.out);px(c,dx,dy,6,9,'#8a5228');px(c,dx,dy,6,1,'#a86a38');px(c,dx+4,dy+4,1,1,'#f0d060');px(c,dx-2,y+hh,10,2,P.stone);}
function block(c,x,y){px(c,x,y,5,4,P.out);px(c,x+1,y+1,3,2,'#d8c8a8');px(c,x+1,y+1,3,1,'#f0e4c8');}
const buildBusy=()=>bots.some(o=>o.key==='Peter'&&o.act&&o.act.type==='build'&&o.act.phase==='do');
const lerp=(a,b2,q)=>a+(b2-a)*Math.max(0,Math.min(1,q));
function drawBuildLive(c,t){const h=HOUSES.Peter;if(!h)return;const {x,y,w}=h,d=BUILD.last?Math.max(0,Math.min(100,clock-BUILD.last)):0;BUILD.last=clock;
 const pk=bots.find(o=>o.key==='Peter');
 if(BUILD.fin&&clock>=BUILD.fin){BUILD.fin=0;BUILD.placed=0;ftext('…just kidding. Back to work! 🚧',x+w/2,y-30,3000);if(pk&&!pk.inside)pk.quip={s:'Okay, one more tweak… 🔨',until:clock+3200};}
 if(BUILD.fin){drawBuildDone(c,t,h);return;}
 // crane cycle: pick a block off the pile, swing it over, set it on the wall (faster while Peter is on site)
 BUILD.ph+=d/(buildBusy()?6000:12000);if(BUILD.ph>=1){BUILD.ph-=1;if(BUILD.placed>=3){BUILD.placed=0;fx.push({k:'chips',x:x+13,y:y-2,t0:clock,d:500});}}
 const u=BUILD.ph;if(BUILD.pu<.65&&u>=.65){BUILD.placed++;snd('thud');}BUILD.pu=u;
 px(c,x+2,y+1,w-4,4,'#a88a64');for(let i=x+3;i<x+w-3;i+=4)px(c,i,y,1,5,'#c8925a');px(c,x+2,y,w-4,1,'#8a5a30'); // open frame on top
 const slot=BUILD.placed-(u>=.65?1:0);for(let i=0;i<BUILD.placed;i++)block(c,x+4+i*5,y-4);
 block(c,74,176);block(c,79,176);const carry=u>=.15&&u<.65;if(!(u>=.15&&u<.95))block(c,76,172); // the pile
 // scaffold + ladder
 px(c,x-1,y-2,1,h.h,'#8a8a92');px(c,x+w,y-2,1,h.h,'#8a8a92');for(const py of [y+4,y+27]){px(c,x-2,py,w+4,2,'#b07a44');px(c,x-2,py,w+4,1,'#c89058');}
 px(c,x+w+2,y+4,1,h.h-4,'#8a5a30');for(let i=y+6;i<y+h.h;i+=3)px(c,x+w+1,i,1,1,'#8a5a30');
 // tiny crane
 const jy=y-20,mx=x+23,wb=clock-BUILD.wob<450?Math.round(Math.sin((clock-BUILD.wob)/35)*1.2):0;
 for(let yy=jy+3;yy<y+4;yy++){px(c,mx,yy,1,1,'#e8b020');px(c,mx+2,yy,1,1,'#e8b020');if(yy%2)px(c,mx+1,yy,1,1,'#b88010');}
 px(c,mx+1,jy-4,1,4,'#e8b020');line(c,mx+1,jy-4,x-6+wb,jy,'#7a7a80');line(c,mx+1,jy-4,x+w+4,jy,'#7a7a80');
 px(c,x-7+wb,jy,w+12,1,'#e8b020');px(c,x-7+wb,jy+2,w+12,1,'#e8b020');for(let i=x-7;i<x+w+5;i+=2)px(c,i+wb,jy+1,1,1,'#b88010');
 px(c,x+w+1,jy+3,4,4,'#6a6a70');px(c,x+w+1,jy+3,4,1,'#8a8a92');px(c,mx-4,jy+3,4,4,'#f08a30');px(c,mx-3,jy+4,2,2,'#9ad0f0');
 const pX=78,sX=x+6+Math.max(0,slot)*5;let tx=pX,hy=167;
 if(u<.15)hy=lerp(167,171,u/.15);else if(u<.3)hy=lerp(171,167,(u-.15)/.15);else if(u<.5)tx=lerp(pX,sX,(u-.3)/.2);else if(u<.65){tx=sX;hy=lerp(167,179,(u-.5)/.15);}
 else if(u<.8){tx=sX;hy=lerp(179,167,(u-.65)/.15);}else tx=lerp(sX,pX,(u-.8)/.2);
 tx=Math.round(tx)+wb;hy=Math.round(hy);px(c,tx-1,jy+2,3,1,'#3a3a40');px(c,tx,jy+3,1,hy-jy-3,'#3a3a40');px(c,tx-1,hy,3,1,'#3a3a40');if(carry)block(c,tx-2,hy+1);}
function drawBuildDone(c,t,h){const {x,y,w}=h,top=y-14,wall='#e4d2b0';
 px(c,x+2,top,w-4,y+5-top,wall);px(c,x+2,top,1,y+5-top,P.out);px(c,x+w-3,top,1,y+5-top,P.out);for(let r=top+2;r<y+5;r+=3)px(c,x+3,r,w-6,1,'#c8b088');
 [[x+6,top+4],[x+w-12,top+4]].forEach(([a,bq])=>{px(c,a-1,bq-1,8,7,P.out);px(c,a,bq,6,5,'#ffe9a0');px(c,a+3,bq,1,5,P.out);px(c,a,bq+2,6,1,P.out);});
 const rc='#e07a2a';for(let r=0;r<12;r++){const ins=Math.round((12-r)*1.05),rx=x+ins,rw=w-2*ins;px(c,rx,top-12+r,rw,1,r%3===2?shade(rc,-30):rc);px(c,rx,top-12+r,1,1,P.out);px(c,rx+rw-1,top-12+r,1,1,P.out);}
 const fx0=x+w/2,wv=Math.floor(t/200)%2;px(c,fx0,top-20,1,8,'#5a5a64');px(c,fx0+1,top-20+wv,5,3,'#e84040');px(c,fx0+1,top-20+wv,5,1,'#ff7a7a');
 const ry=y+h.h-6;px(c,x+w/2-6,ry,12,1,'#e84040');px(c,x+w/2-1,ry-1,2,3,'#ff7a7a'); // ribbon across the door
 for(let i=0;i<3;i++)if(Math.floor(t/260+i)%3===0)px(c,x+3+((i*7+(t/180|0))%(w-6)),top-6+((i*5+(t/130|0))%12),1,1,'#fff6a0');}
function drawPlaque(placedL){const h=HOUSES.Peter;if(!h||(MOBILE&&!(SIGNSHOW.Peter>clock)))return;const done=clock<BUILD.fin,L1=done?'Grand opening!':'Coming soon',L2=done?'(for 10 seconds)':'(since round 1)';
 const pf=Math.round(Math.max(9,S/K*2.3)*K),f0=ctx.font;ctx.font=`bold ${pf}px "Trebuchet MS",Verdana,sans-serif`;const w=Math.max(ctx.measureText(L1).width,ctx.measureText(L2).width)+8*K,hh=pf*2+5*K;
 const x=Math.min(Math.max((h.x+h.w/2)*S,w/2+4*K),cv.width-w/2-4*K),y=(h.y+21.5)*S,L=Math.round(x-w/2),Tq=Math.round(y-hh/2);
 ctx.fillStyle='#2a1d14';ctx.fillRect(L-K*2,Tq-K*2,w+K*4,hh+K*4);ctx.fillStyle=done?'#fff0a0':'#ffd34a';ctx.fillRect(L,Tq,w,hh);
 ctx.fillStyle='#2a1d14';ctx.fillText(L1,x,y-pf*.5);ctx.fillText(L2,x,y+pf*.6);placedL.push({x,y,w:w+K*4,h:hh+K*4,sign:true});ctx.font=f0;}
function tickBuild(ch,a){ch.dir=1;ch.moving=false;const k=Math.floor((clock-a.t0)/700);
 if(k!==a.k){a.k=k;if(clock>a.rest){fx.push({k:'sparkle',x:Math.round(ch.x)+8,y:Math.round(ch.y)-8,t0:clock,d:250});snd('tap');}}
 if(clock>a.next){if(Math.random()<.3){a.rest=clock+2600;say(ch,['Hmm… 🤔','*checks the plans*','Where did I put the level?'][(Math.random()*3)|0],2600);}
  else say(ch,ACT_LINES.build[(Math.random()*ACT_LINES.build.length)|0],2600);a.next=clock+rint(6000,11000);}}
function drawHammer(c,ch,a,x,y,f){const p=clock<a.rest?.5:((clock-a.t0)%700)/700,u=p<.35?p/.35:p<.6?1:p<.72?1-(p-.6)/.12:0;
 const hx=x+f*4,hy=y-9,ex=Math.round(x+f*8+(f*1-f*8)*u),ey=Math.round(y-7+(-20+7)*u);line(c,hx,hy,ex,ey,'#7a4a24');px(c,ex-1,ey-1,3,2,'#6a6a70');px(c,ex-1,ey-1,3,1,'#9a9aa2');px(c,hx-1,hy,2,2,P.skin);}
function craneTap(mx,my,hs){const h=HOUSES.Peter;if(!h)return false;const p=2*hs,jy=h.y-20,mx0=h.x+23;
 const onJib=mx>=h.x-7-p&&mx<=h.x+h.w+5+p&&my>=jy-6-p&&my<=jy+7+p,onMast=Math.abs(mx-(mx0+1))<=2+p&&my>=jy&&my<=h.y+4;if(!onJib&&!onMast)return false;
 if(BUILD.fin){fx.push({k:'sparkle',x:mx,y:my,t0:clock,d:500});return true;}
 BUILD.taps=BUILD.taps.filter(q=>clock-q<3000);BUILD.taps.push(clock);BUILD.wob=clock;snd('clank');fx.push({k:'sparkle',x:Math.round(mx),y:jy-2,t0:clock,d:450});
 if(BUILD.taps.length>=5){BUILD.taps=[];BUILD.fin=clock+10000;snd('hio');ftext('🎉 Ta-da! The Build-ing is finished!',h.x+h.w/2,h.y-30,3500);
  const pk=bots.find(o=>o.key==='Peter');if(pk&&!pk.inside){pk.quip={s:'It\'s… finished?! 😮',until:clock+3500};pk.react={k:'jump',t0:clock,d:1200};}
  foundEgg('build',h.x+h.w/2,h.y-6);}
 return true;}

// ===================== Round 6: wildlife, train stop, livelier bots, today's log, house interiors, 3 eggs, reset =====================
const R6={act:[],taps:[],V:{},off:0,foxRun:null,chatT:0,ducks:[{cx:306,cy:241,rx:9,ry:4,sp:.00032,ph:0,col:'#7a5030'},{cx:340,cy:250,rx:10,ry:3,sp:-.00041,ph:2,col:'#8a6040'}]};
R6.ducks.forEach((d,i)=>{d.dive=-1e9;d.next=5000+i*6000;d.qn=9000+i*11000;});
const TR={P:300,stop:300,arr:7,dep:27,gone:40}; // train cycle (s): arrives 0-7, waits until 27, gone by 40
if(FORCE==='train'){const n=Date.now()/1000;R6.off=((TR.P-2-n%TR.P)%TR.P+TR.P)%TR.P;} // demo: arrive ~2 s after load
function trainT(){const n=Date.now()/1000+R6.off;return {s:((n%TR.P)+TR.P)%TR.P,n:Math.floor(n/TR.P)};}
function trainX(s){if(s<TR.arr){const p=s/TR.arr;return TR.stop+110*(1-p)*(1-p);}if(s<TR.dep)return TR.stop;if(s<TR.gone){const p=(s-TR.dep)/(TR.gone-TR.dep);return TR.stop-480*p*p;}return null;}
// ---- static: track along the south edge + a small station platform ----
function drawStation(c){px(c,0,279,W,9,'#7d7464');for(let x=0;x<W;x+=3)px(c,x,279+((x*7)%5)%2,1,1,'#958b78');
 for(let x=1;x<W;x+=5)px(c,x,281,3,6,'#6b4526');px(c,0,282,W,1,'#c8ccd4');px(c,0,283,W,1,'#6a6e78');px(c,0,285,W,1,'#c8ccd4');px(c,0,286,W,1,'#6a6e78');
 px(c,290,271,70,8,'#b8b0a0');px(c,290,271,70,1,'#d0c8b8');px(c,290,277,70,1,'#f0c830');px(c,290,278,70,1,'#8f8778');for(let x=294;x<358;x+=8)px(c,x,272,1,5,'#a49c8c');
 px(c,316,263,1,9,'#5a3a20');px(c,338,263,1,9,'#5a3a20');px(c,312,261,30,3,'#b8483a');px(c,312,264,30,1,'#7a2a20');for(let x=313;x<342;x+=4)px(c,x,261,2,1,'#d86a50');
 px(c,320,268,14,2,'#8a5a30');px(c,321,270,1,2,'#5a3a20');px(c,332,270,1,2,'#5a3a20'); // bench
 px(c,296,262,1,10,'#5a3a20');px(c,292,258,10,6,'#2a1d14');px(c,293,259,8,4,'#f4eee0');px(c,294,260,4,2,'#3a72c8');px(c,298,261,2,1,'#3a72c8');} // sign with a tiny train
const buildBG0=buildBG;buildBG=function(cfg){buildBG0(cfg);drawStation(b);};
// ---- live: ducks, train, butterflies ----
function duckAt(d){const a=clock*d.sp+d.ph;return {x:d.cx+Math.cos(a)*d.rx,y:d.cy+Math.sin(a)*d.ry,dir:-Math.sin(a)*d.sp>=0?1:-1};}
function drawDucks(c,t){for(const d of R6.ducks){const q=duckAt(d),x=Math.round(q.x),y=Math.round(q.y),dd=q.dir,dv=clock-d.dive;
  if(dv<1400){if(dv<200||dv>1200)px(c,x-3,y,6,1,'#ffffff');else if(dv<900){px(c,x-1,y-2,2,2,shade(d.col,-20));px(c,x,y-3,1,1,'#f0a020');}continue;} // tail up, then just ripples
  px(c,x-3,y-2,6,3,d.col);px(c,x-2,y-2,3,1,shade(d.col,25));px(c,x+dd*2,y-4,3,3,'#2f7a4a');px(c,x+dd*4,y-3,2,1,'#f0a020');px(c,x+dd*3,y-4,1,1,P.out);px(c,x+dd*2,y-1,1,1,'#ffffff');px(c,x-3,y+1,6,1,P.w3);}}
function drawTrain(c,t){const {s}=trainT(),x0=trainX(s);R6.tx=x0;if(x0===null)return;const x=Math.round(x0),mv=s<TR.arr||s>=TR.dep,wb=mv?Math.floor(t/90)%2:0;
 const wheel=(wx)=>{px(c,wx-2,281,5,5,'#1e1a18');px(c,wx,282+wb,1,2,'#9a9a9a');};
 for(let i=0;i<2;i++){const cx=x+36+i*30,col=i?'#3a72c8':'#c8a040';px(c,cx,269,28,12,P.out);px(c,cx+1,270,26,10,col);px(c,cx,268,28,2,'#5a4a3a');
  for(let w=0;w<4;w++){px(c,cx+3+w*6,272,4,4,'#fff6c0');if(((i*4+w)*7+R6.n6)%3===0)px(c,cx+4+w*6,273,2,3,'#5a3a20');}px(c,cx+1,278,26,1,shade(col,-30));wheel(cx+5);wheel(cx+22);px(c,cx-2,279,2,1,'#2a2a2a');}
 px(c,x+4,271,20,10,P.out);px(c,x+5,272,18,8,'#2f6a4a');px(c,x+5,274,18,1,'#c8a040');px(c,x+22,265,12,16,P.out);px(c,x+23,266,10,14,'#b8483a');px(c,x+25,268,6,4,'#fff6c0');px(c,x+21,264,14,2,'#2a1d14');
 px(c,x+7,265,4,7,P.out);px(c,x+8,264,2,1,'#3a3a3a');px(c,x+15,269,4,3,'#c8a040');px(c,x,277,5,4,'#8a2a20');px(c,x+1,276,2,1,'#ffe68a'); // stack, bell dome, cowcatcher, lamp
 wheel(x+8);wheel(x+16);wheel(x+28);
 const whistle=clock<R6.toot;if(mv||whistle)for(let i=0;i<4;i++){const p=((t/(whistle?260:520))+i/4)%1,r=1+Math.floor(p*3);px(c,x+8-p*(mv&&s>=TR.dep?-14:8)-r/2,262-p*14,r,r,`rgba(240,240,240,${(.8-p*.7).toFixed(2)})`);}}
const BFLY=[[172,60],[204,70],[190,250],[60,100],[230,140],[300,95],[150,170]];
function bfliesOK(){const h=etHour();return h>=8&&h<18&&!raining()&&!WX.snow&&SEASON!=='winter'&&!(WX.temp!=null&&WX.temp<50);}
function drawBflies(c,t){if(!bfliesOK())return;const cols=['#ffd84a','#ffffff','#ff9ad0','#9ad0ff','#ffb050'];
 BFLY.forEach(([bx,by],i)=>{const x=Math.round(bx+Math.sin(t/1400+i*2.1)*14+Math.sin(t/430+i)*3),y=Math.round(by+Math.cos(t/1100+i*1.3)*7+Math.sin(t/260+i)*2),o=RM?1:Math.floor(t/130+i)%2,col=cols[i%cols.length];
  px(c,x,y,1,2,P.out);if(o){px(c,x-2,y-1,2,2,col);px(c,x+1,y-1,2,2,col);}else{px(c,x-1,y,1,2,col);px(c,x+1,y,1,2,col);}});}
// ---- the dawn fox (6-8 AM Eastern; ?force=fox or ?demo&hour=6 makes it come by every 45 s) ----
const FOXT=(DEMO&&(FORCE==='fox'||QS.get('hour')!==null))?{P:45,o:Date.now()/1000-43}:{P:480,o:0};
function foxS(){if(FORCE!=='fox'){const h=etHour();if(!(h>=6&&h<8))return null;}const s=(((Date.now()/1000-FOXT.o)%FOXT.P)+FOXT.P)%FOXT.P;return s<26?s:null;}
const FOX={x:-20,y:88,dir:1,r6d:drawFox,sit:false,on:false};
function foxTick(){const s=foxS();if(s===null){FOX.on=false;R6.foxRun=null;return;}
 if(R6.foxRun){const r=R6.foxRun;FOX.x=r.x+(clock-r.t0)*.07*r.dir;FOX.dir=r.dir;FOX.sit=false;FOX.on=FOX.x>-20&&FOX.x<W+20;return;}
 FOX.dir=1;FOX.sit=s>=10&&s<12.5;FOX.x=s<10?-14+20*s:s<12.5?186:186+20*(s-12.5);FOX.on=FOX.x<W+20;}
function drawFox(c,f,t){const x=Math.round(f.x),y=Math.round(f.y),d=f.dir,X=dx=>d>0?x+dx:x-dx-1,p=(dx,dy,w,h,col)=>{for(let i=0;i<w;i++)px(c,X(dx+i),y+dy,1,h,col);},st=f.sit?0:Math.floor(t/110)%2,o='#e8742a';
 p(-5,-1,10,1,'rgba(0,0,0,.22)');if(f.sit){p(-3,-6,6,5,o);p(-2,-4,3,3,'#fff4e0');p(-6,-3,4,2,o);p(-7,-3,2,2,'#ffffff');p(1,-10,5,4,o);}
 else{p(-4,-3-(st?1:0),1,2,P.out);p(-2,-3,1,2,P.out);p(2,-3-(st?0:1),1,2,P.out);p(3,-3,1,2,P.out);p(-4,-6,9,3,o);p(-3,-4,6,1,'#fff4e0');p(-8,-7+(st?1:0),4,2,o);p(-10,-7+(st?1:0),2,2,'#ffffff');p(4,-9,4,4,o);}
 const hx=f.sit?1:4,hy=f.sit?-10:-9;p(hx,hy-2,1,2,P.out);p(hx+3,hy-2,1,2,P.out);p(hx+4,hy+2,2,1,'#fff4e0');p(hx+5,hy+2,1,1,P.out);p(hx+2,hy+1,1,1,P.out);}
// ---- the visitor: drops off with each train, wanders, leaves on the next one ----
const PLAT={x:326,y:275};const VLOOK=['#d05a8a','#5a8ad0','#8a5ad0','#d0a03a','#3aa08a','#c8603a'];
function mkVisitor(n,mode){const r=((n*2654435761)>>>0)%9973;return {x:PLAT.x-8+(r%16),y:PLAT.y,dir:-1,moving:false,phase:r%7,n,mode,path:null,wait:1500,look:{shirt:VLOOK[r%VLOOK.length],hat:['#3a2a1a','#c8a060','#5a3a20','#2a2a2a'][r%4],satchel:r%3===0},r6d:drawVisitor,vis:true};}
function drawVisitor(c,v,t){drawChar(c,v,t);if(!v.look.satchel){const x=Math.round(v.x)+(v.dir<0?-7:5),y=Math.round(v.y);px(c,x,y-6,4,4,'#7a4a24');px(c,x+1,y-7,2,1,'#5a3a20');px(c,x,y-5,4,1,'#c8a040');}}
function visTick(v,dt){if(v.path&&v.path.length){const p=v.path[0],dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy),sp=(DEMO?2:1)*15*dt/1000;v.moving=true;
  if(d<=sp){v.x=p.x;v.y=p.y;v.path.shift();}else{v.x+=dx/d*sp;v.y+=dy/d*sp;if(Math.abs(dx)>.3)v.dir=dx<0?-1:1;}return;}
 v.moving=false;v.path=null;if(v.mode!=='wander')return;v.wait-=dt;if(v.wait>0)return;v.wait=2500+Math.random()*5000;
 for(let k=0;k<20;k++){const tx=(3+Math.random()*44)|0,ty=(4+Math.random()*29)|0;if(PASS[ty]&&PASS[ty][tx]){const p=findPath(v,{x:tx*T+4,y:ty*T+6});if(p&&p.length){v.path=p;break;}}}}
function visitorsTick(dt){const {s,n}=trainT();R6.n6=n%3;const want={[n-1]:s<24,[n]:s>=9};
 for(const k in R6.V)if(!want[k]){if(+k===n-1&&s>=24)fx.push({k:'sparkle',x:R6.V[k].x,y:R6.V[k].y-10,t0:clock,d:600});delete R6.V[k];}
 for(const k of [n-1,n])if(want[k]&&!R6.V[k]){const v=mkVisitor(k,k===n-1||s>=825?'wait':'wander');R6.V[k]=v;if(k===n&&s<12){v.x=TR.stop+44;ftext('👋 Hello, Bot Hollow!',v.x,v.y-24,2200);}}
 for(const k in R6.V){const v=R6.V[k];if(+k===n&&s>=825&&v.mode==='wander'){v.mode='wait';const p=findPath(v,PLAT);v.path=p&&p.length?p:null;if(v.path)v.path.push({x:PLAT.x+((v.n%5)-2)*6,y:PLAT.y});}visTick(v,dt);}}
// ---- whistles + idle anims + passing chats ----
const IDLE=['stretch','yawn','wave'];
const CHATS=[['Hi {o}! 👋','Hey {o}!'],['Nice day, huh?','Sure is! ☀️'],['How\'s it going?','Pretty good! 😊'],['Love the hat!','Thanks! 🎩'],['See you at the fire?','Wouldn\'t miss it 🔥'],['Hiya!','Oh, hiya! 👋']];
function r6Update(dt){const {s,n}=trainT();
 if(SND.on){if(R6.wa!==n&&s>=.8&&s<3){R6.wa=n;snd('whistle');}if(R6.wd!==n&&s>=TR.dep-.6&&s<TR.dep+2){R6.wd=n;snd('whistle');}}
 if(s>=.8&&s<1.6||s>=TR.dep-.6&&s<TR.dep+.4)R6.toot=Math.max(R6.toot||0,clock+900);
 foxTick();visitorsTick(dt);
 for(const d of R6.ducks){if(clock>d.next){d.dive=clock;d.next=clock+12000+Math.random()*18000;}if(clock>d.qn){d.qn=clock+15000+Math.random()*25000;const q=duckAt(d);ftext('quack',q.x,q.y-8,1100);snd('quack');}}
 for(const ch of bots){if(ch.inside||ch.moving||ch.path||ch.act||ch.state==='asleep'||ch.state==='working'){if(ch.moving&&ch.i6)ch.i6=null;continue;}
  if(!ch.i6n)ch.i6n=clock+rint(3000,15000);if(clock>ch.i6n){const k=IDLE[(Math.random()*3)|0];ch.i6n=clock+(DEMO?rint(5000,12000):rint(15000,40000));
   if(k==='wave'){ch.react={k:'wave',t0:clock,d:1500};}else{ch.i6={k,t0:clock,d:k==='yawn'?1500:1800};if(k==='yawn'&&!(ch.quip&&clock<ch.quip.until))ch.quip={s:'*yaaawn* 😪',until:clock+1500};}}}
 R6.act.length=0;if(FOX.on)R6.act.push(FOX);for(const k in R6.V)R6.act.push(R6.V[k]);
 R6.chatT-=dt;chat:if(R6.chatT<=0){R6.chatT=400;const L=bots.filter(o=>!o.inside&&o.state!=='asleep'&&o.state!=='working'&&!(o.act&&o.act.phase==='do')&&!(o.quip&&clock<o.quip.until)&&clock>(o.chat6||0));
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],c2=L[j];if(Math.hypot(a.x-c2.x,a.y-c2.y)<12&&(a.moving||c2.moving)){const q=CHATS[(Math.random()*CHATS.length)|0];
   a.quip={s:q[0].replace('{o}',c2.name),until:clock+2000};c2.quip={s:q[1].replace('{o}',a.name),until:clock+3600};a.chat6=c2.chat6=clock+25000;break chat;}}}}
function drawIdle6(c,ch,t){const I=ch.i6;if(!I||ch.inside||ch.moving)return;const p=(clock-I.t0)/I.d;if(p>1){ch.i6=null;return;}const x=Math.round(ch.x),y=Math.round(ch.y);
 if(I.k==='stretch'){const up=Math.sin(p*Math.PI)>.25?3:1;px(c,x-6,y-12-up*2,2,4+up,P.skin);px(c,x+4,y-12-up*2,2,4+up,P.skin);}
 else if(I.k==='yawn'&&Math.sin(p*Math.PI)>.2){px(c,x-1,y-12,2,2,'#5a2a20');}}
const update6=update;update=function(dt){update6(dt);r6Update(dt);};
const drawBot6=drawBot;drawBot=function(c,ch,t){drawBot6(c,ch,t);drawIdle6(c,ch,t);};
const drawAmb6=drawAmbient;drawAmbient=function(c,t){drawAmb6(c,t);drawDucks(c,t);drawTrain(c,t);};
const drawSky6=drawSky4;drawSky4=function(c,t){drawBflies(c,t);drawSky6(c,t);};
Object.assign(SFX,{whistle:d=>{tone(880,.35,'sine',.05,null,d);tone(1175,.35,'sine',.035,null,d);tone(880,.5,'sine',.045,null,d+.42);tone(1175,.5,'sine',.03,null,d+.42);},
 tune:d=>{[784,988,1175,988,1319,1175,1568].forEach((f,i)=>tone(f,.16,'triangle',.06,null,d+i*.17));}});
// ---- taps: fox, train, visitor ----
function r6Tap(mx,my,hs){
 if(FOX.on&&!R6.foxRun&&Math.hypot(mx-FOX.x,my-(FOX.y-5))<9*hs){R6.foxRun={x:FOX.x,t0:clock,dir:FOX.x<W/2?-1:1};fx.push({k:'heart',x:FOX.x,y:FOX.y-14,t0:clock,d:1200});ftext('🦊 Yip!',FOX.x,FOX.y-18,1800);snd('boing');foundEgg('fox',FOX.x,FOX.y-6);return true;}
 if(R6.tx!=null&&mx>=R6.tx-2*hs&&mx<=R6.tx+36+2*hs&&my>=258-2*hs&&my<=288){R6.taps=R6.taps.filter(q=>clock-q<1500);R6.taps.push(clock);R6.toot=clock+700;
  if(R6.taps.length>=3){R6.taps=[];snd('tune');R6.toot=clock+2600;for(let i=0;i<7;i++)fx.push({k:'note',x:R6.tx+9+(i%3-1)*4,y:258,t0:clock+i*170,d:1400});ftext('🎵 Toot-toot-ta-toot! 🎵',Math.max(70,Math.min(W-70,R6.tx+20)),250,2400);foundEgg('train',R6.tx+10,262);}
  else snd('whistle');return true;}
 for(const k in R6.V){const v=R6.V[k];if(Math.hypot(mx-v.x,my-(v.y-8))<8*hs){ftext(['Just visiting! 🧳','What a lovely village!','Is that a duck? 🦆','I\'ll be on the next train 🚂'][v.n%4],v.x,v.y-24,2000);return true;}}
 return false;}
// ---- bot cards: a made-up "Today's log" (seeded per bot per Eastern date; no real activity data) ----
const LOG6={Friday:['Sorted the to-do board into neat columns','Checked in with every villager','Re-labelled the antenna wires','Planned tomorrow over coffee','Cleared the inbox tray to zero','Ran a quick huddle at the plaza','Straightened the sticky notes (again)','Watered the command-center fern'],
 Clima:['Read the barometer twice, to be sure','Waved at a passing cloud','Polished the rain gauge','Logged the wind from the windsock','Predicted sunshine with confidence','Updated the weather map','Counted raindrops (lost count)','Checked the thermometer by the door'],
 Coach:['Morning stretches on the dojo mat','Ran a lap around the track','Drew new plays on the whiteboard','Cheered on a mini golf putt','Refilled the water bottles','Did twenty push-ups, then twenty more','Hung up a fresh towel','Gave the scarecrow a pep talk'],
 Luke:['Made a fresh stack of flashcards','Quizzed a friend on new words','Peeked through the lookout telescope','Sharpened every pencil in the cup','Drew a mind map on the chalkboard','Read two chapters by the window','Color-coded a page of notes','Took a well-earned study break'],
 Mark:['Brewed the first pot at the café','Chalked a new special on the menu','Scouted fresh ideas at the market','Tested a catchy new slogan','Handed out free cookie samples','Sketched a poster for the plaza','Wiped down every café table','Counted smiles at the counter'],
 Dos:['Restocked the magazine rack','Spotted a new trend at the market','Sorted ideas into Dos and Don\'ts','Tied up yesterday\'s papers','Updated the trend chart (going up!)','Swapped tips over lemonade','Flagged one big Don\'t','Fixed a wobbly newsstand shelf'],
 Gladdus:['Shelved a cart of returned books','Dusted the top shelf from the ladder','Stamped dates on new library cards','Recommended a mystery novel','Alphabetized the poetry corner','Fixed a squeaky reading chair','Read one page of every new book','Hushed a very loud crow'],
 ResI:['Skimmed the morning headlines','Clipped an interesting article','Tuned the radio to the news hour','Summed up the day on one card','Filed clippings by topic','Watched the ticker board blink','Shared a fun fact at the fire','Recycled a tall stack of papers'],
 Peter:['Measured twice, cut once','Sketched a new blueprint','Fixed a tiny bug in the village map','Tidied the workbench tools','Tested a fresh coat of paint','Stacked the building blocks','Oiled the little crane','Pushed a tiny site update']};
function seed6(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
function todayLog(key){const D=etDate(),r=seed6(key+'|'+D.y+'-'+D.m+'-'+D.d),pool=(LOG6[key]||LOG6.Friday).slice(),n=3+(r()<.5?1:0),out=[];
 for(let i=0;i<n;i++){const j=(r()*pool.length)|0;out.push({m:(6.5+i*1.8+r()*1.4)*60|0,s:pool.splice(j,1)[0]});}return out;}
function nowMin(){const h=etHour();let m=0;if(!(DEMO&&QS.get('hour')!==null))m=+new Date().toLocaleString('en-US',{timeZone:'America/New_York',minute:'numeric'})||0;return h*60+m;}
const hm=m=>String((m/60)|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function fillLog(){const ch=cardFor;if(!ch)return;let el=card.querySelector('.clog');if(!el){el=document.createElement('div');el.className='clog';card.appendChild(el);}
 const now=nowMin(),L=todayLog(ch.key).filter(e=>e.m<=now),k=ch.key+'|'+L.length;if(el.dataset.k===k)return;el.dataset.k=k;
 el.innerHTML='<div class="clt">📓 Today\'s log</div>'+(L.length?L.map(e=>'<div><span>'+hm(e.m)+'</span> '+esc(e.s)+'</div>').join(''):'<div class="cle">Still early. Nothing logged yet ☕</div>');
 let pb=card.querySelector('.cpk');if(!pb){pb=document.createElement('button');pb.type='button';pb.className='cpk';pb.onclick=e=>{e.stopPropagation();if(cardFor)openRoom(cardFor.key);};card.appendChild(pb);}pb.textContent='🏠 Peek inside';}
const fillCard6=fillCard;fillCard=function(){fillCard6();fillLog();};
// ---- house interiors (tap a house, or "Peek inside" on a card) ----
const RW=160,RH=96;let roomEl,roomCv,roomCx,roomKey=null,roomPrev=null;
const RK={ // tiny pixel furniture kit for the 160x96 rooms
 wall(c,col,trim){px(c,0,0,RW,64,col);for(let x=0;x<RW;x+=8)px(c,x,0,1,56,shade(col,-8));px(c,0,56,RW,8,trim||shade(col,-30));px(c,0,56,RW,1,shade(trim||col,30));},
 floor(c,col){px(c,0,64,RW,32,col);for(let y=68;y<RH;y+=6)px(c,0,y,RW,1,shade(col,-22));for(let y=64,i=0;y<RH;y+=6,i++)for(let x=(i%2)*14;x<RW;x+=28)px(c,x,y,1,6,shade(col,-22));},
 win(c,x,y,w,h){const n=isNight();px(c,x-2,y-2,w+4,h+4,'#5a3a20');px(c,x,y,w,h,n?'#1c2a5a':'#9fd4f4');if(n){px(c,x+3,y+3,1,1,'#fff6c0');px(c,x+w-5,y+5,1,1,'#ffffff');px(c,x+w-8,y+2,3,3,'#f4eec0');}else{px(c,x+3,y+4,7,2,'#ffffff');px(c,x+5,y+3,4,1,'#ffffff');}
  px(c,x+(w>>1),y,1,h,'#5a3a20');px(c,x,y+(h>>1),w,1,'#5a3a20');px(c,x-3,y+h+2,w+6,2,'#7a4a24');},
 bed(c,x,y,col,flip){px(c,x,y-4,36,6,P.out);px(c,x+1,y-3,34,4,col);px(c,x+1,y-3,34,1,shade(col,30));px(c,flip?x+27:x+1,y-4,8,3,'#f4eee0');px(c,flip?x+34:x-3,y-14,4,16,'#6b4526');px(c,flip?x+35:x-2,y-13,2,14,'#8a5a30');
  px(c,x,y+2,2,4,'#5a3a20');px(c,x+34,y+2,2,4,'#5a3a20');px(c,x+2,y+2,32,4,'rgba(0,0,0,.35)');},
 desk(c,x,y,w){px(c,x,y,w,3,'#7a4a24');px(c,x,y,w,1,'#9a6a3a');px(c,x+1,y+3,2,12,'#5a3a20');px(c,x+w-3,y+3,2,12,'#5a3a20');px(c,x+w-12,y+3,9,6,'#8a5a30');px(c,x+w-8,y+5,2,1,'#e8c050');},
 chair(c,x,y,col){px(c,x,y,8,2,col||'#8a5a30');px(c,x+6,y-8,2,8,col||'#8a5a30');px(c,x,y+2,1,6,'#5a3a20');px(c,x+6,y+2,1,6,'#5a3a20');},
 mon(c,x,y,scr){px(c,x,y,14,10,P.out);px(c,x+1,y+1,12,8,scr||'#3a8ad0');for(let i=0;i<3;i++)px(c,x+2,y+2+i*2,4+((x+i*5)%7),1,'rgba(255,255,255,.7)');px(c,x+6,y+10,2,2,P.out);px(c,x+4,y+12,6,1,P.out);},
 shelf(c,x,y,w,h){px(c,x,y,w,h,'#5a3a20');px(c,x+1,y+1,w-2,h-2,'#7a4a24');const bc=['#b84a3a','#3a72c8','#e8c050','#3f9a5a','#8a5ad0','#e07a30','#f4eee0'];
  for(let r=y+2;r<y+h-4;r+=9){px(c,x+1,r+7,w-2,1,'#5a3a20');for(let bx=x+2,i=0;bx<x+w-3;i++){const bw=2+((bx*7+r)%2),bh=5+((bx+r)%3);px(c,bx,r+7-bh,bw,bh,bc[(bx*3+r+i)%bc.length]);bx+=bw+((bx+r)%5===0?2:0);}}},
 rug(c,x,y,w,h,col){px(c,x,y,w,h,col);px(c,x+2,y+1,w-4,h-2,shade(col,25));px(c,x+4,y+2,w-8,h-4,col);},
 plant(c,x,y){px(c,x,y-4,6,5,'#b8483a');px(c,x+1,y-5,4,1,'#d86a50');px(c,x+2,y-12,2,7,'#3f9446');px(c,x-1,y-11,3,3,'#5bb04e');px(c,x+4,y-13,3,3,'#5bb04e');px(c,x+1,y-15,3,3,'#3f9446');},
 lamp(c,x,y){px(c,x,y-1,6,1,'#5a3a20');px(c,x+2,y-8,1,7,'#5a3a20');px(c,x,y-12,6,4,'#f0d060');if(isNight())glow(c,x+3,y-8,10,'rgba(255,220,120,.35)');},
 frame(c,x,y,w,h,col){px(c,x,y,w,h,'#5a3a20');px(c,x+1,y+1,w-2,h-2,col);},
 clock(c,x,y){px(c,x-3,y-3,7,7,P.out);px(c,x-2,y-2,5,5,'#f4eee0');px(c,x,y-2,1,3,P.out);px(c,x,y,2,1,P.out);},
 mug(c,x,y,col){px(c,x,y-3,3,3,col||'#f4eee0');px(c,x+3,y-2,1,1,col||'#f4eee0');}};
const ROOMS={
 Friday:{f:'Three screens, one plan, zero cables out of place.',d(c){RK.wall(c,'#5a6a8a','#3a4a6a');RK.floor(c,'#a0703a');RK.win(c,124,10,22,16);
  RK.frame(c,52,6,50,26,'#e8e0c8');[[55,9,'#ffe68a'],[63,9,'#ff9ad0'],[71,9,'#9ad0ff'],[79,9,'#ffe68a'],[55,18,'#9ad0ff'],[63,18,'#ffe68a'],[87,13,'#a0f0a0'],[93,20,'#ff9ad0']].forEach(([x,y,k])=>px(c,x,y,6,6,k));px(c,86,24,12,1,'#3a72c8');
  RK.desk(c,46,60,62);RK.mon(c,50,47,'#2a5a3a');RK.mon(c,66,45,'#3a72c8');RK.mon(c,82,47,'#2a5a3a');RK.mug(c,99,60,'#b8483a');RK.chair(c,70,72,'#3a3a4a');RK.rug(c,58,82,44,8,'#b8483a');
  RK.bed(c,4,80,'#3a72c8');RK.plant(c,140,70);RK.clock(c,112,14);px(c,150,40,1,16,'#c8ccd4');px(c,149,38,3,2,'#ff4040');}},
 Clima:{f:'The barometer says "fair". The window agrees.',d(c){RK.wall(c,'#9cc8e8','#6a98c0');[[14,12],[96,6]].forEach(([x,y])=>{px(c,x,y+2,16,4,'#ffffff');px(c,x+4,y,8,3,'#ffffff');});RK.floor(c,'#c8a070');RK.win(c,50,8,34,22);
  RK.desk(c,92,60,50);RK.mon(c,96,47,'#3a72c8');px(c,100,49,4,4,'#ffd84a');px(c,105,52,6,2,'#ffffff');px(c,120,46,10,10,P.out);px(c,121,47,8,8,'#f4eee0');px(c,125,48,1,4,'#b84a3a');px(c,126,51,2,1,P.out);
  px(c,134,52,3,8,'#e0e0e8');px(c,135,48,1,4,'#e0e0e8');px(c,10,30,3,18,'#f4eee0');px(c,11,38,1,10,'#e83a3a');px(c,9,47,5,3,'#e83a3a');
  RK.bed(c,6,84,'#e8f0ff');px(c,12,78,10,2,'#c8d8f0');px(c,22,77,8,2,'#c8d8f0');px(c,146,64,6,12,'#3a72c8');px(c,145,62,8,2,'#2a5aa0');RK.chair(c,112,72);}},
 Coach:{f:'Mat swept, plays drawn, water bottles full.',d(c){RK.wall(c,'#c8a070','#8a6040');px(c,0,64,RW,32,'#5a9a6a');for(let x=0;x<RW;x+=20)px(c,x,64,1,32,'#3f7a50');px(c,0,79,RW,1,'#3f7a50');
  RK.frame(c,56,8,46,26,'#f4f4f0');px(c,62,14,3,1,'#3a72c8');px(c,63,13,1,3,'#3a72c8');px(c,62,13,1,1,'#3a72c8');px(c,64,15,1,1,'#3a72c8');[[74,22],[90,14]].forEach(([x,y])=>{px(c,x,y,4,1,'#e83a3a');px(c,x,y+3,4,1,'#e83a3a');px(c,x,y,1,4,'#e83a3a');px(c,x+3,y,1,4,'#e83a3a');});line(c,66,16,74,22,'#2a2a2a');line(c,78,22,90,16,'#2a2a2a');
  px(c,26,0,1,14,'#5a3a20');px(c,21,14,11,26,P.out);px(c,22,15,9,24,'#c83a3a');px(c,22,18,9,1,'#e86a50');RK.win(c,124,10,20,14);
  px(c,110,60,30,2,'#5a3a20');px(c,112,56,8,3,'#3a3a3a');px(c,113,57,6,1,'#7a7a7a');px(c,124,56,8,3,'#3a3a3a');px(c,125,57,6,1,'#7a7a7a');px(c,111,62,2,8,'#5a3a20');px(c,137,62,2,8,'#5a3a20');
  px(c,44,82,3,7,'#3a9ae8');px(c,44,81,3,1,'#ffffff');RK.bed(c,60,88,'#f08a30');RK.desk(c,4,58,30);px(c,10,55,8,4,'#f4eee0');px(c,12,54,4,1,'#7a7a7a');}},
 Luke:{f:'Flashcards stacked, pencils sharp, telescope pointed at the sky.',d(c){RK.wall(c,'#7a8a6a','#556545');RK.floor(c,'#a0703a');RK.shelf(c,4,10,30,52);RK.win(c,108,8,30,22);
  px(c,116,40,14,3,'#c8a040');px(c,128,38,4,3,'#c8a040');px(c,121,43,1,13,'#5a3a20');px(c,118,55,8,1,'#5a3a20');
  RK.frame(c,44,8,50,26,'#2a4a3a');[[49,14,10],[49,20,16],[63,14,8],[63,26,12],[78,18,10]].forEach(([x,y,w])=>px(c,x,y,w,1,'#e8f0e0'));px(c,74,12,6,6,'#e8f0e0');px(c,75,13,4,4,'#2a4a3a');
  RK.desk(c,46,62,52);RK.lamp(c,50,62);px(c,60,59,14,3,'#f4eee0');px(c,67,59,1,3,'#c8c0b0');px(c,78,58,6,4,'#ffe68a');px(c,79,57,6,1,'#ff9ad0');px(c,88,56,2,6,'#3a72c8');px(c,90,57,2,5,'#e8c050');RK.chair(c,64,74);
  px(c,146,56,8,8,'#3a72c8');px(c,147,57,3,3,'#3f9a5a');px(c,151,60,2,2,'#3f9a5a');px(c,149,64,2,4,'#5a3a20');RK.bed(c,112,88,'#3f9a5a',true);RK.clock(c,100,14);}},
 Mark:{f:'Today\'s special is chalked up. The first pot is already gone.',d(c){RK.wall(c,'#e8d0b0','#a07a4a');for(let x=0;x<RW;x+=6)px(c,x,0,3,4,x%12?'#e05060':'#f4eee0');RK.floor(c,'#7a5030');
  RK.frame(c,10,10,40,26,'#2a2a2a');['#f4eee0','#ffe68a','#f4eee0','#9ad0ff'].forEach((k,i)=>px(c,14,15+i*5,14+((i*9)%14),1,k));px(c,40,14,6,6,'#b84a3a');
  px(c,56,44,64,20,'#6b4526');px(c,56,44,64,2,'#9a6a3a');px(c,60,48,56,1,'#5a3a20');px(c,64,32,14,12,'#c8ccd4');px(c,65,33,12,3,'#7a7a7a');px(c,68,38,2,5,'#3a3a3a');px(c,66,42,4,2,'#f4eee0');
  [84,90,96].forEach(x=>RK.mug(c,x,44,'#f4eee0'));px(c,102,34,16,10,'rgba(200,230,255,.6)');px(c,104,40,4,3,'#e8a040');px(c,110,40,5,3,'#c86a3a');
  px(c,126,26,10,6,'#e83a3a');px(c,124,27,2,4,'#e83a3a');px(c,136,25,3,8,'#f4eee0');RK.win(c,128,6,20,14);
  px(c,24,76,16,2,'#7a4a24');px(c,31,78,2,10,'#5a3a20');px(c,27,88,10,1,'#5a3a20');RK.mug(c,28,76,'#ffffff');RK.chair(c,12,80);RK.bed(c,118,90,'#e05060',true);RK.plant(c,148,62);}},
 Dos:{f:'Fresh issues on the rack. Two lists by the till: Dos and Don\'ts.',d(c){RK.wall(c,'#d8c8a0','#9a8a60');for(let x=0;x<RW;x+=10)px(c,x,0,5,56,'#d0bf94');RK.floor(c,'#8a6040');
  for(let r=0;r<3;r++){px(c,6,14+r*14,40,2,'#5a3a20');for(let i=0;i<5;i++)px(c,8+i*8,4+r*14,6,10,['#e05060','#3a72c8','#f0c020','#3f9a5a','#8a5ad0'][(i+r)%5]);}
  RK.frame(c,56,8,30,22,'#f4f4f0');line(c,59,26,66,20,'#3f9a5a');line(c,66,20,72,23,'#3f9a5a');line(c,72,23,82,11,'#3f9a5a');px(c,81,11,3,1,'#3f9a5a');
  RK.frame(c,92,8,14,14,'#f4f4f0');line(c,95,15,97,18,'#3f9a5a');line(c,97,18,102,11,'#3f9a5a');RK.frame(c,108,8,14,14,'#f4f4f0');line(c,111,11,118,18,'#e83a3a');line(c,118,11,111,18,'#e83a3a');
  [[50,70],[50,64],[62,70]].forEach(([x,y])=>{px(c,x,y,10,6,'#e8e0c8');px(c,x,y+2,10,1,'#c8a040');px(c,x+4,y,1,6,'#c8a040');});
  RK.desk(c,74,60,40);px(c,82,54,14,6,'#3a3a3a');px(c,83,55,12,4,'#9ad0ff');px(c,80,60,18,1,'#2a2a2a');RK.chair(c,90,72);RK.bed(c,120,88,'#f0c020',true);RK.win(c,130,6,20,14);}},
 Gladdus:{f:'Every book in its place, and a comfy chair for whoever needs one.',d(c){RK.wall(c,'#8a5a3a','#5a3a20');RK.floor(c,'#6b4526');RK.shelf(c,4,4,40,58);RK.shelf(c,46,4,40,58);line(c,70,6,80,62,'#c8a060');line(c,74,6,84,62,'#c8a060');for(let i=1;i<6;i++){const yy=6+i*9;line(c,70+i*1.6,yy,74+i*1.6,yy,'#c8a060');}
  px(c,94,30,22,26,'#7a4a24');for(let r=0;r<4;r++)for(let i=0;i<3;i++){px(c,96+i*7,32+r*6,5,4,'#9a6a3a');px(c,98+i*7,34+r*6,1,1,'#e8c050');}
  px(c,118,66,18,14,'#b84a3a');px(c,116,62,4,18,'#8a2a20');px(c,134,62,4,18,'#8a2a20');px(c,118,60,18,8,'#c85a4a');RK.lamp(c,140,74);RK.rug(c,96,84,48,8,'#3a72c8');
  RK.bed(c,4,88,'#8a5ad0');RK.desk(c,50,66,36);px(c,56,62,8,4,'#b84a3a');px(c,57,60,6,2,'#3a72c8');px(c,70,63,4,3,'#3a3a3a');RK.win(c,124,8,24,18);}},
 ResI:{f:'The headlines are clipped, filed and summed up on one card.',d(c){RK.wall(c,'#a8b8a0','#6a7a62');RK.floor(c,'#a0703a');
  px(c,40,6,60,24,P.out);px(c,42,8,56,20,'#14241a');line(c,44,24,54,18,'#5bd06a');line(c,54,18,62,21,'#5bd06a');line(c,62,21,74,12,'#5bd06a');line(c,74,12,82,15,'#e83a3a');line(c,82,15,94,10,'#5bd06a');
  RK.desk(c,6,60,44);RK.mon(c,10,47,'#3a72c8');px(c,28,56,14,4,'#f4eee0');px(c,30,55,14,1,'#e8e0c8');px(c,108,44,16,10,'#7a4a24');px(c,110,46,6,6,'#3a3a3a');px(c,118,46,4,2,'#e8c050');px(c,118,49,4,2,'#e8c050');px(c,120,38,1,6,'#9a9a9a');
  px(c,104,54,24,2,'#5a3a20');px(c,106,56,2,8,'#5a3a20');px(c,124,56,2,8,'#5a3a20');
  px(c,62,70,22,14,'#3f6a8a');px(c,60,66,4,18,'#2f5a7a');px(c,82,66,4,18,'#2f5a7a');px(c,62,64,22,8,'#4f7a9a');px(c,92,82,20,2,'#7a4a24');px(c,94,80,14,2,'#f4eee0');px(c,94,84,2,5,'#5a3a20');px(c,108,84,2,5,'#5a3a20');
  [0,1,2,3].forEach(i=>px(c,140,82-i*3,12,3,i%2?'#e8e0c8':'#f4eee0'));RK.bed(c,118,70,'#8a5ad0',true);RK.win(c,130,8,20,14);RK.plant(c,22,90);}},
 Peter:{f:'Blueprints up, tools tidy, the next build already sketched.',d(c){RK.wall(c,'#c8b48a','#8a7450');for(let x=4;x<RW;x+=16)px(c,x,0,3,56,'#b09a70');RK.floor(c,'#8a7a60');
  RK.frame(c,8,8,40,26,'#2a5aa0');[[12,14,30],[12,22,20],[12,28,26]].forEach(([x,y,w])=>px(c,x,y,w,1,'#c8e0ff'));px(c,34,14,1,12,'#c8e0ff');px(c,26,18,8,1,'#c8e0ff');
  px(c,54,58,56,3,'#9a6a3a');px(c,56,61,2,14,'#6b4526');px(c,106,61,2,14,'#6b4526');px(c,54,40,56,2,'#6b4526');px(c,60,42,2,6,'#7a7a7a');px(c,58,48,6,3,'#3a3a3a');px(c,70,42,1,8,'#c8a040');px(c,68,49,5,2,'#9a9a9a');px(c,80,42,10,1,'#9a9a9a');px(c,80,43,8,4,'#c8ccd4');
  RK.mon(c,92,46,'#1a1a2a');[['#ff9ad0',0],['#9ad0ff',2],['#ffe68a',4],['#a0f0a0',6]].forEach(([k,o])=>px(c,94+(o%4),48+o,6,1,k));
  [[14,86,'#e86a3a'],[22,86,'#e86a3a'],[18,80,'#e8c050']].forEach(([x,y,k])=>{px(c,x,y,8,6,k);px(c,x,y,8,1,shade(k,30));});px(c,36,76,7,10,'#f08a30');px(c,35,86,9,2,'#f08a30');px(c,37,80,5,1,'#ffffff');
  px(c,62,80,14,8,'#c83a3a');px(c,66,78,6,2,'#3a3a3a');RK.bed(c,118,88,'#4a8a3a',true);RK.win(c,126,8,22,16);}}};
const SOCK={x:72,y:91,w:8,h:5};
function drawRoom(){const k=roomKey,c=roomCx;if(!k||!c)return;c.clearRect(0,0,RW,RH);ROOMS[k].d(c);
 if(k==='Coach'&&!EGGS.includes('sock')){px(c,72,90,6,2,'#ffffff');px(c,76,91,3,3,'#ffffff');px(c,72,90,2,2,'#e83a3a');px(c,76,93,3,1,'#e83a3a');}
 const ch=bots.find(o=>o.key===k);if(ch&&isHome(ch)&&!(k==='Picasso'&&ch.state==='asleep')){const pz=ROOMS[k].pos,o=Object.assign({},ch,{x:k==='Coach'?40:(pz?pz.x:RW/2+6),y:k==='Coach'?78:(pz?pz.y:84),moving:false,dir:pz?pz.dir:1});try{drawChar(c,o,clock);}catch(e){}}
 if(isNight()){c.fillStyle='rgba(20,30,70,.18)';c.fillRect(0,0,RW,RH);}}
function roomSize(){const vw=window.innerWidth,vh=window.innerHeight,w=Math.max(200,Math.min(620,vw*.92-24,(vh*.9-96)*RW/RH));roomCv.style.width=Math.round(w)+'px';roomCv.style.height=Math.round(w*RH/RW)+'px';}
function openRoom(k){if(!ROOMS[k])return;closeCard();roomKey=k;roomPrev=document.activeElement;const ch=bots.find(o=>o.key===k);
 roomEl.querySelector('.rt').textContent='🏠 '+(SIGNS[k]||k);roomEl.querySelector('.rf').textContent=ROOMS[k].f;
 roomEl.querySelector('.rs').textContent=ch?(isHome(ch)||ch.state==='asleep'?ch.name+' is home.':ch.name+' is out: '+actText(ch).replace(/^./,m=>m.toLowerCase())+'.'):'';
 roomSize();drawRoom();roomEl.classList.remove('hide');snd('tap');setTimeout(()=>roomEl.querySelector('.cx').focus(),0);}
function closeRoom(){if(!roomKey)return;roomKey=null;roomEl.classList.add('hide');if(roomPrev&&roomPrev.focus)try{roomPrev.focus();}catch(e){}roomPrev=null;}
function roomTap(e){if(roomKey!=='Coach'||EGGS.includes('sock'))return;const r=roomCv.getBoundingClientRect(),x=(e.clientX-r.left)*RW/r.width,y=(e.clientY-r.top)*RH/r.height,pad=MOBILE?5:3;
 if(x>=SOCK.x-pad&&x<=SOCK.x+SOCK.w+pad&&y>=SOCK.y-pad-2&&y<=SOCK.y+SOCK.h+pad){const h=HOUSES.Coach;foundEgg('sock',h.x+h.w/2,h.y+10);roomEl.querySelector('.rf').textContent='🧦 Found it! Coach has been looking for that one all week.';snd('boing');drawRoom();}}
(function(){roomEl=document.createElement('div');roomEl.id='room';roomEl.className='hide';roomEl.setAttribute('role','dialog');roomEl.setAttribute('aria-modal','true');roomEl.setAttribute('aria-labelledby','roomT');
 roomEl.innerHTML='<div class="rbox"><button class="cx" type="button" aria-label="Close">×</button><div class="rt" id="roomT"></div><canvas width="'+RW+'" height="'+RH+'" aria-hidden="true"></canvas><div class="rs"></div><div class="rf"></div></div>';
 document.body.appendChild(roomEl);roomCv=roomEl.querySelector('canvas');roomCx=roomCv.getContext('2d');
 roomEl.querySelector('.cx').onclick=e=>{e.stopPropagation();closeRoom();};roomEl.addEventListener('click',e=>{if(e.target===roomEl)closeRoom();});roomCv.addEventListener('click',roomTap);
 document.addEventListener('keydown',e=>{if(!roomKey)return;if(e.key==='Escape'){e.preventDefault();closeRoom();}else if(e.key==='Tab'){e.preventDefault();roomEl.querySelector('.cx').focus();}},true);
 window.addEventListener('resize',()=>{if(roomKey)roomSize();});})();
// ---- reset eggs (custom confirm) ----
function resetEggs(){EGGS=[];CL={t:0,last:null,given:{}};try{localStorage.removeItem('bhEggs');localStorage.removeItem('bhClue');}catch(e){}eggCount();clueUI();if(clueEl)clueEl.classList.add('hide');showToast('🥚 Eggs reset. Happy hunting!');if(roomKey)drawRoom();}
(function(){const row=document.getElementById('eggrow');if(!row)return;const rb=document.createElement('button');rb.id='eggreset';rb.type='button';rb.textContent='↺ Reset';rb.title='Reset found eggs';rb.setAttribute('aria-label','Reset found eggs');row.appendChild(rb);
 const cf=document.createElement('div');cf.id='eggconf';cf.className='hide';cf.setAttribute('role','alertdialog');cf.setAttribute('aria-label','Reset eggs?');
 cf.innerHTML='<div>Reset all found eggs and clues? This can\'t be undone.</div><button type="button" class="yes">Yes, reset</button><button type="button" class="no">Cancel</button>';row.after(cf);
 const hide=()=>{cf.classList.add('hide');rb.focus();};rb.onclick=()=>{cf.classList.remove('hide');cf.querySelector('.no').focus();};
 cf.querySelector('.no').onclick=hide;cf.querySelector('.yes').onclick=()=>{resetEggs();hide();};cf.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});})();
// ===== ROUND 7 START (generated from r7/*.js) =====
// ---- Round 7: shared helpers ----
const R7={mail:{},done:{},fx:[],statue:null,bal:null,bot2:null};
const EVOBST=[]; // temporary obstacles (food truck, movie screen, grill...): call buildPass() after changing them
{const w0=walkable;walkable=function(x,y){if(!w0(x,y))return false;for(const o of EVOBST)if(x>o.x-2&&x<o.x+o.w+2&&y>o.y-1&&y<o.y+o.h+2)return false;return true;};}
const GL={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',K:'101110100110101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',Y:'101101010010010',
 0:'111101101101111',1:'010110010010111',2:'110001010100111',3:'110001010001110',4:'101101111001001',5:'111100110001110',6:'011100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001110',':':'000010000010000','>':'100010001010100','<':'001010100010001','-':'000000111000000'};
function txt(c,s,x,y,col){s=String(s).toUpperCase();for(let i=0;i<s.length;i++){const g3=GL[s[i]];if(g3)for(let k=0;k<15;k++)if(g3[k]==='1')px(c,x+i*4+k%3,y+((k/3)|0),1,1,col);}}
const txtW=s=>String(s).length*4-1;
function ease(p){p=Math.max(0,Math.min(1,p));return p*p*(3-2*p);}
function pick(a){return a[(Math.random()*a.length)|0];}
function mulb(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// Eastern wall clock (h, m, s), cached per second; ?demo&hour= keeps the real minutes
const ETC={t:0,h:12,m:0,s:0};
function etClock(){const n=Date.now();if(n-ETC.t<500)return ETC;ETC.t=n;
 try{const p=new Date(n).toLocaleString('en-US',{timeZone:'America/New_York',hour12:false,hour:'numeric',minute:'numeric',second:'numeric'}).split(':').map(Number);ETC.h=p[0]%24;ETC.m=p[1]||0;ETC.s=p[2]||0;}catch(e){}
 const q=DEMO?QS.get('hour'):null;if(q!==null&&q!==''&&!isNaN(+q)){ETC.h=((+q%24)+24)%24;}
 return ETC;}
const DOW=new Date(Date.UTC(DT.y,DT.m-1,DT.d)).getUTCDay(); // 0 Sun .. 6 Sat (Eastern date)
const HOUSE_KEYS=Object.keys(HOUSES);
function frontOf(k){const d=door(HOUSES[k]);return {x:d.x+9,y:d.y+7};}
// ---- extra sounds ----
Object.assign(SFX,{hoot:d=>{tone([420,360],.28,'sine',.07,null,d);tone([420,340],.4,'sine',.07,null,d+.42);},
 flash:d=>{noise(.12,.08,6000,'highpass',d);tone(2200,.05,'square',.02,null,d);},
 chime:d=>{tone(784,.9,'sine',.05,null,d);tone(1175,.9,'sine',.03,null,d);},
 bell:d=>{tone(1480,.18,'sine',.05,null,d);tone(1976,.2,'sine',.03,null,d+.05);},
 whoosh:d=>{noise(.5,.06,1200,'bandpass',d,.8);},
 honk:d=>{tone(260,.16,'square',.04,null,d);tone(330,.22,'square',.04,null,d+.18);},
 build7:d=>{noise(.08,.12,2400,'bandpass',d,2);tone(180,.1,'sine',.1,90,d);}});
// small helpers for effects
function r7fxAdd(k,x,y,d,extra){fx.push(Object.assign({k,x,y,t0:clock,d:d||800},extra||{}));}
FX3.flash=(c,e,p)=>{const r=Math.round(2+p*9);c.globalAlpha=1-p;px(c,e.x-r,e.y,r*2+1,1,'#ffffff');px(c,e.x,e.y-r,1,r*2+1,'#ffffff');px(c,e.x-1,e.y-1,3,3,'#ffffff');px(c,e.x-r/2|0,e.y-r/2|0,r,r,'rgba(255,255,255,.55)');c.globalAlpha=1;};
FX3.poof=(c,e,p)=>{c.globalAlpha=1-p;for(let i=0;i<9;i++){const a=i/9*Math.PI*2+e.x,r=2+p*12,x=e.x+Math.cos(a)*r,y=e.y-4-p*8+Math.sin(a)*r*.6,s=3-Math.floor(p*2);px(c,x,y,s,s,i%2?(e.col||'#6a4a9a'):'#b8a0d8');}c.globalAlpha=1;};
FX3.env=(c,e,p)=>{const x=e.x+(e.x1-e.x)*p,y=e.y+(e.y1-e.y)*p-Math.sin(p*Math.PI)*8;px(c,x-2,y-1,5,4,'#f4eee0');px(c,x-2,y-1,5,1,'#c8c0b0');px(c,x-1,y,1,1,'#c84a3a');};
FX3.snow=(c,e,p)=>{const x=e.x+(e.x1-e.x)*p,y=e.y+(e.y1-e.y)*p-Math.sin(p*Math.PI)*(e.arc||12);px(c,x-1,y-1,3,3,'#ffffff');px(c,x-1,y+1,3,1,'#cfe0f4');};
FX3.snowpuff=(c,e,p)=>{c.globalAlpha=1-p;for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=2+p*9;px(c,e.x+Math.cos(a)*r,e.y-3+Math.sin(a)*r*.6-p*4,2,2,'#ffffff');}c.globalAlpha=1;};
FX3.leafs=(c,e,p)=>{c.globalAlpha=1-p*p;for(let i=0;i<6;i++){const q=i*1.7+e.x,x=e.x+Math.cos(q)*8*p+Math.sin(p*9+i)*2,y=e.y+p*18+i%3*3;px(c,x,y,2,1,['#3f9446','#5bb04e','#d0662a'][i%3]);}c.globalAlpha=1;};

// ---- Round 7: train visitors (a train every 5 minutes, one visitor per stop, rotating cast) ----
const CAST=['mail','truck','musician','tourist','stranger'];
const LEAVE={mail:178,truck:200,musician:236,tourist:240,stranger:130};
function castOf(n){const f=DEMO?QS.get('visitor'):null;if(f&&CAST.includes(f))return f;return CAST[((n%5)+5)%5];}
const TRUCKX=361,TRUCK_OB={x:345,y:160,w:31,h:15};
const BR={};
function dist2(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function vWalk(v,dt){if(!v.path||!v.path.length){v.moving=false;return false;}
 const p=v.path[0],dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy),sp=(DEMO?2:1)*(v.spd||15)*dt/1000;v.moving=true;
 if(d<=sp){v.x=p.x;v.y=p.y;v.path.shift();}else{v.x+=dx/d*sp;v.y+=dy/d*sp;if(Math.abs(dx)>.3)v.dir=dx<0?-1:1;}
 if(!v.path.length){v.path=null;v.moving=false;return false;}return true;}
function vGo(v,to){const p=findPath(v,to);if(p&&p.length){v.path=p;return true;}return false;}
function randTile(){for(let k=0;k<30;k++){const tx=(3+Math.random()*44)|0,ty=(4+Math.random()*29)|0;if(PASS[ty]&&PASS[ty][tx])return {x:tx*T+4,y:ty*T+6};}return {x:200,y:90};}
function mailOrder(){let cur=PLAT,left=HOUSE_KEYS.slice(),out=[];while(left.length){left.sort((a,b)=>dist2(frontOf(a),cur)-dist2(frontOf(b),cur));const k=left.shift();out.push(k);cur=frontOf(k);}return out;}
const VLOOKS={mail:{hat:'#2a4a8a',shirt:'#3a62b8',satchel:true},musician:{hat:'#9a3a2a',shirt:'#e0a838',scarf:true},tourist:{hat:'#e8d080',shirt:'#e8584a'},stranger:{hat:'#2a1f3d',shirt:'#2a1f3d'},truck:{hat:'#fff',shirt:'#e05a3a'}};
function mkV7(n,s,late,age){const type=castOf(n),r=((n*2654435761)>>>0)%9973;
 const v={n,type,x:PLAT.x-8+(r%16),y:PLAT.y,dir:-1,moving:false,phase:r%7,path:null,wait:600,r6d:drawV7,vis:true,r,pause:0,look:VLOOKS[type],spd:type==='stranger'?10:15};
 if(type==='truck'){v.x=age<10?450:TRUCKX;v.y=175;v.dir=-1;return v;}
 if(!late&&age>18){const p=randTile();v.x=p.x;v.y=p.y;}
 if(type==='mail'){v.order=mailOrder();v.i=-1;v.round=0;}
 if(type==='tourist'){v.snaps=0;v.snapAt=0;}
 if(type==='stranger'){const p=late?null:randTile();if(p&&age>18){v.x=p.x;v.y=p.y;}v.wait=2000;}
 return v;}
function endV7(v){if(v.type==='truck'&&v.park){v.park=false;truckObst(false);}
 if(v.type!=='truck'&&v.type!=='stranger'&&!v.gone)fx.push({k:'sparkle',x:v.x,y:v.y-10,t0:clock,d:600});
 if(R7.musician===v)R7.musician=null;}
function truckObst(on){const i=EVOBST.indexOf(TRUCK_OB);if(on&&i<0)EVOBST.push(TRUCK_OB);if(!on&&i>=0)EVOBST.splice(i,1);buildPass();
 if(!on)for(const q of R7.queue)q.by=null;}
R7.queue=[{x:365,y:181,dir:-1,kind:'queue',go:'the food truck',text:'Waiting in line at the food truck'},{x:355,y:182,dir:1,kind:'queue',go:'the food truck',text:'Waiting in line at the food truck'},{x:375,y:182,dir:-1,kind:'queue',go:'the food truck',text:'Waiting in line at the food truck'}];
function leaveBrain(v,dt){if(!v.toPlat){v.toPlat=true;if(!vGo(v,{x:PLAT.x+((v.n%5)-2)*6,y:PLAT.y})){v.x=PLAT.x;v.y=PLAT.y;}}
 if(vWalk(v,dt))return;v.dir=-1;}
BR.mail=(v,dt,age)=>{if(age>=LEAVE.mail)v.leaving=true;if(v.leaving)return leaveBrain(v,dt);
 if(vWalk(v,dt))return;if(v.pause>0){v.pause-=dt;return;}
 if(v.at){const k=v.order[v.i],f=frontOf(k);
  if(v.round===0){R7.mail[k]=clock;fx.push({k:'env',x:v.x+v.dir*4,y:v.y-10,x1:f.x+1,y1:f.y-8,t0:clock,d:600});ftext('📬',f.x,f.y-16,1500);}
  else{R7.mail[k]=0;fx.push({k:'env',x:f.x+1,y:f.y-8,x1:v.x,y1:v.y-10,t0:clock,d:600});}
  snd('bell');v.at=false;v.pause=1400;return;}
 v.i++;if(v.i>=v.order.length){if(v.round===0){v.round=1;v.i=0;v.order=v.order.slice().reverse();ftext('📨 Pickup round!',v.x,v.y-26,1800);}else{v.leaving=true;return;}}
 v.at=vGo(v,frontOf(v.order[v.i]));};
BR.tourist=(v,dt,age)=>{if(age>=LEAVE.tourist)v.leaving=true;if(v.leaving)return leaveBrain(v,dt);
 if(vWalk(v,dt))return;
 if(v.flashAt&&clock>=v.flashAt){v.flashAt=0;fx.push({k:'flash',x:v.x+v.dir*6,y:v.y-14,t0:clock,d:420});snd('flash');ftext('📸',v.x+v.dir*6,v.y-26,900);}
 if(v.st==='going'){v.st='snap';v.dir=v.look2.tx>v.x?1:-1;v.nextAt=clock+800;return;}
 if(v.st==='snap'){if(clock>=v.nextAt){if(v.snaps>0){v.snaps--;v.cam=clock+1100;v.flashAt=clock+600;v.nextAt=clock+2300;}else v.st='idle';}return;}
 const L=pick(LANDM);if(vGo(v,L)){v.look2=L;v.st='going';v.snaps=1+((Math.random()*2)|0);}};
const LANDM=[{x:176,y:152,tx:200,ty:128},{x:60,y:170,tx:87,ty:200},{x:244,y:164,tx:225,ty:112},{x:300,y:176,tx:324,ty:205},{x:112,y:229,tx:81,ty:246},{x:250,y:100,tx:282,ty:130},{x:196,y:101,tx:200,ty:70},{x:340,y:90,tx:392,ty:88}];
const MSP=[{x:178,y:152,dir:1},{x:222,y:150,dir:-1}];
BR.musician=(v,dt,age)=>{if(age>=LEAVE.musician)v.leaving=true;if(v.leaving){v.play=false;if(R7.musician===v)R7.musician=null;return leaveBrain(v,dt);}
 if(vWalk(v,dt)){v.play=false;return;}
 if(v.si===undefined){v.si=0;v.spotT=0;}
 const sp=MSP[v.si];if(Math.hypot(v.x-sp.x,v.y-sp.y)>3){if(!vGo(v,sp)){v.x=sp.x;v.y=sp.y;}return;}
 if(!v.spotT)v.spotT=clock+50000;else if(clock>v.spotT){v.si=(v.si+1)%MSP.length;v.spotT=0;return;}
 v.dir=sp.dir;v.play=true;R7.musician=v;
 if(!v.noteT||clock>v.noteT){v.noteT=clock+650;fx.push({k:'note',x:v.x+v.dir*8+(Math.random()*8-4),y:v.y-18,t0:clock,d:1500});}
 if(!v.sayT||clock>v.sayT){v.sayT=clock+rint(9000,16000);ftext(pick(['♪ la la la ♪','🎸 strum strum','♫ Hollow blues ♫','🎶 Requests?']),v.x,v.y-28,2200);}};
BR.stranger=(v,dt,age)=>{if(v.gone)return;
 if(age>=LEAVE.stranger&&!v.moving){v.gone=true;v.goneAt=clock;R7.done[v.n]=true;fx.push({k:'poof',x:v.x,y:v.y,t0:clock,d:1200});for(let i=0;i<3;i++)smoke.push({x:v.x+i*3-3,y:v.y-8,t0:clock+i*120,dark:true});ftext('…',v.x,v.y-26,1500);return;}
 if(vWalk(v,dt))return;v.wait-=dt;if(v.wait>0)return;v.wait=rint(3500,8000);if(Math.random()<.35)ftext(pick(['…','👁️','*mysterious silence*','…hm.']),v.x,v.y-28,1800);vGo(v,randTile());};
BR.truck=(v,dt,age)=>{const a0=10,a1=17,l0=LEAVE.truck,l1=l0+16;
 if(age<a0)v.x=450;
 else if(age<a1){v.x=lerp(450,TRUCKX,ease((age-a0)/(a1-a0)));v.moving=true;if(!v.honked&&v.x<420){v.honked=true;snd('honk');}}
 else if(age<l0){v.x=TRUCKX;v.moving=false;if(!v.park){v.park=true;truckObst(true);ftext('🌮 Food truck is open!',TRUCKX,150,2600);}}
 else if(age<l1){if(v.park){v.park=false;truckObst(false);snd('honk');}v.x=lerp(TRUCKX,-45,ease((age-l0)/(l1-l0)));v.moving=true;}
 else{v.gone=true;v.goneAt=clock;R7.done[v.n]=true;}};
function visitorsTick(dt){const {s,n}=trainT();R6.n6=n%3;const want={[n-1]:s<TR.dep-6,[n]:s>=9};
 for(const k in R6.V){const v=R6.V[k];if(!want[k]||(v.gone&&clock-v.goneAt>1500)){endV7(v);R7.done[k]=true;delete R6.V[k];}}
 for(const k of [n-1,n]){if(!want[k]||R6.V[k]||R7.done[k])continue;const age=(n-k)*TR.P+s;
  if(castOf(k)==='truck'&&age>=LEAVE.truck+16){R7.done[k]=true;continue;}
  const v=mkV7(k,s,k===n-1,age);R6.V[k]=v;if(k===n&&s<12&&v.type!=='truck'){v.x=TR.stop+44;ftext('👋 '+({mail:'Special delivery!',musician:'Got a song for you!',tourist:'Wow, what a view!',stranger:'…'})[v.type],v.x,v.y-24,2200);}}
 for(const k in R6.V){const v=R6.V[k];BR[v.type](v,dt,(n-v.n)*TR.P+s);}}
// ---- visitor art ----
function drawV7(c,v,t){if(v.gone)return;if(v.type==='truck'){drawTruck(c,v,t);return;}if(v.type==='stranger'){drawStranger(c,v,t);return;}
 drawChar(c,v,t);const x=Math.round(v.x),y=Math.round(v.y),f=v.dir<0?-1:1;
 if(v.type==='mail'){px(c,x-f*5-(f<0?0:0),y-11,1,1,'#fff');if(!v.leaving&&v.round===0&&!v.at){px(c,x+f*5,y-8,4,3,'#f4eee0');px(c,x+f*5,y-8,4,1,'#c8c0b0');}}
 if(v.type==='tourist'){px(c,x-3,y-7,2,1,'#ffe060');px(c,x+1,y-6,2,1,'#ffe060');px(c,x-6,y-17,12,1,'#c8a850');px(c,x-6,y-18,12,1,'#e8d080');
  const up=v.cam&&clock<v.cam;const cx=x+f*(up?4:3),cy=y-(up?15:7);px(c,cx-2,cy,5,3,'#1a1a1e');px(c,cx-1,cy+1,2,1,'#c8d0e0');px(c,cx-2,cy-1,2,1,'#6a6a72');}
 if(v.type==='musician'){const gx=x+f*4,gy=y-5;px(c,gx-2,gy-1,5,4,'#b8742e');px(c,gx-1,gy,3,2,'#e0a050');px(c,gx,gy+1,1,1,'#2a1d14');
  const sw=v.play?Math.sin(t/110)*1:0;for(let i=0;i<8;i++)px(c,gx+f*(2+i)+0,gy-1-Math.floor(i*.6)+(sw|0)*0,1,1,'#6b4526');px(c,gx+f*10,gy-6,2,2,'#6b4526');
  if(v.play){px(c,x-f*10-3,y-1,6,2,'#2a2a2a');px(c,x-f*10-2,y-2,4,1,'#3a3a3a');if(Math.floor(t/900)%3===0)px(c,x-f*10,y-3,1,1,'#ffd34a');px(c,x-f*10+1,y-1,1,1,'#ffd34a');}}}
function drawStranger(c,v,t){const x=Math.round(v.x),y=Math.round(v.y),m=v.moving,bob=m?0:(Math.floor(t/700)%2),sw=m?Math.floor(t/180)%2:0,f=v.dir<0?-1:1;
 px(c,x-5,y-1,11,2,'rgba(0,0,0,.28)');
 for(let i=0;i<14;i++){const w=3+Math.floor(i*.55),yy=y-15+i+bob*(i<6?1:0),sh=i>10?(sw?1:-1):0,col=i%5===4?'#3a2a55':'#2a1f3d';px(c,x-w+sh,yy,w*2+1,1,col);px(c,x-w+sh,yy,1,1,'#120a1c');px(c,x+w+sh,yy,1,1,'#120a1c');}
 px(c,x-5+(sw?1:0),y-1,10,1,'#120a1c');
 px(c,x-4,y-22+bob,9,8,'#2a1f3d');px(c,x-3,y-23+bob,7,1,'#3a2a55');px(c,x-5,y-20+bob,1,6,'#120a1c');px(c,x+5,y-20+bob,1,6,'#120a1c');px(c,x-3,y-20+bob,7,5,'#0c0614');
 const blink=Math.floor(t/110)%38===0;if(!blink){px(c,x-2+(f>0?1:0),y-18+bob,1,2,'#ffe060');px(c,x+1+(f>0?1:0),y-18+bob,1,2,'#ffe060');}
 px(c,x-1,y-24+bob,3,1,'#120a1c');}
function drawTruck(c,v,t){const x0=Math.round(v.x)-15,y=175,y0=y-18,mv=v.moving,wb=mv?Math.floor(t/80)%2:0,night=isNight();
 if(v.x>440||v.x<-44)return;
 px(c,x0+1,y-2,31,3,'rgba(0,0,0,.28)');
 const wheel=wx=>{px(c,wx-2,y-6,5,5,'#1e1a18');px(c,wx-1,y-5,3,3,'#3a3a40');px(c,wx,y-4+wb,1,1,'#9a9a9a');};
 px(c,x0+9,y0+1,22,15,P.out);px(c,x0+10,y0+2,20,13,'#f4e8cc');px(c,x0+10,y0+2,20,1,'#fffaf0');px(c,x0+10,y0+13,20,2,'#d8c8a0');px(c,x0+10,y0+11,20,1,'#e05a3a');
 px(c,x0,y0+7,11,9,P.out);px(c,x0+1,y0+8,9,7,'#e05a3a');px(c,x0+1,y0+8,9,1,'#f08060');px(c,x0+1,y0+9,4,3,'#9ad0f0');px(c,x0+1,y0+9,2,1,'#d8f4ff');px(c,x0+5,y0+9,1,5,P.out);
 px(c,x0,y0+14,2,2,'#c8c8d0');px(c,x0+30,y0+13,2,2,'#c82a2a'); // bumpers
 px(c,x0+13,y0+4,14,7,P.out);px(c,x0+14,y0+5,12,5,'#3a2a20'); // serving window
 const open=!mv;if(open){px(c,x0+14,y0+5,12,5,night?'#ffd890':'#6a4a30');px(c,x0+18,y0+6,5,4,P.skin);px(c,x0+17,y0+3,7,3,'#ffffff');px(c,x0+18,y0+2,5,1,'#ffffff');px(c,x0+19,y0+8,1,1,'#2a1d14');px(c,x0+22,y0+8,1,1,'#2a1d14');px(c,x0+20,y0+9,2,1,'#c83a50');}
 px(c,x0+14,y0+10,12,1,'#8a5a30'); // counter
 for(let i=0;i<14;i+=2){px(c,x0+13+i,y0+3,2,2,'#e05a3a');px(c,x0+14+i,y0+3,1,2,'#ffffff');}px(c,x0+13,y0+5,14,1,'rgba(0,0,0,.25)'); // awning
 px(c,x0+12,y0-6,19,8,P.out);px(c,x0+13,y0-5,17,6,'#2a3a32');txt(c,'EATS',x0+15,y0-4,'#ffe68a');px(c,x0+14,y0+2,1,1,'#5a3a20');px(c,x0+28,y0+2,1,1,'#5a3a20'); // roof sign
 px(c,x0+10,y0-1,3,3,'#8a8a92');px(c,x0+10,y0-1,3,1,'#b8b8c0'); // roof vent
 wheel(x0+5);wheel(x0+25);
 if(open&&night)glow(c,x0+20,y0+7,14,'rgba(255,200,120,.25)');
 if(open)for(let i=0;i<3;i++){const p=((t/900)+i/3)%1;px(c,x0+10+Math.sin(p*6+i)*2,y0-3-p*10,2,2,`rgba(235,235,235,${(.7-p*.6).toFixed(2)})`);}
 if(mv&&v.x>TRUCKX+2){px(c,x0-2,y-9,2,2,'#ffe68a');}
}

// ---- Round 7: town upgrades: east gate, 2nd street, streetlights, mailboxes, park, clock tower, bigger station ----
let SCENE='town'; // 'town' | 'beach'
// map edits (before the background is drawn)
for(let y=9;y<=12;y++)for(let x=48;x<=49;x++)map[y][x]=(y===10||y===11)?1:0; // the middle street reaches the east gate
for(let y=32;y<=33;y++)for(let x=19;x<=36;x++)if(map[y][x]===0)map[y][x]=1; // 2nd street: below the market, toward the station
for(let x=37;x<=44;x++)if(map[33][x]===0)map[33][x]=1;
const GATE={x:372,y:62,w:28,h:38};
const SLAMPS=[[40,97],[130,97],[180,97],[262,97],[340,97],[372,97],[40,177],[130,177],[182,177],[262,177],[338,177],[152,262],[226,262],[262,262],[300,262]];
const PARK={x:262,y:177,w:52,h:22};
OBST.push({x:217,y:109,w:14,h:9},{x:264,y:186,w:17,h:9},{x:292,y:188,w:17,h:6},{x:358,y:262,w:34,h:9}); // clock tower, gazebo, park bench, station house
SPOTS.park=[{x:296,y:197,sx:298,sy:192,dir:1,need:()=>!raining()},{x:304,y:197,sx:304,sy:192,dir:-1,need:()=>!raining()}];
ACT_DESC.park='Relaxing in the park';ACT_GO.park='the park';
function slamp(c,x,y){px(c,x-3,y-1,8,2,'rgba(0,0,0,.25)');px(c,x-1,y-2,4,2,'#2a2630');px(c,x,y-14,2,12,'#3a3640');px(c,x,y-14,1,12,'#5a5662');
 px(c,x,y-16,7,2,'#3a3640');px(c,x+4,y-15,5,5,'#2a2630');px(c,x+5,y-14,3,3,'#ffe9a0');px(c,x+4,y-16,5,1,'#4a4652');px(c,x+5,y-10,3,1,'#2a2630');}
function mailbox(c,x,y){px(c,x,y-5,1,6,'#6b4526');px(c,x-2,y-8,6,4,P.out);px(c,x-1,y-7,4,2,'#3a62b8');px(c,x-1,y-7,4,1,'#6a92e0');px(c,x-2,y-4,6,1,'#1a2a50');}
function woodPost(c,x,y,h){px(c,x,y,4,h,'#7a4a24');px(c,x,y,1,h,'#a8703c');px(c,x+3,y,1,h,'#5a3418');px(c,x-1,y-1,6,2,'#5a3418');px(c,x-1,y-1,6,1,'#8a5a30');}
function drawEastGate(c){const x=GATE.x,y=GATE.y;
 for(let i=0;i<28;i+=2)px(c,x+i,96,2,1,P.d2);
 px(c,x+1,y+36,26,2,'rgba(0,0,0,.2)');
 woodPost(c,x+1,y+10,27);woodPost(c,x+22,y+10,27);
 px(c,x-1,y+8,30,5,P.out);px(c,x,y+9,28,3,'#8a5a30');px(c,x,y+9,28,1,'#b07a44');px(c,x,y+11,28,1,'#5a3a20'); // lintel
 px(c,x+1,y,26,9,P.out);px(c,x+2,y+1,24,7,'#2c7ab8');px(c,x+2,y+1,24,1,'#5cb0ec');px(c,x+2,y+7,24,1,'#1c5a90');
 txt(c,'BEACH',x+4,y+2,'#ffffff');px(c,x+24,y+3,1,1,'#ffffff');
 for(let i=0;i<8;i++){px(c,x+3+i*3,y+13+(i%2),2,1,'#5cb0ec');} // little waves under the sign
 px(c,x+7,y+16,1,4,'#3a3a40');px(c,x+6,y+19,3,3,'#ffe9a0');px(c,x+6,y+19,3,1,'#fff6c0'); // lantern
 px(c,x+21,y+16,1,4,'#3a3a40');px(c,x+20,y+19,3,3,'#ffe9a0');px(c,x+20,y+19,3,1,'#fff6c0');}
function drawPark(c){const {x,y,w,h}=PARK;
 for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){if(tileAt(Math.floor(xx/T),Math.floor(yy/T))===2)continue;px(c,xx,yy,1,1,((yy-y)>>2)%2?'#72c455':'#68b84d');}
 for(let i=0;i<26;i++){const xx=x+((i*37)%w),yy=y+3+((i*53)%(h-3));if(tileAt(Math.floor(xx/T),Math.floor(yy/T))!==2)px(c,xx,yy,1,1,i%2?'#89d466':'#58a840');}
 // hedge along the street with a gate gap, stone curb
 for(let xx=x;xx<x+w;xx++){if(xx>=284&&xx<292)continue;px(c,xx,177,1,3,'#2f7a3a');px(c,xx,177,1,1,'#3f9446');if(xx%3===0)px(c,xx,176,1,1,'#3f9446');px(c,xx,180,1,1,'rgba(0,0,0,.18)');}
 px(c,283,177,1,4,'#8a8a92');px(c,292,177,1,4,'#8a8a92');
 // gravel path in, to a little round, with a sundial
 for(let yy=180;yy<199;yy++)for(let xx=284;xx<292;xx++)px(c,xx,yy,1,1,(xx+yy)%5?P.d1:P.d3);px(c,284,180,1,19,P.d2);px(c,291,180,1,19,P.d2);
 px(c,286,194,4,4,'#b8b0a0');px(c,286,194,4,1,'#d8d0c0');px(c,287,193,2,1,'#c8c0b0');px(c,288,195,1,2,'#6a6a70');
 // gazebo (bandstand)
 px(c,264,190,18,7,'rgba(0,0,0,.2)');px(c,265,186,16,9,'#a8703c');px(c,265,186,16,1,'#c89058');px(c,265,194,16,2,'#7a4a24');for(let i=266;i<281;i+=3)px(c,i,188,1,6,'#8a5a30');
 px(c,266,181,2,6,'#f4eee0');px(c,278,181,2,6,'#f4eee0');px(c,266,181,1,6,'#d8d0c0');
 for(let r=0;r<8;r++){const w2=18-r*2;const x2=263+r;px(c,x2,178+r,w2,1,r%2?'#f4eee0':'#c84a3a');px(c,x2,178+r,1,1,P.out);px(c,x2+w2-1,178+r,1,1,P.out);}
 px(c,271,175,2,3,'#c8962a');px(c,272,172,1,3,'#5a3a20');px(c,273,172,3,1,'#c8962a');
 px(c,266,186,1,2,'#c84a3a');px(c,279,186,1,2,'#c84a3a');px(c,270,186,8,1,'rgba(0,0,0,.25)');
 // flower beds + bench + park lamp + small tree
 const bed=(bx,by,bw)=>{px(c,bx,by,bw,5,'#5a3a20');px(c,bx,by,bw,1,'#7a5232');const C=['#f5e050','#ff8fb0','#ffffff','#ff6a5a','#b98cf0'];for(let i=0;i<bw;i+=2){px(c,bx+i,by+1+(i%3===0?1:0),1,2,C[(i/2|0)%5]);px(c,bx+i,by+3,1,1,'#3f9a3a');}px(c,bx-1,by+5,bw+2,1,'#8a8a92');};
 bed(297,182,15);bed(268,197,12);
 px(c,293,194,16,1,'rgba(0,0,0,.2)');px(c,293,189,16,2,'#6b4526');px(c,293,189,16,1,'#8a5a30');px(c,293,191,16,3,'#a8703c');px(c,293,191,16,1,'#c89058');px(c,294,194,2,2,'#5a3a20');px(c,306,194,2,2,'#5a3a20');
 px(c,293,181,1,1,'#fff');lamp(c,293,176);px(c,311,196,3,3,'#3f9446');px(c,310,194,5,3,'#5bb04e');px(c,311,193,3,1,'#5bb04e');}
function drawMail(c){for(const k of HOUSE_KEYS){const d=door(HOUSES[k]);mailbox(c,d.x+10,d.y+2);}}
function drawKnot(c){px(c,307,109,3,3,P.out);px(c,308,110,1,1,'#120a06');px(c,306,112,5,1,'#4a8a3a');px(c,305,113,2,1,'#3f7a30');px(c,310,106,1,3,'#3f7a30');} // the old tree: a knothole and some moss
function drawStation7(c){ // bigger station: longer platform, a station house, signal, trolley
 const plat=(x0,w)=>{px(c,x0,271,w,8,'#b8b0a0');px(c,x0,271,w,1,'#d0c8b8');px(c,x0,277,w,1,'#f0c830');px(c,x0,278,w,1,'#8f8778');for(let x=x0+4;x<x0+w-2;x+=8)px(c,x,272,1,5,'#a49c8c');};
 plat(272,18);plat(360,40);
 const x=367,y=250; // station house
 px(c,x-1,y+19,34,3,'rgba(0,0,0,.2)');
 px(c,x,y+8,31,13,P.out);px(c,x+1,y+9,29,11,'#efe2c4');for(let i=y+11;i<y+20;i+=3)px(c,x+1,i,29,1,'rgba(120,80,40,.12)');
 for(let r=0;r<9;r++){const inset=Math.max(0,Math.floor((9-r)*.35));px(c,x-2+inset,y+r,35-inset*2,1,r%3===2?'#7a2a20':'#a84a3a');px(c,x-2+inset,y+r,1,1,P.out);px(c,x+32-inset,y+r,1,1,P.out);}
 px(c,x-2,y+8,35,1,'#5a1a14');px(c,x+4,y+1,26,1,'#c86a50');px(c,x+24,y-4,5,6,'#9a6a4a');px(c,x+23,y-5,7,2,'#6b4526');
 px(c,x+2,y+10,27,7,P.out);px(c,x+3,y+11,25,5,'#2a4a7a');txt(c,'STATION',x+3,y+12,'#ffffff');
 px(c,x+13,y+17,6,5,P.out);px(c,x+14,y+17,4,4,'#8a5228');px(c,x+17,y+19,1,1,'#f0d060');
 px(c,x+3,y+17,6,3,'#8fd0f0');px(c,x+3,y+19,6,1,P.out);px(c,x+22,y+17,6,3,'#8fd0f0');px(c,x+22,y+19,6,1,P.out);
 // signal post + luggage trolley + crates
 px(c,276,262,1,10,'#5a5a64');px(c,274,260,5,3,P.out);px(c,275,261,1,1,'#e84040');px(c,277,261,1,1,'#3a8a3a');
 px(c,347,266,10,2,'#8a5a30');px(c,347,268,1,2,'#3a3a40');px(c,356,268,1,2,'#3a3a40');px(c,348,263,4,3,'#b07a44');px(c,352,264,4,2,'#7a4a24');px(c,347,265,10,1,'rgba(0,0,0,.2)');
 px(c,396,266,2,5,'#8a5a30');}
const bgR7=buildBG;buildBG=function(cfg){bgR7(cfg);const c=b;drawEastGate(c);drawPark(c);drawMail(c);drawKnot(c);drawStation7(c);
 // 2nd street: boardwalk across the sand, a street sign, lamps
 for(let xx=258;xx<300;xx+=3){px(c,xx,262,3,9,(xx/3|0)%2?'#a8703c':'#b8804a');px(c,xx,262,1,9,'#7a4a24');}px(c,258,262,42,1,'#c89058');px(c,258,270,42,1,'#6b4526');
 px(c,191,266,1,6,'#5a5a64');px(c,177,258,29,8,P.out);px(c,178,259,27,6,'#2a6a4a');txt(c,'2ND ST',180,260,'#ffffff');
 for(const [lx,ly] of SLAMPS)slamp(c,lx,ly);};
// ---- clock tower (depth-sorted with the bots) ----
const TOWER={x:224,y:117,r6d:drawTower,tower:true};
function drawTower(c,f,t){const x0=218,yb=117,cx=225,cy=92;
 px(c,x0+1,yb-1,15,3,'rgba(0,0,0,.25)');
 px(c,x0,yb-9,14,9,P.out);px(c,x0+1,yb-8,12,8,'#cfc4aa');for(let i=yb-7;i<yb;i+=3)px(c,x0+1,i,12,1,'#b8ac90');px(c,x0+5,yb-6,4,6,'#5a3a20');px(c,x0+5,yb-6,4,1,'#7a5232');px(c,x0+8,yb-3,1,1,'#f0d060');
 px(c,x0+2,yb-19,10,11,P.out);px(c,x0+3,yb-19,8,11,'#d9ceb4');for(let i=yb-18;i<yb-9;i+=3)px(c,x0+3,i,8,1,'#c0b498');px(c,x0+6,yb-16,2,4,'#4a3a2a');px(c,x0+6,yb-16,2,1,'#8a7a5a');
 px(c,x0,yb-34,14,16,P.out);px(c,x0+1,yb-33,12,14,'#e6dcc4');px(c,x0+1,yb-33,1,14,'#fff6e0');px(c,x0+12,yb-33,1,14,'#b8ac90');
 // face
 for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){const d=dx*dx+dy*dy;if(d<=40)px(c,cx+dx,cy+dy,1,1,d>28?'#5a4a3a':'#faf4e4');}
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;px(c,cx+Math.round(Math.sin(a)*4.2),cy-Math.round(Math.cos(a)*4.2),1,1,i%3===0?'#2a1d14':'#8a7a5a');}
 const e=etClock(),mm=e.m+e.s/60,ha=((e.h%12)+mm/60)/12*Math.PI*2,ma=mm/60*Math.PI*2;
 line(c,cx,cy,cx+Math.round(Math.sin(ha)*3),cy-Math.round(Math.cos(ha)*3),'#2a1d14');line(c,cx,cy,cx+Math.round(Math.sin(ma)*5),cy-Math.round(Math.cos(ma)*5),'#7a2a20');px(c,cx,cy,1,1,'#2a1d14');
 const ring=clock<R7.bong;if(ring&&Math.floor(t/110)%2)px(c,cx+7,cy-8,2,2,'#ffe68a');
 for(let r=0;r<8;r++){const inset=r,w2=16-r*2;px(c,x0-1+inset,yb-42+r,w2,1,r%3===2?'#7a2a20':'#b8483a');px(c,x0-1+inset,yb-42+r,1,1,P.out);px(c,x0-2+inset+w2,yb-42+r,1,1,P.out);}
 px(c,cx,yb-48,1,6,'#3a3640');px(c,cx-1,yb-49,3,1,'#c8962a');const wv=Math.floor(t/1400)%2;px(c,cx-2+wv*1,yb-47,4,1,'#c8962a');
 if(lightsOn()||HOL==='winterlights'||SEASON==='winter')for(let i=0;i<14;i+=2){const on=(Math.floor(t/500)+i)%3;px(c,x0+i,yb-34,1,1,['#ff4a4a','#ffd34a','#4ac8ff'][on]);}}
// gate sparkle + flag + mailbox flags (dynamic, drawn with the ambient layer)
const drawAmb7=drawAmbient;drawAmbient=function(c,t){drawAmb7(c,t);if(SCENE!=='town')return;
 const g0=GATE;px(c,g0.x+25,g0.y-4,1,9,'#5a3a20');const w=Math.floor(t/260)%3;px(c,g0.x+26,g0.y-4,4,2,'#ff6a4a');px(c,g0.x+26+w,g0.y-2,3,1,'#ff6a4a');
 if(Math.floor(t/500)%2){px(c,g0.x+14,g0.y+28,1,3,'#ffe68a');px(c,g0.x+13,g0.y+29,3,1,'#ffe68a');}
 for(const k of HOUSE_KEYS){const m=R7.mail[k];if(m&&clock-m<120000){const d=door(HOUSES[k]);px(c,d.x+13,d.y-10,3,2,'#e84040');px(c,d.x+13,d.y-10,1,6,'#e84040');}}
 // 2nd-street signal arm + station departures: tiny semaphore follows the train
 const {s}=trainT();const up=s<TR.dep;px(c,275,261,1,1,up?'#e84040':'#3aa83a');px(c,277,261,1,1,up?'#3a3a40':'#3aa83a');};
// tower chime every hour (Eastern)
function towerTick(){const e=etClock();if(e.m===0&&e.s<3&&R7.lastBong!==e.h+':'+DT.d){R7.lastBong=e.h+':'+DT.d;R7.bong=clock+3000;snd('chime');ftext('🔔 '+(((e.h+11)%12)+1)+' o\'clock',TOWER.x,70,2600);}}
R7.bong=0;
// night: streetlights, tower face and gate lanterns
const drawNight7=drawNight4;drawNight4=function(c,t,h){drawNight7(c,t,h);if(SCENE!=='town')return;if(!(h>=18||h<6))return;
 c.globalCompositeOperation='lighter';for(const [x,y] of SLAMPS){glow(c,x+6,y-11,15,'rgba(255,215,130,.34)');glow(c,x+4,y-1,13,'rgba(255,200,110,.16)');}
 glow(c,225,92,12,'rgba(255,230,160,.35)');glow(c,GATE.x+8,GATE.y+21,8,'rgba(255,215,130,.35)');glow(c,GATE.x+22,GATE.y+21,8,'rgba(255,215,130,.35)');
 glow(c,383,265,13,'rgba(255,215,130,.25)');glow(c,293,181,10,'rgba(255,215,130,.3)');glow(c,272,187,14,'rgba(255,215,130,.15)');
 c.globalCompositeOperation='source-over';};
// bots in the park + hit tests
const drawBot7=drawBot;drawBot=function(c,ch,t){const a=ch.act;
 if(a&&a.phase==='do'&&a.type==='park'){const s=a.spot,ox=ch.x,oy=ch.y;ch.x=s.sx;ch.y=s.sy;c.save();c.beginPath();c.rect(0,0,W,s.sy-1);c.clip();drawBot7(c,ch,t);c.restore();ch.x=ox;ch.y=oy;
  px(c,s.sx-6,s.sy-1,13,3,'#a8703c');px(c,s.sx-6,s.sy-1,13,1,'#c89058');px(c,s.sx-6,s.sy+1,13,1,'#7a4a24');return;}
 drawBot7(c,ch,t);};

// ---- Round 7: new activity plumbing (hooks around the existing activity engine) ----
const SDO={},STK={},SEND={},SPROP={},AT={};
const startDoing7=startDoing;startDoing=function(ch){startDoing7(ch);const a=ch.act;if(a&&SDO[a.type])SDO[a.type](ch,a);};
const tickAct7=tickAct;tickAct=function(ch,dt){const a=ch.act;if(a&&STK[a.type]){if(clock>a.until){endAct(ch);return;}STK[a.type](ch,a,dt);return;}tickAct7(ch,dt);};
const endAct7=endAct;endAct=function(ch,force){const a=ch.act;if(a&&SEND[a.type])SEND[a.type](ch,a);endAct7(ch,force);};
const actText7=actText;actText=function(ch){const a=ch.act;if(ch.state!=='working'&&ch.state!=='asleep'&&a&&AT[a.type])return AT[a.type](ch,a);return actText7(ch);};
const dap7=drawActProps;drawActProps=function(c,ch,t){dap7(c,ch,t);const a=ch.act;if(a&&a.phase==='do'&&SPROP[a.type])SPROP[a.type](c,ch,a,t);};
// park bench
SDO.park=(ch,a)=>{const s=a.spot;ch.x=s.sx;ch.y=s.sy;ch.dir=s.dir;a.until=clock+rint(25000,60000);a.next=clock+rint(3000,6000);say(ch,pick(['😌 Nice and quiet','🌳 Lovely park','☀️ Sit a spell']),2600);};
STK.park=(ch,a)=>{if(clock>a.next){a.next=clock+rint(6000,12000);if(Math.random()<.55)say(ch,pick(['🦋','😌','☕','🐦 tweet!','📖 hmm…']),2400);}};
SEND.park=(ch,a)=>{if(a.phase==='do')ch.exit={x:a.spot.x,y:a.spot.y};};
// gather: a generic "stand somewhere together" activity (food-truck line, listeners, cookout, movie, golf crowd)
const GLINES={queue:['…','🤤','What\'s good today?'],listen:['♪','🎶 Nice tune!','👏','Encore!'],cookout:['🌭','🍔 Mmm!','Pass the ketchup','🔥 Smells great'],movie:['🍿','Shhh!','😂','😮','🍿 Mmm'],golf:['👏 Nice putt!','Go go go!','⛳ Fore!','So close!']};
SDO.gather=(ch,a)=>{const s=a.spot;if(s.dir)ch.dir=s.dir;a.until=s.endAt?Math.max(clock+2000,s.endAt):clock+(s.ms||rint(15000,30000));a.next=clock+rint(1500,4000);
 if(s.kind==='queue')a.serveAt=clock+rint(4500,8000);say(ch,s.line||pick(GLINES[s.kind]||['…']),2200);};
STK.gather=(ch,a)=>{const s=a.spot;
 if(s.kind==='queue'&&!a.served&&clock>a.serveAt){a.served=true;a.bought=pick(['pie','cup']);say(ch,pick(['🌮 Yum!','🌯 Mmm!','🥤 Cheers!']),2600);a.until=Math.min(a.until,clock+3800);fx.push({k:'heart',x:ch.x,y:ch.y-24,t0:clock,d:1000});}
 if(clock>a.next){a.next=clock+rint(4500,9500);const L=GLINES[s.kind];if(L&&Math.random()<.7)say(ch,pick(L),2400);if(s.kind==='listen')fx.push({k:'note',x:ch.x+ch.dir*5,y:ch.y-22,t0:clock,d:1300});
  if(s.kind==='golf'&&Math.random()<.4)ch.react={k:'jump',t0:clock,d:900};}};
AT.gather=(ch,a)=>a.phase==='go'?'Heading to '+(a.spot.go||'the gathering'):(a.spot.text||'Hanging out');
SPROP.gather=(c,ch,a,t)=>{const k=a.spot.kind,x=Math.round(ch.x),y=Math.round(ch.y),f=ch.dir<0?-1:1;
 if(k==='queue'&&a.bought)drawItem(c,x+f*5,y-9,a.bought);
 if(k==='cookout'){const bx=x+f*5;px(c,bx-2,y-9,5,2,'#e0a050');px(c,bx-2,y-8,5,1,'#c84a2a');px(c,bx-2,y-10,5,1,'#f0c078');}
 if(k==='movie'){const bx=x+f*5;px(c,bx-2,y-9,5,4,'#e8e8f0');px(c,bx-2,y-9,1,4,'#e04a4a');px(c,bx,y-9,1,4,'#e04a4a');px(c,bx+2,y-9,1,4,'#e04a4a');px(c,bx-2,y-11,5,2,'#fff6c0');px(c,bx-1,y-12,1,1,'#fff6c0');px(c,bx+1,y-12,2,1,'#fff6c0');}};
function gatherTry(ch,spot){if(!ch||ch.inside||ch.act||ch.path||ch.active||ch.state==='asleep'||ch.state==='working'||spot.by)return false;return trySpot(ch,'gather',spot);}
function idleBots(){return bots.filter(o=>!o.inside&&!o.act&&!o.path&&!o.active&&o.state!=='asleep'&&o.state!=='working'&&!(o.quip&&clock<o.quip.until-2500));}
function assignGatherers(){
 const tv=Object.values(R6.V).find(v=>v.type==='truck'&&v.park);
 if(tv){const free=R7.queue.filter(q=>!q.by);if(free.length&&Math.random()<(DEMO?1:.6)){const c=pick(idleBots());if(c)gatherTry(c,free[0]);}}
 const mu=R7.musician;
 if(mu&&mu.play&&Math.random()<(DEMO?1:.5)){const n=bots.filter(o=>o.act&&o.act.type==='gather'&&o.act.spot.kind==='listen').length;
  if(n<3){const offs=[[-15,7],[15,7],[-8,13],[9,14],[0,16]];for(let i=0;i<5;i++){const [dx,dy]=pick(offs),x=mu.x+dx,y=mu.y+dy;if(!walkable(x,y))continue;
    const c=pick(idleBots());if(c&&gatherTry(c,{x,y,dir:dx<0?1:-1,kind:'listen',go:'the music',text:'Listening to the traveling musician',ms:rint(18000,32000)}))break;break;}}}
 if(R7.evtAssign)R7.evtAssign();}
function r7Update(dt){R6.act.push(TOWER);if(R7.extraAct)R7.extraAct();towerTick();R7.tk=(R7.tk||0)-dt;if(R7.tk<=0){R7.tk=DEMO?1200:2500;assignGatherers();}}
const update7=update;update=function(dt){update7(dt);r7Update(dt);};
Object.assign(ACT_LINES,{park:['😌 Nice and quiet','🌳 Lovely park','☀️ Sit a spell'],gather:['…','🙂','Nice crowd!'],snowman:['⛄ Snow much fun!','Roll, roll, roll…','Needs a carrot!'],snowball:['❄️ Snowball!','Incoming!','Bet you can\'t hit me!'],beach:['🏖️ Beach day!']});

// ---- Round 7: village events (Eastern time): cookout, movie night, golf tournament ----
const EVT_NAMES={cookout:'Cookout',movie:'Movie night',golf:'Golf tournament'};
R7.evt={k:null,endAt:0};
function evtNow(){const q=DEMO?QS.get('event'):null;if(q&&EVT_NAMES[q])return {k:q,ms:36e5};
 const e=etClock(),m=e.h*60+e.m+e.s/60,left=end=>Math.max(0,(end-m)*60000);
 if(DOW===5&&m>=1185&&m<1320)return {k:'movie',ms:left(1320)}; // Friday 7:45-10 PM
 if(m>=1065&&m<1155)return {k:'cookout',ms:left(1155)}; // daily 5:45-7:15 PM
 if((DOW===0||DOW===6)&&m>=780&&m<1020)return {k:'golf',ms:left(1020)}; // weekends 1-5 PM
 return {k:null,ms:0};}
const GRILL={x:343,y:157},GRILL_OB={x:336,y:149,w:14,h:9};
const SCREEN_OB={x:321,y:36,w:34,h:19};
const EVSPOTS={
 cookout:[[327,151,1],[332,159,1],[355,151,-1],[351,159,-1],[319,157,1],[364,157,-1]].map(([x,y,d])=>({x,y,dir:d,kind:'cookout',go:'the cookout',text:'Enjoying the cookout'})),
 movie:[[327,64,0],[336,65,0],[345,64,0],[354,65,0],[331,69,0],[349,69,0]].map(([x,y],i)=>({x,y,dir:i%2?-1:1,kind:'movie',go:'movie night',text:'Watching the movie',blk:i})),
 golf:[[46,229],[58,229],[70,229],[98,229],[110,229],[122,229]].map(([x,y],i)=>({x,y,dir:1,kind:'golf',go:'the golf tournament',text:'Cheering at the golf tournament'}))};
function evtStart(k){if(k==='cookout'){EVOBST.push(GRILL_OB);ftext('🔥 Cookout time!',343,128,2800);}
 if(k==='movie'){EVOBST.push(SCREEN_OB);ftext('🍿 Movie night!',338,34,2800);}
 if(k==='golf'){ftext('⛳ Golf tournament!',70,214,2800);}
 buildPass();}
function evtEnd(k){for(const o of [GRILL_OB,SCREEN_OB]){const i=EVOBST.indexOf(o);if(i>=0)EVOBST.splice(i,1);}buildPass();if(EVSPOTS[k])for(const s of EVSPOTS[k])s.by=null;}
function evtTick(){const e=evtNow();if(e.k!==R7.evt.k){const old=R7.evt.k;R7.evt.k=e.k;if(old)evtEnd(old);if(e.k)evtStart(e.k);}R7.evt.endAt=clock+e.ms;R7.evt.ms=e.ms;}
R7.evtAssign=function(){const k=R7.evt.k;if(!k)return;const free=EVSPOTS[k].filter(s=>!s.by);const lim=DEMO?2:1;
 for(let i=0;i<lim&&free.length;i++){let c=pick(idleBots());
  if(!c){const pool=bots.filter(o=>!o.inside&&o.state!=='working'&&o.state!=='asleep'&&o.act&&['walk','toss','news','board','seat','park','fish'].includes(o.act.type)&&!(o.act.type==='gather'));c=pick(pool);if(!c)break;endAct(c,true);}const s=free.splice((Math.random()*free.length)|0,1)[0];s.endAt=R7.evt.endAt;
  if(k==='golf'&&Math.random()<.35){const fr=freeSpots('golf');if(fr.length&&trySpot(c,'golf',pick(fr)))continue;}
  gatherTry(c,s);}};
// props
let grillT=0;
function drawGrill(c,f,t){const x=GRILL.x,y=GRILL.y;px(c,x-7,y-1,15,3,'rgba(0,0,0,.25)');px(c,x-5,y-4,1,5,'#2a2a30');px(c,x+4,y-4,1,5,'#2a2a30');
 for(let dy=-5;dy<=0;dy++){const w=Math.round(7*Math.sqrt(Math.max(0,1-(dy/5.5)**2)));px(c,x-w,y-9-dy+4-4+4,w*2+1,1,dy<-3?'#3a3a42':'#2a2a30');}
 px(c,x-7,y-9,15,2,'#4a4a52');px(c,x-6,y-9,13,1,'#6a6a72');const fl=Math.floor(t/120)%3;px(c,x-5,y-9,11,1,fl?'#ff7a2a':'#ffb84a');px(c,x-3,y-10-(fl===1?1:0),2,1,'#ffd870');px(c,x+1,y-10,2,1,'#ff8a3a');
 px(c,x-4,y-11,3,1,'#c8582a');px(c,x+1,y-11,3,1,'#b84a22');px(c,x+6,y-12,5,1,'#8a8a92');px(c,x+10,y-12,1,4,'#8a8a92'); // sausages + tongs
 if(clock>grillT){grillT=clock+650;smoke.push({x:x,y:y-14,t0:clock});}}
function drawCookoutBanner(c,f,t){px(c,321,141,2,17,'#6b4526');px(c,365,141,2,17,'#6b4526');px(c,321,141,2,1,'#8a5a30');px(c,365,141,2,1,'#8a5a30');
 for(let i=0;i<42;i++){const sag=Math.round(Math.sin(i/42*Math.PI)*3);px(c,323+i,142+sag,1,1,'#3a2a1a');}
 px(c,329,144,28,8,P.out);px(c,330,145,26,6,'#d8402a');txt(c,'COOKOUT',330,146,'#fff6c0');
 const C=['#ffd34a','#4ac8ff','#7fea6a','#ff8ad8','#ffffff'];for(let i=0;i<10;i++){const x=324+i*4,sag=Math.round(Math.sin((x-323)/42*Math.PI)*3);px(c,x,143+sag,2,2,C[i%5]);}}
function drawScreen(c,f,t){const x=322,y=37,fl=Math.floor(t/90)%7,sc=Math.floor(t/5000)%3;
 if(!(f&&f.face)){px(c,x+1,y+13,2,5,'#3a3a40');px(c,x+29,y+13,2,5,'#3a3a40');px(c,x,y,32,2,'#2a2a30');px(c,x,y,2,15,'#2a2a30');px(c,x+30,y,2,15,'#2a2a30');px(c,x,y+13,32,2,'#2a2a30');}
 const bgc=['#2a3a6a','#6a3a5a','#1a4a4a'][sc];px(c,x+2,y+2,28,11,bgc);
 if(sc===0){px(c,x+2,y+8,28,5,'#1a2a4a');px(c,x+20,y+4,4,4,'#ffe68a');for(let i=0;i<5;i++)px(c,x+4+i*6,y+3+(i*5)%5,1,1,'#ffffff');}
 else if(sc===1){px(c,x+2,y+9,28,4,'#3a1a3a');px(c,x+6,y+5,7,5,'#c8602a');px(c,x+7,y+4,2,1,'#ffd34a');px(c,x+22,y+4,3,6,'#ffd870');}
 else{px(c,x+2,y+10,28,3,'#2a6a3a');px(c,x+10,y+5,5,5,'#f6c9a0');px(c,x+11,y+4,3,1,'#6b4526');px(c,x+18,y+7,6,3,'#c84a3a');}
 c.globalAlpha=.1+(fl%3)*.05;px(c,x+2,y+2,28,11,'#ffffff');c.globalAlpha=1;
 if(f&&f.face)return;
 // projector + light cone
 const pxx=338,pyy=71;for(let r=0;r<17;r++){const w=Math.round(4+r*1.7),a=(.06+(fl%2)*.03);c.fillStyle=`rgba(200,220,255,${a})`;c.fillRect(pxx-(w>>1),pyy-4-r,w,1);}
 px(c,pxx-4,pyy-2,9,5,'#3a3a40');px(c,pxx-4,pyy-2,9,1,'#5a5a62');px(c,pxx-1,pyy-4,3,2,'#c8d0e0');px(c,pxx-3,pyy-6,2,2,'#2a2a30');px(c,pxx+1,pyy-6,2,2,'#2a2a30');}
function drawBlanket(c,f,t){const s=f.sp,C=['#c84a3a','#3a72c8','#e0a838','#5aa05a','#a05ac8','#d86a9a'][s.blk%6];px(c,s.x-7,s.y-3,14,7,'rgba(0,0,0,.18)');px(c,s.x-7,s.y-4,14,7,C);px(c,s.x-7,s.y-4,14,1,shade(C,40));px(c,s.x-7,s.y+2,14,1,shade(C,-40));for(let i=0;i<14;i+=3)px(c,s.x-6+i,s.y-3,1,5,shade(C,-25));}
const GOLFB={x:136,y:233};
function drawGolfBunting(c,f,t){for(let i=0;i<114;i++){const sag=Math.round(Math.sin(i/114*Math.PI*4)*1.5);px(c,21+i,233+sag,1,1,'#3a2a1a');}
 const C=['#e84040','#ffd34a','#3a72c8','#ffffff','#7fcc62'];for(let i=0;i<19;i++){const x=22+i*6,sag=Math.round(Math.sin((x-21)/114*Math.PI*4)*1.5),fl=Math.floor(t/300+i)%2;px(c,x,234+sag,3,2,C[i%5]);px(c,x+(fl?1:0),236+sag,1,1,C[i%5]);}
 px(c,20,229,2,8,'#6b4526');px(c,134,229,2,8,'#6b4526');}
function drawGolfBoard(c,f,t){const x=GOLFB.x,y=GOLFB.y;px(c,x+1,y+11,12,2,'rgba(0,0,0,.2)');px(c,x+2,y+8,2,4,'#6b4526');px(c,x+10,y+8,2,4,'#6b4526');px(c,x,y,14,10,P.out);px(c,x+1,y+1,12,8,'#2a4a3a');txt(c,'GOLF',x+1,y+1,'#fff6c0');
 const m=Math.floor(Date.now()/60000),cols=['#d9a020','#7a5aa8','#e05a3a'];for(let i=0;i<3;i++){const n=2+((m*(i+2)+i*5)%7)%8;px(c,x+2,y+6+(i?0:0),0,0,'#fff');px(c,x+2+i*4,y+8-Math.min(2,Math.floor(n/3)),3,Math.min(2,Math.floor(n/3))+0,cols[i]);}
 px(c,x+5,y-3,4,3,'#ffd34a');px(c,x+4,y-3,1,2,'#e8b020');px(c,x+9,y-3,1,2,'#e8b020');px(c,x+6,y,2,1,'#c8962a');}
R7.extraAct=function(){evtTick();const k=R7.evt.k;if(k==='cookout'){R6.act.push({x:0,y:GRILL.y,r6d:drawGrill},{x:0,y:158,r6d:drawCookoutBanner});}
 else if(k==='movie'){R6.act.push({x:0,y:58,r6d:drawScreen});for(const s of EVSPOTS.movie)R6.act.push({x:0,y:s.y-14,sp:s,r6d:drawBlanket});}
 else if(k==='golf'){R6.act.push({x:0,y:226,r6d:drawGolfBunting},{x:0,y:GOLFB.y+10,r6d:drawGolfBoard});}
 R7.winterAct&&R7.winterAct();R7.rareAct&&R7.rareAct();};
const drawNight7b=drawNight4;drawNight4=function(c,t,h){drawNight7b(c,t,h);if(SCENE!=='town')return;const k=R7.evt.k;if(!k||!(h>=17||h<6))return;
 c.globalCompositeOperation='lighter';
 if(k==='cookout'){glow(c,GRILL.x,GRILL.y-10,18+Math.sin(t/160)*1.5,'rgba(255,140,50,.42)');for(let i=0;i<8;i++)glow(c,324+i*6,144+Math.round(Math.sin(i/7*Math.PI)*3),5,['rgba(255,210,80,.4)','rgba(80,200,255,.35)','rgba(255,120,200,.35)'][i%3]);}
 if(k==='movie'){const fl=.12+((Math.floor(t/90)%7)%3)*.05;glow(c,338,45,36,`rgba(150,190,255,${fl.toFixed(2)})`);glow(c,338,62,26,`rgba(150,190,255,${(fl*.7).toFixed(2)})`);c.globalAlpha=.7;drawScreen(c,{face:1},t);c.globalAlpha=1;}
 if(k==='golf')for(let i=0;i<5;i++)glow(c,30+i*24,236,7,'rgba(255,230,150,.2)');
 c.globalCompositeOperation='source-over';};

// ---- Round 7: winter lights + snow fun (Dec-Feb, or any time it is snowing) ----
const winterFun=()=>SEASON==='winter'||WX.snow>0;
const SNOWSITES=[{x:136,y:109,sm:0,smT:0,sc:'#e84040'},{x:231,y:147,sm:0,smT:0,sc:'#3a8a5a'}];
SPOTS.snowman=SNOWSITES.map(s=>({x:s.x-11,y:s.y+1,dir:1,site:s,need:()=>winterFun()&&s.sm<3}));
SPOTS.snowball=[{x:174,y:153,dir:1,need:winterFun},{x:226,y:153,dir:-1,need:winterFun}];
ACT_DESC.snowman='Building a snowman';ACT_GO.snowman='the snowman spot';ACT_DESC.snowball='Having a snowball fight';ACT_GO.snowball='the snowball fight';
ACT_TXT.snowman=(ch,a)=>'Building a snowman';ACT_TXT.snowball=(ch,a)=>'Snowball fight!';
SDO.snowman=(ch,a)=>{a.site=a.spot.site;a.stageT=clock+rint(3500,5000);a.until=clock+70000;ch.dir=1;say(ch,'⛄ Let\'s build one!',2400);};
STK.snowman=(ch,a)=>{const s=a.site;
 if(s.sm<3&&clock>=a.stageT){s.sm++;s.smT=clock;a.stageT=clock+rint(3500,5000);fx.push({k:'snowpuff',x:s.x,y:s.y-4,t0:clock,d:600});say(ch,['❄️ Roll, roll!','⛄ Bigger!','🥕 Carrot time!'][s.sm-1],2200);}
 if(s.sm>=3){if(!a.fin){a.fin=clock;s.smT=clock;say(ch,'⛄ Ta-da! Meet Frosty!',3000);fx.push({k:'heart',x:s.x,y:s.y-26,t0:clock,d:1200},{k:'sparkle',x:s.x+6,y:s.y-20,t0:clock,d:800});}if(clock-a.fin>3600)a.until=clock;}};
SPROP.snowman=(c,ch,a,t)=>{const s=a.site;if(!s||s.sm>=3)return;const f=ch.dir<0?-1:1,x=Math.round(ch.x),y=Math.round(ch.y),p=Math.max(0,1-(a.stageT-clock)/4500),r=2+Math.round(p*3),bx=x+f*(r+5),by=y-r;
 for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+1)px(c,bx+dx,by+dy,1,1,dx+dy>r*.6?'#c8d8ec':'#f8fbff');};
SDO.snowball=(ch,a)=>{a.next=clock+rint(1200,2500);a.until=clock+rint(25000,45000);say(ch,'❄️ Snowball fight!',2200);};
STK.snowball=(ch,a)=>{if(clock<a.next)return;a.next=clock+rint(2000,3800);
 const o=bots.find(q=>q!==ch&&q.act&&q.act.type==='snowball'&&q.act.phase==='do'),tx=o?o.x:ch.x+ch.dir*34,ty=o?o.y-9:ch.y-6;
 fx.push({k:'snow',x:ch.x+ch.dir*5,y:ch.y-14,x1:tx,y1:ty,t0:clock,d:700,arc:14},{k:'snowpuff',x:tx,y:ty+4,t0:clock+700,d:500});
 if(o)setTimeout(()=>{if(o.act&&o.act.type==='snowball'){o.react={k:'jump',t0:clock,d:700};o.quip={s:pick(['Hey! ❄️','Oof!','Got me! 😄','Ha! Missed!']),until:clock+1600};}},700);};
SPROP.snowball=(c,ch,a,t)=>{const f=ch.dir<0?-1:1,x=Math.round(ch.x),y=Math.round(ch.y);px(c,x+f*5-1,y-10,3,3,'#ffffff');px(c,x+f*5-1,y-8,3,1,'#cfe0f4');};
function drawSnowman7(c,f,t){const s=f.s,x=s.x,y=s.y,k=s.sm;if(k<1)return;px(c,x-6,y,13,2,'rgba(0,0,0,.18)');
 const ball=(cy,r)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+1)px(c,x+dx,cy+dy,1,1,dx+dy>r*.6?'#c8d8ec':'#f8fbff');};
 ball(y-4,5);if(k>=2)ball(y-12,4);if(k>=3){ball(y-18,3);px(c,x-1,y-19,1,1,P.out);px(c,x+1,y-19,1,1,P.out);px(c,x+1,y-18,3,1,'#f08a2a');px(c,x-3,y-15,7,2,s.sc);px(c,x+2,y-14,2,3,s.sc);
  px(c,x,y-12,1,1,P.out);px(c,x,y-10,1,1,P.out);line(c,x-4,y-12,x-8,y-15,'#6b4526');line(c,x+4,y-12,x+8,y-15,'#6b4526');px(c,x-3,y-22,7,1,P.out);px(c,x-2,y-25,5,3,'#2a2a30');}}
R7.winterAct=function(){for(const s of SNOWSITES){if(s.sm>0){const age=clock-s.smT,melt=winterFun()?(s.sm>=3?300000:60000):20000;if(age>melt){s.sm=0;fx.push({k:'snowpuff',x:s.x,y:s.y-6,t0:clock,d:600});}else R6.act.push({x:s.x,y:s.y,s,r6d:drawSnowman7});}}};
// string lights across the streets (and on the gate, gazebo, station) while lights are on
const LROWS=[[97,[40,130,180,262,340,372]],[177,[40,130,182,262,338]],[262,[152,226,262]]];
function drawLightStrings(c,t){if(!lightsOn())return;const C=['#ff4a4a','#ffd34a','#4ac8ff','#7fea6a','#ff8ad8'];
 for(const [y,xs] of LROWS)for(let i=0;i<xs.length-1;i++){const x1=xs[i]+6,x2=xs[i+1]+6,dx=x2-x1,sag=Math.max(2,dx/12);if(dx>110)continue;
  for(let k=0;k<=dx;k++){const q=k/dx,yy=y-16+Math.sin(q*Math.PI)*sag;px(c,x1+k,yy,1,1,'#2a2a30');if(k%5===2){const on=(Math.floor(t/500)+k/5+i)%3!==0;px(c,x1+k,yy+1,1,2,on?C[(k/5+i|0)%5]:shade(C[(k/5+i|0)%5],-90));}}}
 for(let i=0;i<26;i+=3){const on=(Math.floor(t/500)+i)%3!==0;px(c,GATE.x+1+i,GATE.y+14,1,1,on?C[i%5]:'#3a3a40');}
 for(let r=0;r<8;r++){if(r%2===0){const on=(Math.floor(t/500)+r)%3!==0;px(c,263+r,178+r,1,1,on?C[r%5]:'#3a3a40');px(c,280-r,178+r,1,1,on?C[(r+2)%5]:'#3a3a40');}}
 for(let i=0;i<30;i+=3){const on=(Math.floor(t/500)+i)%3!==0;px(c,366+i,259,1,1,on?C[(i/3|0)%5]:'#3a3a40');}}
const drawSky7=drawSky4;drawSky4=function(c,t){if(SCENE==='town')drawLightStrings(c,t);drawSky7(c,t);};
const drawNight7c=drawNight4;drawNight4=function(c,t,h){drawNight7c(c,t,h);if(SCENE!=='town'||!lightsOn()||!(h>=17||h<6))return;
 c.globalCompositeOperation='lighter';const C=['rgba(255,80,80,.3)','rgba(255,215,80,.3)','rgba(80,200,255,.3)','rgba(120,240,110,.3)','rgba(255,130,220,.3)'];
 for(const [y,xs] of LROWS)for(let i=0;i<xs.length-1;i++){const x1=xs[i]+6,x2=xs[i+1]+6,dx=x2-x1;if(dx>110)continue;for(let k=2;k<=dx;k+=10)glow(c,x1+k,y-16+Math.sin(k/dx*Math.PI)*Math.max(2,dx/12)+2,4,C[(k/10+i|0)%5]);}
 c.globalCompositeOperation='source-over';};
// winter palette for the new structures (snow caps), added to the background
const bgR7w=buildBG;buildBG=function(cfg){bgR7w(cfg);if(SEASON!=='winter')return;const c=b;
 for(let yy=PARK.y;yy<PARK.y+PARK.h;yy++)for(let xx=PARK.x;xx<PARK.x+PARK.w;xx++){if(tileAt(Math.floor(xx/T),Math.floor(yy/T))===2)continue;const r=hash2(xx,yy);if(yy<181&&(xx<284||xx>=292))continue;if(xx>=284&&xx<292&&yy>=180)continue;if(r<.55){const w=r<.15?255:238;px(c,xx,yy,1,1,`rgb(${w},${w},255)`);}}
 for(let i=0;i<8;i++)px(c,263+i,178+i,Math.max(1,6-i),1,'#f6faff'); // gazebo roof
 px(c,GATE.x,GATE.y+8,30,1,'#f6faff');px(c,GATE.x+2,GATE.y,24,1,'#f6faff'); // gate
 for(let r=0;r<3;r++)px(c,365+r*2,250+r,36-r*4,1,'#f6faff'); // station roof
 px(c,217,75,16,1,'#f6faff');px(c,220,76,10,1,'#f6faff'); // clock tower roof
};

// ---- Round 7: rare visitors (balloon / knight / robot) and the lost party balloon ----
const RARE_LOOK={knight:{hat:'#aab4c4',shirt:'#8a94a4'},robot:{hat:'#aab4c0',shirt:'#6a7a8a'}};
const RARE_DUR={balloon:200,knight:150,robot:140};
function rareSlots(){const r=mulb(DAYN*7919+13),n=3+(r()<.5?1:0),span=12*3600/n,types=['balloon','knight','robot'],out=[];let bag=[];
 for(let i=0;i<n;i++){if(!bag.length)bag=types.slice().sort(()=>r()-.5);const type=bag.pop();out.push({i,type,start:9*3600+i*span+r()*(span-600),dur:RARE_DUR[type]});}return out;}
const RARE_SLOTS=rareSlots(),RFORCE=DEMO?QS.get('rare'):null,GATEIN={x:374,y:86};
R7.rare=null;R7.rareDone={};R7.rareWait=DEMO?3000:0;R7.rareLast=-1;
function rareSpawn(type,off,slot){const v={rare:1,type,slot,t0:clock-off*1000,dur:RARE_DUR[type],x:0,y:0,dir:1,moving:false,phase:slot%7,path:null,look:RARE_LOOK[type],r6d:drawRare,spd:type==='robot'?13:15,pause:0,ri:0,cur:null,vis:true};
 if(type==='knight'){v.x=GATEIN.x;v.y=GATEIN.y;v.dir=-1;v.route=[{x:206,y:150,say:'⚔️ Hail, fair fountain!'},{x:176,y:186,say:'Seeking the great pie…'},{x:274,y:196,say:'A noble gazebo!'},{x:GATEIN.x,y:GATEIN.y,end:1}];ftext('✨ A rare visitor!',GATEIN.x-30,GATEIN.y-26,2600);}
 if(type==='robot'){const p=randTile();v.x=p.x;v.y=p.y;v.route=[1,2,3].map((i,k)=>{const q=randTile();q.say=['BEEP? Where am I?','Loading map… 01101','Which way is home?'][k];return q;});v.route.push({x:210,y:152,say:'Found it! (I think)',end:1});
  fx.push({k:'poof',x:v.x,y:v.y,t0:clock,d:700,col:'#9ab0c8'});snd('chime');ftext('✨ A rare visitor!',v.x,v.y-26,2600);}
 if(type==='balloon'){v.x=-30;v.y=52;ftext('🎈 A hot-air balloon!',60,30,2800);}
 R7.rare=v;return v;}
function rareEnd(v){if(v.type!=='balloon')fx.push({k:'poof',x:v.x,y:v.y,t0:clock,d:700,col:v.type==='robot'?'#9ab0c8':'#c8d0e0'});R7.rare=null;R7.rareLast=clock;}
function rareThink(v,dt){const age=(clock-v.t0)/1000;if(age>v.dur){v.end=1;return;}
 if(v.type==='balloon'){const p=age/v.dur;v.x=-30+(W+60)*p;v.y=50+Math.sin(age*.6)*4+Math.sin(age*.23)*5;return;}
 if(v.pause>0){v.pause-=dt;v.moving=false;return;}
 if(vWalk(v,dt))return;
 if(v.cur){const s=v.cur;v.cur=null;if(s.end){v.end=1;return;}v.pause=3200+(v.ri*400);if(s.say)ftext(s.say,v.x,v.y-24,2600);if(v.type==='knight')fx.push({k:'sparkle',x:v.x+4,y:v.y-14,t0:clock,d:700});return;}
 const nx=v.route[v.ri++];if(!nx){v.end=1;return;}v.cur=nx;if(!vGo(v,nx)){v.x=nx.x;v.y=nx.y;}}
function rareSched(){const e=etClock(),sn=e.h*3600+e.m*60+e.s;
 if(RFORCE){if(R7.rare||clock<R7.rareWait)return;if(R7.rareLast>0&&clock-R7.rareLast<6000)return;const t=['balloon','knight','robot'].includes(RFORCE)?RFORCE:'knight';rareSpawn(t,0,7);return;}
 if(R7.rare)return;for(const s of RARE_SLOTS){if(R7.rareDone[s.i])continue;if(sn>=s.start&&sn<s.start+s.dur-12){R7.rareDone[s.i]=1;rareSpawn(s.type,sn-s.start,s.i);return;}}}
function drawRare(c,v,t){if(v.type==='balloon')return;drawChar(c,v,t);const x=Math.round(v.x),y=Math.round(v.y),f=v.dir<0?-1:1;
 if(v.type==='knight'){px(c,x-3,y-20,7,2,'#aab4c4');px(c,x-3,y-18,7,1,'#e8eef8');px(c,x,y-24,1,1,'#d83a3a');px(c,x-1,y-23,3,1,'#d83a3a');px(c,x,y-22,1,2,'#d83a3a'); // helmet + plume
  px(c,x+f*6-1,y-10,5,6,P.out);px(c,x+f*6,y-9,3,4,'#3a62b8');px(c,x+f*6+1,y-8,1,2,'#ffd34a'); // shield
  px(c,x-f*6,y-16,1,9,'#d0d8e4');px(c,x-f*6-1,y-8,3,1,'#6b4526');}
 else{px(c,x-3,y-17,7,7,P.out);px(c,x-2,y-16,5,5,'#aab4c0');px(c,x-2,y-16,5,1,'#d0d8e0');px(c,x-1,y-14,1,2,'#5ad8ff');px(c,x+2,y-14,1,2,'#5ad8ff');px(c,x,y-19,1,3,'#7a8490');px(c,x-1,y-21,3,2,Math.floor(t/400)%2?'#ff5a5a':'#7a2a2a');px(c,x-4,y-14,1,3,'#7a8490');px(c,x+4,y-14,1,3,'#7a8490');}}
function drawBigBalloon(c,v,t){const x=Math.round(v.x),y=Math.round(v.y),C=['#e84a4a','#ffd34a','#4a8ae8','#ffd34a','#e84a4a'];
 c.globalAlpha=.16;for(let i=0;i<10;i++)px(c,x-8+i,y+88+((i*i)%3),2,1,'#000');c.globalAlpha=1;
 for(let yy=-14;yy<=10;yy++){const w=Math.round(12*Math.sqrt(Math.max(0,1-(yy<0?(yy/14)**2:(yy/10)**2))));for(let xx=-w;xx<=w;xx++){const col=C[Math.min(4,Math.floor((xx+12)/24*5))];px(c,x+xx,y+yy,1,1,Math.abs(xx)===w||yy===-14?P.out:col);}}
 px(c,x-6,y-6,2,6,'rgba(255,255,255,.35)');
 for(let k=0;k<6;k++)px(c,x-5+k*2,y+10+(k%2),1,3,'#6b4526');px(c,x-5,y+14,11,6,P.out);px(c,x-4,y+15,9,4,'#b07a44');px(c,x-4,y+15,9,1,'#d09a60');
 px(c,x-1,y+12,3,3,'#f6c9a0');px(c,x-1,y+11,3,1,'#d84a3a');px(c,x+2+(Math.floor(t/500)%2),y+12,1,1,'#f6c9a0');}
const drawSky7r=drawSky4;drawSky4=function(c,t){drawSky7r(c,t);if(SCENE!=='town')return;const v=R7.rare;if(v&&v.type==='balloon')drawBigBalloon(c,v,t);drawPB(c,t);};
// ---- the lost party balloon (egg) ----
R7.pb=null;R7.pbNext=DEMO?6000:rint(70000,140000);
function pbStart(){const C=['#e84a4a','#ffd34a','#4a8ae8','#7fea6a','#ff8ad8'];R7.pb={st:'fly',x:-8,y:60+Math.random()*60,y0:0,col:pick(C),t0:clock};R7.pb.y0=R7.pb.y;}
function pbTick(dt){let b=R7.pb;if(!b){if(clock>R7.pbNext&&SCENE==='town')pbStart();return;}
 if(b.st==='fly'){b.x+=dt/1000*(DEMO?20:13);b.y=b.y0+Math.sin((clock-b.t0)/900)*7;if(b.x>W+10){R7.pb=null;R7.pbNext=clock+(DEMO?20000:rint(240000,420000));}}
 else if(b.st==='land'){const p=(clock-b.t1)/1500;if(p>=1){b.st='tied';b.t2=clock;b.x=b.tx;b.y=b.ty;snd('pop');fx.push({k:'sparkle',x:b.tx,y:b.ty,t0:clock,d:900});}else{const q=ease(p);b.x=b.sx+(b.tx-b.sx)*q;b.y=b.sy+(b.ty-b.sy)*q-Math.sin(q*Math.PI)*6;}}
 else if(b.st==='tied'){if(clock-b.t2>(DEMO?25000:120000)){b.st='away';b.t3=clock;b.sy=b.y;}}
 else if(b.st==='away'){b.y=b.sy-(clock-b.t3)/1000*14;b.x+=Math.sin(clock/500)*.1;if(b.y<-12){R7.pb=null;R7.pbNext=clock+(DEMO?20000:rint(240000,420000));}}}
function drawPB(c,t){const b=R7.pb;if(!b)return;const x=Math.round(b.x),y=Math.round(b.y),sw=b.st==='tied'?Math.round(Math.sin(t/700)*1.5):0;
 if(b.st==='tied'){px(c,b.tx-1,b.ty+8,3,1,P.out);}
 for(let i=0;i<9;i++)px(c,x+Math.round(Math.sin(i*.8+t/300)*1.2),y+6+i,1,1,'#e8e0d0');
 for(let dy=-5;dy<=5;dy++){const w=Math.round(4*Math.sqrt(1-(dy/5.4)**2));for(let dx=-w;dx<=w;dx++)px(c,x+dx+sw,y+dy,1,1,(Math.abs(dx)===w||dy===-5)?shade(b.col,-70):b.col);}
 px(c,x-2+sw,y-3,1,2,'rgba(255,255,255,.7)');px(c,x+sw,y+5,1,2,shade(b.col,-70));}
function pbTap(mx,my,hs){const b=R7.pb;if(!b||b.st!=='fly')return false;if(Math.hypot(mx-b.x,my-b.y)>9*hs)return false;
 const k=HOUSE_KEYS[(Math.random()*HOUSE_KEYS.length)|0],h=HOUSES[k];b.st='land';b.t1=clock;b.sx=b.x;b.sy=b.y;b.tx=h.x+Math.floor(h.w/2);b.ty=h.y-3;snd('boing');
 ftext('🎈 Gotcha! It floats to a roof…',Math.max(70,Math.min(W-70,b.x)),Math.max(14,b.y-12),2400);foundEgg('balloon',b.x,b.y);return true;}
// rare visitor tap
function rareTap(mx,my,hs){const v=R7.rare;if(!v)return false;const r=v.type==='balloon'?16*hs:9*hs,cy=v.type==='balloon'?v.y:v.y-8;
 if(Math.hypot(mx-v.x,my-cy)>r)return false;
 const q={balloon:'🎈 Up, up and away!',knight:'⚔️ Well met, friend!',robot:'🤖 BEEP! Hello, human… er, bot!'}[v.type];ftext(q,Math.max(60,Math.min(W-60,v.x)),Math.max(12,v.y-26),2400);
 fx.push({k:'sparkle',x:v.x,y:v.y-10,t0:clock,d:900},{k:'heart',x:v.x,y:v.y-16,t0:clock,d:1100});snd('chime');foundEgg('rare',v.x,v.y-8);return true;}
// per-frame hook (called by r7Update through extraAct)
{const prev=R7.rareAct;let lastC=0;R7.rareAct=function(){const dt=lastC?Math.min(100,clock-lastC):0;lastC=clock;
 pbTick(dt);rareSched();const v=R7.rare;if(v){rareThink(v,dt);if(v.end)rareEnd(v);else if(v.type!=='balloon')R6.act.push(v);}};}

// ---- Round 7: new eggs (owl, Konami crane statue, bottle 2) + clues + input routing ----
const SHORE_Y=64;
Object.assign(CLUES,{
 balloon:['Every so often something colourful drifts across the sky, a little lost.','When a small balloon floats by, tap it before it leaves. It will want to land somewhere cosy.'],
 owl:['The old tree by the running track has a knothole. It seems to be awake after bedtime.','Late at night (after 10 PM Eastern), tap the old tree three times. Someone will blink back.'],
 crane:['The little crane likes a classic code. Try the old arcade one on your keyboard.','↑ ↑ ↓ ↓ ← → ← → B A. No keyboard? Swipe those eight directions on the village, then tap twice.'],
 bottle2:['Something purple and corked is bobbing around at the water\'s edge, now and then.','Look for a rare bottle with a pink ribbon on the pond or the beach, and tap it to read the note.'],
 rare:['Some visitors only drop by a few times a day, and they are not on the train.','When a hot-air balloon, a knight or a lost robot shows up, give them a tap.']});
// ---- night owl ----
R7.owl={taps:[],show:0};
function owlTap(mx,my,hs){if(((mx-308)/(12*hs))**2+((my-102)/(14*hs))**2>1)return false;const h=etHour(),night=h>=22||h<5,o=R7.owl;
 o.taps=o.taps.filter(q=>clock-q<4500);o.taps.push(clock);snd('pop');fx.push({k:'sparkle',x:mx,y:my,t0:clock,d:350});
 if(o.taps.length>=3){o.taps=[];if(night){o.show=clock+5600;snd('hoot');ftext('🦉 Hoo!',308,82,2400);foundEgg('owl',308,108);}else ftext('🌳 Just a sleepy old tree.',308,84,2200);}
 return true;}
function drawOwl(c,t){if(clock>=R7.owl.show)return;const rem=R7.owl.show-clock,blink=Math.floor(t/380)%5===0;
 px(c,304,106,9,8,'#120a06');px(c,305,106,7,1,'#2a1a0e');px(c,304,105,2,2,'#6b4a2a');px(c,311,105,2,2,'#6b4a2a');
 if(blink){px(c,305,109,3,1,'#e8c860');px(c,309,109,3,1,'#e8c860');}else{px(c,305,108,3,3,'#ffd34a');px(c,309,108,3,3,'#ffd34a');px(c,306,109,1,2,'#120a06');px(c,310,109,1,2,'#120a06');}
 px(c,308,111,2,2,'#e08a2a');if(rem<900)c.globalAlpha=0;}
// ---- Konami crane statue ----
R7.kon={i:0,t:0};const KSEQ=['U','U','D','D','L','R','L','R','b','a'];
function konIn(k){const q=R7.kon;if(clock-q.t>9000)q.i=0;q.t=clock;if(k===KSEQ[q.i])q.i++;else q.i=k===KSEQ[0]?1:0;if(q.i===8)ftext('⌨️ …and now B, A!',200,40,2200);if(q.i>=10){q.i=0;craneBuild();}}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
 const m={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',b:'b',B:'b',a:'a',A:'a'}[e.key];if(m)konIn(m);});
{let sw=null;cv.addEventListener('pointerdown',e=>{sw={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY};});
 cv.addEventListener('pointermove',e=>{if(sw){sw.lx=e.clientX;sw.ly=e.clientY;}});
 const fin=e=>{if(!sw)return;const dx=(e.clientX||sw.lx)-sw.x,dy=(e.clientY||sw.ly)-sw.y,s=sw;sw=null;if(e.type==='pointercancel'){}if(Math.hypot(dx,dy)<28)return;void s;konIn(Math.abs(dx)>Math.abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D'));};
 cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',e=>{if(!sw)return;const dx=sw.lx-sw.x,dy=sw.ly-sw.y;sw=null;if(Math.hypot(dx,dy)<28)return;konIn(Math.abs(dx)>Math.abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D'));});}
const STAT_OB={x:60,y:182,w:13,h:7};
function craneBuild(){const s0=R7.statue;if(s0&&clock-s0.t0<14000)return;if(SCENE!=='town')return;const bot=pick(bots),oc=document.createElement('canvas');oc.width=24;oc.height=30;const q=oc.getContext('2d');
 drawChar(q,{look:bot.look,x:12,y:27,dir:1,moving:false,phase:0,name:bot.name,key:bot.key},0);
 const id=q.getImageData(0,0,24,30),d=id.data;for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11,s=Math.round(l*.65+70);d[i]=s+10;d[i+1]=s+7;d[i+2]=s-3;d[i+3]=255;}q.putImageData(id,0,0);
 const h=HOUSES.Peter;R7.statue={name:bot.name,oc,t0:clock,x:h.x-6,tipY:h.y-17,said:0,step:0};EVOBST.push(STAT_OB);buildPass();snd('hio');ftext('🏗️ Crane statue time!',R7.statue.x+10,R7.statue.tipY-10,2200);foundEgg('crane',R7.statue.x,R7.statue.tipY);}
function statueTick(){const s=R7.statue;if(!s)return;const a=clock-s.t0;
 if(a>240000){fx.push({k:'poof',x:s.x,y:184,t0:clock,d:700,col:'#b8b0a0'});const i=EVOBST.indexOf(STAT_OB);if(i>=0)EVOBST.splice(i,1);buildPass();R7.statue=null;return;}
 if(a>2000&&a<7400){const st=Math.floor((a-2000)/900);if(st!==s.step){s.step=st;snd('build7');fx.push({k:'snowpuff',x:s.x,y:184,t0:clock,d:420});}}
 if(a>7600&&!s.said){s.said=1;ftext('🗿 Statue of '+s.name+'!',s.x,150,3200);fx.push({k:'sparkle',x:s.x,y:168,t0:clock,d:900},{k:'heart',x:s.x+4,y:160,t0:clock,d:1200});snd('chime');}
 R6.act.push({x:s.x,y:186,r6d:drawStatue});}
function drawStatue(c,f,t){const s=R7.statue;if(!s)return;const a=clock-s.t0,x=s.x,pl=ease(a/1100),by=184,hook=(yy)=>{px(c,x,s.tipY,1,Math.max(0,yy-s.tipY),'#3a3a40');px(c,x-1,yy,3,2,'#c8a028');};
 const py=Math.round(-40*(1-pl));
 px(c,x-6,by+4,13,1,'rgba(0,0,0,.22)');px(c,x-6,by-3+py,13,6,P.out);px(c,x-5,by-2+py,11,4,'#bdb4a6');px(c,x-5,by-2+py,11,1,'#dcd4c6');px(c,x-5,by+1+py,11,1,'#8c8478');
 if(a<1100)hook(by-4+py);
 if(a>=2000){const k=Math.min(8,Math.floor((a-2000)/900)+1),rows=Math.round(30*k/8),oc=s.oc;c.drawImage(oc,0,30-rows,24,rows,x-12,by-2-rows,24,rows);
  if(a<7400){const hy=by-2-rows-6;hook(hy);px(c,x-2,hy+2,5,2,'#b8b0a0');}else if(a<8400)hook(s.tipY+3+Math.round(Math.max(0,(a-7400)/1000)*0));}
 if(a>=7400){px(c,x-3,by-1+py,7,1,'#4a4a52');px(c,x-2,by-0+py,5,1,'#e8dfae');}}
// ---- message in a bottle 2 ----
const BNOTES=['Dear finder: I owe you one pizza. 🍕','Day 3 in here. Please send snacks. 🍪','I told a duck my plan. He judged me.','If found, return to the nearest cat. 🐱','Note to self: stop writing notes. 📝','You are the main character today. ⭐','The fish said hi. I think. Blub. 🐟','Out of ink. Out of ideas. Full of hope.','Roses are red, I am a bot, send tacos. 🌮','Beep boop. That means hello in bottle.','Weather: wet. Mood: floaty. 🌊','Lost one sock. Found this bottle!'];
R7.b2=null;R7.b2Next=DEMO?7000:rint(600000,1080000);R7.b2Beach=(DEMO&&QS.get('scene')==='beach'&&QS.get('bottle')==='beach');
function b2Spawn(){let where=Math.random()<.5?'pond':'beach';if(DEMO&&QS.get('bottle'))where=QS.get('bottle');let x,y;
 if(where==='pond'){for(let k=0;k<40;k++){x=pond.cx+(Math.random()*2-1)*(pond.rx-12);y=pond.cy+(Math.random()*2-1)*(pond.ry-10);if(tileAt(Math.floor(x/T),Math.floor(y/T))===2&&tileAt(Math.floor((x+4)/T),Math.floor(y/T))===2)break;}}
 else{x=40+Math.random()*130;y=SHORE_Y+8+Math.random()*6;}
 R7.b2={where,x,y,t0:clock,note:pick(BNOTES),life:DEMO?60000:300000};}
function b2Tick(){const b=R7.b2;if(!b){if(clock>R7.b2Next)b2Spawn();return;}if(clock-b.t0>b.life){R7.b2=null;R7.b2Next=clock+(DEMO?20000:rint(600000,1080000));}}
function drawBottle2(c,t){const b=R7.b2;if(!b||b.where!==(SCENE==='beach'?'beach':'pond'))return;const x=Math.round(b.x),y=Math.round(b.y+(b.where==='pond'?Math.sin(t/520+b.x)*1:0));
 px(c,x-2,y+4,5,1,'rgba(0,0,0,.2)');px(c,x-2,y-4,5,8,P.out);px(c,x-1,y-3,3,6,'#8a5ac8');px(c,x-1,y-3,1,5,'#b08ae0');px(c,x,y-5,1,2,'#6b4526');px(c,x-1,y-2,3,1,'#ff8ad8');px(c,x+1,y-2,2,1,'#ff8ad8');px(c,x,y,1,2,'#f4eee0');
 if(Math.floor(t/700)%3===0){px(c,x+3,y-6,1,1,'#ffffff');px(c,x+2,y-5,3,1,'rgba(255,255,255,.6)');px(c,x+3,y-4,1,1,'#ffffff');}}
function b2Tap(mx,my,hs){const b=R7.b2;if(!b||b.where!==(SCENE==='beach'?'beach':'pond'))return false;if(Math.hypot(mx-b.x,my-b.y)>8*hs)return false;
 snd('cup');ftext('📜 "'+b.note.replace(/ ?[^\x00-\x7F]+$/,'')+'"',Math.max(95,Math.min(W-95,b.x)),b.y-14,4600);fx.push({k:'sparkle',x:b.x,y:b.y-4,t0:clock,d:800});
 foundEgg('bottle2',b.x,b.y);R7.b2=null;R7.b2Next=clock+(DEMO?20000:rint(600000,1080000));return true;}
const drawSky7e=drawSky4;drawSky4=function(c,t){drawSky7e(c,t);if(SCENE!=='town')return;drawOwl(c,t);drawBottle2(c,t);};
{const prev=R7.rareAct;R7.rareAct=function(){prev&&prev();b2Tick();statueTick();};}
// ---- visitor taps (each cast member has its own reaction) ----
function visitorTap(mx,my,hs){for(const k in R6.V){const v=R6.V[k];if(v.gone)continue;const big=v.type==='truck',dy=big?-9:-8,r=(big?17:8)*hs;if(Math.hypot(mx-v.x,my-(v.y+dy))>r)continue;
  const Q={mail:['Special delivery! 📬','Any letters for you? 💌','Rain or shine, I deliver!'],truck:['🌮 Hot snacks! Line up!','Today\'s special: pixel pie. 🥧','Order up! 🛎️'],musician:['🎵 Any requests?','This one\'s called "Pixel Blues". 🎸','♪ La la la… ♪'],tourist:['📸 Say cheese!','What a charming village! 📷','Can you take my picture?'],stranger:['…you saw nothing.','The cloak is not a costume. 🌙','Shh… 🤫']}[v.type]||['Hello!'];
  ftext(pick(Q),v.x,v.y-26,2200);snd(v.type==='truck'?'honk':v.type==='musician'?'chime':v.type==='tourist'?'flash':'boing');
  if(v.type==='tourist'){fx.push({k:'flash',x:v.x+6,y:v.y-12,t0:clock,d:420});v.cam=clock+900;}
  if(v.type==='stranger'&&!v.gone&&Math.random()<.5){v.gone=true;v.goneAt=clock;fx.push({k:'poof',x:v.x,y:v.y,t0:clock,d:700});}
  return true;}return false;}
// ---- tap routing ----
{const ht0=handleTap;handleTap=function(mx,my){const hs=MOBILE?1.8:1;
 if(SCENE==='beach'){beachTap(mx,my,hs);return;}
 if(R7.kon.i>=8&&clock-R7.kon.t<9000){konIn(R7.kon.i===8?'b':'a');return;}
 if(!pickBot(mx,my,7)){if(pbTap(mx,my,hs)||rareTap(mx,my,hs)||b2Tap(mx,my,hs)||gateTap(mx,my,hs)||owlTap(mx,my,hs)||visitorTap(mx,my,hs))return;}
 ht0(mx,my);};}

// ---- Round 7: the Beach scene (east gate): pier, small fair, visiting bots ----
const BN={arch:[26,244],prom1:[90,244],promC:[152,244],prom3:[252,244],promE:[330,244],sandC:[152,176],sandW:[70,160],sandE:[214,160],shoreA:[76,76],shoreB:[214,76],
 pierB:[152,90],pierM:[152,56],pierE:[152,30],fishL:[130,28],fishR:[174,28],fairG:[252,204],carQ:[286,212],ferrQ:[350,212],tw1:[46,150],tw2:[98,182],tw3:[124,128]};
const BE=[['arch','prom1'],['prom1','promC'],['promC','prom3'],['prom3','promE'],['promC','sandC'],['sandC','pierB'],['pierB','pierM'],['pierM','pierE'],['pierE','fishL'],['pierE','fishR'],['sandC','sandW'],['sandC','sandE'],['sandW','shoreA'],['sandE','shoreB'],['sandW','tw1'],['sandW','tw2'],['sandW','tw3'],['sandE','fairG'],['prom3','fairG'],['fairG','carQ'],['carQ','ferrQ'],['promE','ferrQ']];
const BADJ={};for(const k in BN)BADJ[k]=[];for(const [a,b] of BE){BADJ[a].push(b);BADJ[b].push(a);}
function bchRoute(from,to){if(from===to)return [];const prev={[from]:null},q=[from];while(q.length){const n=q.shift();if(n===to)break;for(const m of BADJ[n])if(!(m in prev)){prev[m]=n;q.push(m);}}
 if(!(to in prev))return [{x:BN[to][0],y:BN[to][1]}];const out=[];for(let n=to;n&&n!==from;n=prev[n])out.unshift({x:BN[n][0],y:BN[n][1]});return out;}
const FWH={x:350,y:146,R:30,n:8},CAR={x:286,y:186},BLAMPS=[[142,46],[162,72],[250,128],[386,112]],BEACH_ARCH={x:0,y:206,w:34,h:46};
R7.fw={a:0,boost:0};R7.car={a:0,boost:0};R7.bnode={};R7.bg=[];R7.bcar=[];R7.bbg=null;R7.bsay=0;
ACT_DESC.beach='At the beach';ACT_GO.beach='the beach';
SPOTS.beach=[0,1,2].map(i=>({x:GATEIN.x,y:GATEIN.y,dir:-1,go:'the beach',text:'At the beach',need:()=>SCENE==='town'&&R7.bchN<3}));
R7.bchN=0;
const BLINES=['🏖️ Beach day!','🌊 Nice waves!','☀️ So sunny!','🍦 Ice cream?','🐚 Found a shell!','🎡 Look at that view!','🦀 Hi, crab!'];
function newBch(ch){return {x:BN.arch[0],y:BN.arch[1],dir:1,moving:false,phase:(ch.name||'x').length%7,look:ch.look,name:ch.name,ch,node:'arch',mode:'idle',wait:600,path:null,spd:15,say:null,sayUntil:0};}
SDO.beach=(ch,a)=>{ch.inside=true;ch.moving=false;ch.path=null;ch.bch=newBch(ch);if(!(a.until>clock))a.until=clock+rint(70000,120000);R7.bchN++;};
STK.beach=(ch,a)=>{ch.moving=false;};
SEND.beach=(ch,a)=>{const b=ch.bch;if(b)bchFree(b);ch.bch=null;R7.bchN=Math.max(0,R7.bchN-1);if(ch.inside){ch.inside=false;ch.x=GATEIN.x;ch.y=GATEIN.y;ch.dir=-1;ch.moving=false;ch.exit={x:GATEIN.x,y:GATEIN.y};}};
AT.beach=(ch,a)=>a.phase==='go'?'Heading to the beach':(ch.bch&&ch.bch.what?ch.bch.what:'At the beach');
function bchFree(b){for(const k in R7.bnode)if(R7.bnode[k]===b)delete R7.bnode[k];const i=R7.bg.indexOf(b);if(i>=0)R7.bg[i]=null;const j=R7.bcar.indexOf(b);if(j>=0)R7.bcar[j]=null;}
function beachSend(ch){if(!ch||ch.key==='Picasso'||ch.inside||ch.state==='asleep'||ch.state==='working')return false;if(ch.act)endAct(ch,true);ch.path=null;
 ch.act={type:'beach',spot:{x:GATEIN.x,y:GATEIN.y,by:ch.key},phase:'do',until:clock+rint(70000,120000),next:0,say:null,sayUntil:0,item:null,itemUntil:0,dip:0};SDO.beach(ch,ch.act);return true;}
function bsay(b,s,ms){b.say=s;b.sayUntil=clock+(ms||2600);}
function bchPlan(b){const r=Math.random();let m=r<.2?'pier':r<.4?'fish':r<.56?'ferris':r<.7?'carousel':r<.86?'towel':'paddle',dest;
 if(m==='fish'){const o=['fishL','fishR'].filter(k=>!R7.bnode[k]);if(!o.length)m='pier';else dest=pick(o);}
 if(m==='towel'){const o=['tw1','tw2','tw3'].filter(k=>!R7.bnode[k]);if(!o.length)m='paddle';else dest=pick(o);}
 if(m==='pier')dest='pierE';if(m==='ferris')dest='ferrQ';if(m==='carousel')dest='carQ';if(m==='paddle')dest=pick(['shoreA','shoreB']);
 b.kind=m;b.dest=dest;b.path=bchRoute(b.node,dest);b.mode='walk';b.what=({pier:'Strolling on the pier',fish:'Fishing off the pier',ferris:'Heading to the Ferris wheel',carousel:'Heading to the carousel',towel:'Sunbathing',paddle:'Splashing at the shore'})[m];
 if(dest&&R7.bnode[dest]===undefined&&(m==='fish'||m==='towel'))R7.bnode[dest]=b;}
function bchArrive(b){b.node=b.dest;const m=b.kind;b.mode='act';
 if(m==='pier'){b.until=clock+rint(5000,9000);bsay(b,'🌊 Nice view!');b.what='Enjoying the pier view';}
 else if(m==='fish'){b.until=clock+rint(16000,26000);b.bite=clock+rint(4000,8000);b.dir=b.node==='fishL'?-1:1;b.what='Fishing off the pier';bsay(b,'🎣 Any bites?');}
 else if(m==='towel'){b.until=clock+rint(20000,34000);b.sit=true;b.what='Sunbathing';bsay(b,pick(['☀️ Ahh…','😎 Sunny!','🍉 Snack time']));}
 else if(m==='paddle'){b.until=clock+rint(10000,16000);b.what='Splashing at the shore';b.dir=1;b.sp=clock+800;bsay(b,'💦 Cold!');}
 else if(m==='ferris'){b.until=clock+700;b.what='Waiting for the Ferris wheel';bsay(b,'🎟️ One ticket!');}
 else if(m==='carousel'){b.until=clock+700;b.what='Waiting for the carousel';bsay(b,'🎠 My turn!');}}
function bchDone(b){b.sit=false;b.item=null;bchFree(b);b.ride=null;b.mode='idle';b.wait=rint(500,2500);}
function bchStep(b,dt){
 if(b.mode==='idle'){b.moving=false;b.wait-=dt;if(b.wait<=0)bchPlan(b);return;}
 if(b.mode==='walk'){if(!vWalk(b,dt)){b.moving=false;if(!b.path||!b.path.length)bchArrive(b);}return;}
 if(b.mode==='act'){b.moving=false;
  if(b.kind==='fish'&&clock>b.bite){b.bite=clock+rint(5000,9000);if(Math.random()<.6){b.item='fish';b.itemUntil=clock+2200;bsay(b,'🐟 Got one!');fx.push({k:'splash',x:b.x+b.dir*22,y:b.y+3,t0:clock,d:400});snd('pop');}else{b.dip=clock+700;}}
  if(b.item&&clock>b.itemUntil)b.item=null;
  if(b.kind==='paddle'&&clock>b.sp){b.sp=clock+rint(900,1700);fx.push({k:'ripple',x:b.x+rint(-6,6),y:b.y+4,t0:clock,d:900},{k:'splash',x:b.x+rint(-5,5),y:b.y+2,t0:clock,d:380});}
  if(clock>b.until){
   if(b.kind==='ferris'){const k=bgBottom();if(k>=0){R7.bg[k]=b;b.mode='ride';b.g=k;b.until=clock+rint(20000,28000);b.what='Riding the Ferris wheel';bsay(b,'🎡 Wheee!');snd('bell');return;}}
   if(b.kind==='carousel'){const k=[0,1,2,3,4,5].find(i=>!R7.bcar[i]);if(k!=null){R7.bcar[k]=b;b.mode='ride';b.g=k;b.until=clock+rint(14000,22000);b.what='Riding the carousel';bsay(b,'🎠 Giddy up!');snd('chime');return;}}
   bchDone(b);}
  return;}
 if(b.mode==='ride'){b.moving=false;if(Math.random()<.004)bsay(b,pick(['🎡 So high!','Wheee!','📸 Nice view!','🎶'])); 
  if(clock>b.until){const q=b.kind==='ferris'?'ferrQ':'carQ';bchFree(b);b.x=BN[q][0];b.y=BN[q][1];b.node=q;b.mode='idle';b.wait=rint(600,2000);b.kind=null;snd('bell');}}}
function bgBottom(){let best=-1,by=-1e9;for(let i=0;i<FWH.n;i++){if(R7.bg[i])continue;const y=Math.sin(R7.fw.a+i*Math.PI*2/FWH.n);if(y>by){by=y;best=i;}}return best;}
function bchTick(dt){R7.fw.a+=dt*(.00016+R7.fw.boost*.0006);R7.car.a+=dt*(.0009+R7.car.boost*.002);R7.fw.boost=Math.max(0,R7.fw.boost-dt/3000);R7.car.boost=Math.max(0,R7.car.boost-dt/3000);
 for(const ch of bots)if(ch.bch)bchStep(ch.bch,dt);
 if(DEMO&&SCENE==='beach'&&!R7.demoSent&&bots.length>=3){R7.demoSent=1;let n=0;for(const ch of bots){if(n>=4)break;if(beachSend(ch))n++;}}
 if(R7.btnT<=0||R7.btnT==null){R7.btnT=800;posSceneBtn();}else R7.btnT-=dt;}
const update9=update;update=function(dt){const nf=fx.length,nt=TEXTS.length,bs=SCENE==='beach';update9(dt);if(bs&&SCENE==='beach'){fx.length=Math.min(fx.length,nf);TEXTS.length=Math.min(TEXTS.length,nt);}bchTick(dt);};
// ---- static background ----
function buildBeachBG(){const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');q.imageSmoothingEnabled=false;const win=SEASON==='winter';
 const SEA=['#1f5a96','#2a6ea8','#3a86c0','#4a9ed0','#62b4de','#7ac8e6'];
 for(let y=0;y<SHORE_Y;y++){const col=SEA[Math.min(5,Math.floor(y/SHORE_Y*6))];px(q,0,y,W,1,col);}
 for(let y=0;y<SHORE_Y;y++)for(let x=0;x<W;x++){const r=hash2(x,y+400);if(r<.05)px(q,x,y,1,1,SEA[Math.min(5,Math.floor(y/SHORE_Y*6)+1)]);else if(r>.97)px(q,x,y,1,1,SEA[Math.max(0,Math.floor(y/SHORE_Y*6)-1)]);}
 px(q,0,SHORE_Y,W,8,'#cdb47c');
 for(let y=SHORE_Y+8;y<H;y++){px(q,0,y,W,1,'#ecd9a2');}
 for(let y=SHORE_Y;y<H;y++)for(let x=0;x<W;x++){const r=hash2(x+90,y+31);if(win&&y>SHORE_Y+9&&r<.25+hash2(x>>2,y>>2)*.3){const w=r<.1?255:238;px(q,x,y,1,1,`rgb(${w},${w},255)`);continue;}
  if(y<SHORE_Y+8){if(r<.12)px(q,x,y,1,1,'#b79e66');}else{if(r<.07)px(q,x,y,1,1,'#e0c88a');else if(r>.94)px(q,x,y,1,1,'#f6e8b8');}}
 px(q,0,SHORE_Y+8,W,1,'rgba(150,120,70,.35)');
 // south dune grass
 for(let y=252;y<H;y++)for(let x=0;x<W;x++){const r=hash2(x,y+7),g=r<.1?P.g3:r>.9?P.g2:P.g1;px(q,x,y,1,1,win&&r<.45?'#eef4fb':g);}
 for(let x=0;x<W;x+=4)px(q,x,252,3,1,P.g3);
 // promenade
 px(q,0,236,W,15,'#b07a44');for(let x=0;x<W;x+=9){px(q,x,236,1,15,'#8a5a30');px(q,x+4,236,1,15,'rgba(138,90,48,.5)');}px(q,0,236,W,1,'#d09a60');px(q,0,250,W,1,'#6b4526');px(q,0,251,W,1,'rgba(0,0,0,.2)');
 if(win)for(let x=0;x<W;x+=3)if(hash2(x,9)<.35)px(q,x,236,3,1,'#f6faff');
 // fair floor + fence
 px(q,246,108,W-246,126,'#c89a62');for(let y=110;y<232;y+=6)px(q,246,y,W-246,1,'#a87a46');for(let y=110,k=0;y<232;y+=6,k++)for(let x=246+(k%2)*10;x<W;x+=20)px(q,x,y,1,6,'#a87a46');
 px(q,246,108,W-246,2,'#7a4a24');px(q,246,232,W-246,2,'#7a4a24');
 for(let y=108;y<234;y+=12){if(y>186&&y<216)continue;px(q,245,y,3,5,P.out);px(q,246,y,1,4,'#8a5a30');}
 for(let y=108;y<234;y++){if(y>190&&y<218)continue;if(y%12>5||y%12<1)px(q,246,y,1,1,'#d84a3a');}
 for(let x=246;x<W;x+=12){px(q,x,107,3,4,P.out);px(q,x+1,107,1,3,'#8a5a30');}
 if(win){for(let x=248;x<W;x+=2)if(hash2(x,3)<.3)px(q,x,110+(x%5)*20,2,1,'#f6faff');}
 // FAIR sign board
 px(q,238,184,2,10,'#6b4526');px(q,262,184,2,10,'#6b4526');px(q,234,172,34,13,P.out);px(q,235,173,32,11,'#d8402a');px(q,235,173,32,2,'#f06a4a');txt(q,'FAIR',243,177,'#fff6c0');for(let i=0;i<6;i++)px(q,237+i*5,185,2,2,i%2?'#ffd34a':'#4ac8ff');
 // ticket booth + popcorn cart
 const bx=256,by=216;px(q,bx-1,by+17,26,3,'rgba(0,0,0,.2)');px(q,bx,by,24,18,P.out);px(q,bx+1,by+1,22,16,'#f4e8c8');px(q,bx+4,by+8,16,6,'#2a3a5a');px(q,bx+4,by+8,16,1,'#8a5a30');
 for(let i=0;i<24;i+=4){px(q,bx+i,by-4,2,6,'#d84a3a');px(q,bx+i+2,by-4,2,6,'#ffffff');}px(q,bx,by-5,24,1,P.out);txt(q,'TIX',bx+6,by+9,'#ffe68a');
 const cx2=304,cy2=218;px(q,cx2-1,cy2+13,18,2,'rgba(0,0,0,.2)');px(q,cx2,cy2,16,10,P.out);px(q,cx2+1,cy2+1,14,8,'#f06a4a');px(q,cx2+1,cy2+1,14,2,'#ffd34a');px(q,cx2+3,cy2-6,10,6,'#fff6c0');for(let i=0;i<5;i++)px(q,cx2+3+i*2,cy2-8+(i%2),2,3,'#fff0a0');px(q,cx2+2,cy2+10,3,3,P.out);px(q,cx2+11,cy2+10,3,3,P.out);
 // bunting poles and flags
 for(const x of [250,300,350,396]){px(q,x,100,2,12,'#6b4526');}
 // pier
 px(q,145,24,15,70,'#a8703c');for(let y=24;y<94;y+=3){px(q,145,y,15,1,'#8a5a30');if(y%6===0)px(q,150+((y/3)%4)*3,y+1,1,1,'#6b4526');}px(q,144,24,1,70,'#6b4526');px(q,160,24,1,70,'#6b4526');
 px(q,124,20,57,15,'#a8703c');for(let y=20;y<35;y+=3)px(q,124,y,57,1,'#8a5a30');for(let x=124;x<181;x+=7)px(q,x,20,1,15,'rgba(107,69,38,.5)');px(q,124,19,57,1,'#6b4526');px(q,124,34,57,1,'#6b4526');px(q,124,35,57,2,'rgba(0,0,0,.18)');
 for(let y=40;y<64;y+=8){px(q,142,y+1,3,4,'#3a2416');px(q,160,y+1,3,4,'#3a2416');}for(const x of [126,138,166,178]){px(q,x,35,2,4,'#3a2416');}
 px(q,128,28,1,1,'#6b4526');
 for(let y=34;y<92;y+=6){px(q,144,y,1,3,'#d0c8b8');px(q,160,y,1,3,'#d0c8b8');}
 px(q,126,19,1,1,'#d0c8b8');px(q,179,19,1,1,'#d0c8b8');
 px(q,120,86,36,10,P.out);px(q,121,87,34,8,'#7a4a24');txt(q,'PIER',130,89,'#ffe68a');px(q,128,95,2,8,'#6b4526');
 // moored rowboat
 px(q,92,40,18,7,P.out);px(q,93,41,16,5,'#c0502a');px(q,93,41,16,1,'#e07a4a');px(q,96,43,10,2,'#8a5a30');px(q,100,38,1,5,'#d8c8a0');px(q,92,47,18,1,'rgba(0,0,0,.2)');
 // lifeguard tower
 px(q,60,100,2,12,'#6b4526');px(q,76,100,2,12,'#6b4526');px(q,56,88,26,14,P.out);px(q,57,89,24,12,'#f4eee0');for(let i=0;i<24;i+=6)px(q,57+i,89,3,12,'#d84a3a');px(q,55,84,28,5,'#d84a3a');px(q,55,84,28,1,'#f06a4a');px(q,66,93,6,5,'#2a3a5a');px(q,56,111,26,2,'rgba(0,0,0,.18)');
 // umbrellas, towels, castle, ball, shells
 const umb=(x,y,c1)=>{px(q,x-7,y+8,14,2,'rgba(0,0,0,.15)');px(q,x,y-1,1,16,'#6b4526');for(let dy=-6;dy<=3;dy++){const w=Math.round(8*Math.sqrt(Math.max(0,1-(dy/7)**2)));for(let dx=-w;dx<=w;dx++)px(q,x+dx,y+dy,1,1,Math.abs(dx)===w||dy===-6?P.out:((Math.floor((dx+8)/3))%2?c1:'#ffffff'));}};
 const tow=(x,y,c1)=>{px(q,x-7,y-3,14,7,'rgba(0,0,0,.15)');px(q,x-7,y-4,14,7,c1);for(let i=0;i<14;i+=3)px(q,x-7+i,y-4,1,7,shade(c1,-30));px(q,x-7,y-4,14,1,shade(c1,40));};
 tow(BN.tw1[0],BN.tw1[1],'#e8584a');umb(BN.tw1[0],BN.tw1[1]-22,'#e8584a');tow(BN.tw2[0],BN.tw2[1],'#3a8ac8');umb(BN.tw2[0],BN.tw2[1]-22,'#3a8ac8');tow(BN.tw3[0],BN.tw3[1],'#e0a838');umb(BN.tw3[0],BN.tw3[1]-22,'#e0a838');
 const cx=196,cy=204;px(q,cx-9,cy+4,19,2,'rgba(0,0,0,.18)');px(q,cx-8,cy-2,17,6,'#d8bd78');px(q,cx-8,cy-2,17,1,'#ecd9a2');px(q,cx-5,cy-8,4,6,'#d8bd78');px(q,cx+1,cy-10,4,8,'#d8bd78');px(q,cx-5,cy-9,1,1,'#d8bd78');px(q,cx+1,cy-11,1,1,'#d8bd78');px(q,cx+2,cy-14,1,4,'#6b4526');px(q,cx+3,cy-14,3,2,'#e84a4a');
 px(q,228,210,6,6,P.out);px(q,229,211,4,4,'#e84a4a');px(q,229,211,4,1,'#ffffff');px(q,229,213,4,1,'#ffffff');
 for(const [x,y,col] of [[180,110,'#f08a6a'],[100,130,'#f6c9d8'],[206,118,'#f6e8b8'],[40,200,'#f6c9d8'],[250,70,'#f6e8b8']]){px(q,x,y,3,2,col);px(q,x+1,y-1,1,1,col);}
 px(q,100,84,6,4,'#8a8478');px(q,101,83,4,1,'#a49c8c');px(q,105,86,5,3,'#7a7468');px(q,98,86,3,2,'#a49c8c');
 // palms
 const palm=(x,y)=>{px(q,x-3,y,8,2,'rgba(0,0,0,.18)');for(let i=0;i<18;i++){const bx=x+Math.round(Math.sin(i/18*1.6)*3);px(q,bx,y-i,2,1,i%3?'#8a5a34':'#6b4526');}
  const tx=x+3,ty=y-18;for(let k=0;k<7;k++){const a=-Math.PI+k*Math.PI/6;for(let i=1;i<=9;i++){const fx=tx+Math.cos(a)*i,fy=ty+Math.sin(a)*i*.55+(i*i)/22;px(q,fx,fy,2,1,i%2?'#2f7a3a':'#3f9446');}}px(q,tx-1,ty,3,2,'#6b4526');};
 palm(18,262);palm(30,126);palm(104,268);palm(206,266);palm(300,268);palm(390,262);palm(230,100);
 // shacks on the south lawn
 const shack=(x,y,w,col,label)=>{px(q,x-1,y+17,w+2,3,'rgba(0,0,0,.2)');px(q,x,y,w,17,P.out);px(q,x+1,y+1,w-2,15,'#f4eee0');for(let i=1;i<w-1;i+=3)px(q,x+i,y+4,1,12,'rgba(120,80,40,.1)');
  for(let i=0;i<w;i+=4){px(q,x+i,y-4,2,6,col);px(q,x+i+2,y-4,2,6,'#ffffff');}px(q,x,y-5,w,1,P.out);px(q,x+3,y+8,w-6,6,'#2a3a5a');px(q,x+3,y+8,w-6,1,'#8a5a30');txt(q,label,x+Math.floor((w-txtW(label))/2),y+1,'#6b4526');};
 shack(70,252,30,'#ff8ad8','ICE');shack(230,252,30,'#4a8ae8','SURF');
 for(let i=0;i<4;i++){px(q,266+i*4,256,3,12,['#ff8ad8','#ffd34a','#4ac8ff','#7fea6a'][i]);px(q,267+i*4,257,1,10,'rgba(255,255,255,.5)');}
 // way back to town (west end)
 px(q,2,216,2,34,'#6b4526');px(q,28,216,2,34,'#6b4526');px(q,0,208,34,12,P.out);px(q,1,209,32,10,'#8a5a30');px(q,1,209,32,1,'#c89058');txt(q,'TOWN',9,212,'#ffe68a');px(q,4,222,26,1,'#d84a3a');for(let i=0;i<7;i++)px(q,3+i*4,220,2,2,['#ffd34a','#4ac8ff','#7fea6a'][i%3]);
 drawStudioBG(q,win);for(const [lx,ly] of BLAMPS)slamp(q,lx,ly);
 R7.bbg=c;}
// ---- dynamic drawing ----
function drawWheel(c,t){const {x:cx,y:cy,R,n}=FWH,a=R7.fw.a;
 px(c,cx-24,cy+53,50,3,'rgba(0,0,0,.2)');px(c,cx-24,cy+49,50,5,'#8a5a30');px(c,cx-24,cy+49,50,1,'#c89058');
 for(const s of [-1,1]){line(c,cx,cy,cx+s*19,cy+50,P.out);line(c,cx+1,cy,cx+s*19+1,cy+50,'#5a6a8a');line(c,cx+s*1,cy+1,cx+s*18,cy+50,'#7a8aaa');}
 for(let i=0;i<n;i++){const th=a+i*Math.PI*2/n;line(c,cx,cy,cx+Math.cos(th)*R,cy+Math.sin(th)*R,i%2?'#e8e0d0':'#9ab0d0');}
 for(let k=0;k<96;k++){const th=k/96*Math.PI*2,x=cx+Math.cos(th)*R,y=cy+Math.sin(th)*R;px(c,x,y,1,1,'#d84a3a');px(c,cx+Math.cos(th)*(R-5),cy+Math.sin(th)*(R-5),1,1,'#e8e0d0');}
 const night=etHour()>=18||etHour()<6||lightsOn();
 for(let k=0;k<16;k++){const th=k/16*Math.PI*2+a,x=cx+Math.cos(th)*R,y=cy+Math.sin(th)*R,on=night?((Math.floor(t/300)+k)%3!==0):(k%2===0);px(c,x-0,y-0,2,2,on?['#ffd34a','#4ac8ff','#ff8ad8','#7fea6a'][k%4]:'#7a6a50');}
 px(c,cx-3,cy-3,7,7,P.out);px(c,cx-2,cy-2,5,5,'#d84a3a');px(c,cx-1,cy-1,2,2,'#ffd34a');
 for(let i=0;i<n;i++){const th=a+i*Math.PI*2/n,x=Math.round(cx+Math.cos(th)*R),y=Math.round(cy+Math.sin(th)*R),col=['#e8584a','#3a8ac8','#e0a838','#5aa05a'][i%4],r=R7.bg[i];
  px(c,x,y,1,3,'#3a3a40');px(c,x-3,y+3,7,6,P.out);px(c,x-2,y+4,5,4,col);px(c,x-2,y+4,5,1,shade(col,50));
  if(r){px(c,x-1,y+1,3,3,r.look.skin||P.skin);px(c,x-1,y,3,1,r.look.hat||'#3a2a1a');px(c,x-2,y+5,5,2,r.look.shirt||'#888');}}}
function drawCarousel(c,t){const cx=CAR.x,cy=CAR.y,a=R7.car.a;
 px(c,cx-22,cy+10,45,3,'rgba(0,0,0,.2)');for(let dy=-9;dy<=9;dy++){const w=Math.round(21*Math.sqrt(1-(dy/10)**2));px(c,cx-w,cy+dy,w*2+1,1,dy>6?P.out:'#b8803c');}
 for(let dy=-8;dy<=8;dy++){const w=Math.round(19*Math.sqrt(1-(dy/9)**2));px(c,cx-w,cy+dy,w*2+1,1,'#e0b068');}px(c,cx-1,cy-14,3,16,'#d8d0c0');
 const hs=[];for(let i=0;i<6;i++){const th=a+i*Math.PI/3;hs.push({x:cx+Math.cos(th)*14,y:cy+Math.sin(th)*6+2,i,z:Math.sin(th)});}hs.sort((p,q2)=>p.z-q2.z);
 for(const h of hs){const x=Math.round(h.x),y=Math.round(h.y+Math.sin(a*3+h.i*1.7)*1.6),col=['#f4eee0','#c8602a','#3a3a40','#e8c868','#d8a0c8','#8aa0d0'][h.i],r=R7.bcar[h.i];
  px(c,x,y-12,1,12,'#e8d890');px(c,x-3,y-4,7,4,P.out);px(c,x-2,y-3,5,2,col);px(c,x+2,y-6,2,3,col);px(c,x+3,y-6,2,1,'#6b4526');px(c,x-3,y-2,1,3,P.out);px(c,x+3,y-2,1,3,P.out);
  if(r){px(c,x-1,y-9,3,3,r.look.skin||P.skin);px(c,x-1,y-10,3,1,r.look.hat||'#3a2a1a');px(c,x-2,y-6,5,2,r.look.shirt||'#888');}}
 for(let dy=-8;dy<=8;dy++){const yy=cy-18+dy+8,top=cy-30;} 
 const apex=cy-34,rim=cy-18;for(let yy=apex;yy<=rim+7;yy++){let w;if(yy<=rim)w=(yy-apex)/(rim-apex)*21;else w=21*Math.sqrt(Math.max(0,1-((yy-rim)/7)**2));
  for(let xx=-Math.floor(w);xx<=Math.floor(w);xx++){const idx=Math.floor((xx*(1+(yy-apex)/12)+a*30)/5);px(c,cx+xx,yy,1,1,(Math.abs(xx)>=Math.floor(w)-0||yy===apex)?P.out:(idx%2?'#d84a3a':'#f4eee0'));}}
 px(c,cx,apex-5,1,5,'#6b4526');px(c,cx+1,apex-5,4,2,['#ffd34a','#e84a4a'][Math.floor(t/400)%2]);
 for(let i=0;i<8;i++){const th=a+i*Math.PI/4,x=Math.round(cx+Math.cos(th)*20),y=Math.round(rim+Math.sin(th)*7.5);px(c,x,y+1,1,1,(Math.floor(t/250)+i)%2?'#ffd34a':'#ffffff');}}
function drawBunting(c,t){const C=['#e84a4a','#ffd34a','#4a8ae8','#7fea6a','#ff8ad8'],xs=[250,300,350,396],y=100,glowOn=lightsOn()||etHour()>=18||etHour()<6;
 for(let i=0;i<xs.length-1;i++){const x1=xs[i]+1,x2=xs[i+1]+1,dx=x2-x1;for(let k=0;k<=dx;k++){const yy=y+Math.sin(k/dx*Math.PI)*5;px(c,x1+k,yy,1,1,'#3a3a40');if(k%6===3){if(glowOn){const on=(Math.floor(t/450)+k/6+i)%3!==0;px(c,x1+k,yy+1,2,2,on?C[(k/6+i|0)%5]:'#4a4a50');}else{px(c,x1+k,yy+1,3,4,C[(k/6+i|0)%5]);px(c,x1+k+1,yy+4,1,1,C[(k/6+i|0)%5]);}}}}}
function drawBSea(c,t){c.globalAlpha=.4;for(let i=0;i<28;i++){const x=(i*47+t/45*(.5+(i%3)*.25))%(W+10)-5,y=(i*13)%(SHORE_Y-8)+3;px(c,x,y,3+(i%3),1,'#ffffff');}c.globalAlpha=1;
 for(let x=0;x<W;x+=2){const yy=SHORE_Y+Math.round(Math.sin(x/9+t/800)*1.5+Math.sin(t/1700+x/40)*1.5);px(c,x,yy,2,1,'#ffffff');px(c,x,yy+1,2,1,'rgba(255,255,255,.5)');}
 c.globalAlpha=.5;for(let x=0;x<W;x+=7){const yy=SHORE_Y-8+Math.round(Math.sin(x/5+t/1100)*2);px(c,x,yy,4,1,'#ffffff');}c.globalAlpha=1;
 for(const gx of [142,162]){}
 for(let i=0;i<3;i++){const x=((t/60*(1+i*.3)+i*140)%(W+40))-20,y=14+i*13+Math.sin(t/400+i)*3,fl=Math.floor(t/220+i)%2;px(c,x-3,y+fl,3,1,'#ffffff');px(c,x,y,1,1,'#ffffff');px(c,x+1,y+fl,3,1,'#ffffff');px(c,x,y+1,1,1,'#c8c8d0');}
 const crx=Math.round(120+Math.sin(t/3000)*70),cry=SHORE_Y+14;px(c,crx-2,cry,5,2,'#e8584a');px(c,crx-3,cry-1,1,2,'#e8584a');px(c,crx+3,cry-1,1,2,'#e8584a');px(c,crx-2,cry-1,1,1,'#2a1d14');px(c,crx+2,cry-1,1,1,'#2a1d14');px(c,crx-3+(Math.floor(t/150)%2)*6,cry+2,1,1,'#c8483a');}
function bchProps(c,b,t){const x=Math.round(b.x),y=Math.round(b.y),f=b.dir<0?-1:1;
 if(b.mode==='act'&&b.kind==='fish'){const hx=x+f*5,hy=y-6,tx=x+f*11,ty=y-16,bx=x+f*22,by=y+2+(b.dip>clock?2:Math.floor(t/500)%2);line(c,hx,hy,tx,ty,'#7a4a24');for(let i=1;i<12;i++){const p=i/12;px(c,tx+(bx-tx)*p,ty+(by-ty)*p+Math.sin(p*Math.PI)*4,1,1,'rgba(255,255,255,.75)');}px(c,bx-1,by-1,3,2,'#e83a3a');px(c,bx-1,by+1,3,1,'#ffffff');
  if(b.item){const iy=y-27;px(c,x-3,iy,6,3,'#f0903a');px(c,x-3,iy+1,6,1,'#ffb060');px(c,x+3,iy-1,2,5,'#e07020');px(c,x-2,iy,1,1,P.out);}}}
function drawBchActor(c,b,t){if(b.mode==='ride')return;
 if(b.sit){c.save();c.beginPath();c.rect(b.x-9,b.y-30,18,28);c.clip();drawChar(c,Object.assign({},b,{y:b.y+3,moving:false}),t);c.restore();const col=b.node==='tw1'?'#e8584a':b.node==='tw2'?'#3a8ac8':'#e0a838';px(c,b.x-7,b.y-2,14,5,col);px(c,b.x-7,b.y-2,14,1,shade(col,40));px(c,b.x-6,b.y+1,12,1,shade(col,-30));return;}
 drawChar(c,b,t);bchProps(c,b,t);}
const BSTAT=[{x:290,y:224,r:12,say:['🎟️ Tickets: free today!','Step right up! 🎪']},{x:312,y:226,r:9,say:['🍿 Popcorn! Fresh!','Extra butter? 🧈']},{x:85,y:262,r:12,say:['🍦 Ice cream!','One scoop or two?']},{x:245,y:262,r:12,say:['🏄 Surf\'s up!','Cowabunga! 🌊']}];
function beachActors(){return bots.filter(ch=>ch.bch).map(ch=>ch.bch).filter(b=>!b.hide);}
function beachDraw(t){const h=etHour();g.drawImage(R7.bbg,0,0);drawBSea(g,t);drawBunting(g,t);drawWheel(g,t);
 const acts=beachActors(),things=[{y:CAR.y+12,d:()=>drawCarousel(g,t)}];for(const b of acts)things.push({y:b.y,d:()=>drawBchActor(g,b,t)});
 things.sort((p,q)=>p.y-q.y).forEach(o=>o.d());
 drawStudioLive(g,t);drawBottle2(g,t);drawFx(g);drawSky4(g,t);
 const tn=tint(h);if(tn){g.fillStyle=tn;g.fillRect(0,0,W,H);if(h>=18||h<6){g.globalCompositeOperation='lighter';
  studioNight(g,t);for(const [x,y] of BLAMPS){glow(g,x+6,y-11,16,'rgba(255,215,130,.38)');glow(g,x+4,y-1,13,'rgba(255,200,110,.16)');}
  for(let k=0;k<16;k++){const th=k/16*Math.PI*2+R7.fw.a;glow(g,FWH.x+Math.cos(th)*FWH.R,FWH.y+Math.sin(th)*FWH.R,6,['rgba(255,210,80,.35)','rgba(80,200,255,.3)','rgba(255,120,200,.3)','rgba(120,240,110,.3)'][k%4]);}
  for(let i=0;i<3;i++){const x=[250,300,350,396][i]+25;glow(g,x,104,10,'rgba(255,215,130,.25)');}glow(g,CAR.x,CAR.y-14,22,'rgba(255,220,150,.25)');
  g.globalCompositeOperation='source-over';}}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(low,0,0,W*S,H*S);
 ctx.textAlign='center';ctx.textBaseline='middle';const fs=Math.round(Math.max(MOBILE?11:10,S/K*3.6)*K);ctx.font=`bold ${fs}px "Trebuchet MS",Verdana,sans-serif`;
 const placedL=[];drawBeachSign(placedL);acts.forEach(b=>label(b.name,b.x*S,(b.mode==='ride'?bridePos(b).y+4:b.y)*S+fs*0.9,false,null,placedL,true));
 const placed=placedL.map(r=>({x:r.x-r.w/2,y:r.y-r.h/2,w:r.w,h:r.h}));
 acts.forEach(b=>{if(b.say&&clock<b.sayUntil){const p=b.mode==='ride'?bridePos(b):b;bubble(b.say.length>30?b.say.slice(0,29)+'…':b.say,p.x*S,(p.y-22)*S,fs,true,placed);}});
 drawTexts(fs,placed);ctx.font=`bold ${fs}px "Trebuchet MS",Verdana,sans-serif`;placedL.forEach(r=>{if(!r.sign)drawLabel(r.x,r.y,r.w,r.h,r.s,r.sel,r.col);});
 ctx.font=`bold ${Math.round(fs*1.1)}px "Trebuchet MS",Verdana,sans-serif`;label('Bot Hollow Beach',W*S/2,13*S,false,'#ffe68a');}
function bridePos(b){if(b.kind==='ferris'||R7.bg[b.g]===b){const th=R7.fw.a+b.g*Math.PI*2/FWH.n;if(R7.bg[b.g]===b)return {x:FWH.x+Math.cos(th)*FWH.R,y:FWH.y+Math.sin(th)*FWH.R+2};}
 const th=R7.car.a+b.g*Math.PI/3;return {x:CAR.x+Math.cos(th)*14,y:CAR.y+Math.sin(th)*6-6};}
{const frame9=frame;frame=function(t){if(SCENE!=='beach'){frame9(t);return;}requestAnimationFrame(frame);if((MOBILE||RM)&&t-last<28)return;const dt=Math.max(0,Math.min(100,t-last));last=t;update(dt);if(!R7.bbg)buildBeachBG();beachDraw(t);};}
// ---- tapping on the beach ----
function beachTap(mx,my,hs){closeCard();if(picBeachTap(mx,my,hs))return;
 if(mx<BEACH_ARCH.x+BEACH_ARCH.w+4*hs&&my>BEACH_ARCH.y-2*hs&&my<BEACH_ARCH.y+BEACH_ARCH.h+4*hs){setScene('town');return;}
 for(const b of beachActors()){const p=b.mode==='ride'?bridePos(b):b;if(Math.hypot(mx-p.x,my-(p.y-8))<9*hs){bsay(b,pick(BLINES),2600);fx.push({k:'heart',x:p.x,y:p.y-22,t0:clock,d:900});snd('boing');return;}}
 if(b2Tap(mx,my,hs))return;
 if(Math.hypot(mx-FWH.x,my-FWH.y)<FWH.R+6*hs){R7.fw.boost=1;snd('bell');ftext('🎡 Wheee!',FWH.x,FWH.y-FWH.R-6,1800);return;}
 if(Math.hypot(mx-CAR.x,(my-(CAR.y-10))*.8)<22+4*hs){R7.car.boost=1;snd('chime');ftext('🎠 Ding ding!',CAR.x,CAR.y-40,1800);return;}
 for(const s of BSTAT)if(Math.hypot(mx-s.x,my-s.y)<s.r+3*hs){ftext(pick(s.say),s.x,s.y-14,2200);snd('coin');return;}
 if(mx>118&&mx<186&&my>16&&my<40){fx.push({k:'sparkle',x:mx,y:my,t0:clock,d:500});ftext('🎣 Great fishing spot!',152,12,1800);return;}
 if(my<SHORE_Y+3){fx.push({k:'ripple',x:mx,y:my,t0:clock,d:1100},{k:'splash',x:mx,y:my,t0:clock,d:400});snd('splash');return;}
 if(my>SHORE_Y&&my<SHORE_Y+22&&Math.abs(my-(SHORE_Y+14))<8){ftext('🦀 Snip snip!',mx,my-8,1600);return;}
 fx.push({k:'sparkle',x:mx,y:my,t0:clock,d:400});}
// ---- scene switching + the button ----
let scBtn;
function gateTap(mx,my,hs){if(mx<GATE.x-3*hs||mx>GATE.x+GATE.w+2||my<GATE.y-4*hs||my>GATE.y+GATE.h+4*hs)return false;setScene('beach');return true;}
function setScene(s){if(s===SCENE)return;closeCard();closeRoom();if(newsEl)newsEl.classList.add('hide');if(clueEl)clueEl.classList.add('hide');fx.length=0;TEXTS.length=0;SCENE=s;R4.rip=s==='beach'?1e15:0;
 snd('whoosh');document.body.classList.toggle('onbeach',s==='beach');
 cv.setAttribute('aria-label',s==='beach'?'Bot Hollow Beach: a pier, a small fair with a Ferris wheel and a carousel, and some bots enjoying a day out. Use the Back to town button to return.':'Bot Hollow: a pixel-art village where the helper bots walk around, work and play. The villager list beside it shows each bot\'s status.');
 if(scBtn){scBtn.textContent=s==='beach'?'← Back to town':'🏖️ Beach';scBtn.classList.toggle('back',s==='beach');scBtn.setAttribute('aria-label',s==='beach'?'Back to town':'Visit the beach');}
 if(s==='beach'){if(!R7.bbg)buildBeachBG();let n=R7.bchN;for(const ch of idleBots()){if(n>=2)break;if(beachSend(ch))n++;}ftext('🏖️ Welcome to the beach!',200,40,2600);}
 else{ftext('🏡 Back in Bot Hollow!',200,40,2200);}
 posSceneBtn();}
function posSceneBtn(){if(!scBtn)return;const st=document.getElementById('stage'),sr=st.getBoundingClientRect(),cr=cv.getBoundingClientRect();if(!cr.width)return;
 if(SCENE==='beach'){scBtn.style.left=(cr.left-sr.left+8)+'px';scBtn.style.top=(cr.top-sr.top+8)+'px';scBtn.style.right='auto';}
 else{scBtn.style.left=(cr.right-sr.left-scBtn.offsetWidth-8)+'px';scBtn.style.top=(cr.top-sr.top+8)+'px';scBtn.style.right='auto';}}
{const st=document.getElementById('stage');scBtn=document.createElement('button');scBtn.id='scn';scBtn.type='button';scBtn.textContent='🏖️ Beach';scBtn.setAttribute('aria-label','Visit the beach');scBtn.onclick=()=>setScene(SCENE==='beach'?'town':'beach');st.appendChild(scBtn);
 window.addEventListener('resize',()=>setTimeout(posSceneBtn,60));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SCENE==='beach'&&!e.defaultPrevented){setScene('town');}});
 setTimeout(posSceneBtn,100);}

// ===== ROUND 7 END =====
// ===== ROUND 8 START: Picasso, the artist, and his lighthouse studio on the beach =====
// Picasso lives on the beach scene (a small lighthouse art studio by the pier). He paints at an easel on the sand,
// pops into the studio for supplies, and every few minutes walks through the east gate to paint a picture in town.
const PH={x:168,y:84,w:32,h:24},LH={cx:207,base:108,top:66}; // studio cottage + lighthouse tower (beach scene)
const PIC_LOOK={hat:'#c8402a',shirt:'#f4efe2',stripe:'#2a4a9a',beret:true,house:'studio',roof:'#c0502a'};
LOOKS.Picasso=PIC_LOOK;SIGNS.Picasso="Picasso's Lighthouse Studio";
CHATTER.Picasso=['A little more blue…','Is that a seagull?','Nice light today','Hmm… cubes!'];
ACT_LINES.paint=['🎨 Just a dab more…','Ooh, nice colors!','🖌️ Inspiration!','Needs a touch more blue','Art takes time'];
ACT_DESC.paint='Painting a picture';ACT_GO.paint='a spot to paint';
LOG6.Picasso=['Mixed the perfect shade of teal','Painted the lighthouse (again)','Shooed a seagull off the canvas','Washed every single brush','Tried a cubist self-portrait','Hung a fresh canvas up to dry','Squeezed out the last of the blue','Sketched the pier at sunrise'];
const PICMV={beach:['sea','tower','cubist'],town:['fountain','pond','cubist']};
const FORCEPIC=DEMO?QS.get('pic'):null; // testing only: ?demo&pic=easel|studio|town   (and &pstate=working|asleep|idle|filed)
// ---- the painting shown on an easel: drawn into a 12x10 canvas, revealed left to right as he paints ----
function paintMotif(c,x,y,mv){
 const r=(a,b,w,h,k)=>px(c,x+a,y+b,w,h,k);
 if(mv==='sea'){r(0,0,12,5,'#9ad0f0');r(0,5,12,5,'#3a86c0');r(0,6,12,1,'#2a6ea8');r(8,1,3,3,'#ffd34a');r(3,2,1,3,'#ffffff');r(2,4,3,1,'#c0502a');r(1,7,3,1,'#ffffff');r(7,8,3,1,'#ffffff');}
 else if(mv==='tower'){r(0,0,12,7,'#bfe0f4');r(0,7,12,3,'#e8d49a');r(5,2,2,1,'#d8402a');r(5,3,2,2,'#f4eee0');r(5,5,2,2,'#d8402a');r(4,7,4,1,'#8f8778');r(5,1,2,1,'#ffe68a');r(9,1,1,1,'#ffffff');r(1,2,2,1,'#ffffff');}
 else if(mv==='cubist'){r(0,0,12,10,'#e8d8b0');r(2,1,4,8,'#f0b890');r(6,2,4,7,'#e87a5a');r(1,0,4,2,'#2a4a9a');r(3,3,1,1,'#2a1d14');r(7,4,2,1,'#2a1d14');r(7,3,2,1,'#3a8ad0');r(4,7,4,1,'#3f9a5a');r(5,5,2,2,'#ffd34a');r(9,8,2,2,'#8a5ad0');}
 else if(mv==='fountain'){r(0,0,12,10,'#a8d8f4');r(0,8,12,2,'#7fcc62');r(2,6,8,2,'#b8b0a0');r(3,6,6,1,'#5cb0ec');r(5,2,2,4,'#e8f8ff');r(4,3,1,1,'#e8f8ff');r(7,3,1,1,'#e8f8ff');r(1,1,2,2,'#ffffff');}
 else{r(0,0,12,10,'#7fcc62');r(0,0,12,3,'#3f9446');r(1,0,3,4,'#2f7a3a');r(8,0,3,3,'#5bb04e');r(2,4,8,5,'#3f8fd8');r(3,5,3,1,'#9ad8f8');r(7,7,2,1,'#3f9a3a');r(5,8,1,1,'#ff8fb0');}}
function paintProg(a){return a?Math.max(0,Math.min(1,(clock-a.t0)/Math.max(1,a.pdone-a.t0))):0;}
// easel + canvas + brush arm + palette. (x,y) = the painter's feet, f = facing
function drawPaintRig(c,x,y,f,p,t,mv){
 const R=(dx,dy,w,h,col)=>px(c,f>0?x+dx:x-dx-w,y+dy,w,h,col),wood='#6b4526';
 R(6,0,14,1,'rgba(0,0,0,.2)');
 for(let i=0;i<11;i++){R(9-((i/5)|0),-11+i,1,1,wood);R(17+((i/5)|0),-11+i,1,1,wood);}R(13,-11,1,9,'#5a3a20');
 R(5,-11,16,2,'#8a5a30');R(5,-11,16,1,'#a8703c');R(7,-13,2,2,'#e84a4a');R(10,-13,2,2,'#3a72c8');R(13,-13,2,2,'#ffd34a');R(16,-13,2,2,'#3f9a5a');
 R(6,-23,14,12,wood);R(7,-22,12,10,'#f8f4e8');
 const ax=f>0?x+7:x-7-12,ay=y-22;
 if(p>0){c.save();c.beginPath();c.rect(ax,ay,Math.max(1,Math.floor(p*12)),10);c.clip();paintMotif(c,ax,ay,mv);c.restore();}
 if(p>=1)px(c,ax+9,ay+9,2,1,'#2a1d14');
 // palette in the back hand
 R(-9,-12,7,4,P.out);R(-8,-11,5,2,'#d8b078');R(-8,-11,1,1,'#e84a4a');R(-6,-11,1,1,'#3a72c8');R(-4,-10,1,1,'#ffd34a');R(-7,-9,1,1,'#3f9a5a');
 // brush arm
 if(p<1){const tx=ax+1+p*10+Math.sin(t/190)*1.6,ty=ay+3+Math.cos(t/260)*2.6,sx=f>0?x+4:x-5,sy=y-6;
  line(c,sx,sy,tx,ty,P.skin);line(c,sx,sy+1,tx,ty+1,P.skin);px(c,tx,ty,1,1,['#e84a4a','#3a72c8','#ffd34a','#3f9a5a'][Math.floor(t/700)%4]);px(c,tx-f,ty+1,1,1,wood);
  if(!RM&&Math.floor(t/130)%5===0)px(c,tx+Math.sin(t)*3,ty+Math.cos(t*1.3)*3,1,1,['#e84a4a','#3a72c8','#ffd34a'][Math.floor(t/130)%3]);}
 else{const sx=f>0?x+4:x-5;px(c,sx,y-6,1,1,P.skin);px(c,sx+f*2,y-9,1,2,P.skin);}}
// ---- the studio on the beach (static art, drawn into the beach background) ----
function drawStudioBG(q,win){
 px(q,PH.x+2,PH.y+PH.h-1,PH.w+20,3,'rgba(0,0,0,.2)');
 house(q,'Picasso',PH,{house:'studio',roof:'#c0502a'});
 px(q,PH.x+6,PH.y+3,11,6,P.out);px(q,PH.x+7,PH.y+4,9,4,'#bfe6f5');px(q,PH.x+7,PH.y+4,3,1,'#ffffff');px(q,PH.x+11,PH.y+4,1,4,'#5a6a8a'); // north-light skylight
 for(const [x,y,k] of [[171,102,'#e84a4a'],[176,105,'#3a72c8'],[193,103,'#ffd34a'],[196,106,'#3f9a5a'],[173,106,'#c87af0'],[190,106,'#ff8ad8']])px(q,x,y,2,1,k); // paint splatters
 // canvases drying against the wall
 const cv2=(x,y,w,h,mv,sc)=>{px(q,x-1,y-1,w+2,h+2,P.out);px(q,x,y,w,h,'#f8f4e8');paintMotif(q,x,y,mv);};
 cv2(218,99,6,8,'cubist');cv2(224,102,6,7,'sea');
 // lighthouse tower
 const cx=LH.cx,B=LH.base,T0=LH.top;
 px(q,cx-8,B-1,24,3,'rgba(0,0,0,.2)');
 for(let y=T0;y<=B;y++){const w=Math.round(5+(y-T0)/(B-T0)*2),band=Math.floor((y-T0)/8)%2,col=band?'#f4eee0':'#d8402a';
  px(q,cx-w,y,w*2+1,1,P.out);px(q,cx-w+1,y,w*2-1,1,col);px(q,cx-w+1,y,1,1,shade(col,30));px(q,cx+w-2,y,1,1,shade(col,-35));px(q,cx+w-1,y,1,1,shade(col,-55));}
 px(q,cx-8,B,17,2,'#8f8778');px(q,cx-8,B,17,1,'#b8b0a0');px(q,cx-2,B-8,5,8,P.out);px(q,cx-1,B-7,3,7,'#7a4a24');px(q,cx-1,B-8,3,1,'#7a4a24');
 for(const dy of [10,26,40])px(q,cx-1,T0+dy,2,3,'#2a3a5a');
 px(q,cx-9,T0-1,19,2,'#3a3a42');px(q,cx-9,T0-5,19,1,'#3a3a42');for(let i=0;i<=6;i++)px(q,cx-9+i*3,T0-5,1,4,'#3a3a42');
 px(q,cx-5,T0-15,11,10,'#3a3a42');px(q,cx-4,T0-14,9,9,'#cfeaf5');px(q,cx-4,T0-14,2,1,'#ffffff');px(q,cx-4,T0-14,1,9,'#3a3a42');px(q,cx,T0-14,1,9,'#3a3a42');px(q,cx+4,T0-14,1,9,'#3a3a42');
 px(q,cx-1,T0-11,3,3,'#fff2b0');
 for(let r=0;r<7;r++){const w=6-r;px(q,cx-w,T0-16-r,w*2+1,1,r%2?'#c03020':'#d8402a');}px(q,cx,T0-26,1,4,'#3a3a42');px(q,cx-1,T0-27,3,1,'#3a3a42');
 if(win){for(let r=0;r<3;r++){px(q,PH.x+4+r*2,PH.y+r,PH.w-8-r*4,1,r<2?'#f6faff':'#dce8f4');}px(q,cx-6,T0-17,13,1,'#f6faff');}
 // rocks + sea grass at the foot
 for(const [x,y,w] of [[214,106,6],[218,108,4]]){px(q,x,y,w,3,'#8a8478');px(q,x+1,y-1,w-2,1,'#a49c8c');}
 px(q,205,111,1,3,P.g3);px(q,207,110,1,4,P.g2);px(q,209,111,1,3,P.g3);
 // little flag on the chimney
 px(q,PH.x+PH.w-10,PH.y-12,1,8,'#6b4526');px(q,PH.x+PH.w-9,PH.y-12,4,3,'#e84a4a');}
const picNight=h=>h>=18||h<6;
function picInside(){const ch=picBot();return !!(ch&&(ch.state==='asleep'||(ch.bch&&ch.bch.hide)));}
function drawStudioLive(g2,t){const night=picNight(etHour()),cx=LH.cx,ly=LH.top-10;
 if(night){px(g2,cx-4,ly-4,9,9,'#ffe9a0');px(g2,cx-1,ly-1,3,3,'#ffffff');}
 const ins=picInside(),asleep=(picBot()||{}).state==='asleep';
 if(night||ins){const f=ins?(asleep?.28:.35+.2*Math.sin(t/200)+.1*Math.sin(t/57)):.78;for(const wx of [PH.x+6,PH.x+PH.w-12]){g2.fillStyle=`rgba(255,214,110,${f.toFixed(2)})`;g2.fillRect(wx,PH.y+15,6,5);}}
 if(ins&&!asleep&&Math.floor(t/500)%3===0&&!RM){const p=(t/1400)%1;px(g2,PH.x+PH.w-9+Math.sin(p*5)*2,PH.y-6-p*10,2,2,`rgba(235,235,235,${(.6-p*.5).toFixed(2)})`);} // chimney smoke while he's home
 if(asleep&&!RM){const p=(t/1800)%1;txt(g2,'Z',PH.x+9+p*6,PH.y+8-p*12,`rgba(255,255,255,${(1-p).toFixed(2)})`);}}
function studioNight(g2,t){const cx=LH.cx,ly=LH.top-10;
 glow(g2,cx,ly,26,'rgba(255,235,160,.55)');glow(g2,cx,ly,9,'rgba(255,250,215,.7)');
 const ins=picInside();for(const wx of [PH.x+9,PH.x+PH.w-9])glow(g2,wx,PH.y+17,8,ins?'rgba(255,210,110,.55)':'rgba(255,210,110,.4)');
 glow(g2,PH.x+PH.w/2,PH.y+PH.h-2,10,'rgba(255,190,120,.18)');
 // slowly turning beam (two arms), cheap polygons with a fade
 const a=RM?.35:t/2600;
 for(let s=0;s<2;s++){const th=a+s*Math.PI,len=78,dx=Math.cos(th)*len,dy=Math.sin(th)*len*.34,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,hw=11,ex=cx+dx,ey=ly+dy;
  const gr=g2.createLinearGradient(cx,ly,ex,ey);gr.addColorStop(0,'rgba(255,240,170,.42)');gr.addColorStop(1,'rgba(255,240,170,0)');
  g2.fillStyle=gr;g2.beginPath();g2.moveTo(cx,ly-1);g2.lineTo(ex+nx*hw,ey+ny*hw);g2.lineTo(ex-nx*hw,ey-ny*hw);g2.closePath();g2.fill();}}
// sign for the studio (the same wooden sign the town houses have)
function drawBeachSign(placedL){if(MOBILE&&!(SIGNSHOW.Picasso>clock))return;const sfs=Math.round(Math.max(11,S/K*(MOBILE?3.4:3.3))*K),s=SIGNS.Picasso;ctx.font=`bold ${sfs}px "Trebuchet MS",Verdana,sans-serif`;
 const w=ctx.measureText(s).width+10*K,hh=sfs+6*K,x=Math.min(Math.max((PH.x+PH.w-2)*S-w/2,w/2+4*K),cv.width-w/2-4*K),y=(PH.y-12)*S,L=Math.round(x-w/2),Tq=Math.round(y-hh/2);
 ctx.fillStyle='#2a1d14';ctx.fillRect(L-K*2,Tq-K*2,w+K*4,hh+K*4);ctx.fillStyle='#8a5a30';ctx.fillRect(L,Tq,w,hh);ctx.fillStyle='#a8703c';ctx.fillRect(L,Tq,w,Math.max(1,K*2));
 ctx.fillStyle='#5a3a20';ctx.fillRect(L,Tq+hh-Math.max(1,K*2),w,Math.max(1,K*2));ctx.fillStyle='#d8c49a';ctx.fillRect(L+K*2,Tq+hh/2-K,K*2,K*2);ctx.fillRect(L+w-K*4,Tq+hh/2-K,K*2,K*2);
 ctx.fillStyle='#2a1d14';ctx.fillText(s,x+K,y+K*2);ctx.fillStyle='#ffe9b0';ctx.fillText(s,x,y+K);placedL.push({x,y,w:w+K*4,h:hh+K*4,sign:true});
 ctx.font=`bold ${Math.round(Math.max(MOBILE?11:10,S/K*3.6)*K)}px "Trebuchet MS",Verdana,sans-serif`;}
// ---- Picasso's life: beach routine, town trips ----
function picBot(){return bots.find(o=>o.key==='Picasso');}
function picStay(){if(FORCEPIC==='easel'||FORCEPIC==='studio')return 1e12;return DEMO?rint(16000,24000):rint(240000,420000);}
BN.picDoor=[184,115];BN.easel1=[196,132];BN.easel2=[174,134];BN.shoreB=[226,76]; // easels + studio door on the sand; the east paddling spot slides over to clear the tower
for(const k of ['picDoor','easel1','easel2'])BADJ[k]=[];
for(const [a,b2] of [['sandC','easel2'],['easel2','picDoor'],['picDoor','easel1'],['easel1','sandE']]){BADJ[a].push(b2);BADJ[b2].push(a);}
SPOTS.paint=[{x:196,y:160,dir:1,mv:'fountain'},{x:268,y:203,dir:1,mv:'pond'}]; // easel spots in town: south of the fountain, and by the pond
SDO.paint=(ch,a)=>{const s=a.spot;a.t0=clock;a.until=a.t0+(DEMO&&FORCEPIC==='town'?60000:DEMO?rint(14000,20000):rint(45000,80000));a.pdone=a.until-4000;a.mv=s.mv==='pond'?pick(['pond','cubist']):pick(['fountain','cubist']);a.next=clock+rint(3000,6000);say(ch,pick(['🎨 What a view!','🖌️ Time to paint!']),2600);};
STK.paint=(ch,a)=>{ch.moving=false;if(!a.fin&&clock>a.pdone){a.fin=true;say(ch,'🎨 Finished!',2600);fx.push({k:'sparkle',x:ch.x+ch.dir*13,y:ch.y-17,t0:clock,d:700});}
 if(clock>a.next){a.next=clock+rint(7000,12000);if(Math.random()<.55)say(ch,pick(ACT_LINES.paint),2400);}};
AT.paint=(ch,a)=>a.phase==='go'?'Heading out to paint':'Painting a picture in town';
SPROP.paint=(c,ch,a,t)=>drawPaintRig(c,Math.round(ch.x),Math.round(ch.y),ch.dir<0?-1:1,paintProg(a),t,a.mv);
function picPlan(b){const ch=b.ch,r=Math.random();let m=r<.58?'paint':r<.78?'studio':r<.9?'pier':'paddle';
 if(ch.active)m='paint';if(ch.state==='asleep')m='studio';
 if(FORCEPIC&&!b.forced){b.forced=1;if(FORCEPIC==='easel')m='paint';else if(FORCEPIC==='studio')m='studio';}
 let dest;
 if(m==='paint'){const o=['easel1','easel2'].filter(k=>!R7.bnode[k]||R7.bnode[k]===b);dest=o.length?pick(o):'easel1';R7.bnode[dest]=b;}
 else if(m==='studio')dest='picDoor';else if(m==='pier')dest='pierE';else dest=pick(['shoreA','shoreB']);
 b.kind=m;b.dest=dest;b.path=bchRoute(b.node,dest);b.mode='walk';
 b.what=({paint:'Painting at an easel on the beach',studio:'Fetching supplies in the studio',pier:'Sketching out on the pier',paddle:'Wading at the shore'})[m];}
{const bp0=bchPlan;bchPlan=function(b){if(b.pic)return picPlan(b);bp0(b);};
 const ba0=bchArrive;bchArrive=function(b){
  if(b.pic&&b.kind==='paint'){b.node=b.dest;b.mode='act';b.dir=b.node==='easel2'?-1:1;b.t0=clock;b.until=b.t0+(DEMO?rint(14000,20000):rint(70000,110000));b.pdone=b.until-4000;b.mv=pick(PICMV.beach);b.fin=false;b.what='Painting at an easel on the beach';bsay(b,pick(['🎨 Inspiration!','🖌️ Let\'s paint!','🌊 Great light today']),2600);return;}
  if(b.pic&&b.kind==='studio'){b.node='picDoor';b.mode='act';b.hide=true;b.until=clock+(DEMO?5000:rint(15000,30000));b.what='Fetching supplies in the studio';return;}
  if(b.pic&&b.kind==='pier'){ba0(b);b.what='Sketching out on the pier';bsay(b,pick(['✏️ Nice composition','🌊 Lovely view']),2600);return;}
  ba0(b);};
 const bd0=bchDone;bchDone=function(b){if(b.pic&&b.hide){b.hide=false;b.x=BN.picDoor[0];b.y=BN.picDoor[1];fx.push({k:'sparkle',x:b.x,y:b.y-12,t0:clock,d:500});}bd0(b);};
 const bpr0=bchProps;bchProps=function(c,b,t){bpr0(c,b,t);if(b.pic&&b.mode==='act'&&b.kind==='paint')drawPaintRig(c,Math.round(b.x),Math.round(b.y),b.dir<0?-1:1,paintProg(b),t,b.mv);};
 const bsd0=beachSend;beachSend=function(ch){if(ch&&ch.key==='Picasso')return false;return bsd0(ch);};
 const at0=actText;actText=function(ch){if(ch.key==='Picasso'&&ch.bch&&ch.state!=='working'&&ch.state!=='asleep')return ch.bch.what||'Painting on the beach';if(ch.key==='Picasso'&&!ch.bch&&!ch.act&&ch.path&&ch.state!=='working'&&ch.state!=='asleep')return 'Heading back to the beach';return at0(ch);};}
function picToBeach(ch,first){ch.path=null;ch.moving=false;ch.exit=null;ch.act=null;ch.inside=true;const b=newBch(ch);b.pic=true;b.spd=14;b.ch=ch;b.name=ch.name||ch.key;ch.bch=b;
 if(first){const n=pick(['easel1','easel2','picDoor']);b.node=n;b.x=BN[n][0];b.y=BN[n][1];b.dir=n==='easel2'?-1:1;b.wait=DEMO?200:rint(400,2500);}
 ch.pic=ch.pic||{};ch.pic.next=clock+picStay();}
function picToTown(ch){const b=ch.bch;if(b)bchFree(b);ch.bch=null;ch.inside=false;ch.x=GATEIN.x;ch.y=GATEIN.y;ch.dir=-1;ch.moving=false;ch.path=null;ch.exit=null;ch.act=null;
 const free=SPOTS.paint.filter(s=>!s.by),s=free.length?pick(free):null;
 if(!s||!trySpot(ch,'paint',s))picToBeach(ch,false);}
function picInit(ch){ch.pic={next:0};if(DEMO&&QS.get('pstate'))ch.forceState=QS.get('pstate');picToBeach(ch,true);if(FORCEPIC==='town')picToTown(ch);}
function picTick(dt){const ch=picBot();if(!ch||!ch.pic)return;
 if(ch.forceState)ch.state=ch.forceState,ch.active=ch.state==='working';
 if(ch.bch){const b=ch.bch,away=ch.active||ch.state==='asleep';
  bchStep(b,dt);
  if(b.mode==='act'&&b.kind==='paint'&&ch.active){b.until=Math.max(b.until,clock+6000);if(b.fin&&clock>b.pdone+3000){b.t0=clock;b.pdone=clock+rint(14000,26000);b.fin=false;b.mv=pick(PICMV.beach);}}
  if(b.mode==='act'&&b.kind==='paint'&&!b.fin&&clock>b.pdone){b.fin=true;bsay(b,'🎨 Finished!',2600);fx.push({k:'sparkle',x:b.x+b.dir*13,y:b.y-17,t0:clock,d:700});}
  if(b.mode==='act'&&b.kind==='studio'&&ch.state==='asleep')b.until=clock+5000;
  if(ch.state==='asleep'&&!(b.kind==='studio'&&(b.mode==='act'||b.mode==='walk'))&&b.mode!=='ride'){bchDone(b);b.wait=0;}
  if(ch.active&&!(b.kind==='paint'&&(b.mode==='act'||b.mode==='walk'))&&b.mode!=='ride'){bchDone(b);b.wait=0;}
  if(!away&&clock>ch.pic.next&&b.mode==='idle')picToTown(ch);}
 else{if(ch.act||ch.path||ch.exit)return;ch.moving=false;
  if(Math.hypot(ch.x-ch.home.x,ch.y-ch.home.y)>10){ch.path=route(ch,ch.home);ch.moving=!!ch.path;if(!ch.path){ch.x=ch.home.x;ch.y=ch.home.y;}}
  else picToBeach(ch,false);}}
// he is hidden from the town simulation while he is on the beach (the beach life is stepped by picTick)
{const u8=update;update=function(dt){const ch=picBot();let i=-1;if(ch&&ch.bch){i=bots.indexOf(ch);if(i>=0)bots.splice(i,1);}
 try{u8(dt);}finally{if(i>=0)bots.splice(Math.min(i,bots.length),0,ch);}
 picTick(dt);};}
// ---- tapping Picasso or his studio on the beach ----
function picBeachTap(mx,my,hs){
 for(const b of beachActors()){if(!b.pic)continue;const p=b;if(Math.hypot(mx-p.x,my-(p.y-8))<10*hs){bsay(b,pick(['🎨 Care to see a masterpiece?','🖌️ Hold still, I\'ll paint you!','✨ Art!']),2600);selectBot(b.ch,false);snd('boing');return true;}}
 if(mx>=PH.x-12&&mx<=LH.cx+10&&my>=LH.top-28&&my<=LH.base+4){SIGNSHOW.Picasso=clock+4000;openRoom('Picasso');return true;}
 return false;}
// ---- inside the studio ----
const isHome=ch=>ch.key==='Picasso'?(ch.state==='asleep'||!!(ch.bch&&ch.bch.hide)):ch.inside;
ROOMS.Picasso={f:'Easels up, brushes soaking, and the lighthouse lamp trimmed for tonight.',d(c){RK.wall(c,'#ece0c8','#8a6a4a');RK.floor(c,'#b08a5a');
 const big=(x,y,mv)=>{c.save();c.translate(x,y);c.scale(2,2);paintMotif(c,0,0,mv);c.restore();};
 RK.frame(c,6,8,28,24,'#f8f4e8');big(8,10,'cubist');RK.frame(c,40,12,28,24,'#f8f4e8');big(42,14,'tower');RK.frame(c,72,8,16,14,'#f8f4e8');paintMotif(c,74,10,'sea');
 RK.win(c,100,6,38,26);const n=isNight();px(c,100,20,38,12,n?'#16306a':'#3a86c0');px(c,102,27,6,1,'#ffffff');px(c,118,24,5,1,'#ffffff');px(c,122,14,3,10,'#f4eee0');px(c,122,18,3,2,'#d8402a');px(c,122,12,3,2,n?'#ffe9a0':'#d8402a');
 if(n){const a=(clock/900)%(Math.PI*2);px(c,100,13,38,2,'rgba(255,240,170,'+(.15+.15*Math.sin(a)).toFixed(2)+')');}
 // standing easel with a big canvas, and a paint table
 px(c,18,50,26,22,P.out);px(c,19,51,24,20,'#f8f4e8');c.save();c.translate(19,51);c.scale(2,2);paintMotif(c,0,0,'sea');c.restore();px(c,20,72,2,12,'#6b4526');px(c,40,72,2,12,'#6b4526');px(c,30,72,2,10,'#5a3a20');px(c,16,72,30,2,'#8a5a30');
 RK.desk(c,66,60,38);[['#e84a4a',70],['#3a72c8',76],['#ffd34a',82],['#3f9a5a',88]].forEach(([k,x])=>{px(c,x,56,4,4,'#f4eee0');px(c,x,56,4,2,k);});px(c,96,57,6,3,'#d8b078');px(c,97,57,1,1,'#e84a4a');px(c,99,58,1,1,'#3a72c8');px(c,76,52,1,6,'#7a4a24');px(c,78,53,1,5,'#7a4a24');px(c,80,52,1,6,'#7a4a24');
 px(c,64,74,10,2,'#8a5a30');px(c,66,76,1,6,'#5a3a20');px(c,72,76,1,6,'#5a3a20');
 // canvases stacked in the corner, a cot, the spiral stair up to the lamp
 [[4,66,'#e8d8b0'],[6,72,'#bfe0f4'],[3,78,'#f0b890']].forEach(([x,y,k])=>{px(c,x,y,12,8,P.out);px(c,x+1,y+1,10,6,k);});
 RK.rug(c,70,86,34,6,'#c85a4a');for(const [x,y,k] of [[72,88,'#ffd34a'],[80,87,'#3a72c8'],[90,89,'#e84a4a'],[98,88,'#3f9a5a'],[46,86,'#3a72c8'],[34,90,'#ffd34a']])px(c,x,y,2,1,k);
 RK.bed(c,114,90,'#3a72c8',true);RK.lamp(c,108,76);
 const pc=picBot();if(pc&&pc.state==='asleep'){px(c,141,83,6,5,P.skin);px(c,140,82,8,2,'#c8402a');px(c,143,85,1,1,'#2a1d14');txt(c,'ZZ',150,74,'#ffffff');}
 px(c,146,18,10,48,'#8f8778');px(c,147,18,8,48,'#a49c8c');for(let i=0;i<9;i++){px(c,146+(i%2)*4,60-i*5,6,2,'#6b4526');px(c,146+(i%2)*4,60-i*5,6,1,'#8a5a30');}px(c,148,10,6,8,'#3a3a42');px(c,149,11,4,6,n?'#ffe9a0':'#cfeaf5');}};
ROOMS.Picasso.pos={x:52,y:84,dir:-1};
// ---- the status pipeline for Picasso is the same as the others: status.json lists a record named "Picasso" ----
// ===== ROUND 8 END =====
// ===== ROUND 9 START: harbor (west of the pier), treasure hunt, UFO flyby =====
const R9={};
const HARB={x0:6,x1:92,top:51,bot:67};
const PBOAT_DOCK={x:80,y:45},PBOAT_SEA={x:106,y:28};
const FERRY_DOCK={x:45,y:41};
const CHEST={x:99,y:126};
const r9night=()=>{const h=etHour();return h>=18||h<6;};
const r9lerp=(a,b,p)=>a+(b-a)*p;

// ---------------- harbor: static art (added to the beach background) ----------------
function drawHarborBG(q){
 const win=SEASON==='winter';
 // calm cove: a slightly lighter patch of water around the wharf
 for(let y=36;y<66;y++)for(let x=2;x<104;x++){const dx=(x-48)/50,dy=(y-52)/15;if(dx*dx+dy*dy<1&&hash2(x+7,y+3)<.22)px(q,x,y,1,1,'#6cbcdc');}
 // the wharf: a wooden quay along the shore, west of the pier
 const X0=6,X1=92,Y0=51,Y1=67;
 px(q,X0-1,Y1,X1-X0+2,2,'rgba(0,0,0,.18)');
 px(q,X0-1,Y0-1,X1-X0+2,Y1-Y0+2,'#6b4526');px(q,X0,Y0,X1-X0,Y1-Y0,'#a8703c');
 for(let x=X0;x<X1;x+=3){px(q,x,Y0,1,Y1-Y0,'#8a5a30');if(x%6===0)px(q,x+1,Y0+3+((x/3)%3)*3,1,1,'#6b4526');}
 px(q,X0,Y0,X1-X0,1,'#c89058');px(q,X0,Y1-1,X1-X0,1,'#8a5a30');
 // short pier fingers reaching into the cove
 for(const [fx0,fx1] of [[22,31],[62,71]]){px(q,fx0-1,41,fx1-fx0+2,11,'#6b4526');px(q,fx0,41,fx1-fx0,10,'#a8703c');for(let y=42;y<51;y+=3)px(q,fx0,y,fx1-fx0,1,'#8a5a30');px(q,fx0,41,fx1-fx0,1,'#c89058');
  for(const x of [fx0-2,fx1]){px(q,x,38,3,6,'#3a2416');px(q,x,38,3,1,'#5a3a20');}}
 // pilings along the quay edge
 for(let x=X0+2;x<X1-2;x+=14){if((x>18&&x<34)||(x>58&&x<74))continue;px(q,x,Y0-4,3,5,'#3a2416');px(q,x,Y0-4,3,1,'#5a3a20');}
 // lamp posts
 for(const x of [10,86]){px(q,x,Y0-9,2,10,'#3a2a1a');px(q,x-1,Y0-12,4,4,P.out);px(q,x,Y0-11,2,2,'#ffe9a0');}
 // crates, barrel, rope coil on the quay
 px(q,44,56,7,6,P.out);px(q,45,57,5,4,'#b8803c');px(q,45,59,5,1,'#8a5a30');px(q,47,57,1,4,'#8a5a30');
 px(q,51,58,5,5,P.out);px(q,52,59,3,3,'#c89058');
 px(q,76,57,6,3,'#d8c8a0');px(q,78,58,2,1,'#a89060');
 // HARBOR sign on the sand below the quay
 px(q,36,80,2,8,'#6b4526');px(q,60,80,2,8,'#6b4526');px(q,33,74,30,9,P.out);px(q,34,75,28,7,'#2a6a8a');px(q,34,75,28,1,'#4a8aaa');txt(q,'HARBOR',37,76,'#fff6c0');
 if(win){px(q,X0,Y0,X1-X0,1,'#f6faff');px(q,33,73,30,1,'#f6faff');for(const [fx0,fx1] of [[22,31],[62,71]])px(q,fx0,41,fx1-fx0,1,'#f6faff');}
}
{const bb9=buildBeachBG;buildBeachBG=function(){bb9();if(R7.bbg)drawHarborBG(R7.bbg.getContext('2d'));};}

// ---------------- boats ----------------
function drawSail(c,x,y,dir,col,t){const bob=RM?0:Math.round(Math.sin(t/520+x)*1);
 y+=bob;const f=dir<0?-1:1;
 px(c,x-8,y+3,17,1,'rgba(255,255,255,.45)');
 px(c,x-8,y-2,16,5,P.out);px(c,x-7,y-1,14,3,col);px(c,x-7,y-1,14,1,shade(col,40));px(c,x-6,y+2,12,1,shade(col,-30));
 px(c,x,y-15,1,14,'#5a3a20');
 for(let i=0;i<12;i++){const w=Math.round(i*.62)+1;px(c,f>0?x+1:x-w,y-14+i,w,1,i%4===3?'#e8e0d0':'#fbf8ee');}
 for(let i=0;i<7;i++){const w=Math.round(i*.5)+1;px(c,f>0?x-w:x+1,y-9+i,w,1,'#f0d8a0');}
 if(f>0)px(c,x,y-17,3,2,'#e84a4a');else px(c,x-2,y-17,3,2,'#e84a4a');
}
function drawSkiff(c,x,y,t,ph){const bob=RM?0:Math.round(Math.sin(t/600+(ph||0))*1);y+=bob;
 px(c,x-9,y+3,19,1,'rgba(255,255,255,.4)');
 px(c,x-9,y-2,18,5,P.out);px(c,x-8,y-1,16,3,'#3a7ab8');px(c,x-8,y-1,16,1,'#6aa8dc');px(c,x-6,y,10,1,'#c8a060');}
R9.sails=[{x:40,y:9,dir:1,sp:3.2,col:'#c0502a'},{x:250,y:14,dir:-1,sp:2.4,col:'#3a8a6a'},{x:330,y:6,dir:1,sp:1.8,col:'#d8a030'}];
R9.dock=[{x:14,y:44,ph:0},{x:66,y:45,ph:2}];
function harborBoatsTick(dt){const k=dt/1000*(DEMO?1.6:1);for(const s of R9.sails){s.x+=s.dir*s.sp*k;if(s.x>W+16)s.x=-16;if(s.x<-16)s.x=W+16;}}
function drawHarborBoats(c,t){
 for(const s of R9.sails)drawSail(c,Math.round(s.x),s.y,s.dir,s.col,t);
 for(const d of R9.dock)drawSkiff(c,d.x,d.y,t,d.ph);
}

// ---------------- Picasso's painting boat ----------------
R9.pb={st:'dock',x:PBOAT_DOCK.x,y:PBOAT_DOCK.y,dir:-1,t0:0,prog:0,mv:'sea',fin:false};
const FORCEBOAT=DEMO&&FORCEPIC==='boat';
function pbGo(){const pb=R9.pb;if(pb.st!=='dock')return;pb.st='out';pb.t0=clock;pb.dir=1;}
function pbBack(){const pb=R9.pb;if(pb.st!=='sea')return;pb.st='back';pb.t0=clock;pb.dir=-1;}
function pbLand(){const pb=R9.pb,b=pb.rider;if(!b)return;pb.rider=null;b.hide=false;b.x=BN.harbE[0];b.y=BN.harbE[1];b.node='harbE';b.mode='idle';b.wait=rint(800,2000);b.kind=null;
 fx.push({k:'sparkle',x:b.x,y:b.y-12,t0:clock,d:500});const ch=b.ch;if(ch&&ch.pic)ch.pic.boatNext=clock+(DEMO?rint(20000,30000):rint(300000,480000));}
function pbTick(){const pb=R9.pb,ch=picBot(),away=ch&&(ch.active||ch.state==='asleep');
 const trip=DEMO?5000:9000;
 if(pb.st==='out'){const p=Math.min(1,(clock-pb.t0)/trip);const e=ease(p);pb.x=r9lerp(PBOAT_DOCK.x,PBOAT_SEA.x,e);pb.y=r9lerp(PBOAT_DOCK.y,PBOAT_SEA.y,e);if(p>=1){pb.st='sea';pb.t0=clock;pb.prog=0;pb.mv=pick(['sea','tower','cubist']);pb.fin=false;if(pb.rider)bsay(pb.rider,'🖌️ Painting the coast!',2600);}}
 else if(pb.st==='back'){const p=Math.min(1,(clock-pb.t0)/trip);const e=ease(p);pb.x=r9lerp(PBOAT_SEA.x,PBOAT_DOCK.x,e);pb.y=r9lerp(PBOAT_SEA.y,PBOAT_DOCK.y,e);if(p>=1){pb.st='dock';pb.x=PBOAT_DOCK.x;pb.y=PBOAT_DOCK.y;pbLand();}}
 else if(pb.st==='sea'){const b=pb.rider;if(b){const dur=DEMO?16000:60000;pb.prog=Math.min(1,(clock-pb.t0)/dur);
   if(pb.prog>=1&&!pb.fin){pb.fin=true;bsay(b,'🎨 Finished!',2400);fx.push({k:'sparkle',x:pb.x+6,y:pb.y-18,t0:clock,d:700});}
   if(!FORCEBOAT&&(clock-pb.t0>dur+(DEMO?3000:8000)||away))pbBack();}
  else if(!FORCEBOAT&&clock-pb.t0>2000)pbBack();}
 if(FORCEBOAT&&ch&&ch.bch&&!away&&pb.st==='dock'&&!pb.rider&&!pb.wantBoard){pb.wantBoard=1;pbSend(ch.bch);}
}
function pbSend(b){
 b.hide=false;b.kind='toboat';b.dest='harbE';b.path=bchRoute(b.node,b.dest);b.mode='walk';b.what='Heading to his painting boat';bsay(b,'⛵ Off to paint from the water!',2600);}
BN.harbE=[68,72];BN.harbW=[30,72];
for(const k of ['harbE','harbW'])BADJ[k]=[];
for(const [a,b2] of [['sandW','harbW'],['harbW','harbE'],['harbE','sandC'],['harbW','prom1']]){BADJ[a].push(b2);BADJ[b2].push(a);}
{const pp0=picPlan;picPlan=function(b){const ch=b.ch;
  if(FORCEBOAT&&!R9.pb.rider){pbSend(b);return;}
  pp0(b);
  if(!ch||ch.active||ch.state==='asleep'||FORCEPIC)return;
  if(R9.pb.st!=='dock'||R9.pb.rider)return;
  if(ch.pic&&ch.pic.boatNext==null)ch.pic.boatNext=clock+(DEMO?9000:rint(150000,260000));
  if(ch.pic&&clock>ch.pic.boatNext&&Math.random()<.5){if(b.dest&&R7.bnode[b.dest]===b)delete R7.bnode[b.dest];pbSend(b);}};
 const pa0=bchArrive;bchArrive=function(b){
  if(b.pic&&b.kind==='toboat'){b.node='harbE';
   if(R9.pb.st==='dock'&&!R9.pb.rider){b.mode='act';b.hide=true;b.until=1e15;R9.pb.rider=b;R9.pb.wantBoard=0;b.what='Painting from his boat on the water';pbGo();}
   else{b.mode='idle';b.wait=500;}return;}
  pa0(b);};
 const ps0=picStay;picStay=function(){if(FORCEBOAT)return 1e12;return ps0();};
}
function drawPaintBoat(c,t){const pb=R9.pb,x=Math.round(pb.x),y=Math.round(pb.y+(RM?0:Math.sin(t/560)*1)),f=pb.dir<0?-1:1,mv=pb.st!=='dock';
 px(c,x-13,y+4,27,1,'rgba(255,255,255,.45)');if(mv){px(c,x-f*16,y+3,4,1,'rgba(255,255,255,.6)');px(c,x-f*20,y+4,3,1,'rgba(255,255,255,.35)');}
 px(c,x-13,y-3,26,7,P.out);px(c,x-12,y-2,24,5,'#c0502a');px(c,x-12,y-2,24,1,'#e8804a');px(c,x-11,y+2,22,1,'#8a3418');px(c,x-11,y,22,1,'#f4e2b8');
 px(c,x+f*4,y-22,1,20,'#5a3a20');
 const sh=mv?17:11;for(let i=0;i<sh;i++){const w=Math.round(i*.6)+1;px(c,f>0?x+f*5:x+f*5-w+1,y-21+i,w,1,i%5===4?'#f0d8a0':'#fbf8ee');}
 if(f>0)px(c,x+4,y-24,3,2,'#2a4a9a');else px(c,x-6,y-24,3,2,'#2a4a9a');
 const b=pb.rider;
 if(b&&pb.st!=='dock'){
  const bx=x-f*5,by=y+1;drawChar(c,Object.assign({},b,{x:bx,y:by,moving:false,dir:-f,hide:false}),t);
  const ex=x+f*8,prog=pb.prog||0;
  px(c,ex-3,y-12,7,6,P.out);px(c,ex-2,y-11,5,4,'#f8f4e8');if(prog>0){c.save();c.beginPath();c.rect(ex-2,y-11,Math.max(1,Math.floor(prog*5)),4);c.clip();px(c,ex-2,y-11,5,2,'#9ad0f0');px(c,ex-2,y-9,5,2,'#3a86c0');px(c,ex+1,y-11,1,1,'#ffd34a');c.restore();}
  px(c,ex,y-6,1,6,'#6b4526');
  px(c,bx-f*6,by-8,4,2,'#d8b078');px(c,bx-f*6,by-8,1,1,'#e84a4a');px(c,bx-f*6+2,by-8,1,1,'#3a72c8');
  if(pb.st==='sea'&&prog<1&&!RM){const tx=ex+(Math.floor(t/300)%2),ty=y-9;px(c,tx,ty,1,1,['#e84a4a','#3a72c8','#ffd34a'][Math.floor(t/500)%3]);}
 }
}
// ---------------- visitor ferry ----------------
R9.ferry={st:'away',x:-40,y:FERRY_DOCK.y,t0:0,next:clock+(DEMO?2500:rint(50000,90000)),n:0};
R9.fv=[];
const FVLOOKS=[{hat:'#e8d080',shirt:'#e8584a'},{hat:'#3a62b8',shirt:'#f4f0e0',stripe:'#3a62b8'},{hat:'#d85a8a',shirt:'#f0c020'},{hat:'#3f9a5a',shirt:'#8a5ad0'},{hat:'#c8702a',shirt:'#4ac8d8'}];
const FVWALK=[[46,59],[48,72],[70,96],[100,150],[124,200]];
function ferryDrop(){const F=R9.ferry;const k=2+(F.n%2);
 for(let i=0;i<k;i++){const look=FVLOOKS[(F.n*2+i)%FVLOOKS.length];R9.fv.push({x:46,y:58,dir:1,look,phase:i*2,moving:false,st:'wait',t0:clock+i*900,path:null,spd:13,say:null,sayUntil:0,until:0});}}
function fvReturn(v){if(v.st==='back'||v.st==='aboard')return;v.st='back';v.path=[{x:70,y:96},{x:48,y:72},{x:46,y:58}];}
function fvStep(v,dt){
 if(v.st==='wait'){if(clock>v.t0){v.st='walk';v.path=FVWALK.map(p=>({x:p[0]+rint(-3,3),y:p[1]}));}return;}
 if(v.st==='walk'){if(!vWalk(v,dt)){v.st='roam';v.until=clock+rint(4000,8000);v.spot=0;}return;}
 if(v.st==='roam'){if(v.path&&v.path.length){vWalk(v,dt);return;}v.moving=false;
  if(clock>v.until){v.spot=(v.spot||0)+1;const spots=[[76,170],[104,214],[150,236],[60,150],[118,176],[196,240]];const s=spots[(v.spot*2+Math.round(v.x))%spots.length];v.path=[{x:s[0]+rint(-6,6),y:s[1]+rint(-4,4)}];v.until=clock+rint(5000,9000);
   if(Math.random()<.5){v.say=pick(['🏖️ Lovely beach!','🎡 Look, a Ferris wheel!','🍦 Ice cream?','📸 What a view!','⛵ Nice boats!']);v.sayUntil=clock+2400;}}
  return;}
 if(v.st==='back'){if(!vWalk(v,dt)){v.st='aboard';v.moving=false;}return;}
}
function ferryTick(dt){const F=R9.ferry;
 if(F.st==='away'){if(clock>F.next){F.st='arrive';F.t0=clock;F.x=-40;}return;}
 if(F.st==='arrive'){const p=Math.min(1,(clock-F.t0)/(DEMO?6000:10000));F.x=r9lerp(-40,FERRY_DOCK.x,ease(p));if(p>=1){F.st='dock';F.t0=clock;F.n++;ferryDrop();if(SCENE==='beach')ftext('⛴️ The harbor ferry is in!',60,22,2400);}return;}
 if(F.st==='dock'){
  for(const v of R9.fv)fvStep(v,dt);
  const stay=DEMO?26000:46000;
  if(clock-F.t0>stay){if(R9.fv.every(v=>v.st==='aboard'||v.st==='gone')){F.st='depart';F.t0=clock;}
   else for(const v of R9.fv)fvReturn(v);}
  return;}
 if(F.st==='depart'){const p=Math.min(1,(clock-F.t0)/(DEMO?6000:10000));F.x=r9lerp(FERRY_DOCK.x,-44,ease(p));if(p>=1){F.st='away';R9.fv=[];F.next=clock+(DEMO?14000:rint(150000,260000));}}
}
function drawFerry(c,t){const F=R9.ferry;if(F.st==='away')return;const x=Math.round(F.x),y=Math.round(F.y+(RM?0:Math.sin(t/640)*1)),moving=F.st!=='dock',dir=F.st==='depart'?-1:1;
 if(moving){px(c,x-dir*24,y+6,6,1,'rgba(255,255,255,.6)');px(c,x-dir*30,y+7,4,1,'rgba(255,255,255,.4)');}
 px(c,x-21,y+7,43,1,'rgba(255,255,255,.4)');
 px(c,x-21,y-2,42,9,P.out);px(c,x-20,y-1,40,7,'#f4f0e4');px(c,x-20,y+3,40,2,'#2a6a8a');px(c,x-20,y-1,40,1,'#ffffff');
 px(c,x-20,y+5,40,1,'#b8302a');
 px(c,x-13,y-11,26,9,P.out);px(c,x-12,y-10,24,7,'#fbf8ee');for(const wx of [-10,-4,2,8]){px(c,x+wx,y-9,4,4,'#7cc4ea');px(c,x+wx,y-9,2,1,'#d8f4ff');}
 px(c,x-15,y-13,30,2,P.out);px(c,x-14,y-13,28,1,'#e8e0d0');
 px(c,x-2,y-19,5,6,P.out);px(c,x-1,y-18,3,5,'#d8402a');px(c,x-1,y-16,3,1,'#2a2a30');
 if(moving&&!RM&&Math.floor(t/400)%2){px(c,x-dir*3,y-22,2,2,'rgba(230,230,230,.7)');px(c,x-dir*6,y-24,2,2,'rgba(230,230,230,.45)');}
 px(c,x+12,y-18,1,5,'#5a3a20');px(c,x+13,y-18,3,2,'#ffd34a');
 px(c,x-18,y,3,3,'#ffffff');px(c,x-17,y+1,1,1,'#e84a4a');
 if(F.st==='dock'){const n=R9.fv.filter(v=>v.st==='aboard').length;for(let i=0;i<Math.min(2,n);i++){px(c,x+5+i*5,y-6,3,3,P.skin);px(c,x+5+i*5,y-7,3,1,FVLOOKS[i].hat);}}
 if(r9night()){px(c,x+18,y-3,2,2,'#fff2b0');px(c,x-19,y-3,2,2,'#ff6a6a');}
}
function drawFerryVisitors(c,t,list){for(const v of R9.fv){if(v.st==='aboard'||v.st==='wait'||v.st==='gone')continue;list.push({y:v.y,d:()=>drawChar(c,v,t)});}}

// ---------------- treasure hunt ----------------
const HUNT=[
 {id:'bottle',scene:'town',x:300,y:262,name:'message in a bottle'},
 {id:'compass',scene:'town',x:352,y:160,name:'brass compass'},
 {id:'spyglass',scene:'town',x:30,y:262,name:'spyglass'},
 {id:'shell',scene:'beach',x:132,y:226,name:'shell medallion'},
 {id:'key',scene:'beach',x:22,y:104,name:'driftwood key'},
 {id:'lantern',scene:'beach',x:226,y:126,name:'star lantern'}];
R9.hunt={found:[],opened:false};
try{const s=JSON.parse(localStorage.getItem('bhHunt')||'null');if(s&&Array.isArray(s.found)){R9.hunt.found=s.found.filter(id=>HUNT.some(h=>h.id===id));R9.hunt.opened=!!s.opened;}}catch(e){}
const HUNTDEMO=DEMO?QS.get('hunt'):null;
if(HUNTDEMO==='reset'){R9.hunt={found:[],opened:false};try{localStorage.removeItem('bhHunt');}catch(e){}}
if(HUNTDEMO==='chest'||HUNTDEMO==='complete'||HUNTDEMO==='open'){R9.hunt.found=HUNT.map(h=>h.id);R9.hunt.opened=false;}
function huntSave(){if(HUNTDEMO&&HUNTDEMO!=='reset')return;try{localStorage.setItem('bhHunt',JSON.stringify({found:R9.hunt.found,opened:R9.hunt.opened}));}catch(e){}}
const huntDone=()=>R9.hunt.found.length>=HUNT.length;
function drawHuntItem(c,it,t){const x=it.x,y=it.y,gl=RM?.5:(.5+.5*Math.sin(t/500+x));
 if(!RM&&Math.floor(t/1400+x)%4===0){px(c,x+3,y-4,1,1,'#ffffff');px(c,x+2,y-3,3,1,'#ffffff');}
 switch(it.id){
  case 'bottle':px(c,x-4,y-2,8,4,P.out);px(c,x-3,y-1,6,2,'#8fd8c0');px(c,x+4,y-1,2,2,P.out);px(c,x+4,y-1,1,2,'#b88a50');px(c,x-2,y-1,3,2,'#f4e8c8');px(c,x-3,y,1,1,'#ffffff');break;
  case 'compass':px(c,x-3,y-3,7,7,P.out);px(c,x-2,y-2,5,5,'#d8a83a');px(c,x-1,y-1,3,3,'#f8f0d8');px(c,x,y-1,1,2,'#d8302a');px(c,x-1,y-4,3,1,'#d8a83a');break;
  case 'spyglass':for(let i=0;i<7;i++)px(c,x-4+i,y+2-i,2,2,i<2?'#d8a83a':i>4?'#f0c860':'#8a5a30');px(c,x+3,y-5,2,2,'#9ad8f8');break;
  case 'shell':px(c,x-3,y-1,7,4,'#f6d8c8');px(c,x-2,y-3,5,3,'#fbe8dc');px(c,x,y-4,1,6,'#e0a890');px(c,x-2,y-3,1,5,'#e0a890');px(c,x+2,y-3,1,5,'#e0a890');px(c,x-1,y,3,2,'#ffd34a');break;
  case 'key':px(c,x-4,y,8,2,'#a8804a');px(c,x-4,y-1,1,1,'#a8804a');px(c,x-4,y-2,3,2,P.out);px(c,x-3,y-1,1,1,'#e8d49a');px(c,x+2,y+2,1,2,'#a8804a');px(c,x+4,y+2,1,1,'#a8804a');break;
  case 'lantern':px(c,x-1,y-6,3,1,'#5a3a20');px(c,x-3,y-5,7,8,P.out);px(c,x-2,y-4,5,6,'#ffd85a');px(c,x-1,y-3,1,1,'#fffbe0');px(c,x+1,y-1,1,1,'#fff2a0');px(c,x-3,y+3,7,1,'#8a5a30');
   c.globalAlpha=.18+.14*gl;px(c,x-5,y-7,11,11,'#ffe680');c.globalAlpha=1;break;}
}
R9.parts=[];
function burst(x,y,n){if(RM)n=Math.min(n,10);const C=['#ffd34a','#ff6a8a','#4ac8ff','#7fea6a','#ff8ad8','#ffffff','#c88aff'];
 for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,sp=30+Math.random()*70;R9.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:70,life:1.4+Math.random()*1.2,t0:clock,col:C[i%C.length],star:i%3===0,s:i%2?2:1});}}
function drawChest(c,t){const {x,y}=CHEST,open=R9.hunt.opened,pulse=RM?.6:.6+.4*Math.sin(t/300);
 if(!open){c.globalAlpha=.22+.18*pulse;px(c,x-13,y-15,27,18,'#ffe680');c.globalAlpha=1;}
 px(c,x-10,y+1,21,2,'rgba(0,0,0,.22)');
 px(c,x-9,y-6,19,9,P.out);px(c,x-8,y-5,17,7,'#9a5a2a');px(c,x-8,y-5,17,1,'#b8743a');px(c,x-5,y-5,2,7,'#e0b040');px(c,x+4,y-5,2,7,'#e0b040');
 if(open){
  px(c,x-9,y-16,19,7,P.out);px(c,x-8,y-15,17,5,'#8a4e24');px(c,x-5,y-15,2,5,'#e0b040');px(c,x+4,y-15,2,5,'#e0b040');
  px(c,x-8,y-8,17,3,'#ffd34a');px(c,x-6,y-9,3,2,'#fff0a0');px(c,x+1,y-9,4,2,'#ffe680');px(c,x-2,y-10,2,2,'#ffffff');
  if(!RM)for(let i=0;i<4;i++){const p=((t/900)+i/4)%1;px(c,x-6+i*4,y-10-p*14,1,1,'#fff0a0');}
 }else{
  px(c,x-9,y-11,19,6,P.out);px(c,x-8,y-10,17,4,'#a8642e');px(c,x-8,y-10,17,1,'#c8844a');px(c,x-5,y-10,2,4,'#e0b040');px(c,x+4,y-10,2,4,'#e0b040');
  px(c,x-1,y-7,3,4,'#ffd34a');px(c,x,y-6,1,2,'#6b4526');
  if(!RM){const k=Math.floor(t/350)%6;px(c,x-12+(k*5)%24,y-14+(k%2)*3,1,1,'#fff6c0');}
 }
}
function drawHunt(c,t,scene){
 for(const it of HUNT)if(it.scene===scene&&!R9.hunt.found.includes(it.id))drawHuntItem(c,it,t);
 if(scene==='beach'&&huntDone())drawChest(c,t);
 for(let i=R9.parts.length-1;i>=0;i--){const p=R9.parts[i],a=(clock-p.t0)/1000;if(a>p.life){R9.parts.splice(i,1);continue;}if(a<0)continue;
  const x=p.x+p.vx*a,y=p.y+p.vy*a+p.g*a*a*.5;c.globalAlpha=Math.max(0,1-a/p.life);if(p.star){px(c,x,y-1,1,3,p.col);px(c,x-1,y,3,1,p.col);}else px(c,x,y,p.s||2,p.s||2,p.col);c.globalAlpha=1;}
}
let huntEl=null;
{const st=document.getElementById('stage');huntEl=document.createElement('div');huntEl.id='hunt';huntEl.className='hide';huntEl.setAttribute('aria-live','polite');st.appendChild(huntEl);}
function posHunt(){if(!huntEl||huntEl.classList.contains('hide'))return;const st=document.getElementById('stage'),sr=st.getBoundingClientRect(),cr=cv.getBoundingClientRect();if(!cr.width)return;
 // bottom-center of the canvas: clear of the Beach button (top-right in town) and the Back to town button (top-left on the beach)
 huntEl.style.left=Math.round(cr.left-sr.left+(cr.width-huntEl.offsetWidth)/2)+'px';huntEl.style.top=Math.round(cr.bottom-sr.top-huntEl.offsetHeight-8)+'px';}
const cardOpen=()=>!!(card&&cardFor&&!card.classList.contains('hide'));
function huntUI(){if(!huntEl)return;const n=R9.hunt.found.length;
 if(!n||cardOpen()){huntEl.classList.add('hide');return;} // step aside while a villager card is open
 huntEl.classList.remove('hide');
 const key=n+'|'+R9.hunt.opened;if(huntEl._k===key){posHunt();return;}huntEl._k=key;
 if(R9.hunt.opened)huntEl.innerHTML='<span>🗺️ Treasure found!</span> <button type="button" id="huntagain">Play again</button>';
 else if(n>=HUNT.length)huntEl.innerHTML='<span>🗺️ 6 of 6 · a chest appeared on the beach!</span>';
 else huntEl.innerHTML='<span>🗺️ Treasures: '+n+' of '+HUNT.length+'</span>';
 const b=huntEl.querySelector('#huntagain');if(b)b.onclick=e=>{e.stopPropagation();huntReset();};
 posHunt();}
window.addEventListener('resize',()=>setTimeout(posHunt,80));
function huntReset(){R9.hunt={found:[],opened:false};huntSave();huntUI();ftext('🗺️ The treasures are hidden again!',200,60,2400);snd('whoosh');}
function huntTap(mx,my,hs){const scene=SCENE==='beach'?'beach':'town';
 if(scene==='beach'&&huntDone()&&Math.abs(mx-CHEST.x)<12*hs&&my>CHEST.y-18*hs&&my<CHEST.y+5*hs){chestTap();return true;}
 for(const it of HUNT){if(it.scene!==scene||R9.hunt.found.includes(it.id))continue;if(Math.hypot(mx-it.x,my-it.y)<8*hs){
   R9.hunt.found.push(it.id);huntSave();huntUI();snd('coin');burst(it.x,it.y-2,14);
   ftext('🗺️ Found the '+it.name+'! ('+R9.hunt.found.length+' of '+HUNT.length+')',Math.max(90,Math.min(W-90,it.x)),it.y-12,2800);
   if(huntDone())setTimeout(()=>{ftext('✨ All treasures found! A chest is glowing on the beach…',200,50,4200);snd('chime');},1600);
   return true;}}
 return false;}
function chestTap(){if(!R9.hunt.opened){R9.hunt.opened=true;huntSave();huntUI();burst(CHEST.x,CHEST.y-8,70);snd('chime');setTimeout(()=>snd('bell'),300);
  R9.banner={t0:clock,d:6500};setTimeout(()=>ufoStart(true),1400);}
 else{burst(CHEST.x,CHEST.y-8,24);snd('coin');ftext('✨ The treasure chest sparkles!',CHEST.x,CHEST.y-22,2200);}}
function drawBanner(){const B=R9.banner;if(!B)return;const a=clock-B.t0;if(a>B.d){R9.banner=null;return;}
 const fade=a<300?a/300:a>B.d-600?(B.d-a)/600:1,pop=RM?1:Math.min(1,a/350);
 ctx.save();ctx.globalAlpha=Math.max(0,fade);ctx.textAlign='center';ctx.textBaseline='middle';
 const fs=Math.round(Math.max(MOBILE?12:11,S/K*4.2)*K);
 const s1='🏆 Treasure hunt complete!',s2='You found all 6 hidden treasures!';
 ctx.font='bold '+fs+'px "Trebuchet MS",Verdana,sans-serif';
 const w=Math.max(ctx.measureText(s1).width,ctx.measureText(s2).width*.8)+28*K,h=fs*2.9;
 const cx=W*S/2,cy=H*S*(MOBILE?.5:.42);ctx.translate(cx,cy);ctx.scale(.7+.3*pop,.7+.3*pop);
 ctx.fillStyle='#2a1d14';ctx.fillRect(-w/2-3*K,-h/2-3*K,w+6*K,h+6*K);ctx.fillStyle='#c9a25a';ctx.fillRect(-w/2-K,-h/2-K,w+2*K,h+2*K);ctx.fillStyle='#fff6dc';ctx.fillRect(-w/2,-h/2,w,h);
 ctx.fillStyle='#8a4a10';ctx.font='bold '+Math.round(fs*1.05)+'px "Trebuchet MS",Verdana,sans-serif';ctx.fillText(s1,0,-fs*.55);
 ctx.fillStyle='#5a3a20';ctx.font='bold '+Math.round(fs*.78)+'px "Trebuchet MS",Verdana,sans-serif';ctx.fillText(s2,0,fs*.7);
 ctx.restore();}
// ---------------- UFO flyby ----------------
R9.ufo=null;R9.ufoNext=clock+(DEMO?45000:rint(240000,480000));
const UFODEMO=DEMO&&QS.get('ufo')==='1';
function ufoTarget(){const beach=SCENE==='beach';
 if(!beach&&winterFun()){const s=SNOWSITES.find(s=>s.sm>=3);return {kind:'snow',x:s?s.x:SNOWSITES[0].x,y:s?s.y:SNOWSITES[0].y,site:s||null};}
 if(beach)return {kind:'umbrella',x:BN.tw1[0],y:BN.tw1[1]-22};
 return {kind:'basket',x:TABLE.x+TABLE.w+8,y:TABLE.y+8};}
function ufoStart(cele){if(R9.ufo)return;const tg=ufoTarget();R9.ufo={t0:clock,tg,scene:SCENE,cele:!!cele,dir:Math.random()<.5?1:-1,reacted:false,said:false};}
function ufoDur(u){return u.cele?17000:19000;}
function ufoTick(){const h=etHour(),night=h>=20||h<5;
 if(UFODEMO&&!R9.ufoDone&&clock>3000){R9.ufoDone=1;ufoStart(false);}
 if(!R9.ufo&&!UFODEMO&&clock>R9.ufoNext){R9.ufoNext=clock+rint(420000,840000);if(night&&Math.random()<.6)ufoStart(false);}
 const u=R9.ufo;if(!u)return;if(clock-u.t0>ufoDur(u))R9.ufo=null;}
function ufoPos(u){
 const a=clock-u.t0,p=a/ufoDur(u),tx=u.tg.x,hoverY=u.scene==='beach'?22:Math.max(24,u.tg.y-78);
 let x,y;
 const x0=u.dir>0?-24:W+24,x1=u.dir>0?W+30:-30;
 if(p<.2){const f=ease(p/.2);x=r9lerp(x0,tx,f);y=r9lerp(10,hoverY,f)+Math.sin(a/300)*1.5;}
 else if(p<.78){x=tx+Math.sin(a/700)*2;y=hoverY+Math.sin(a/420)*1.5;}
 else{const f=ease((p-.78)/.22);x=r9lerp(tx,x1,f);y=r9lerp(hoverY,4,f);}
 let beam=0,lift=0;
 if(p>=.22&&p<.74)beam=Math.min(1,(p-.22)/.04,(  .74-p)/.04);
 if(p>=.28&&p<.38)lift=ease((p-.28)/.10);else if(p>=.38&&p<.62)lift=1;else if(p>=.62&&p<.72)lift=1-ease((p-.62)/.10);
 return {x,y,p,beam,lift,hoverY};}
function drawLifted(c,tg,x,y,t){
 if(tg.kind==='snow'){const ball=(cy,r)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+1)px(c,x+dx,cy+dy,1,1,dx+dy>r*.6?'#c8d8ec':'#f8fbff');};
  ball(y-4,5);ball(y-12,4);ball(y-18,3);px(c,x-1,y-19,1,1,P.out);px(c,x+1,y-19,1,1,P.out);px(c,x+1,y-18,3,1,'#f08a2a');px(c,x-3,y-15,7,2,'#e84040');px(c,x-3,y-22,7,1,P.out);px(c,x-2,y-25,5,3,'#2a2a30');
  const w=RM?0:Math.round(Math.sin(t/200)*2);line(c,x-4,y-12,x-8,y-15+w,'#6b4526');line(c,x+4,y-12,x+8,y-15-w,'#6b4526');}
 else if(tg.kind==='umbrella'){for(let dy=-6;dy<=3;dy++){const w=Math.round(8*Math.sqrt(Math.max(0,1-(dy/7)**2)));for(let dx=-w;dx<=w;dx++)px(c,x+dx,y-8+dy,1,1,Math.abs(dx)===w||dy===-6?P.out:((Math.floor((dx+8)/3))%2?'#e0a838':'#ffffff'));}px(c,x,y-4,1,6,'#6b4526');}
 else{px(c,x-5,y-6,11,6,P.out);px(c,x-4,y-5,9,4,'#b8803c');px(c,x-4,y-5,9,1,'#d8a05a');for(let i=-3;i<=3;i+=2)px(c,x+i,y-4,1,3,'#8a5a30');px(c,x-3,y-9,7,1,'#6b4526');px(c,x-3,y-9,1,3,'#6b4526');px(c,x+3,y-9,1,3,'#6b4526');px(c,x-2,y-7,4,2,'#e84a4a');}
}
function drawUFO(c,t){const u=R9.ufo;if(!u||u.scene!==SCENE)return;const q=ufoPos(u),x=Math.round(q.x),y=Math.round(q.y),tg=u.tg;
 if(q.beam>0){const by0=y+3,by1=tg.y+1;for(let yy=by0;yy<by1;yy++){const f=(yy-by0)/Math.max(1,by1-by0),w=(4+f*9)*q.beam;c.globalAlpha=(.24+.1*(RM?1:Math.sin(t/160+yy)*.5+.5))*q.beam;px(c,x-w,yy,w*2,1,u.cele?'#fff0a0':'#b8ffb0');}c.globalAlpha=1;
  c.globalAlpha=.35*q.beam;px(c,tg.x-12,tg.y,24,2,'#d8ffd0');c.globalAlpha=1;}
 if(q.lift>0){const top=y+12+(tg.kind==='snow'?25:8);const ly=r9lerp(tg.y,top,q.lift)+(q.lift>=1&&!RM?Math.sin(t/300)*1.5:0);drawLifted(c,tg,tg.x,Math.round(ly),t);}
 if(q.p>=.72&&!u.reacted){u.reacted=true;for(let i=0;i<8;i++)fx.push({k:'sparkle',x:tg.x+rint(-8,8),y:tg.y-rint(0,16),t0:clock+i*90,d:800});
  ftext(tg.kind==='snow'?'⛄ Wheee! Thanks for the ride!':tg.kind==='umbrella'?'⛱️ That was out of this world!':'🧺 Thanks for the lift!',tg.x,tg.y-30,2800);}
 if(q.p>.2&&!u.said){u.said=true;snd('ufo');}
 c.globalAlpha=.22;px(c,x-11,y-1,22,6,'#9fffe0');c.globalAlpha=1;
 px(c,x-12,y,24,3,P.out);px(c,x-11,y,22,2,'#a8b6c8');px(c,x-11,y,22,1,'#d8e4f0');px(c,x-8,y+2,16,2,'#6a7888');px(c,x-6,y+4,12,1,'#4a5666');
 px(c,x-5,y-5,10,5,P.out);px(c,x-4,y-4,8,4,'#8fe0ff');px(c,x-3,y-4,3,1,'#ffffff');px(c,x-1,y-3,2,2,'#5ac06a');
 const bl=Math.floor(t/(RM?600:130))%5;for(let i=0;i<5;i++)px(c,x-10+i*5,y+1,2,1,i===bl?'#ffffff':['#ffe040','#ff5a7a','#5affc0','#7ab8ff','#ff9a40'][i]);
 if(u.cele&&!RM)for(let i=0;i<3;i++){const k=(t/300+i*2)%6;px(c,x-14+k*5,y+7+(i%2)*2,1,1,['#ffd34a','#ff8ad8','#4ac8ff'][i]);}
}

// ---------------- hooks ----------------
{const up=update;update=function(dt){up(dt);harborBoatsTick(dt);pbTick();ferryTick(dt);ufoTick();};}
function r9NightLights(c){if(!r9night())return;c.globalCompositeOperation='lighter';
 for(const [x,y] of [[11,41],[87,41]])glow(c,x,y,14,'rgba(255,215,130,.42)');
 const F=R9.ferry;if(F.st!=='away')glow(c,F.x,F.y-6,16,'rgba(255,220,150,.3)');
 if(huntDone()&&!R9.hunt.opened)glow(c,CHEST.x,CHEST.y-6,16,'rgba(255,220,110,.4)');
 c.globalCompositeOperation='source-over';}
{const bd=beachDraw;beachDraw=function(t){const h=etHour();g.drawImage(R7.bbg,0,0);drawBSea(g,t);drawHarborBoats(g,t);drawFerry(g,t);drawPaintBoat(g,t);drawBunting(g,t);drawWheel(g,t);
 const acts=beachActors(),things=[{y:CAR.y+12,d:()=>drawCarousel(g,t)}];for(const b of acts)things.push({y:b.y,d:()=>drawBchActor(g,b,t)});
 drawFerryVisitors(g,t,things);
 things.sort((p,q)=>p.y-q.y).forEach(o=>o.d());
 drawStudioLive(g,t);drawBottle2(g,t);drawHunt(g,t,'beach');drawFx(g);drawSky4(g,t);
 const tn=tint(h);if(tn){g.fillStyle=tn;g.fillRect(0,0,W,H);if(h>=18||h<6){g.globalCompositeOperation='lighter';
  studioNight(g,t);for(const [x,y] of BLAMPS){glow(g,x+6,y-11,16,'rgba(255,215,130,.38)');glow(g,x+4,y-1,13,'rgba(255,200,110,.16)');}
  for(let k=0;k<16;k++){const th=k/16*Math.PI*2+R7.fw.a;glow(g,FWH.x+Math.cos(th)*FWH.R,FWH.y+Math.sin(th)*FWH.R,6,['rgba(255,210,80,.35)','rgba(80,200,255,.3)','rgba(255,120,200,.3)','rgba(120,240,110,.3)'][k%4]);}
  for(let i=0;i<3;i++){const x=[250,300,350,396][i]+25;glow(g,x,104,10,'rgba(255,215,130,.25)');}glow(g,CAR.x,CAR.y-14,22,'rgba(255,220,150,.25)');
  g.globalCompositeOperation='source-over';}}
 r9NightLights(g);drawUFO(g,t);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(low,0,0,W*S,H*S);
 ctx.textAlign='center';ctx.textBaseline='middle';const fs=Math.round(Math.max(MOBILE?11:10,S/K*3.6)*K);ctx.font='bold '+fs+'px "Trebuchet MS",Verdana,sans-serif';
 const placedL=[];drawBeachSign(placedL);acts.forEach(b=>label(b.name,b.x*S,(b.mode==='ride'?bridePos(b).y+4:b.y)*S+fs*0.9,false,null,placedL,true));
 const pb=R9.pb;if(pb.rider&&pb.st!=='dock'){const b=pb.rider;label('Picasso',pb.x*S,(pb.y+4)*S+fs*0.9,false,null,placedL,true);if(b.say&&clock<b.sayUntil)bubble(b.say,pb.x*S,(pb.y-30)*S,fs,true,[]);}
 for(const v of R9.fv)if(v.say&&clock<v.sayUntil&&v.st!=='aboard'&&v.st!=='wait')bubble(v.say,v.x*S,(v.y-22)*S,fs,true,[]);
 const placed=placedL.map(r=>({x:r.x-r.w/2,y:r.y-r.h/2,w:r.w,h:r.h}));
 acts.forEach(b=>{if(b.say&&clock<b.sayUntil){const p=b.mode==='ride'?bridePos(b):b;bubble(b.say.length>30?b.say.slice(0,29)+'…':b.say,p.x*S,(p.y-22)*S,fs,true,placed);}});
 drawTexts(fs,placed);ctx.font='bold '+fs+'px "Trebuchet MS",Verdana,sans-serif';placedL.forEach(r=>{if(!r.sign)drawLabel(r.x,r.y,r.w,r.h,r.s,r.sel,r.col);});
 ctx.font='bold '+Math.round(fs*1.1)+'px "Trebuchet MS",Verdana,sans-serif';label('Bot Hollow Beach',W*S/2,13*S,false,'#ffe68a');
 drawBanner();};}
{const dn=drawNight4;drawNight4=function(c,t,h){dn(c,t,h);if(SCENE!=='town')return;drawHunt(c,t,'town');drawUFO(c,t);};}
{const fr9=frame;frame=function(t){fr9(t);if(SCENE==='town')drawBanner();};}
// hide a built snowman while the UFO holds it in the air
{const ds=drawSnowman7;drawSnowman7=function(c,f,t){const u=R9.ufo;if(u&&u.scene==='town'&&u.tg.site===f.s&&ufoPos(u).lift>0)return;ds(c,f,t);};}
// taps
{const bt9=beachTap;beachTap=function(mx,my,hs){closeCard();if(huntTap(mx,my,hs))return;
  const F=R9.ferry;if(F.st!=='away'&&Math.abs(mx-F.x)<23*hs&&my>F.y-20&&my<F.y+8){ftext('⛴️ All aboard the harbor ferry!',Math.max(60,F.x),F.y-24,2200);snd('bell');return;}
  const pb=R9.pb;if(Math.abs(mx-pb.x)<15*hs&&my>pb.y-24&&my<pb.y+6){if(pb.rider){bsay(pb.rider,pick(['🎨 Painting the coastline!','⛵ Best studio ever!']),2600);selectBot(pb.rider.ch,false);}else ftext('⛵ Picasso\'s painting boat',pb.x,pb.y-26,2000);snd('boing');return;}
  for(const v of R9.fv){if(v.st==='aboard'||v.st==='wait')continue;if(Math.hypot(mx-v.x,my-(v.y-8))<9*hs){v.say=pick(['👋 Hello from the ferry!','Nice to visit!','⛴️ We came by boat!']);v.sayUntil=clock+2400;snd('boing');return;}}
  if(mx>HARB.x0-4&&mx<HARB.x1+4&&my>HARB.top-3&&my<HARB.bot){ftext('⚓ Welcome to the harbor!',50,42,2000);snd('pop');return;}
  bt9(mx,my,hs);};
 const ht9=handleTap;handleTap=function(mx,my){const hs=MOBILE?1.8:1;if(SCENE!=='beach'){if(!pickBot(mx,my,7)&&huntTap(mx,my,hs))return;}ht9(mx,my);};}
// mobile: keep the villager card clear of the Back to town button
{const pc9=placeCard;placeCard=function(){pc9();
  if(!MOBILE||SCENE!=='beach'||!cardFor||!card||card.classList.contains('hide')||!scBtn)return;
  const st=card.parentNode,sr=st.getBoundingClientRect(),br=scBtn.getBoundingClientRect();
  const bl=br.left-sr.left,bt=br.top-sr.top;
  const L=parseFloat(card.style.left)||0,Tp=parseFloat(card.style.top)||0,cw=card.offsetWidth,chh=card.offsetHeight;
  if(L<br.right-sr.left+4&&L+cw>bl&&Tp<bt+br.height+4&&Tp+chh>bt){card.style.top=Math.round(bt+br.height+6)+'px';card._k=null;}};}
if(HUNTDEMO==='complete'||HUNTDEMO==='open'){setTimeout(()=>{if(SCENE!=='beach')setScene('beach');chestTap();},HUNTDEMO==='open'?1200:2600);}
huntUI();
{const sb9=selectBot;selectBot=function(ch,react){sb9(ch,react);huntUI();};
 const cc9=closeCard;closeCard=function(){cc9();huntUI();};}
// ===== ROUND 9 END =====
if(DEMO&&QS.get('scene')==='beach')setScene('beach'); // test hook (after round 8 so the studio exists)
eggCount();clueUI();
fit();posHunt(); // size the canvas first, then place the saved treasure pill
// draw the village right away; status.json only adds the villagers (and refreshes every 5 minutes)
(function(){const byKey={};for(const k in LOOKS)byKey[k]={look:LOOKS[k]};buildBG(byKey);buildPass();requestAnimationFrame(frame);poll();setInterval(poll,5*60*1000);})();
