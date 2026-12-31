// Shared helpers for the physics lessons: drawing, missions (predict, play, explain) and graphs.
(function(g){
const LIGHT={blue:"#2a78d6",yel:"#eda100",red:"#b3315f",pe:"#2a78d6",ke:"#eda100",ht:"#b3315f",ink:"#10212f",mut:"#435565",grid:"rgba(16,33,47,.1)",axis:"rgba(16,33,47,.4)",halo:"rgba(246,250,254,.92)",paper:"#fff",body:"#10212f",wire:"#6b7f90",soft:"67,85,101",drop:"rgba(16,33,47,.65)",tube:"rgba(255,255,255,.62)",table:"#b9c7d3",glass:"#a9d3e6",edge:"#2f6d90",path:"#c98800",hill0:"rgba(120,160,195,.5)",hill1:"rgba(120,160,195,.2)"},DARK={blue:"#62a2f2",yel:"#f2b62f",red:"#f07da0",pe:"#62a2f2",ke:"#f2b62f",ht:"#e8668d",ink:"#e9eef7",mut:"#a9b6c9",grid:"rgba(190,212,255,.13)",axis:"rgba(190,212,255,.45)",halo:"rgba(22,34,56,.9)",paper:"#0f192a",body:"#5b7194",wire:"#8a9db5",soft:"170,190,220",drop:"rgba(200,218,255,.7)",tube:"rgba(190,215,255,.1)",table:"#2f405a",glass:"#2c5f7c",edge:"#8fd0ee",path:"#f2b62f",hill0:"rgba(110,150,205,.5)",hill1:"rgba(110,150,205,.18)"},C={},pal=()=>Object.assign(C,document.documentElement.dataset.theme==="dark"?DARK:LIGHT);pal();addEventListener("themechange",pal);
const F='-apple-system,BlinkMacSystemFont,Inter,"Segoe UI",sans-serif';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=(p,a,b)=>{const t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t)};
const text=(c,t,x,y,al,col,w,s)=>{c.font=`${w||500} ${s||13}px ${F}`;c.textAlign=al||"left";c.fillStyle=col||C.mut;c.fillText(t,x,y)};
const tag=(c,t,x,y,al,col,w,s)=>{c.font=`${w||600} ${s||14}px ${F}`;c.textAlign=al||"left";c.lineWidth=5;c.lineJoin="round";c.strokeStyle=C.halo;c.strokeText(t,x,y);c.fillStyle=col||C.ink;c.fillText(t,x,y)};
function arrow(c,x1,y1,x2,y2,col,w=5){const L=Math.hypot(x2-x1,y2-y1);if(L<1)return;const a=Math.atan2(y2-y1,x2-x1),h=Math.min(L,w*2.9);c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.lineCap="butt";c.beginPath();c.moveTo(x1,y1);c.lineTo(x2-Math.cos(a)*h*.8,y2-Math.sin(a)*h*.8);c.stroke();c.beginPath();c.moveTo(x2,y2);for(const s of[1,-1])c.lineTo(x2-h*Math.cos(a+s*.42),y2-h*Math.sin(a+s*.42));c.closePath();c.fill()}
// a wave packet whose front is at x,y and which travels along angle a (canvas angle)
function photon(c,x,y,a,lam,col,len=76,amp=9,w=3){c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin="round";c.beginPath();for(let s=0;s<=len;s+=1.5)c.lineTo(-s,Math.sin(s/lam*2*Math.PI)*amp*Math.sin(Math.PI*s/len));c.stroke();c.restore()}
function ball(c,x,y,r,col,t){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();if(t){c.font=`700 ${Math.round(r*1.5)}px ${F}`;c.textAlign="center";c.textBaseline="middle";c.fillStyle="#fff";c.fillText(t,x,y);c.textBaseline="alphabetic"}}
function fit(cv,h){const w=cv.parentNode.clientWidth,k=Math.min(3,devicePixelRatio||1),c=cv.getContext("2d");cv.width=w*k;cv.height=h*k;c.setTransform(k,0,0,k,0,0);return[c,w,h]}
// axes for one graph; returns the two scales
function axes(c,w,h,o){const l=o.l||50,r=14,t=26,b=44,X=x=>l+(x-o.x0)/(o.x1-o.x0)*(w-l-r),Y=y=>h-b-(y-o.y0)/(o.y1-o.y0)*(h-t-b);c.clearRect(0,0,w,h);c.lineWidth=1;
for(let i=0,v=o.y0;v<=o.y1+1e-9;v=o.y0+o.ys*++i){c.strokeStyle=Math.abs(v)<1e-9?C.axis:C.grid;c.beginPath();c.moveTo(l,Y(v));c.lineTo(w-r,Y(v));c.stroke();text(c,o.yf?o.yf(v):String(+v.toFixed(2)),l-7,Y(v)+4,"right")}
for(let i=0,v=o.x0;v<=o.x1+1e-9;v=o.x0+o.xs*++i)text(c,o.xf?o.xf(v):String(+v.toFixed(2)),X(v),h-b+18,"center");
if(o.x0<0){c.strokeStyle=C.axis;c.beginPath();c.moveTo(X(0),t);c.lineTo(X(0),h-b);c.stroke()}
text(c,o.yl,2,14,"left",C.ink,600);text(c,o.xl,w-r,h-6,"right",C.ink,600);return[X,Y]}
const line=(c,pts,col,w=2.5,dash)=>{c.beginPath();pts.forEach(p=>c.lineTo(p[0],p[1]));c.setLineDash(dash||[]);c.strokeStyle=col;c.lineWidth=w;c.lineJoin="round";c.stroke();c.setLineDash([])};
const dot=(c,x,y,col,r=6)=>{c.fillStyle=C.paper;c.beginPath();c.arc(x,y,r+2,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
// missions: {name,start,ask,answers:[[text,right]],then,check,win,num:{ans,tol,unit,how}}
function missions(R,list,redraw,hold){const box=R.querySelector(".ms"),mt=box.querySelector(".mt"),ans=box.querySelector(".ans"),B=[...box.querySelectorAll("[data-m]")];let cur=-1,stage="",said=null;const done=new Set();
const put=(t,ok)=>{mt.textContent=t;mt.classList.toggle("ok",!!ok)},hide=()=>{ans.hidden=true;ans.replaceChildren()};
const api={secret:()=>stage==="num"||stage==="ask"||stage==="play"&&said!==null&&!!hold&&hold(),reset(){cur=-1;stage="";B.forEach(b=>b.setAttribute("aria-pressed",false))},check(){const m=list[cur];if(!m||stage!=="play"||!m.check())return;stage="won";finish(m,(said===null?"":said?"You predicted it. ":"Not what you predicted, and that is how physics is learned. ")+m.win)}};
function finish(m,t){done.add(cur);B[cur].classList.add("done");put(t,true)}
function pick(i){cur=i;said=null;const m=list[i];B.forEach((b,j)=>b.setAttribute("aria-pressed",i===j));hide();stage=m.answers?"ask":m.num?"num":"play";m.start();put(m.ask);
if(m.answers){for(const[t,ok]of m.answers){const b=document.createElement("button");b.type="button";b.textContent=t;b.onclick=()=>{said=!!ok;hide();stage="play";put(`You said: ${t.toLowerCase()}. ${m.then}`);if(m.test)m.test();redraw();api.check()};ans.append(b)}ans.hidden=false}
if(m.num){const f=document.createElement("form"),l=document.createElement("label"),n=document.createElement("input"),b=document.createElement("button"),s=document.createElement("button");l.textContent=m.num.label+" ";n.type="text";n.inputMode="decimal";n.autocomplete="off";l.append(n," "+m.num.unit);b.textContent="Check";s.type="button";s.textContent="Show me how";f.append(l,b,s);
const end=t=>{stage="won";hide();finish(m,t);if(m.test)m.test();redraw()};
f.onsubmit=e=>{e.preventDefault();const v=parseFloat(n.value.replace(",","."));if(isNaN(v))put("Type a number first. "+m.ask);else if(Math.abs(v-m.num.ans)<=m.num.tol)end("Correct. "+m.num.how);else put("Not yet. "+m.num.hint)};s.onclick=()=>end(m.num.how);ans.append(f);ans.hidden=false}}
B.forEach((b,i)=>b.onclick=()=>pick(i));api.pick=pick;return api}
function fullscreen(R,cb){const b=R.querySelector(".full");if(!b)return;if(!R.requestFullscreen){b.hidden=true;return}b.onclick=()=>document.fullscreenElement?document.exitFullscreen():R.requestFullscreen();document.addEventListener("fullscreenchange",()=>{b.textContent=document.fullscreenElement===R?"Leave full screen":"Full screen";cb()})}
// animation loop that stops when nothing needs to move
function loop(fn){let on=false,last=0;const f=t=>{const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;if(fn(dt))requestAnimationFrame(f);else on=false};return()=>{if(!on){on=true;last=performance.now();requestAnimationFrame(f)}}}
g.Lab={C,F,clamp,ease,text,tag,arrow,photon,ball,fit,axes,line,dot,missions,fullscreen,loop,N:(v,d)=>v.toFixed(d).replace(/^-(0(\.0+)?)$/,"$1").replace("-","−"),calm:typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion:reduce)").matches};
})(globalThis);
