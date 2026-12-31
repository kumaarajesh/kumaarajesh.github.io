// Compton effect: photon on a free electron at rest. Exact relativistic formulas.
(function(g){
const MC2=510.99895,LC=2.426310,HC=1239.84198; // keV, pm, keV pm
function scatter(lam,deg){const f=deg*Math.PI/180,l2=lam+LC*(1-Math.cos(f)),E=HC/lam,E2=HC/l2,K=E-E2,px=E-E2*Math.cos(f),py=E2*Math.sin(f),pc=Math.hypot(px,py);
return{lam,deg,l2,d:l2-lam,E,E2,K,pc,th:pc>1e-12&&deg>0?Math.atan2(py,px)*180/Math.PI:90,beta:pc/(K+MC2)}}
g.ComptonCore={scatter,MC2,LC,HC};
if(typeof document==="undefined")return;
const L=g.Lab,{C,N,text,tag,arrow,photon,ball,ease,clamp}=L,rad=Math.PI/180;
const arc=(c,x,y,r,a,b,t,col)=>{c.strokeStyle=col||C.mut;c.lineWidth=1.6;c.beginPath();c.arc(x,y,r,Math.min(a,b),Math.max(a,b));c.stroke();const m=(a+b)/2;tag(c,t,x+Math.cos(m)*(r+17),y+Math.sin(m)*(r+17)+5,"center",C.ink,600,15)};
const guide=(c,x1,y1,x2,y2)=>{c.setLineDash([5,5]);c.strokeStyle=`rgba(${C.soft},.55)`;c.lineWidth=1.5;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([])};

/* the explained animation: every frame depends only on the scene and its progress p, so it can also be saved as a video */
(function(){const R=document.getElementById("film");if(!R)return;const q=s=>R.querySelector(s),cv=q("canvas"),st=q(".stage");let c,w=0,h=0,sm;
const S=scatter(LC,60),F=S.deg*rad,TH=S.th*rad;
const geo=()=>({x:w*.42,y:h*.52,r:Math.min(w*.42,h*.46)});
function after(p,labels){const{x,y,r}=geo();photon(c,x+Math.cos(F)*r*p*.8+Math.cos(F)*20,y-Math.sin(F)*(r*p*.8+20),-F,20*S.l2/S.lam,C.yel,Math.min(90,20+r*p*.8),11,3.5);const e=r*p*.8;guide(c,x,y,x+Math.cos(F)*r,y-Math.sin(F)*r);guide(c,x,y,x+Math.cos(TH)*r,y+Math.sin(TH)*r);ball(c,x+Math.cos(TH)*e,y+Math.sin(TH)*e,sm?13:17,C.red,"−");if(labels){guide(c,x,y,x+r*1.15,y);arc(c,x,y,46,-F,0,"φ");arc(c,x,y,60,0,TH,"θ")}}
function tri(k){const u=sm?w*.5:Math.min(w*.46,h*.86),x=w*.5-u*.5,y=h*.64,p1=S.E2/S.E;return{u,x,y,ax:x+u*p1*Math.cos(F),ay:y-u*p1*Math.sin(F),bx:x+u,by:y}}
const D=[
[p=>{const{x,y}=geo(),t=ease(p,.05,.95);photon(c,-20+t*(x-30),y,0,20,C.blue,90,11,3.5);ball(c,x,y,sm?13:17,C.red,"−");tag(c,"electron at rest",x,y+42,"center");if(p>.25)tag(c,"photon, momentum h/λ",clamp(-20+t*(x-30)-45,90,w),y-30,"center",C.ink,600,15)}],
[p=>{const{x,y}=geo(),t=clamp(p/.2,0,1);if(t<1){photon(c,x-30+t*20,y,0,20,C.blue,90*(1-t*.6),11,3.5);ball(c,x,y,sm?13:17,C.red,"−")}else after(ease(p,.2,.85),p>.6)}],
[p=>{const a=ease(p,.05,.35),b=ease(p,.35,.7),x0=w*.12,n=w*.76,y1=h*.3,y2=h*.66,wave=(y,l,col,k)=>{c.strokeStyle=col;c.lineWidth=4;c.lineCap="round";c.beginPath();for(let s=0;s<=n*k;s+=2)c.lineTo(x0+s,y+Math.sin(s/l*2*Math.PI)*h*.075);c.stroke()},l=n/6,l2=l*S.l2/S.lam;wave(y1,l,C.blue,a);if(b)wave(y2,l2,C.yel,b);tag(c,"before: wavelength λ",x0,y1-h*.12,"left",C.ink,600,16);if(b)tag(c,"after: longer wavelength λ′, less energy",x0,y2-h*.12,"left",C.ink,600,sm?14:16);
if(p>.7){for(const[y,L1,t]of[[y1,l,"λ"],[y2,l2,"λ′"]]){const yy=y+h*.115;arrow(c,x0+L1/2,yy,x0+L1,yy,C.ink,2);arrow(c,x0+L1/2,yy,x0,yy,C.ink,2);tag(c,t,x0+L1/2,yy+20,"center")}}}],
[p=>{const T=tri();arrow(c,T.x,T.y,T.x+T.u*ease(p,.1,.6),T.y,C.blue,7);if(p>.5){tag(c,"total momentum before = h/λ",T.x+T.u/2,T.y+34,"center",C.ink,600,sm?14:17)}}],
[p=>{const T=tri(),a=ease(p,.08,.4),b=ease(p,.5,.85);arrow(c,T.x,T.y,T.bx,T.by,C.blue,7);tag(c,"h/λ",T.x+T.u*.55,T.y+30,"center",C.ink,600,17);arrow(c,T.x,T.y,T.x+(T.ax-T.x)*a,T.y+(T.ay-T.y)*a,C.yel,7);if(a>.9)tag(c,"photon, h/λ′",(T.x+T.ax)/2-14,(T.y+T.ay)/2-10,"right",C.ink,600,sm?14:17);if(b){arrow(c,T.ax,T.ay,T.ax+(T.bx-T.ax)*b,T.ay+(T.by-T.ay)*b,C.red,7);if(b>.9)tag(c,"electron, p",(T.ax+T.bx)/2+14,(T.ay+T.by)/2-10,"left",C.ink,600,sm?14:17)}if(b>.95){arc(c,T.x,T.y,44,-F,0,"φ");arc(c,T.bx,T.by,54,Math.PI,Math.PI+TH,"θ")}}],
[p=>{const T=tri(),a=ease(p,.05,.3),b=ease(p,.45,.7);T.y-=h*.1;T.ay-=h*.1;T.by-=h*.1;c.globalAlpha=.35;arrow(c,T.x,T.y,T.ax,T.ay,C.yel,6);arrow(c,T.ax,T.ay,T.bx,T.by,C.red,6);c.globalAlpha=1;arrow(c,T.x,T.y+16,T.bx,T.y+16,C.blue,5);
if(a){arrow(c,T.x,T.y,T.x+(T.ax-T.x)*a,T.y,C.yel,5);arrow(c,T.ax,T.y,T.ax+(T.bx-T.ax)*a,T.y,C.red,5);tag(c,"Along: h/λ = (h/λ′) cos φ + p cos θ",w/2,T.y+54,"center",C.ink,600,sm?14:18)}
if(b){arrow(c,T.ax-6,T.y-4,T.ax-6,T.y-4+(T.ay-T.y+4)*b,C.yel,5);arrow(c,T.ax+6,T.ay,T.ax+6,T.ay+(T.y-4-T.ay)*b,C.red,5);tag(c,"Across: 0 = (h/λ′) sin φ − p sin θ",w/2,T.y+84,"center",C.ink,600,sm?14:18)}}],
[p=>{const x=w*.12,n=w*.76,y1=h*.27,y2=h*.6,bh=h*.13,a=ease(p,.05,.35),b=ease(p,.4,.8),r=S.E2/S.E;const bar=(x,y,ww,col)=>{if(ww<1)return;c.fillStyle=col;c.beginPath();c.roundRect(x,y,ww,bh,5);c.fill()};tag(c,"before: photon energy hc/λ",x,y1-10,"left",C.ink,600,sm?14:17);bar(x,y1,n*a,C.blue);if(b){tag(c,"after: photon hc/λ′",x,y2-10,"left",C.ink,600,sm?14:17);bar(x,y2,n*r*Math.min(1,b/r),C.yel);if(b>r)bar(x+n*r+2,y2,n*(b-r)-2,C.red);if(b>.95)tag(c,sm?"electron K":"electron kinetic energy",x+n,y2+bh+24,"right",C.ink,600,sm?14:17)}}],
[p=>{const l=w*(sm?.14:.16),r=w*.9,t=h*.3,b=h*.8,X=d=>l+d/180*(r-l),Y=v=>b-v/2*(b-t),k=ease(p,.2,.85)*180;tag(c,"λ′ − λ = (h/mc)(1 − cos φ)",w/2,h*.15,"center",C.ink,650,sm?18:26);c.strokeStyle=C.grid;c.lineWidth=1;for(const v of[0,1,2]){c.beginPath();c.moveTo(l,Y(v));c.lineTo(r,Y(v));c.stroke();text(c,["0","2.43 pm","4.85 pm"][v],l-8,Y(v)+4,"right")}for(const d of[0,90,180])text(c,d+"°",X(d),b+22,"center");text(c,"scattering angle φ",(l+r)/2,b+(sm?42:44),"center",C.ink,600);const P=[];for(let d=0;d<=k;d+=2)P.push([X(d),Y(1-Math.cos(d*rad))]);L.line(c,P,C.red,4);if(P.length)L.dot(c,...P[P.length-1],C.red,7)}]];
const CAP=["A photon of X-ray light flies towards an electron at rest. The photon has no mass, yet it carries momentum: h divided by its wavelength.",
"They collide like two balls. The photon turns through the angle phi, and the electron is thrown the other way through the angle theta.",
"The electron has taken some energy. So the photon that leaves has less energy, and its wavelength is longer. This is the Compton effect.",
"Now the momentum. Before the collision only the photon moves, so one arrow is the total momentum.",
"After the collision, draw the photon's new arrow. Put the electron's arrow at its tip. It must end exactly where the first arrow ended. Momentum is conserved, so the triangle closes.",
"Split the triangle into two directions. Along the first path the parts add up to h over lambda. Across it, the photon's part and the electron's part cancel.",
"Energy is conserved too. What the photon loses is exactly what the electron gains.",
"Put these three equations together and this simple result appears. The shift depends only on the angle. It is zero straight ahead and largest when the photon bounces straight back."];
const SHOW=CAP.map(t=>t.replace("angle phi","angle φ").replace("angle theta","angle θ").replace("h over lambda","h/λ").replace("h divided by its wavelength","h/λ"));
const VOICE=n=>`../../assets/voice/compton-${n+1}.m4a`; // pilot: Mac voice, made by make_voice.py
const SEC=[8.16, 6.76, 7.9, 5.59, 10.82, 9.04, 4.62, 9.55];
let i=0,p=0,play=false,sound=true,wait=false,au=null,held=0,fresh=true;const dur=n=>SEC[n]?SEC[n]+.3:Math.max(5.5,CAP[n].split(" ").length/2.5+1.2);
const steps=CAP.map((t,n)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label",`Step ${n+1} of ${CAP.length}`);b.onclick=()=>{go(n);setPlay(true)};q(".steps").append(b);return b});
function hush(){wait=false;if(au){au.onended=au.onerror=null;au.pause();au=null}if(g.speechSynthesis)speechSynthesis.cancel()}
function speak(){hush();held=0;if(!sound||!play||p>=1)return;const a=au=new Audio(VOICE(i)),end=()=>{if(a===au)wait=false},bad=e=>{if(a===au&&!(e&&e.name==="AbortError")){au=null;browserVoice()}};a.dataset.i=i;wait=true;if(p>.02)a.currentTime=p*SEC[i];a.onended=end;a.onerror=()=>bad();a.play().catch(bad)}
// only if the sound file cannot be played
function browserVoice(){wait=false;if(!g.speechSynthesis)return;const vs=speechSynthesis.getVoices().filter(v=>v.localService),v=["en-IN","en-GB","en"].map(l=>vs.find(v=>v.lang.replace("_","-").startsWith(l))).find(Boolean);if(!v)return;const u=new SpeechSynthesisUtterance(CAP[i]),me=i;u.voice=v;u.lang=v.lang;u.rate=.95;wait=true;u.onend=u.onerror=()=>{if(me===i)wait=false};speechSynthesis.speak(u)}
function draw(){if(!w)return;c.clearRect(0,0,w,h);c.lineJoin="round";D[i][0](p)}
function go(n){fresh=false;i=n;p=0;q(".cap").textContent=SHOW[i];steps.forEach((b,j)=>{b.classList.toggle("on",j<=i);j===i?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current")});draw();speak()}
function setPlay(v){play=v;q(".play").textContent=v?"Pause":i===D.length-1&&p>=1?"Watch again":"Play";if(v){if(au&&au.paused&&+au.dataset.i===i&&p<1){wait=true;au.play().catch(()=>{wait=false})}else speak();tick()}else if(au)au.pause();else hush()}
const tick=L.loop(dt=>{if(!play)return false;p=Math.min(1,p+dt/dur(i));draw();if(p>=1){held+=dt;if(!wait||held>12){if(i<D.length-1)go(i+1);else setPlay(false)}}return play});
q(".play").onclick=()=>{if(!play&&(fresh||i===D.length-1&&p>=1))go(0);setPlay(!play)};q(".back").onclick=()=>go(Math.max(0,i-1));q(".next").onclick=()=>go(Math.min(D.length-1,i+1));
q(".snd").onclick=e=>{sound=!sound;e.target.textContent=sound?"Sound on":"Sound off";e.target.setAttribute("aria-pressed",sound);sound?speak():hush()};
function size(){const W=st.clientWidth;sm=W<560;h=Math.round(W*(sm?.8:.5));st.style.height=h+"px";[c,w,h]=L.fit(cv,h);draw()}
addEventListener("pagehide",hush);if(g.speechSynthesis)speechSynthesis.getVoices();addEventListener("themechange",()=>size());new ResizeObserver(()=>{if(st.clientWidth!==w)size()}).observe(st);size();go(0);p=.45;fresh=true;draw();
g.comptonFilm={CAP,show(n,x){setPlay(false);go(n);p=x;draw()},get state(){return{i,p,play,wait}}}})();

/* the simulation */
const R=document.getElementById("compton");if(!R)return;const q=s=>R.querySelector(s),all=s=>[...R.querySelectorAll(s)],cv=q(".stage canvas"),gc=q(".graph canvas"),stage=q(".stage"),grab=q(".grab");
let lam=71,deg=90,t=-1,tab="shift",marks=[],c,w=0,h=0,A,B,M=null,fired=null;
const en=v=>v>=1000?N(v/1000,3)+" MeV":v>=1?N(v,v<10?3:2)+" keV":v*1000>=.01?(v>=.1?N(v*1000,0):(v*1000).toPrecision(3))+" eV":(v*1e6).toPrecision(2)+" meV",len=v=>v>=1e4?N(v/1000,v<1e5?1:0)+" nm":+v.toFixed(3)+" pm",kind=l=>l<10?"gamma ray":l<1e4?"X-ray":l<38e4?"ultraviolet":"visible light";
const cur=()=>scatter(lam,deg),sec=()=>M&&M.secret();
function size(){const W=stage.clientWidth,sm=W<620;h=Math.round(sm?W*1.62:W*.5);stage.style.height=h+"px";[c,w,h]=L.fit(cv,h);A=sm?{x:0,y:0,w,h:h*.56}:{x:0,y:0,w:w*.54,h};B=sm?{x:0,y:h*.56,w,h:h*.44}:{x:w*.54,y:0,w:w*.46,h};A.cx=A.x+A.w*.5;A.cy=A.y+A.h*.6;A.r=Math.min(A.w*.41,A.h*.5);draw();graph()}
function draw(){if(!w)return;const S=cur(),f=deg*rad,th=S.th*rad,{cx,cy,r}=A,s=sec();c.clearRect(0,0,w,h);
c.strokeStyle=`rgba(${C.soft},.25)`;c.lineWidth=2;c.beginPath();c.arc(cx,cy,r,-Math.PI,0);c.stroke();for(let d=0;d<=180;d+=30){const a=-d*rad;c.beginPath();c.moveTo(cx+Math.cos(a)*(r-5),cy+Math.sin(a)*(r-5));c.lineTo(cx+Math.cos(a)*(r+5),cy+Math.sin(a)*(r+5));c.stroke()}
guide(c,A.x+8,cy,cx+r,cy);guide(c,cx,cy,cx+Math.cos(f)*(r-18),cy-Math.sin(f)*(r-18));if(deg>0&&!s)guide(c,cx,cy,cx+Math.cos(th)*r*.75,cy+Math.sin(th)*r*.75);
if(deg>14)arc(c,cx,cy,34,-f,0,"φ");if(deg>0&&!s&&S.th>12)arc(c,cx,cy,46,0,th,"θ");
// detector
const dx=cx+Math.cos(f)*r,dy=cy-Math.sin(f)*r;c.save();c.translate(dx,dy);c.rotate(-f);c.fillStyle=C.body;c.beginPath();c.roundRect(-10,-17,24,34,7);c.fill();c.fillStyle=t>1.95?C.yel:"#cfe0ee";c.beginPath();c.roundRect(-14,-13,7,26,3);c.fill();c.restore();grab.style.transform=`translate(${dx-26}px,${dy-26}px)`;grab.setAttribute("aria-valuenow",Math.round(deg));grab.setAttribute("aria-valuetext",Math.round(deg)+" degrees");
tag(c,"Drag the detector",A.x+14,A.y+24,"left",C.mut,500,13);
const l0=17,pl=70;if(t<0)photon(c,cx-r*.45,cy,0,l0,C.blue,pl,9,3);else if(t<1){photon(c,cx-r-20+(r+8)*t,cy,0,l0,C.blue,pl,9,3)}else{const u=Math.min(1,t-1);if(u<1)photon(c,cx+Math.cos(f)*(14+(r-28)*u),cy-Math.sin(f)*(14+(r-28)*u),-f,l0*Math.min(4.5,S.l2/S.lam),C.yel,Math.min(pl,14+(r-28)*u),9,3)}
const e=t>1&&deg>0?Math.min(t-1,1.5)*r*(.15+.75*S.beta):0;ball(c,cx+Math.cos(th)*e,cy+Math.sin(th)*e,12,C.red,"−");
// momentum triangle
c.strokeStyle=`rgba(${C.soft},.2)`;c.lineWidth=1;c.beginPath();if(B.y){c.moveTo(16,B.y);c.lineTo(w-16,B.y)}else{c.moveTo(B.x,20);c.lineTo(B.x,h-20)}c.stroke();
const u=Math.min(B.w*.42,(B.h-110)*.8),oy=B.y+B.h*.72;let x0=B.x+B.w*.5-(deg>90?0:u*.5*(1-deg/90));x0=clamp(x0,B.x+16,B.x+B.w-u-16);
tag(c,"Momentum, drawn to scale",B.x+16,B.y+24,"left",C.mut,500,13);arrow(c,x0,oy,x0+u,oy,C.blue,6);tag(c,"photon before",x0+u/2,oy+26,"center",C.ink,600,14);
if(s)tag(c,"The rest appears after you fire",B.x+B.w/2,oy-u*.5,"center",C.mut,500,14);else{const k=u*S.E2/S.E,ax=x0+Math.cos(f)*k,ay=oy-Math.sin(f)*k;if(deg<3)tag(c,"nothing changes: no collision",B.x+B.w/2,oy-40,"center",C.mut,500,14);else{const lift=deg>176?10:0;arrow(c,x0,oy-lift,ax,ay-lift,C.yel,6);arrow(c,ax,ay-(lift?20:0),x0+u,oy-(lift?20:0),C.red,6);
if(lift){tag(c,"photon after",(x0+ax)/2,oy+26,"center",C.ink,600,14);tag(c,"electron",x0+u*.5,oy-34,"center",C.ink,600,14)}else{tag(c,"photon after",clamp(ax,B.x+56,B.x+B.w-60),ay-12,"center",C.ink,600,14);const ex=(ax+x0+u)/2,ey=(ay+oy)/2;tag(c,"electron",Math.min(ex+12,B.x+B.w-66),ey-6,"left",C.ink,600,14)}}}
read(S,s)}
function read(S,s){const r=S.E2/S.E;q(".b-p").style.flexGrow=s?1:r;q(".b-e").style.flexGrow=1-r;q(".b-e").style.display=!s&&1-r>.002?"":"none";
q(".v-e").textContent=en(S.E);q(".f-e").textContent="hc / λ, with λ = "+len(S.lam);q(".v-e2").textContent=s?"?":en(S.E2);q(".f-e2").textContent=s?"hc / λ′":"hc / λ′, with λ′ = "+(S.lam<1e4?len(S.l2):N(S.l2/1000,4)+" nm");q(".v-k").textContent=s?"?":deg?en(S.K):"0";q(".f-k").textContent=s?"what the photon lost":deg?`${(100-r*100)>=.1?N(100-r*100,1):(100-r*100).toPrecision(1)}% of the photon's energy, at θ = ${N(S.th,0)}°`:"the photon lost nothing";
q(".v-d").textContent=s?"?":N(S.d,2)+" pm";q(".f-d").textContent=`2.43 × (1 − cos ${Math.round(deg)}°)`;
const st=q(".status"),m=s?"Decide first, then fire. The values are hidden until then.":t>=0&&t<2?"":lam>1e5?"With visible light the shift is still a few picometres, far too small a part of the wavelength to notice.":deg<3?"Straight ahead there is no shift.":`The ${kind(lam)} comes out ${N((S.l2/S.lam-1)*100,S.d/S.lam<.1?1:0)}% longer in wavelength.`;if(st.textContent!==m)st.textContent=m}
function graph(){if(!w)return;const[x,gw,gh]=L.fit(gc,300),tip=q(".tip");all("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===tab));q(".wipe").hidden=tab!=="shift"||!marks.length;if(sec()){text(x,"The graph appears after you fire.",gw/2,140,"center",C.mut,500,15);tip.textContent="";return}const S=cur();
if(tab==="shift"){const[X,Y]=L.axes(x,gw,300,{x0:0,x1:180,xs:30,xf:v=>v+"°",y0:0,y1:5,ys:1,yl:"Shift λ′ − λ (pm)",xl:"Scattering angle φ"}),P=[];for(let d=0;d<=180;d+=2)P.push([X(d),Y(LC*(1-Math.cos(d*rad)))]);L.line(x,P,C.red);for(const m of marks)L.dot(x,X(m.deg),Y(m.d),C.mut,4);L.dot(x,X(deg),Y(S.d),C.red);tip.textContent="This curve is the same for every wavelength. Fire photons at different angles to add points, then change the wavelength and check."}
else{const span=Math.max(8,lam*.12),a=lam-span*.2,b=a+span,u=lam>=1e4?1000:1,sg=span*.018,[X,Y]=L.axes(x,gw,300,{l:20,x0:a/u,x1:b/u,xs:span/u/4,xf:v=>N(v,u>1?0:span<20?1:0),y0:0,y1:1.1,ys:2,yf:()=>"",yl:"Intensity",xl:u>1?"Wavelength (nm)":"Wavelength (pm)"}),pk=(m,k)=>v=>k*Math.exp(-((v-m)**2)/2/sg/sg),f1=pk(lam,deg<3?1:.55),f2=pk(S.l2,deg<3?0:.9),P=[];for(let i=0;i<=400;i++){const v=a+span*i/400;P.push([X(v/u),Y(Math.min(1.08,f1(v)+f2(v)))])}L.line(x,P,C.ink,2.5);
const apart=S.d>sg*5;if(apart){tag(x,"λ, unmodified",X(lam/u),Y(.62),"center",C.ink,600,13);tag(x,"λ′, modified",X(S.l2/u),Y(.97),X(S.l2/u)>gw-70?"right":"center",C.ink,600,13)}tip.textContent=(apart?"The unmodified line comes from electrons held tightly by the whole atom, which is too heavy to recoil. ":"The two lines sit on top of each other here, so no shift can be seen. ")+"Peak heights are only a sketch."}}
const tick=L.loop(dt=>{if(t<0)return false;t+=dt*(L.calm?3:.85);if(t>=2&&!fired.ok){fired.ok=true;marks=marks.filter(m=>m.deg!==fired.deg);marks.push(fired);if(marks.length>40)marks.shift();graph();draw();M.check()}if(t>2.5){t=2.5;draw();return false}draw();return true});
function sync(){q("#c-l").value=Math.log10(lam);q("#c-a").value=deg;q(".o-l").textContent=len(lam)+", "+kind(lam);q(".o-a").textContent=Math.round(deg)+"°";all("[data-l]").forEach(b=>b.setAttribute("aria-pressed",Math.abs(b.dataset.l-lam)<lam*1e-4));draw();graph()}
const set=o=>{({lam=lam,deg=deg}=o);t=-1;sync()};function fire(){fired={lam,deg,d:cur().d};t=0;tick();draw()}
q("#c-l").oninput=e=>{const v=10**e.target.value;set({lam:v>1e4?Math.round(v/1000)*1000:+v.toFixed(v<10?2:1)})};q("#c-a").oninput=e=>set({deg:+e.target.value});all("[data-l]").forEach(b=>b.onclick=()=>set({lam:+b.dataset.l}));all("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;graph()});q(".play").onclick=fire;q(".wipe").onclick=()=>{marks=[];graph()};
grab.onpointerdown=e=>{e.preventDefault();grab.focus();grab.setPointerCapture(e.pointerId);const b=stage.getBoundingClientRect(),mv=e=>{const X=e.clientX-b.left-A.cx,Y=A.cy-(e.clientY-b.top);set({deg:Y<0?(X<0?180:0):Math.round(Math.atan2(Y,X)/rad)})};grab.onpointermove=mv;grab.onpointerup=grab.onpointercancel=()=>{grab.onpointermove=null}};
grab.onkeydown=e=>{const d={ArrowUp:1,ArrowRight:-1,ArrowDown:-1,ArrowLeft:1,PageUp:10,PageDown:-10}[e.key];if(d){e.preventDefault();set({deg:clamp(deg+d,0,180)})}else if(e.key==="Home"||e.key==="End"){e.preventDefault();set({deg:e.key==="Home"?0:180})}};
M=L.missions(R,[
{start(){tab="line";marks=[];fired=null;set({lam:71,deg:90})},ask:"X-rays of 71 pm hit the electron and turn through 90°. What happens to their wavelength?",answers:[["It gets longer",1],["It stays the same",0],["It gets shorter",0]],then:"Test it: press Fire.",check:()=>fired&&fired.ok&&fired.deg>30,win:"The wavelength grows by 2.43 pm. The electron took some energy, and a photon with less energy has a longer wavelength. In the wave theory it should not change at all."},
{start(){tab="shift";marks=[];fired=null;set({lam:71,deg:40})},ask:"At which angle does the photon lose the most energy? Move the detector there and fire.",check:()=>{if(!fired||!fired.ok)return false;return fired.deg>=177},win:"At 180° the photon bounces straight back and the electron shoots forward. The shift is 2h/mc = 4.85 pm, the largest possible."},
{start(){tab="shift";marks=[];fired=null;set({lam:71,deg:90})},ask:"Keep the detector at 90° but swap the X-ray for a gamma ray of 2.43 pm. How does the shift in wavelength change?",answers:[["It gets bigger",0],["It is the same",1],["It gets smaller",0]],then:"Test it: choose the gamma ray and press Fire.",check:()=>fired&&fired.ok&&fired.lam<5&&Math.abs(fired.deg-90)<2,win:"The shift is 2.43 pm again, because it depends only on the angle. But the gamma ray lost half of its energy, while the X-ray lost only about 3%."},
{start(){tab="shift";marks=[];fired=null;set({lam:HC/1022,deg:90})},ask:"Exam problem: a photon of 1.02 MeV is scattered through 90° by a free electron. What is its energy afterwards? Take mc² = 0.51 MeV.",num:{label:"Photon energy",unit:"MeV",ans:.34,tol:.006,hint:"Use E′ = E / (1 + (E/mc²)(1 − cos φ)), and cos 90° = 0.",how:"E′ = 1.02 / (1 + 1.02/0.51) = 1.02 / 3 = 0.34 MeV. The electron gets the rest, 0.68 MeV."},test(){sync();fire()}}],sync,()=>!(fired&&fired.ok));
L.fullscreen(R,()=>setTimeout(size,60));addEventListener("themechange",()=>size());new ResizeObserver(()=>{if(stage.clientWidth!==w)size()}).observe(stage);sync();size();
g.comptonSim={get state(){return{...cur(),t,marks}},set,fire,M};
})(globalThis);
