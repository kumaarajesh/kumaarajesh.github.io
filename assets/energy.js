// Energy on a track. Cart on a fixed track, height y(x), no loss at the end springs.
// Friction force = mu * m * g * cos(slope), so heat = mu * m * g * horizontal distance.
(function(g){
const A=.4,B=11.6,DX=2;
function track(P){const n=P.length,m=[],d=[];for(let i=0;i<n-1;i++)m.push((P[i+1]-P[i])/DX);
d[0]=m[0];d[n-1]=m[n-2];for(let i=1;i<n-1;i++)d[i]=m[i-1]*m[i]<=0?0:2*m[i-1]*m[i]/(m[i-1]+m[i]);
const at=x=>{const i=Math.max(0,Math.min(n-2,Math.floor(x/DX)));return[i,x/DX-i]};
return{y(x){const[i,t]=at(x),u=1-t;return P[i]*(1+2*t)*u*u+d[i]*DX*t*u*u+P[i+1]*t*t*(3-2*t)-d[i+1]*DX*t*t*u},
s(x){const[i,t]=at(x);return 6*t*(1-t)*m[i]+d[i]*(1-t)*(1-3*t)+d[i+1]*t*(3*t-2)}}}
// S={x,v,q}: position, speed along the track (right is +), heat per kg
function step(S,h,T,G,mu){const s0=T.s(S.x);if(S.v===0&&Math.abs(s0)<=mu+1e-9){S.rest=true;return}S.rest=false;
const f=S.v?Math.sign(S.v):-Math.sign(s0),D=(x,v)=>{const s=T.s(x),c=1/Math.sqrt(1+s*s);return[v*c,-G*c*(s+mu*f)]};
const x0=S.x,v0=S.v,a=D(x0,v0),b=D(x0+a[0]*h/2,v0+a[1]*h/2),c=D(x0+b[0]*h/2,v0+b[1]*h/2),d=D(x0+c[0]*h,v0+c[1]*h);
let x=x0+h*(a[0]+2*b[0]+2*c[0]+d[0])/6,v=v0+h*(a[1]+2*b[1]+2*c[1]+d[1])/6;
if(mu&&v0&&v*v0<0)v=0;
if(x<A||x>B){const w=x<A?A:B;v=-Math.sign(v)*Math.sqrt(Math.max(0,v*v+2*G*(T.y(x)-T.y(w))));x=w}
S.q+=mu*G*Math.abs(x-x0);S.x=x;S.v=v}
g.EnergyCore={track,step,A,B};
if(typeof document==="undefined")return;

const R=document.getElementById("energy");if(!R)return;const q=s=>R.querySelector(s),all=s=>[...R.querySelectorAll(s)];
const cv=q(".stage canvas"),cx=cv.getContext("2d"),gc=q(".graph canvas"),gx=gc.getContext("2d"),stage=q(".stage");
const LIGHT={blue:"#2a78d6",yel:"#eda100",red:"#b3315f",pe:"#2a78d6",ke:"#eda100",ht:"#b3315f",ink:"#10212f",mut:"#435565",grid:"rgba(16,33,47,.1)",axis:"rgba(16,33,47,.4)",halo:"rgba(246,250,254,.92)",paper:"#fff",body:"#10212f",wire:"#6b7f90",soft:"67,85,101",drop:"rgba(16,33,47,.65)",tube:"rgba(255,255,255,.62)",table:"#b9c7d3",glass:"#a9d3e6",edge:"#2f6d90",path:"#c98800",hill0:"rgba(120,160,195,.5)",hill1:"rgba(120,160,195,.2)"},DARK={blue:"#62a2f2",yel:"#f2b62f",red:"#f07da0",pe:"#62a2f2",ke:"#f2b62f",ht:"#e8668d",ink:"#e9eef7",mut:"#a9b6c9",grid:"rgba(190,212,255,.13)",axis:"rgba(190,212,255,.45)",halo:"rgba(22,34,56,.9)",paper:"#0f192a",body:"#5b7194",wire:"#8a9db5",soft:"170,190,220",drop:"rgba(200,218,255,.7)",tube:"rgba(190,215,255,.1)",table:"#2f405a",glass:"#2c5f7c",edge:"#8fd0ee",path:"#f2b62f",hill0:"rgba(110,150,205,.5)",hill1:"rgba(110,150,205,.18)"},C={},pal=()=>Object.assign(C,document.documentElement.dataset.theme==="dark"?DARK:LIGHT);pal();addEventListener("themechange",pal);
const F='-apple-system,BlinkMacSystemFont,Inter,"Segoe UI",sans-serif';
const SHAPES={valley:[[4.4,2.2,.6,0,.6,2.2,4.4],.9],hill:[[4.5,1.7,.2,2.6,.2,1.7,4.5],.9],coaster:[[4.5,1.7,.4,2.6,.6,1.8,3.6],.9],flat:[[4.5,1.6,.2,0,0,0,0],.9]};
let P,T,S,start,E0h,mass=10,G=9.8,mu=0,play=false,slow=false,H=[],time=0,trail=[],peak=0,mission=0,won=false,hover=null,last=0,acc=0,crossed=false;
const N=(v,d)=>v.toFixed(d),J=v=>Math.round(v).toLocaleString("en-IN");
const say=t=>{const e=q(".status");if(e.textContent!==t)e.textContent=t};
const en=()=>({pe:mass*G*T.y(S.x),ke:mass*S.v*S.v/2,ht:mass*S.q});
function restart(){S={x:start,v:0,q:0,rest:false};E0h=T.y(start);H=[];time=0;trail=new Array(241).fill(null);peak=0;crossed=false;acc=0;log();note();draw()}
function log(){H.push({t:time,...en()});if(H.length>1300)H.shift();trail[Math.round(S.x*20)]=T.y(S.x)+S.v*S.v/2/G}
function shape(k){P=SHAPES[k][0].slice();start=SHAPES[k][1];T=track(P);all("[data-shape]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.shape===k));restart()}
function setPlay(p){play=p;const b=q(".play");b.textContent=p?"Pause":"Play";note();if(!p)check("pause")}
function note(){say(S.rest&&play?(S.q>0?"The cart has stopped. Its lost motion is now heat.":"The cart is balanced here, so nothing pushes it. Drag it up a slope."):play?"":time?"Paused.":"Drag the cart to choose where it starts. Drag the white dots to shape the track.")}

/* drawing */
let W=0,Ht=0,L=38,RR=14,top=16,bot=26,X,Y;
function size(){const w=stage.clientWidth;W=w;Ht=document.fullscreenElement===R?Math.min(innerHeight*.52,w*.46):Math.round(w*(w<560?.78:.46));stage.style.height=Ht+"px";const k=Math.min(3,devicePixelRatio||1);cv.width=W*k;cv.height=Ht*k;cx.setTransform(k,0,0,k,0,0);
L=w<560?30:40;X=x=>L+x/12*(W-L-RR);Y=y=>Ht-bot-y/5*(Ht-top-bot);const r=gc.parentNode.clientWidth;gc.width=r*k;gc.height=270*k;gx.setTransform(k,0,0,k,0,0);draw()}
const text=(c,t,x,y,al,col,w)=>{c.font=`${w||500} 13px ${F}`;c.textAlign=al||"left";c.fillStyle=col||C.mut;c.fillText(t,x,y)};
function draw(){if(!W||!S)return;const c=cx;c.clearRect(0,0,W,Ht);c.lineJoin=c.lineCap="round";
c.lineWidth=1;for(let h=0;h<=5;h++){c.strokeStyle=C.grid;c.beginPath();c.moveTo(L,Y(h));c.lineTo(W-RR,Y(h));c.stroke();text(c,h?h+" m":"0",L-7,Y(h)+4,"right")}
const path=()=>{c.beginPath();for(let i=0;i<=240;i++)c.lineTo(X(i/20),Y(T.y(i/20)))};
// ground
path();c.lineTo(X(12),Y(0));c.lineTo(X(0),Y(0));c.closePath();const gr=c.createLinearGradient(0,Y(4.5),0,Y(0));gr.addColorStop(0,C.hill0);gr.addColorStop(1,C.hill1);c.fillStyle=gr;c.fill();
// what the cart has shown us so far: energy line over the track
const seg=[];let run=null;let known=null;for(let i=0;i<=240;i++){if(trail[i]!=null)known=i}
for(let i=0;i<=240;i++){if(trail[i]!=null){if(!run)seg.push(run=[]);run.push([i/20,trail[i]])}else{let gap=0;while(gap<14&&trail[i+gap]==null)gap++;if(gap>=14)run=null}}
for(const r of seg){if(r.length<2)continue;
c.beginPath();r.forEach(([x,h])=>c.lineTo(X(x),Y(h)));for(let i=Math.round(r[r.length-1][0]*20);i>=r[0][0]*20;i--)c.lineTo(X(i/20),Y(T.y(i/20)));c.closePath();c.fillStyle="rgba(237,161,0,.2)";c.fill();
c.beginPath();r.forEach(([x,h])=>c.lineTo(X(x),Y(h)));for(let i=r.length-1;i>=0;i--)c.lineTo(X(r[i][0]),Y(E0h));c.closePath();c.fillStyle="rgba(179,49,95,.16)";c.fill();
c.beginPath();r.forEach(([x,h])=>c.lineTo(X(x),Y(h)));c.lineWidth=2;c.strokeStyle=C.path;c.stroke()}
// starting height
c.setLineDash([6,4]);c.lineWidth=1.5;c.strokeStyle=C.mut;c.beginPath();c.moveTo(X(0),Y(E0h));c.lineTo(X(12),Y(E0h));c.stroke();c.setLineDash([]);
const LAB=()=>{c.font=`500 13px ${F}`;for(const t of W<560?["Starting height"]:["Starting height: the cart can never go above this line","Starting height"]){const w=c.measureText(t).width/2+8;for(let d=0;d<=5.6;d+=.2)for(const xc of[6-d,6+d]){const a=X(xc)-w,b=X(xc)+w;if(a<L||b>W-RR)continue;let ok=true;for(let u=a;u<=b&&ok;u+=6){const y=Y(T.y((u-L)/(W-L-RR)*12));if(y>Y(E0h)-26&&y<Y(E0h)+5)ok=false}if(ok&&(time||Math.abs(X(S.x)-X(xc))>w+22)){text(c,t,X(xc),Y(E0h)-9,"center",C.ink);return}}}};
// track
path();c.lineWidth=W<560?4:5;c.strokeStyle=C.ink;c.stroke();
LAB();
// end springs
for(const e of[0,12]){const s=e?-1:1,bx=X(e),by=Y(T.y(e?B:A))-13;c.lineWidth=2;c.strokeStyle=C.mut;c.beginPath();for(let i=0;i<=6;i++)c.lineTo(bx+s*i*1.6,by+(i%2?5:-5));c.stroke()}
// energy column through the cart
const h=T.y(S.x),k=S.v*S.v/2/G,px=X(S.x),cw=W<560?12:16,bar=(a,b,col)=>{const y1=Y(b),hh=Y(a)-y1-1.5;if(hh>.5){c.fillStyle=col;c.beginPath();c.roundRect(px-cw/2,y1,cw,hh,Math.min(3,hh/2));c.fill()}};
c.fillStyle=C.paper;c.fillRect(px-cw/2-2,Y(E0h),cw+4,Y(0)-Y(E0h));bar(0,h,C.pe);bar(h,h+k,C.ke);bar(h+k,h+k+S.q/G,C.ht);
// cart
const sl=Math.atan2(Y(T.y(S.x-.02))-Y(T.y(S.x+.02)),X(S.x+.02)-X(S.x-.02)),z=(W<560?.8:1)*(.9+mass/100);c.save();c.translate(px,Y(h));c.rotate(-sl);c.scale(z,z);
c.fillStyle="#fff";c.beginPath();c.roundRect(-23,-29,46,24,9);c.fill();c.fillStyle="#17486f";c.beginPath();c.roundRect(-21,-27,42,20,7);c.fill();c.fillStyle="#cfe6f8";c.beginPath();c.roundRect(-14,-23,28,7,3.5);c.fill();
const sp=-S.x*5;for(const w of[-12,12]){c.fillStyle="#fff";c.beginPath();c.arc(w,-7,7.5,0,7);c.fill();c.fillStyle="#10212f";c.beginPath();c.arc(w,-7,6,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=1.5;c.beginPath();c.moveTo(w-3.5*Math.cos(sp),-7+3.5*Math.sin(sp));c.lineTo(w+3.5*Math.cos(sp),-7-3.5*Math.sin(sp));c.stroke()}c.restore();
// handles
knobs.forEach((b,i)=>{b.style.transform=`translate(${X(i*DX)-22}px,${Y(P[i])-22}px)`;b.setAttribute("aria-valuenow",N(P[i],1));b.setAttribute("aria-valuetext",N(P[i],1)+" metres high")});
cart.style.transform=`translate(${px-(W<560?20:28)}px,${Y(h)-46}px)`;cart.setAttribute("aria-valuenow",N(S.x,1));cart.setAttribute("aria-valuetext",N(h,1)+" metres high");
meter();graph()}
function meter(){const e=en(),t=e.pe+e.ke+e.ht;for(const k of["pe","ke","ht"]){q(`.bar .${k}`).style.flexGrow=t?e[k]/t:0;q(`.bar .${k}`).style.display=e[k]/t>.002?"":"none";q(`.v-${k}`).textContent=J(e[k])+" J"}
q(".v-t").textContent=J(t)+" J";const sp=Math.abs(S.v),h=T.y(S.x);q(".f-pe").textContent=`m g h = ${mass} × ${G} × ${N(h,2)}`;q(".f-ke").textContent=`½ m v² = ½ × ${mass} × ${N(sp,2)}²`;q(".f-ht").textContent=mu?"made by friction":S.q?"made by friction earlier":"no friction, so none";
q(".v-sp").textContent=N(sp,1)+" m/s";q(".v-h").textContent=N(h,1)+" m"}
function graph(){const c=gx,w=gc.parentNode.clientWidth,h=270,l=48,r=8,t=10,b=26,span=10,t1=Math.max(span,time),t0=t1-span,V=H.filter(p=>p.t>=t0-.05),mx=Math.max(1,mass*G*E0h),step=[10,20,50,100,200,500,1000,2000,5000].find(s=>mx/s<=4),hi=mx*1.08,gX=x=>l+(x-t0)/span*(w-l-r),gY=v=>h-b-v/hi*(h-t-b);
c.clearRect(0,0,w,h);c.lineWidth=1;for(let v=0;v<=hi;v+=step){c.strokeStyle=C.grid;c.beginPath();c.moveTo(l,gY(v));c.lineTo(w-r,gY(v));c.stroke();text(c,J(v),l-7,gY(v)+4,"right")}
for(let s=Math.ceil(t0/2)*2;s<=t1;s+=2)text(c,s+" s",Math.min(gX(s),w-r-12),h-7,"center");
c.save();c.beginPath();c.rect(l,0,w-l-r+1,h);c.clip();
if(V.length>1){const base=[p=>0,p=>p.pe,p=>p.pe+p.ke,p=>p.pe+p.ke+p.ht];["pe","ke","ht"].forEach((k,i)=>{if(k==="ht"&&!V.some(p=>p.ht>.01))return;c.beginPath();V.forEach(p=>c.lineTo(gX(p.t),gY(base[i+1](p))));for(let j=V.length-1;j>=0;j--)c.lineTo(gX(V[j].t),gY(base[i](V[j])));c.closePath();c.globalAlpha=.34;c.fillStyle=C[k];c.fill();c.globalAlpha=1;c.beginPath();V.forEach(p=>c.lineTo(gX(p.t),gY(base[i+1](p))));c.lineWidth=2;c.strokeStyle=C[k];c.stroke()})}
c.restore();const tip=q(".tip");
if(hover!=null&&V.length>1){const tt=t0+(hover-l)/(w-l-r)*span,p=V.reduce((a,p)=>Math.abs(p.t-tt)<Math.abs(a.t-tt)?p:a);c.strokeStyle=C.mut;c.lineWidth=1;c.beginPath();c.moveTo(gX(p.t),t);c.lineTo(gX(p.t),h-b);c.stroke();tip.hidden=false;tip.textContent=`${N(p.t,1)} s: potential ${J(p.pe)} J, kinetic ${J(p.ke)} J, heat ${J(p.ht)} J`}else tip.hidden=true}

/* missions */
const MS=[["Get over the hill","The cart starts lower than the hill in the middle. Press Play, watch it fail, then drag the cart higher until it crosses.",()=>{shape("hill");start=2.5;restart()}],
["Heavy or light?","If the cart is twice as heavy, what happens to its top speed on the same track?",()=>{shape("valley");set("mass",10);restart()}],
["Half and half","Press Pause at a moment when kinetic and potential energy are equal. Slow motion helps. How high is the cart then?",()=>{shape("valley")}],
["Where did it go?","Friction is on now. Press Play and wait until the cart stops. Where did its energy go?",()=>{shape("valley");set("mu",.15)}]];
const done=new Set();
function pick(i){mission=i;won=false;const m=MS[i];setPlay(false);set("mu",0);world(9.8);if(i!==1)set("mass",10);m[2]();setPlay(false);all(".ms button[data-m]").forEach((b,j)=>b.setAttribute("aria-pressed",j===i));q(".mt").textContent=m[1];q(".mt").classList.remove("ok");q(".ans").hidden=i!==1;all(".ans button").forEach(b=>b.disabled=false)}
function win(t){if(won)return;won=true;done.add(mission);const b=all(".ms button[data-m]")[mission];b.classList.add("done");b.setAttribute("aria-label",MS[mission][0]+", solved");const e=q(".mt");e.textContent=t;e.classList.add("ok")}
function check(ev){if(mission<0||won)return;const e=en();
if(mission===0&&ev==="tick"&&start<6&&P[3]>=2&&S.x>6.3)win(`Yes. It started at ${N(E0h,1)} m and the hill is ${N(P[3],1)} m. It crosses only if it starts higher than the top.`);
if(mission===2&&ev==="pause"&&time>0&&e.ht<1){const r=Math.abs(e.ke-e.pe)/(e.ke+e.pe);if(r<.08)win(`Yes. The cart is at ${N(T.y(S.x),1)} m, about half of its starting height of ${N(E0h,1)} m.`);else say(`Not yet: kinetic ${J(e.ke)} J, potential ${J(e.pe)} J. Press Play and try again.`)}
if(mission===3&&S.rest&&e.ht>1)win(`The cart stopped, but nothing was lost. ${J(e.ht)} J became heat in the track and wheels.`)}
all(".ans button").forEach(b=>b.onclick=()=>{all(".ans button").forEach(x=>x.disabled=true);set("mass",20);restart();setPlay(true);const v=N(Math.sqrt(2*G*(E0h-Math.min(...P))),1);win(`${b.dataset.a==="same"?"Right, it stays the same":"Watch: it stays the same"}, ${v} m/s at the bottom. A cart twice as heavy has twice the energy, but it also has twice the mass to move.`)});

/* controls */
function set(k,v){q(`#e-${k}`).value=v;if(k==="mass"){mass=+v;q(".o-mass").textContent=v+" kg"}else{mu=+v;q(".o-mu").textContent=+v?N(+v,2):"none"}}
function world(v){G=v;all("[data-g]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.g===v))}
q("#e-mass").oninput=e=>{set("mass",e.target.value);restart()};q("#e-mu").oninput=e=>{set("mu",e.target.value);if(S.rest)S.rest=false;draw()};
all("[data-g]").forEach(b=>b.onclick=()=>{world(+b.dataset.g);restart()});all("[data-shape]").forEach(b=>b.onclick=()=>{shape(b.dataset.shape)});all(".ms button[data-m]").forEach((b,i)=>b.onclick=()=>pick(i));
q(".play").onclick=()=>{if(!play&&S.rest)restart();setPlay(!play)};q(".again").onclick=()=>restart();q(".slow").onclick=e=>{slow=!slow;e.currentTarget.setAttribute("aria-pressed",slow)};
const fb=q(".full");if(!R.requestFullscreen)fb.hidden=true;fb.onclick=()=>document.fullscreenElement?document.exitFullscreen():R.requestFullscreen();document.addEventListener("fullscreenchange",()=>{fb.textContent=document.fullscreenElement?"Leave full screen":"Full screen";size()});
gc.addEventListener("pointermove",e=>{hover=e.offsetX;graph()});gc.addEventListener("pointerleave",()=>{hover=null;graph()});
/* dragging */
const mk=(cl,label,min,max,o)=>{const b=document.createElement("div");b.className=cl;b.tabIndex=0;b.setAttribute("role","slider");b.setAttribute("aria-label",label);b.setAttribute("aria-valuemin",min);b.setAttribute("aria-valuemax",max);b.setAttribute("aria-orientation",o);stage.append(b);return b};
const knobs=[0,1,2,3,4,5,6].map(i=>mk("knob","Track height at "+i*DX+" metres",0,4.5,"vertical")),cart=mk("cart","Cart starting position",0,12,"horizontal");
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),bend=(i,y)=>{P[i]=cl(Math.round(y*20)/20,0,4.5);T=track(P);all("[data-shape]").forEach(b=>b.setAttribute("aria-pressed",false));restart()},put=x=>{start=cl(x,A,B);restart()};
const drag=(b,move)=>{let was=false,off=[0,0];b.onpointerdown=e=>{e.preventDefault();b.focus({preventScroll:true});b.setPointerCapture(e.pointerId);was=play;play=false;const r=stage.getBoundingClientRect(),i=knobs.indexOf(b);off=i<0?[e.clientX-r.left-X(S.x),0]:[0,e.clientY-r.top-Y(P[i])]};
b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return;const r=stage.getBoundingClientRect();move(e.clientX-r.left-off[0],e.clientY-r.top-off[1])};b.onpointerup=b.onpointercancel=()=>{if(was){was=false;setPlay(true)}}};
knobs.forEach((b,i)=>{drag(b,(x,y)=>bend(i,(Ht-bot-y)/(Ht-top-bot)*5));b.onkeydown=e=>{const d={ArrowUp:.1,ArrowRight:.1,ArrowDown:-.1,ArrowLeft:-.1}[e.key];if(d){e.preventDefault();bend(i,P[i]+d)}}});
drag(cart,x=>put((x-L)/(W-L-RR)*12));cart.onkeydown=e=>{const d={ArrowRight:.1,ArrowUp:.1,ArrowLeft:-.1,ArrowDown:-.1}[e.key];if(d){e.preventDefault();put(start+d)}};
/* time */
const HS=1/1000;function advance(dt){acc+=Math.min(dt,.25)*(slow?.25:1);const was=S.rest;let n=0;while(acc>=HS&&!S.rest){step(S,HS,T,G,mu);acc-=HS;time+=HS;if(++n%5===0)trail[Math.round(S.x*20)]=T.y(S.x)+S.v*S.v/2/G}
if(S.rest)acc=0;if(!S.rest&&time-H[H.length-1].t>=1/60)log();if(S.rest&&!was)note();check("tick")}
function loop(n){if(play){advance((n-last)/1000);draw()}last=n;requestAnimationFrame(loop)}
g.energySim={state:()=>({x:S.x,v:S.v,time,rest:S.rest,E0:mass*G*E0h,...en()}),run(s){for(let t=0;t<s;t+=.016)advance(.016);draw()}};
shape("valley");set("mass",10);set("mu",0);world(9.8);pick(0);setPlay(false);new ResizeObserver(size).observe(stage);size();requestAnimationFrame(n=>{last=n;loop(n)});
})(typeof window==="undefined"?globalThis:window);
