// Photoelectric effect. Photon energy hc/lambda, Kmax = E - W, stopping voltage Kmax/e.
// Electron energies are spread evenly from 0 to Kmax, directions follow the cosine law,
// and the collector is a disc of radius RC (plate distance = 1), so the current curve is computed, not drawn by hand.
(function(g){
const HC=1239.84198,RC=.7;
const energy=nm=>HC/nm,kmax=(nm,W)=>Math.max(0,energy(nm)-W);
const reach=(vx,vy,V)=>{const e=vx*vx+V;if(e<=0)return false;return vy*2/(vx+Math.sqrt(e))<=RC};
function fraction(K,V){if(K<=0)return 0;const s=V<0?-V/K:0;if(s>=1)return 0;let sum=0;const n=160;for(let i=0;i<n;i++){const u=s+(1-s)*(i+.5)/n,v=Math.sqrt(u*K);let a=0,b=1;for(let j=0;j<26;j++){const c=(a+b)/2;reach(v*c,v*Math.sqrt(1-c*c),V)?b=c:a=c}sum+=1-b*b}return sum/n*(1-s)}
const IMAX=10,current=(nm,W,br,V)=>IMAX*br*fraction(kmax(nm,W),V);
g.PhotoCore={HC,energy,kmax,fraction,current,reach,RC};
if(typeof document==="undefined")return;
const R=document.getElementById("photo");if(!R)return;const L=g.Lab,{C,N,text,tag}=L,q=s=>R.querySelector(s),all=s=>[...R.querySelectorAll(s)];
const cv=q(".stage canvas"),gc=q(".graph canvas"),stage=q(".stage");
const METALS=[["Caesium",2.1],["Sodium",2.36],["Zinc",4.3],["Platinum",5.65]];
let nm=400,W=2.36,br=.5,V=0,tab="iv",keep=null,marks=[],run=!L.calm,ph=[],el=[],spawn=0,cache={};
const metal=()=>{const m=METALS.find(m=>Math.abs(m[1]-W)<.005);return m?m[0]:"Your metal"};
function rgb(n,a=1){let r=0,g=0,b=0;const w=L.clamp(n,381,745);if(w<440){r=(440-w)/60;b=1}else if(w<490){g=(w-440)/50;b=1}else if(w<510){g=1;b=(510-w)/20}else if(w<580){r=(w-510)/70;g=1}else if(w<645){r=1;g=(645-w)/65}else r=1;const f=w<420?.45+.55*(w-380)/40:w>700?.45+.55*(750-w)/50:1,dk=document.documentElement.dataset.theme==="dark",k=v=>Math.round((dk?95:0)+(dk?160:215)*Math.pow(v*f,.8));if(n<381)return dk?`rgba(178,140,255,${a})`:`rgba(112,60,190,${a})`;return`rgba(${k(r)},${k(g)},${k(b)},${a})`}
const cname=n=>n<380?"ultraviolet":n<450?"violet":n<495?"blue":n<570?"green":n<590?"yellow":n<620?"orange":"red";
const fr=v=>{const k=nm+"|"+W+"|"+v.toFixed(3);return cache[k]??=fraction(kmax(nm,W),v)},I=()=>IMAX*br*fr(V);
let w=0,h=0,c,D,hh,xp,xc,cy;
function size(){const cw=stage.clientWidth;h=Math.round(cw<560?cw*1.02:cw*.52);stage.style.height=h+"px";[c,w,h]=L.fit(cv,h);D=w*(w<560?.46:.26);hh=RC*D;xp=w/2-D/2;xc=xp+D;cy=(h-58)/2+4;draw();graph()}
function draw(){if(!w)return;c.clearRect(0,0,w,h);const sm=w<560,lx=xp+D*.62,ly=8,col=rgb(nm),bot=h-30;
// wires and meters
c.strokeStyle=C.wire;c.lineWidth=2;c.beginPath();c.moveTo(xp-6,cy);const xl=sm?16:w*.13,xr=w-xl;c.lineTo(xl,cy);c.lineTo(xl,bot);c.lineTo(xr,bot);c.lineTo(xr,cy);c.lineTo(xc+4,cy);c.stroke();
// glass tube
c.beginPath();c.roundRect(xp-D*.2,cy-hh-14,D*1.4,2*hh+28,46);c.fillStyle=C.tube;c.fill();c.strokeStyle=`rgba(${C.soft},.5)`;c.lineWidth=2;c.stroke();
// light beam
if(br>0){c.beginPath();c.moveTo(lx-13,ly+16);c.lineTo(lx+13,ly+16);c.lineTo(xp+5,cy+hh*.3);c.lineTo(xp+5,cy-hh*.3);c.closePath();c.fillStyle=rgb(nm,.07+.25*br);c.fill()}
c.fillStyle=C.body;c.beginPath();c.roundRect(lx-20,ly-10,40,24,7);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(lx-14,ly+11,28,6,3);c.fill();
// plates
c.fillStyle="#8b9aa8";c.beginPath();c.roundRect(xp-8,cy-hh,12,2*hh,4);c.fill();c.fillStyle="#5d6f7f";c.beginPath();c.roundRect(xc,cy-hh,8,2*hh,4);c.fill();
if(Math.abs(V)>.01){for(let i=-2;i<=2;i++){const y=cy+i*hh*.38;tag(c,V>0?"−":"+",xp-16,y+5,"center",C.ink,600,16);tag(c,V>0?"+":"−",xc+17,y+5,"center",C.ink,600,16)}}
for(const p of ph)L.photon(c,p.x,p.y,p.a,L.clamp(nm/28,6,26),col,44,6,2.6);
for(const e of el){L.ball(c,xp+4+e.x*(D-4),cy+e.y*D,sm?5.5:7,C.red,"−")}
if(!sm){tag(c,metal()+" plate",xp-D*.2-12,cy-18,"right",C.ink);tag(c,"Collector",xc+D*.2+12,cy-18,"left",C.ink)}
tag(c,(sm?"":"Lamp: ")+`${nm} nm (${cname(nm)})`,sm?lx+30:xc+D*.2+12,ly+(sm?12:22),"left",C.ink,600,sm?12:14);
// battery and ammeter
const bx=sm?w*.34:w*.4,ax=sm?w*.72:w*.66;c.fillStyle=C.paper;c.strokeStyle=C.wire;c.lineWidth=2;for(const[x,t,ww]of[[bx,(V>0?"+":"")+N(V,2)+" V",86],[ax,N(I(),3)+" µA",104]]){c.fillStyle=C.paper;c.strokeStyle=C.wire;c.lineWidth=2;c.beginPath();c.roundRect(x-ww/2,bot-17,ww,34,17);c.fill();c.stroke();text(c,t,x,bot+5,"center",C.ink,650,15)}
tag(c,"Battery",bx,bot-24,"center",C.mut,500,13);tag(c,"Current",ax,bot-24,"center",C.mut,500,13);
read()}
const hidden=()=>M&&M.secret();
function read(){const E=energy(nm),K=kmax(nm,W),free=E>W,sec=hidden();q(".bar .b-w").style.flexGrow=sec?1:Math.min(E,W);q(".bar .b-k").style.flexGrow=K;q(".bar .b-k").style.display=!sec&&free?"":"none";q(".bar .b-w").style.opacity=sec||free?1:.35;
q(".v-e").textContent=sec?"?":N(E,2)+" eV";q(".f-e").textContent=sec?"hc / λ":`hc / λ = 1240 / ${nm}`;q(".v-w").textContent=N(W,2)+" eV";q(".f-w").textContent=`${metal()}, needs λ below ${Math.floor(HC/W)} nm`;
q(".v-k").textContent=sec?"?":free?N(K,2)+" eV":"none";q(".f-k").textContent=sec?"hc / λ − W":free?`${N(E,2)} − ${N(W,2)}`:"photon too weak, no electrons";
q(".v-s").textContent=sec?"?":free?N(K,2)+" V":"none";q(".f-s").textContent="stops the fastest electron";
const s=q(".status"),t=sec?"Decide first. The values are hidden until you answer.":!br?"The lamp is off.":!free?"One photon does not have enough energy to free an electron, however bright the light is.":fr(V)*br*IMAX<.0005?"No current: the battery turns back even the fastest electrons.":V<0?"The battery pushes electrons back. Only the fastest reach the collector.":"Each electron takes the energy of one photon.";if(s.textContent!==t)s.textContent=t}
function graph(){if(!w)return;const[x,gw,gh]=L.fit(gc,300);all("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===tab));const hs=hidden();q(".keep").hidden=hs||tab!=="iv";q(".mark").hidden=hs||tab!=="vf";q(".wipe").hidden=hs||!(tab==="vf"&&marks.length||tab==="iv"&&keep);const tip=q(".tip");
if(hidden()){text(x,"The graph appears after you answer.",gw/2,140,"center",C.mut,500,15);tip.textContent="";return}
if(tab==="iv"){const[X,Y]=L.axes(x,gw,300,{x0:-6,x1:6,xs:2,y0:0,y1:10,ys:2,yl:"Current (µA)",xl:"Voltage of the collector (V)"}),pts=(n,W1,b)=>{const a=[];for(let v=-6;v<=6.001;v+=.12){a.push([X(v),Y(current(n,W1,b,v))])}return a};
if(keep){L.line(x,keep.p.map(p=>[X(p[0]),Y(p[1])]),C.mut,2,[6,4])}const k=nm+"|"+W+"|"+br;if(cache.k!==k){cache.k=k;cache.p=[];for(let v=-6;v<=6.001;v+=.12)cache.p.push([v,current(nm,W,br,v)])}L.line(x,cache.p.map(p=>[X(p[0]),Y(p[1])]),C.red);L.dot(x,X(L.clamp(V,-6,6)),Y(I()),C.red);
tip.textContent=keep?`Dashed: ${keep.t}. Solid: the setting now.`:"Keep this curve, then change the brightness or the colour and compare."}
if(tab==="ib"){const[X,Y]=L.axes(x,gw,300,{x0:0,x1:100,xs:20,y0:0,y1:10,ys:2,yl:"Current (µA)",xl:"Brightness (%)"}),f=fr(V)*IMAX;L.line(x,[[X(0),Y(0)],[X(100),Y(f)]],C.red);L.dot(x,X(br*100),Y(I()),C.red);tip.textContent=f?"Twice the photons free twice the electrons, so this is a straight line through zero.":"No electrons at any brightness with these settings."}
if(tab==="vf"){const[X,Y]=L.axes(x,gw,300,{x0:0,x1:2000,xs:400,y0:-6,y1:6,ys:2,yl:"Stopping voltage (V)",xl:"Frequency (10¹² Hz)"}),mine=marks.filter(m=>m.W===W);for(const m of marks)L.dot(x,X(m.f),Y(m.v),m.W===W?C.red:"#8b9aa8",5);
const ft=fitLine(mine);if(ft){L.line(x,[0,2000].map(f=>[X(f),Y(ft.a+ft.b*f)]).map((p,i)=>[p[0],p[1]]),C.red,2,[6,4]);mine.forEach(m=>L.dot(x,X(m.f),Y(m.v),C.red,5));tip.textContent=`Slope × e gives h = ${N(ft.b*1.602177e-19/1e12*1e34,2)} × 10⁻³⁴ J s. The line cuts the voltage axis at ${N(ft.a,2)} V, which is −W/e.`}
else tip.textContent=mine.length?"Now change the wavelength and find the new stopping voltage. Two different colours give a line, three give a better one.":"Make the battery more negative until the current just reaches zero, then record the reading."}}
function fitLine(p){if(new Set(p.map(m=>m.f)).size<2)return null;const n=p.length,sx=p.reduce((a,m)=>a+m.f,0)/n,sy=p.reduce((a,m)=>a+m.v,0)/n,b=p.reduce((a,m)=>a+(m.f-sx)*(m.v-sy),0)/p.reduce((a,m)=>a+(m.f-sx)**2,0);return{a:sy-b*sx,b}}
function record(){const K=kmax(nm,W),z=I()<.0005,tip=q(".tip");if(!K||!br){tip.textContent="No electrons come out now, so there is nothing to stop. Use a shorter wavelength or more light.";return}if(!z){tip.textContent="Some current still flows. Make the battery more negative.";return}if(IMAX*br*fraction(K,V+.12)<.0005){tip.textContent="The current was already zero before this. Come back slowly until it just starts, then stop it again.";return}
const f=299792.458/nm;marks=marks.filter(m=>!(m.W===W&&m.f===f));marks.push({W,f,v:-V});graph();M.check()}
const tick=L.loop(dt=>{if(!run)return false;const S=.75,E=energy(nm);spawn+=dt*br*13;while(spawn>1){spawn--;const lx=xp+D*.62,ty=cy+(Math.random()-.5)*hh*.5,a=Math.atan2(ty-24,xp-lx);ph.push({x:lx,y:24,a,ty})}
const vp=D*1.5;ph=ph.filter(p=>{p.x+=Math.cos(p.a)*vp*dt;p.y+=Math.sin(p.a)*vp*dt;if(p.x>xp+4)return true;if(E>W&&Math.random()<.6){const u=Math.random(),cs=Math.sqrt(Math.random()),v=Math.sqrt(u*(E-W));el.push({x:0,y:(p.y-cy)/D,vx:v*cs,vy:v*Math.sqrt(1-cs*cs)*(Math.random()<.5?-1:1)})}return false});
el=el.filter(e=>{e.vx+=V/2*dt*S;e.x+=e.vx*dt*S;e.y+=e.vy*dt*S;return e.x>=0&&e.x<1&&Math.abs(e.y)<RC+.08});if(el.length>140)el.splice(0,el.length-140);draw();return true});
function sync(){q("#p-nm").value=nm;q("#p-w").value=W;q("#p-br").value=br*100;q("#p-v").value=V;q(".o-nm").textContent=nm+" nm, "+cname(nm);q(".o-w").textContent=N(W,2)+" eV";q(".o-br").textContent=Math.round(br*100)+"%";q(".o-v").textContent=N(V,2)+" V";all("[data-w]").forEach(b=>b.setAttribute("aria-pressed",Math.abs(b.dataset.w-W)<.005));q(".play").textContent=run?"Pause":"Play";draw();graph();if(M)M.check()}
let M=null;const set=o=>{if("nm"in o||"W"in o){cache={};if(o.W!==undefined&&o.W!==W||o.nm!==undefined)el=[]}({nm=nm,W=W,br=br,V=V}=o);sync()};
[["nm",v=>({nm:+v})],["w",v=>({W:+v})],["br",v=>({br:v/100})],["v",v=>({V:+v})]].forEach(([i,f])=>q("#p-"+i).addEventListener("input",e=>set(f(e.target.value))));
all("[data-w]").forEach(b=>b.onclick=()=>set({W:+b.dataset.w}));all("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;graph()});
q(".play").onclick=()=>{run=!run;sync();tick()};q(".mark").onclick=record;q(".keep").onclick=()=>{keep={p:cache.p,t:`${nm} nm at ${Math.round(br*100)}%`};graph()};q(".wipe").onclick=()=>{if(tab==="vf")marks=marks.filter(m=>m.W!==W);else keep=null;graph()};
let peak=0;const go=()=>{run=true;tick()};
M=L.missions(R,[
{start(){tab="ib";set({nm:650,W:2.36,br:.2,V:3});go()},ask:"Red light shines on sodium and no electrons come out. If you make the red light five times brighter, will electrons come out?",answers:[["Yes, enough light will do it",0],["No, never",1]],then:"Test it: move the brightness to 100%.",check:()=>nm>560&&br>=.99,win:"Nothing comes out. Brighter light means more photons, but each red photon still carries only 1.9 eV and sodium asks for 2.36 eV. The wave theory of light could not explain this."},
{start(){tab="iv";set({nm:400,W:2.36,br:.4,V:0});keep=null;peak=0;graph();go()},ask:"You want faster electrons from sodium, not more of them. What should you change?",answers:[["Make the light brighter",0],["Use a shorter wavelength",1],["Use a stronger battery",0]],then:"Test it: raise the maximum kinetic energy above 1.5 eV.",check:()=>W>2.3&&W<2.4&&kmax(nm,W)>1.5,win:"Only a shorter wavelength does it, because each electron gets the energy of one photon. Brightness changes how many electrons come out. The battery changes the speed only after they have left the plate."},
{start(){tab="iv";set({nm:360,W:2,br:.6,V:1});go()},ask:"Exam problem: light of wavelength 360 nm falls on a metal with work function 2.0 eV. What stopping voltage is needed? Use hc = 1240 eV nm.",num:{label:"Stopping voltage",unit:"V",ans:1.444,tol:.03,hint:"First find the photon energy, 1240 / 360. Then subtract the work function.",how:"Photon energy = 1240 / 360 = 3.44 eV. Subtract 2.0 eV to get 1.44 eV, so the stopping voltage is 1.44 V. Watch the slowed electrons turn back."},test(){set({V:-1.44})}},
{start(){tab="vf";marks=marks.filter(m=>m.W!==2.36);set({nm:450,W:2.36,br:.8,V:0});go()},ask:"Measure Planck's constant yourself. For three different wavelengths, find the voltage that just stops the current and record it.",check:()=>{const p=marks.filter(m=>m.W===W);return new Set(p.map(m=>m.f)).size>2},get win(){const f=fitLine(marks.filter(m=>m.W===W));return`Your value is h = ${N(f.b*1.602177e-19/1e12*1e34,2)} × 10⁻³⁴ J s. The accepted value is 6.63 × 10⁻³⁴ J s. Millikan did this experiment for years to test Einstein's equation.`}}],sync);
L.fullscreen(R,()=>setTimeout(size,60));addEventListener("themechange",()=>size());new ResizeObserver(()=>{if(stage.clientWidth!==w)size()}).observe(stage);sync();size();tick();
g.photoSim={get state(){return{nm,W,br,V,I:I(),marks,el:el.length}},set,record,M};
})(globalThis);
