// Newton's rings virtual lab. Lengths in mm. Film thickness t = r²/2R + gap.
// Reflected light: one of the two beams is flipped, so it is dark where 2nt = m·lambda. Brightness = sin²(2 pi n t / lambda).
(function(g){
const NA=589.3e-6,TARGET=[20,16,12,8,4];
const thick=(r,R,gap=0)=>r*r/2/R+gap,order=(r,o)=>2*o.n*thick(r,o.R,o.gap)/o.lam,bright=(r,o)=>Math.sin(Math.PI*order(r,o))**2;
const diam=(m,o)=>{const q=o.R*(m*o.lam/o.n-2*(o.gap||0));return q<0?NaN:2*Math.sqrt(q)};
function fit(p){const n=p.length,x=p.reduce((a,q)=>a+q[0],0)/n,y=p.reduce((a,q)=>a+q[1],0)/n,b=p.reduce((a,q)=>a+(q[0]-x)*(q[1]-y),0)/p.reduce((a,q)=>a+(q[0]-x)**2,0);return{a:y-b*x,b}}
// colour seen for white light: add up the eye's response over the spectrum (Wyman's fit of the CIE curves)
const G=(x,m,a,b)=>Math.exp(-.5*((x-m)*(x<m?a:b))**2),cie=l=>[1.056*G(l,599.8,.0264,.0323)+.362*G(l,442,.0624,.0374)-.065*G(l,501.1,.049,.0382),.821*G(l,568.8,.0213,.0247)+.286*G(l,530.9,.0613,.0322),1.217*G(l,437,.0845,.0278)+.681*G(l,459,.0385,.0725)];
const lin=([x,y,z])=>[3.2406*x-1.5372*y-.4986*z,-.9689*x+1.8758*y+.0415*z,.0557*x-.204*y+1.057*z];
const SPEC=[];for(let l=390;l<=720;l+=6)SPEC.push([l*1e-6,cie(l)]);const WHITE=lin(SPEC.reduce((a,s)=>a.map((v,i)=>v+s[1][i]),[0,0,0]));
const white=nt=>{const s=[0,0,0];for(const[l,c]of SPEC){const I=Math.sin(2*Math.PI*nt/l)**2;for(let i=0;i<3;i++)s[i]+=I*c[i]}return lin(s).map((v,i)=>Math.max(0,Math.min(1,v/WHITE[i])))};
g.RingsCore={NA,thick,order,bright,diam,fit,white};
if(typeof document==="undefined")return;
const R0=document.getElementById("rings");if(!R0)return;const L=g.Lab,{C,N,tag,text,arrow,clamp}=L,q=s=>R0.querySelector(s),all=s=>[...R0.querySelectorAll(s)];
const LIGHT={sodium:{lam:NA,rgb:[255,196,46],t:"Sodium, 589.3 nm"},red:{lam:650e-6,rgb:[255,60,44],t:"Red, 650 nm"},green:{lam:532e-6,rgb:[70,230,80],t:"Green, 532 nm"},white:{lam:NA,white:true,t:"White"}};
const pick=(a,b)=>a+Math.round(Math.random()*(b-a));
let A=null;try{A=JSON.parse(sessionStorage.getItem("rings"))}catch{}
const fresh=()=>({R:pick(80,120)*10,x0:+(pick(4600,5400)/100+.003*pick(0,3)).toFixed(3),read:{},typed:0,sample:false,done:0});if(!A||!A.R)A=fresh();
const save=()=>{try{sessionStorage.setItem("rings",JSON.stringify(A))}catch{}};
let step=0,x=A.x0,set={lens:false,tilt:22,focus:12},probe=.55,ex={light:"sodium",n:1,to:1,gap:0,tab:"light"},tries=0,W=0,small=false;
const lab=()=>({R:A.R,lam:NA,n:1,gap:0,light:LIGHT.sodium}),see=()=>({R:1000,lam:LIGHT[ex.light].lam,n:ex.n,gap:ex.gap*1e-3,light:LIGHT[ex.light]});

/* the picture: a colour table over r², then every pixel is looked up */
const NT=24000,R2=40;let tabKey="",tabV=null;
function table(o,plain){const k=[o.R,o.lam,o.n,o.gap,o.light.t,plain].join();if(k===tabKey)return tabV;tabKey=k;const v=new Uint8ClampedArray(NT*3);for(let i=0;i<NT;i++){const r2=i/NT*R2,t=r2/2/o.R+o.gap;let c;if(o.light.white)c=white(o.n*t).map(z=>255*Math.pow(z,1/2.2));else{const I=plain?.6:Math.sin(2*Math.PI*o.n*t/o.lam)**2,b=Math.pow(.012+.988*I,1/2.2);c=o.light.rgb.map(z=>z*b)}v.set(c,i*3)}return tabV=v}
function paint(cv,wpx,hpx,ppm,cx,o,plain){const k=Math.min(2,devicePixelRatio||1),w=Math.round(wpx*k),h=Math.round(hpx*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext("2d"),im=c.createImageData(w,h),d=im.data,T=table(o,plain),s=1/(ppm*k),f=NT/R2;let p=0;for(let j=0;j<h;j++){const y=(j-h/2)*s,y2=y*y;for(let i=0;i<w;i++){const X=(i-w/2)*s+cx,a=Math.min(NT-1,(X*X+y2)*f|0)*3;d[p]=T[a];d[p+1]=T[a+1];d[p+2]=T[a+2];d[p+3]=255;p+=4}}c.putImageData(im,0,0)}
const eye=q(".eye"),rc=q(".rc"),wc=q(".wc");let S=300;const PPM=()=>S/3.1;
const ready=()=>set.lens&&Math.abs(set.tilt-45)<=1.5&&Math.abs(set.focus-62)<=3;
function drawEye(){S=eye.clientWidth;if(!S)return;const inLab=step===2;paint(rc,S,S,PPM(),inLab?x-A.x0:0,lab(),!inLab&&!set.lens);const b=inLab?1:Math.exp(-(((set.tilt-45)/7)**2)),bl=inLab?0:Math.abs(set.focus-62)*.2;rc.style.filter=`brightness(${Math.max(.04,b).toFixed(3)}) blur(${bl<.5?0:bl.toFixed(1)}px)`;
const[c]=L.fit(wc,S);c.clearRect(0,0,S,S);for(const[col,w]of[["rgba(255,255,255,.75)",3.4],["#10212f",1.4]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(S/2,0);c.lineTo(S/2,S);c.moveTo(0,S/2);c.lineTo(S,S/2);c.stroke()}}

/* step 1: the apparatus from the side */
function drawScene(){const cv=q(".scene"),w0=cv.parentNode.clientWidth;if(!w0||step!==0)return;const h=small?300:390,[c,w]=L.fit(cv,h);c.clearRect(0,0,w,h);const cx=w*.6,bench=h-34,py=bench-26,gy=h*.52,on=.25+.75*Math.exp(-(((set.tilt-45)/7)**2)),yel="rgba(240,170,20,";
c.fillStyle=C.table;c.fillRect(0,bench,w,h-bench);
// lamp
const lx=w*.05,lw=w*.17;c.fillStyle=C.body;c.beginPath();c.roundRect(lx,gy-38,lw,76,10);c.fill();c.fillStyle="#ffc42e";c.beginPath();c.roundRect(lx+lw-9,gy-15,9,30,3);c.fill();c.fillStyle="#6b7f90";c.fillRect(lx+lw/2-6,gy+38,12,bench-gy-38);
// light
c.lineCap="round";c.lineWidth=20;c.strokeStyle=yel+".35)";c.beginPath();c.moveTo(lx+lw+8,gy);c.lineTo(cx,gy);c.stroke();const a=2*set.tilt*Math.PI/180,len=Math.abs(set.tilt-45)<7?py-10-gy:h*.33;c.save();c.beginPath();c.rect(0,0,w,bench);c.clip();c.strokeStyle=yel+(.12+.25*on)+")";c.beginPath();c.moveTo(cx,gy);c.lineTo(cx+Math.cos(a)*len,gy+Math.sin(a)*len);c.stroke();if(on>.8){c.lineWidth=9;c.strokeStyle=yel+".5)";c.beginPath();c.moveTo(cx,py-10);c.lineTo(cx,h*.3);c.stroke()}c.restore();
// tilted glass
c.save();c.translate(cx,gy);c.rotate(set.tilt*Math.PI/180);c.fillStyle="rgba(120,190,225,.75)";c.strokeStyle="#3c7ea3";c.lineWidth=1.5;c.beginPath();c.roundRect(-w*.085,-3.5,w*.17,7,3);c.fill();c.stroke();c.restore();
// flat glass and lens
c.lineWidth=1.5;c.fillStyle="#7fb6d0";c.strokeStyle="#3c7ea3";c.beginPath();c.roundRect(cx-w*.15,py,w*.3,26,4);c.fill();c.stroke();const lens=(X,Y,r)=>{c.fillStyle="rgba(196,229,244,.95)";c.strokeStyle="#3c7ea3";c.beginPath();c.moveTo(X-r,Y-20);c.lineTo(X+r,Y-20);c.lineTo(X+r,Y-13);c.quadraticCurveTo(X,Y+13,X-r,Y-13);c.closePath();c.fill();c.stroke()};if(set.lens)lens(cx,py,w*.12);else lens(w*.87,bench-12,w*.085);
// microscope
const my=h*.06+(set.focus-62)*.22;c.fillStyle="#5d6f7f";c.fillRect(cx+w*.13,h*.1,10,bench-h*.1);c.fillRect(cx,h*.17,w*.14,9);c.fillStyle=C.body;c.beginPath();c.roundRect(cx-15,my+10,30,h*.2,5);c.fill();c.beginPath();c.roundRect(cx-21,my,42,16,5);c.fill();c.fillStyle="#8b9aa8";c.beginPath();c.roundRect(cx-10,my+h*.2+10,20,13,3);c.fill();
const f=small?12:14;tag(c,"Sodium lamp",lx,gy-48,"left",C.ink,600,f);tag(c,"Microscope",cx-30,h*.12,"right",C.ink,600,f);tag(c,"Glass at "+Math.round(set.tilt)+"°",cx-w*.1,gy+36,"right",C.ink,600,f);tag(c,"Flat glass",cx-w*.17,py+18,"right",C.ink,600,f);if(set.lens)tag(c,"Lens",cx-w*.14,py-8,"right",C.ink,600,f);else tag(c,"Lens",w*.87,bench-42,"center",C.ink,600,f)}

/* steps 2 and 5: rings above, the thin film below, on the same horizontal scale */
function drawFilm(){const cv=q(".film");if(step!==1&&step!==4||!cv.parentNode.clientWidth)return;const why=step===1,h=small?(why?620:400):430,[c,w]=L.fit(cv,h),o=see(),fw=why&&!small?w*.66:w,fh=why&&small?380:h,mid=fw/2,half=1.72,ppm=(fw/2-14)/half,sh=fh*.36,yb=fh*.87,k=fh*.36/2.35e-3,X=r=>mid+r*ppm,Y=t=>yb-t*k,mono=!o.light.white;c.clearRect(0,0,w,h);
const off=drawFilm.off||(drawFilm.off=document.createElement("canvas"));paint(off,fw-28,sh,ppm,0,o);c.save();c.beginPath();c.roundRect(14,12,fw-28,sh,14);c.clip();c.drawImage(off,14,12,fw-28,sh);c.restore();
c.fillStyle=o.n>1.01?"rgba(60,140,210,.3)":C.paper;c.fillRect(14,Y(half*half/2/o.R+o.gap)-2,fw-28,yb-Y(half*half/2/o.R+o.gap)+2);
c.fillStyle=C.glass;c.beginPath();for(let r=-half;r<=half+.001;r+=half/60)c.lineTo(X(r),Y(thick(r,o.R,o.gap)));const top=sh+36;c.lineTo(X(half),top);c.lineTo(X(-half),top);c.closePath();c.fill();c.strokeStyle=C.edge;c.lineWidth=2;c.beginPath();for(let r=-half;r<=half+.001;r+=half/60)c.lineTo(X(r),Y(thick(r,o.R,o.gap)));c.stroke();c.fillStyle=C.glass;c.fillRect(14,yb,fw-28,fh-yb-10);c.beginPath();c.moveTo(14,yb);c.lineTo(fw-14,yb);c.stroke();
if(mono)for(let m=0;m<9;m++){const d=diam(m,o);if(isNaN(d)||d/2>half)continue;for(const s of m||o.gap?[-1,1]:[1]){const px=X(s*d/2),t=m*o.lam/2/o.n;c.setLineDash([3,4]);c.strokeStyle=C.drop;c.lineWidth=1.3;c.beginPath();c.moveTo(px,12+sh);c.lineTo(px,yb);c.stroke();c.setLineDash([]);c.fillStyle=C.ink;c.beginPath();c.arc(px,Y(t),3.4,0,7);c.fill();if(ppm*(diam(m+1,o)-d)/2>17||m<4)text(c,String(m),px,yb+18,"center",C.ink,600,13)}}
tag(c,"Lens",26,top+22,"left",C.ink,600,14);tag(c,"Flat glass",26,yb+38,"left",C.ink,600,14);
if(!why){tag(c,o.n>1.01?"Liquid film":"Air film",fw-24,yb-10,"right",C.ink,600,14);return}
// the two reflected beams at the chosen place
const t=thick(probe,o.R),m=2*t/o.lam,I=bright(probe,o),px=X(probe);c.strokeStyle="#fff";c.lineWidth=2.5;c.beginPath();c.arc(px,12+sh/2,9,0,7);c.stroke();c.strokeStyle="#10212f";c.lineWidth=1.5;c.beginPath();c.arc(px,12+sh/2,11,0,7);c.stroke();
arrow(c,px-13,sh+20,px-13,Y(t),C.blue,3);arrow(c,px,Y(t),px,sh+20,C.yel,3.5);c.strokeStyle=C.blue;c.lineWidth=3;c.beginPath();c.moveTo(px+13,Y(thick(probe+13/ppm,o.R)));c.lineTo(px+13,yb);c.stroke();arrow(c,px+13,yb,px+13,sh+20,C.red,3.5);
// adding the two waves
const bx=small?14:fw+4,bw=(small?w-14:w-14)-bx,by=small?fh+6:14,bh=h-by-12,row=[.2,.49,.8],am=bh*(small?.07:.085),sn=(ph,A1,y,col)=>{c.strokeStyle=col;c.lineWidth=3;c.lineJoin="round";c.beginPath();for(let s=0;s<=bw-24;s+=2)c.lineTo(bx+12+s,y-A1*Math.sin(s/(bw-24)*6*Math.PI-ph));c.stroke()},ph=2*Math.PI*m+Math.PI;c.fillStyle=document.documentElement.dataset.theme==="dark"?"rgba(12,20,34,.6)":"rgba(255,255,255,.75)";c.beginPath();c.roundRect(bx,by,bw,bh,14);c.fill();
const s1=[["From the lens",0,am,C.yel],["From the flat glass",ph,am,C.red]];s1.forEach(([l,p,a1,col],i)=>{text(c,l,bx+12,by+bh*row[i]-am-(small?7:9),"left",C.ink,600,small?12:14);sn(p,a1,by+bh*row[i],col)});text(c,"Together: "+(I<.12?"dark":I>.88?"bright":"in between"),bx+12,by+bh*row[2]-2*am-(small?7:9),"left",C.ink,650,small?13:15);
c.strokeStyle=C.ink;c.lineWidth=3.5;c.beginPath();for(let s=0;s<=bw-24;s+=2){const z=s/(bw-24)*6*Math.PI;c.lineTo(bx+12+s,by+bh*row[2]-am*(Math.sin(z)+Math.sin(z-ph)))}c.stroke()}

/* step 3: the scales of the microscope */
const shown=()=>Math.round(x*100)/100;
function drawScale(){const cv=q(".scale");if(step!==2||!cv.parentNode.clientWidth)return;const h=small?176:S,[c,w]=L.fit(cv,h),v=shown(),mid=w/2,pm=small?44:46,dv=w/16;c.clearRect(0,0,w,h);const win=(y,hh,fn,t)=>{text(c,t,2,y-9,"left",C.ink,600,14);c.save();c.beginPath();c.roundRect(1,y,w-2,hh,10);c.fillStyle=C.paper;c.fill();c.strokeStyle=C.axis;c.lineWidth=1;c.stroke();c.clip();fn(y,hh);c.restore();c.fillStyle=C.red;c.fillRect(mid-1,y,2,hh)};
const y1=small?24:h*.17,hh=small?52:h*.2,y2=small?116:h*.56;
win(y1,hh,(y,H)=>{for(let i=Math.floor(v)-8;i<=v+9;i++){const X=mid+(i-v)*pm;c.strokeStyle=C.ink;c.lineWidth=1.5;c.beginPath();c.moveTo(X,y+H);c.lineTo(X,y+H-(i%5?13:20));c.stroke();text(c,String(i),X,y+19,"center",C.ink,600,14)}},"Main scale, in mm");
const d=Math.round(v*100)%100;win(y2,hh,(y,H)=>{for(let i=d-10;i<=d+10;i++){const X=mid+(i-d)*dv,z=(i+100)%100;c.strokeStyle=C.ink;c.lineWidth=1.5;c.beginPath();c.moveTo(X,y+H);c.lineTo(X,y+H-(z%5?12:20));c.stroke();if(z%5===0)text(c,String(z),X,y+19,"center",C.ink,600,14)}},"Drum, 1 division = 0.01 mm");
if(!small)text(c,"Reading = main scale + drum × 0.01 mm",2,h*.9,"left",C.mut,500,14)}

/* readings */
const order20=[...TARGET.map(m=>[m,"l"]),...[...TARGET].reverse().map(m=>[m,"r"])],next=()=>order20.find(([m,s])=>!A.read[m+s]),rows=()=>TARGET.slice().reverse().map(m=>{const l=A.read[m+"l"],r=A.read[m+"r"],D=l&&r?+(r-l).toFixed(2):null;return{m,l,r,D,D2:D?D*D:null}}),full=()=>rows().filter(r=>r.D);
const side=s=>s==="l"?"left":"right",spot=(m,s)=>A.x0+(s==="l"?-1:1)*diam(m,lab())/2;
function book(){const f=v=>v?N(v,2):"";q(".book tbody").replaceChildren(...rows().map(r=>{const t=document.createElement("tr");for(const v of[r.m,f(r.l),f(r.r),f(r.D),f(r.D2)]){const d=document.createElement(t.children.length?"td":"th");d.textContent=v;t.append(d)}return t}));q(".book caption").textContent=`Your readings in mm${A.sample?" (sample readings, not your own)":""}`}
const say=(t,ok)=>{const e=q(".mt");e.textContent=t;e.classList.toggle("ok",!!ok)},note=t=>{q(".status").textContent=t};
function moveTo(v){x=clamp(v,A.x0-4.6,A.x0+4.6);const e=q(".screw");e.setAttribute("aria-valuenow",N(x,2));e.setAttribute("aria-valuetext",N(shown(),2)+" millimetres");e.style.backgroundPositionX=-(x*250%12)+"px";drawEye();drawScale();under()}
function under(){const m=order(Math.abs(x-A.x0),lab()),n=Math.round(m);q(".under").textContent=Math.abs(m-n)<.2?(n?`On dark ring ${n}, ${x<A.x0?"left":"right"} side`:"On the dark centre"):`Between dark rings ${Math.floor(m)} and ${Math.ceil(m)}`}
function ask(){const n=next();q(".near").hidden=!n;q(".take").hidden=!n;if(!n){say("All ten readings are in your notebook. Now find the wavelength.",true);note("");return}const[m,s]=n,i=Object.keys(A.read).length+1,own=A.typed>=2;q(".near").textContent=`Go near ring ${m}`;q(".take label").hidden=own;q(".take [type=submit]").textContent=own?"Record this reading":"Record";say(`Reading ${i} of 10. Put the vertical wire on the middle of dark ring ${m}, on the ${side(s)}.${own?"":" Then read the two scales."}`)}
function record(e){e.preventDefault();const n=next();if(!n)return;const[m,s]=n,k=order(Math.abs(x-A.x0),lab()),near=Math.round(k),sd=x<A.x0?"l":"r";if(near!==m||sd!==s)return note(near===m?`This is ring ${m}, but on the ${side(sd)}. Go to the ${side(s)} side.`:`The wire is near ring ${near}. You need ring ${m} on the ${side(s)}.`);if(Math.abs(k-m)>.22)return note("The wire is not on the middle of the dark ring yet. Move it a little.");
const inp=q(".take input");if(A.typed<2){const v=parseFloat(inp.value.replace(",","."));if(isNaN(v)){note("Type your reading first, for example 48.27.");inp.focus();return}if(Math.abs(v-shown())>.0151){tries++;const a=Math.floor(shown()),d=Math.round(shown()*100)%100;return note(tries<2?"That does not match the scales. Take the last whole mm before the red line, then add the drum.":`The main scale has passed ${a} and the drum shows ${d}. So the reading is ${a} + ${N(d/100,2)} = ${N(shown(),2)} mm.`)}A.typed++;A.read[m+s]=v;tries=0;note(A.typed<2?"Correct.":"Correct. You can read the scales, so from now on they are copied for you.")}else{A.read[m+s]=shown();note(`Recorded ${N(shown(),2)} mm for ring ${m}, ${side(s)}.`)}
inp.value="";A.done=0;save();book();ask();sync()}
function sample(){A.read={};for(const m of TARGET)for(const s of"lr")A.read[m+s]=+(spot(m,s)+(Math.random()+Math.random()-1)*.012).toFixed(2);A.sample=true;A.done=0;save();book();go(3)}

/* step 4: graph and result */
const result=()=>{const p=full().map(r=>[r.m,r.D2]);if(p.length<3)return null;const f=fit(p);return{p,...f,lam:f.b/4/A.R*1e6}};
function drawGraph(){const r=result();if(step!==3||!r)return;const[c,w]=L.fit(q(".gw canvas"),300),hi=Math.ceil(Math.max(...r.p.map(p=>p[1]))/10)*10,[X,Y]=L.axes(c,w,300,{x0:0,x1:24,xs:4,y0:0,y1:hi,ys:10,yl:"D² (mm²)",xl:"Ring number, m"});const x1=Math.max(0,-r.a/r.b),x2=Math.min(24,(hi-r.a)/r.b);L.line(c,[x1,x2].map(m=>[X(m),Y(r.a+m*r.b)]),C.blue,2,[6,4]);for(const p of r.p)L.dot(c,X(p[0]),Y(p[1]),C.red,6)}
function results(){const r=result();q(".empty").hidden=!!r;q(".have").hidden=!r;if(!r){say("Measure at least three rings on both sides first.");return}say(A.done?`Your wavelength is ${N(r.lam,1)} nm. The accepted value for sodium light is 589.3 nm, so your error is ${N(Math.abs(r.lam/589.3-1)*100,2)}%.`:"D² against ring number is a straight line. Use its slope to find the wavelength of sodium light.",A.done);q(".given").textContent=`Slope = ${N(r.b,3)} mm² per ring. Radius of the lens R = ${A.R} mm. Use λ = slope / 4R.`;q(".calc").hidden=!!A.done;q(".how").hidden=!A.done;q(".how").textContent=`λ = ${N(r.b,3)} / (4 × ${A.R}) = ${(r.b/4/A.R*1e6).toFixed(1)} × 10⁻⁶ mm = ${N(r.lam,1)} nm.${A.sample?" These were sample readings.":""}`;q(".print").hidden=!A.done;drawGraph()}
function check(e){e.preventDefault();const r=result(),v=parseFloat(q(".calc input").value.replace(",","."));if(isNaN(v))return note("Type your wavelength in nm first.");if(Math.abs(v/r.lam-1)<.012){A.done=1;save();note("Your calculation is correct.");results();sync()}else note(Math.abs(v*1e6/r.lam-1)<.012||[10,100,1e3,1e4,1e-1].some(k=>Math.abs(v*k/r.lam-1)<.012)?"The digits are right, but check the units: 1 mm = 1,000,000 nm.":Math.abs(v/r.lam/4-1)<.012?"Did you forget the 4 in 4R?":"Not yet. Divide the slope by 4R to get mm, then multiply by 1,000,000 to get nm.")}

/* step 5 */
function explore(){all("[data-x]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.x===ex.tab));for(const t of["light","liquid","gap"])q(".x-"+t).hidden=ex.tab!==t;all("[data-light]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.light===ex.light));all("[data-n]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===ex.to));q(".o-gap").textContent=N(ex.gap,2)+" µm";const o={...see(),n:ex.to},D=m=>diam(m,o),d5=N(D(5)**2,2),d10=N(D(10)**2,2);
note(ex.tab==="light"?(ex.light==="white"?"Each colour makes rings of its own size. They overlap, so only a few coloured rings are seen, and the centre is still dark.":`${LIGHT[ex.light].t}: ring 10 is ${N(D(10),2)} mm wide. A longer wavelength makes wider rings.`):ex.tab==="liquid"?(ex.to===1?`With air, ring 10 is ${N(D(10),2)} mm wide. Now add a drop of water.`:`Ring 10 shrinks from ${N(diam(10,{...o,n:1}),2)} to ${N(D(10),2)} mm. The ratio of D² gives the refractive index: ${N(diam(10,{...o,n:1})**2/D(10)**2,2)}.`):`D² of ring 10 = ${d10}, of ring 5 = ${d5}. The difference is always ${N(D(10)**2-D(5)**2,2)} mm², so dust under the lens does not spoil the result.`);drawFilm()}
const glide=L.loop(dt=>{const d=ex.to-ex.n,s=dt*.45;if(Math.abs(d)<=s||L.calm){ex.n=ex.to;drawFilm();return false}ex.n+=Math.sign(d)*s;drawFilm();return true});

/* moving between the steps */
const NEXT=["Next: why rings?","Next: measure","Next: find the wavelength","Next: explore","Start again with a new lens"];
function setup(){const s=!set.lens?0:Math.abs(set.tilt-45)>1.5&&!set.okT?1:!set.okF?2:3;q(".c-lens").hidden=s!==0;q(".c-tilt").hidden=s!==1;q(".c-focus").hidden=s!==2;q(".o-tilt").textContent=Math.round(set.tilt)+"°";say(["Put the curved lens on the flat glass.","Turn the glass plate until the light goes straight down onto the lens.","Rings appear, but they are not sharp. Focus the microscope.","Newton's rings are ready. The centre is dark, and the rings get closer together towards the outside."][s],s===3);drawScene();drawEye();sync()}
function sync(){all(".path button").forEach((b,i)=>{i===step?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current")});const ok=[!!set.okF,true,!next(),!!A.done,true][step],b=q(".next");b.textContent=NEXT[step];b.classList.toggle("btn",ok)}
function go(n){step=n;R0.dataset.step=n+1;note("");if(n>0){set.lens=set.okT=set.okF=true;set.tilt=45;set.focus=62}if(n===4){ex.light="sodium";ex.n=ex.to=1;ex.gap=0;ex.tab="light";q("#r-gap").value=0}else{ex.light="sodium";ex.n=ex.to=1;ex.gap=0}
size();if(n===0)setup();if(n===1){say("Light is reflected twice: from the bottom of the lens and from the flat glass. Move the point and watch the two waves add.");why()}if(n===2){book();ask();moveTo(x)}if(n===3){book();results()}if(n===4){say("Change one thing and watch the rings.");explore()}sync()}
function why(){const o=see(),m=order(probe,o),t=thick(probe,o.R)*1e6;note(`Here the air film is ${N(t,0)} nm thick, so the second wave travels 2t = ${N(m,2)} λ further. It is also flipped when it reflects from the glass below${m<.06?", so the waves cancel at the centre.":bright(probe,o)<.12?", so a whole number of wavelengths gives a dark ring.":bright(probe,o)>.88?", so half a wavelength extra gives a bright ring.":"."}`);drawFilm()}
function size(){W=q(".stage").clientWidth;small=W<620;drawScene();drawEye();drawScale();drawFilm();drawGraph()}
all(".path button").forEach((b,i)=>b.onclick=()=>go(i));q(".next").onclick=()=>{if(step===4){A=fresh();save();x=A.x0;set={lens:false,tilt:22,focus:12};q("#r-tilt").value=22;q("#r-focus").value=12;go(0)}else go(step+1);const y=R0.getBoundingClientRect().top;if(y<0)scrollBy({top:y-100,behavior:L.calm?"auto":"smooth"})};
q(".c-lens button").onclick=()=>{set.lens=true;setup();q("#r-tilt").focus({preventScroll:true})};
q("#r-tilt").oninput=e=>{set.tilt=+e.target.value;q(".o-tilt").textContent=set.tilt+"°";drawScene();drawEye()};q("#r-tilt").onchange=()=>{if(Math.abs(set.tilt-45)<=1.5){set.okT=true;setup();q("#r-focus").focus({preventScroll:true})}else note(set.tilt<45?"The light still goes off to the right. Turn the glass more.":"The light now goes off to the left. Turn the glass back a little.")};
q("#r-focus").oninput=e=>{set.focus=+e.target.value;drawScene();drawEye()};q("#r-focus").onchange=()=>{if(Math.abs(set.focus-62)<=3){set.okF=true;note("");setup()}};
q("#r-probe").oninput=e=>{probe=+e.target.value;why()};
const drag=(e,k)=>{e.addEventListener("pointerdown",v=>{if(step!==2)return;v.preventDefault();e.setPointerCapture(v.pointerId);e.focus({preventScroll:true});let p=v.clientX;const mv=u=>{moveTo(x+(u.clientX-p)*k());p=u.clientX},up=()=>{e.removeEventListener("pointermove",mv);e.removeEventListener("pointerup",up);e.removeEventListener("pointercancel",up)};e.addEventListener("pointermove",mv);e.addEventListener("pointerup",up);e.addEventListener("pointercancel",up)})};drag(eye,()=>-1/PPM());drag(q(".screw"),()=>.002);
q(".screw").onkeydown=e=>{const d={ArrowLeft:-.01,ArrowDown:-.01,ArrowRight:.01,ArrowUp:.01,PageDown:-.1,PageUp:.1}[e.key];if(d){e.preventDefault();moveTo(x+d)}};
all("[data-d]").forEach(b=>{let t=0,n=0;const f=()=>{moveTo(x+b.dataset.d*(n>12?.03:.01));n++;t=setTimeout(f,n===1?350:60)},stop=()=>{clearTimeout(t);n=0};b.addEventListener("pointerdown",e=>{e.preventDefault();stop();f()});for(const k of["pointerup","pointerleave","pointercancel"])b.addEventListener(k,stop);b.addEventListener("click",e=>{if(e.detail===0)moveTo(x+b.dataset.d*.01)})});
q(".near").onclick=()=>{const[m,s]=next(),o=lab(),gap=(diam(m+1,o)-diam(m,o))/2;moveTo(spot(m,s)+(Math.random()<.5?-1:1)*gap*(.28+.12*Math.random()))};q(".take").onsubmit=record;q(".calc").onsubmit=check;q(".show").onclick=()=>{A.done=1;save();note("");results();sync()};all(".sample").forEach(b=>b.onclick=sample);q(".back").onclick=()=>go(2);q(".print").onclick=()=>print();
all("[data-x]").forEach(b=>b.onclick=()=>{ex.tab=b.dataset.x;ex.light="sodium";ex.n=ex.to=1;ex.gap=0;q("#r-gap").value=0;explore()});all("[data-light]").forEach(b=>b.onclick=()=>{ex.light=b.dataset.light;explore()});all("[data-n]").forEach(b=>b.onclick=()=>{ex.to=+b.dataset.n;explore();glide()});q("#r-gap").oninput=e=>{ex.gap=+e.target.value;explore()};
addEventListener("themechange",()=>size());new ResizeObserver(()=>{if(q(".stage").clientWidth!==W)size()}).observe(q(".stage"));go(0);
g.ringsLab={get state(){return{step,x,A,set,ex,shown:shown(),next:next(),result:result()}},go,moveTo,spot};
})(globalThis);
