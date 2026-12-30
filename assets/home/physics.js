// The calculations behind the page. Units: G = c = 1 and mass in Suns, so one length unit is 1.4766 km.
(()=>{const KM=1.4766,CGS=6.178e17,G=2.7,n0=2.7e14/CGS;
// matter: a simple power law up to 1.5 times nuclear density, then a fixed speed of sound cs2 = (v/c)^2
const r0=1.5*n0,P0=8e33/8.988e20/CGS,K=P0/r0**G,e0=r0+P0/(G-1);
const energy=(P,cs2)=>P<=0?0:P<P0?(P/K)**(1/G)+P/(G-1):e0+(P-P0)/cs2;
const slope=(r,m,P,cs2)=>{const e=energy(P,cs2);return[4*Math.PI*r*r*e,r<1e-9?0:-(e+P)*(m+4*Math.PI*r**3*P)/(r*(r-2*m))]};
// Tolman-Oppenheimer-Volkoff equations, fourth-order Runge-Kutta, from the centre out to zero pressure
function star(Pc,cs2,keep,dr=.05){let r=1e-6,m=0,P=Pc;const prof=[];while(P>0&&r<20){if(keep)prof.push([r*KM,energy(P,cs2)/n0]);const[a,b]=slope(r,m,P,cs2),[c,d]=slope(r+dr/2,m+a*dr/2,P+b*dr/2,cs2),[e,f]=slope(r+dr/2,m+c*dr/2,P+d*dr/2,cs2),[g,h]=slope(r+dr,m+e*dr,P+f*dr,cs2);
const dP=(b+2*d+2*f+h)/6*dr,dm=(a+2*c+2*e+g)/6*dr;if(P+dP<=0){const s=P/-dP;r+=dr*s;m+=dm*s;break}P+=dP;m+=dm;r+=dr}return{M:m,R:r*KM,prof}}
function family(cs2){const out=[];let best=0;for(let i=0;i<70;i++){const Pc=P0*.55*1.075**i,s=star(Pc,cs2);if(s.M<best)break;best=s.M;out.push([s.R,s.M,Pc])}return out}
// a small neural network: 1 input, two hidden layers of 10, 1 output, trained with Adam
function net(seed=3){let q=seed;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},N=[1,10,10,1],W=[],B=[];for(let l=0;l<3;l++){W.push([...Array(N[l+1])].map(()=>[...Array(N[l])].map(()=>(R()*2-1)*(l?.75:2.4))));B.push([...Array(N[l+1])].map(()=>l<2?(R()*2-1)*1.2:0))}
const mk=()=>[W.map(a=>a.map(b=>b.map(()=>0))),B.map(a=>a.map(()=>0))],M=mk(),V=mk();let step=0;
const run=x=>{const a=[[x]];for(let l=0;l<3;l++)a.push(W[l].map((w,j)=>{let s=B[l][j];for(let i=0;i<w.length;i++)s+=w[i]*a[l][i];return l<2?Math.tanh(s):s}));return a};
const train=D=>{const[gw,gb]=mk();let loss=0;for(const[x,y]of D){const a=run(x);let d=[a[3][0]-y];loss+=d[0]**2;for(let l=2;l>=0;l--){const nx=Array(N[l]).fill(0);for(let j=0;j<N[l+1];j++){gb[l][j]+=d[j];for(let i=0;i<N[l];i++){gw[l][j][i]+=d[j]*a[l][i];nx[i]+=d[j]*W[l][j][i]}}if(l)d=nx.map((v,i)=>v*(1-a[l][i]**2))}}
step++;const n=D.length,lr=.012/(1+step/1500),up=(p,g,m,v,i)=>{const k=g[i]*2/n;m[i]=.9*m[i]+.1*k;v[i]=.999*v[i]+.001*k*k;p[i]-=lr*(m[i]/(1-.9**step))/(Math.sqrt(v[i]/(1-.999**step))+1e-8)};for(let l=0;l<3;l++)for(let j=0;j<N[l+1];j++){up(B[l],gb[l],M[1][l],V[1][l],j);for(let i=0;i<N[l];i++)up(W[l][j],gw[l][j],M[0][l][j],V[0][l][j],i)}return Math.sqrt(loss/n)};
return{run,train,W,get step(){return step}}}
globalThis.Phys={star,family,net,energy,P0,n0}})();
