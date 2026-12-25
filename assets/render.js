// Turns rows of the content sheet into HTML. Used when the site is built and again in the browser.
(function(g){
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const safe=(u,root)=>{u=String(u||"").trim();if(/^(https?:\/\/|mailto:)/i.test(u))return u;if(/^\/(?!\/)/.test(u))return root+u.slice(1);if(/^www\./i.test(u))return"https://"+u;return""};
const link=(u,t,root)=>{const h=safe(u,root);return h?`<a href="${esc(h)}">${t}</a>`:t};
const rich=(s,root)=>{let o="",p=0,m;const R=/\[([^\]]+)\]\(([^)\s]+)\)/g;s=String(s||"");while(m=R.exec(s)){o+=esc(s.slice(p,m.index))+link(m[2],esc(m[1]),root);p=R.lastIndex}return o+esc(s.slice(p))};
const yid=u=>(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/.exec(u||"")||[])[1];
const pic=(u,root)=>{const d=/drive\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/.exec(u||"");if(d)return"https://lh3.googleusercontent.com/d/"+d[1]+"=w1600";return safe(u,root)||(/^[\w .()-]+\.(webp|jpe?g|png)$/i.test(u||"")?root+"assets/photos/"+encodeURIComponent(u):"")};
const me=s=>s.replace(/Rajesh Kumar/g,"<b>Rajesh Kumar</b>");
const paper=(r,root)=>{const ed=/\s*\(Editor[’']?s[’']? Suggestion\)/i,t=r.title.replace(ed,"");return`<li>${r.link?link(r.link,esc(t),root):`<strong>${esc(t)}</strong>`}${ed.test(r.title)?" <em>Editors’ Suggestion</em>":""}<span>${me(rich(r.text,root))}</span></li>`};
const year=r=>{const m=[...r.text.matchAll(/\((20\d\d)\)/g)].pop();if(m)return m[1];const a=/arXiv:(\d\d)\d\d\./.exec(r.text);return a?"20"+a[1]:""};
const K={
paragraph:(L,R)=>L.map(r=>(r.title?`<h3>${esc(r.title)}</h3>`:"")+`<p>${rich(r.text,R)}</p>`).join(""),
bullet:(L,R)=>"<ul class=plain>"+L.map(r=>`<li>${r.title?`<b>${esc(r.title)}</b> `:""}${r.link?link(r.link,esc(r.text||r.link),R):rich(r.text,R)}</li>`).join("")+"</ul>",
number:(L,R)=>"<ol class=tips>"+L.map(r=>`<li>${r.title?`<b>${esc(r.title)}</b> `:""}${rich(r.text,R)}</li>`).join("")+"</ol>",
dated:(L,R)=>"<dl class=time>"+L.map(r=>`<div><dt>${esc(r.title)}</dt><dd>${rich(r.text,R)}${r.link?" "+link(r.link,"Open link",R):""}</dd></div>`).join("")+"</dl>",
detail:(L,R)=>"<dl class=time>"+L.map(r=>`<div><dt>${esc(r.title)}</dt><dd>${rich(r.text,R)}</dd></div>`).join("")+"</dl>",
card:(L,R)=>"<div class=cards>"+L.map(r=>`<article><h3>${link(r.link,esc(r.title),R)}</h3><p>${rich(r.text,R)}</p></article>`).join("")+"</div>",
paper:(L,R)=>{if(L.length<7||L.some(r=>!year(r)))return"<ol class=pubs>"+L.map(r=>paper(r,R)).join("")+"</ol>";const Y=[...new Set(L.map(year))];return Y.map(y=>`<div class=yr><h3>${y}</h3><ol class=pubs>${L.filter(r=>year(r)===y).map(r=>paper(r,R)).join("")}</ol></div>`).join("")},
quote:(L,R)=>"<div class=quotes>"+L.map(r=>`<figure><blockquote>${rich(r.text,R)}</blockquote>${r.title?`<figcaption>${esc(r.title)}</figcaption>`:""}</figure>`).join("")+"</div>",
video:(L,R)=>"<div class=vids>"+L.map(r=>{const v=yid(r.link),t=`<b>${esc(r.title)}</b>${r.text?`<span>${esc(r.text)}</span>`:""}`;return v?`<a class=vid href="https://www.youtube.com/watch?v=${v}"><img loading="lazy" src="https://i.ytimg.com/vi/${v}/hqdefault.jpg" alt="" width="480" height="270">${t}</a>`:`<p>${link(r.link,t,R)}</p>`}).join("")+"</div>",
photo:(L,R)=>"<div class=gal>"+L.map(r=>{const s=pic(r.link,R);return s?`<figure><img loading="lazy" src="${esc(s)}" alt="${esc(r.title)}"><figcaption>${esc(r.title)}${r.text?" "+esc(r.text):""}</figcaption></figure>`:""}).join("")+"</div>",
button:(L,R)=>"<p class=btns>"+L.map(r=>{const h=safe(r.link,R);return h?`<a class=btn href="${esc(h)}">${esc(r.title||r.text)}</a>`:""}).join("")+"</p>"};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function sections(rows,root,o){o=o||{};const S=new Map();for(const r of rows){if(r.as==="intro"||o.only&&r.section!==o.only||o.skip&&r.section===o.skip)continue;if(!S.has(r.section))S.set(r.section,[]);S.get(r.section).push(r)}
return[...S].map(([n,L])=>{let h="",i=0;while(i<L.length){let j=i;while(j<L.length&&L[j].as===L[i].as)j++;h+=(K[L[i].as]||K.paragraph)(L.slice(i,j),root);i=j}return o.bare?h:`<section${n?` class="s-${slug(n)}"`:""}>${n?`<h2>${esc(n)}</h2>`:""}${h}</section>`}).join("")}
const intro=(rows,root)=>rows.filter(r=>r.as==="intro").map(r=>rich(r.text,root)).join(" ");
function toRows(T){const H=(T[0]||[]).map(x=>String(x).trim().toLowerCase()),I=["page","section","show as","title or date","text","link"].map(k=>H.indexOf(k));if(I.some(i=>i<0))return null;return T.slice(1).map(r=>{const v=I.map(i=>String(r[i]==null?"":r[i]).trim());return{page:v[0],section:v[1],as:v[2].toLowerCase()||"paragraph",title:v[3],text:v[4],link:v[5]}}).filter(r=>r.page&&(r.title||r.text||r.link))}
function csv(t){const R=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const a=t[i];if(q){if(a==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=a}else if(a==='"')q=true;else if(a===","){r.push(c);c=""}else if(a==="\n"){r.push(c.replace(/\r$/,""));R.push(r);r=[];c=""}else c+=a}if(c||r.length){r.push(c);R.push(r)}return R}
g.SiteRender={sections,intro,toRows,csv,esc};
if(typeof document==="undefined")return;
// top menu
const n=document.querySelector(".nav"),b=n.querySelector(".tog"),D=[...n.querySelectorAll("details")];
b.onclick=()=>b.setAttribute("aria-expanded",n.classList.toggle("open"));
const shut=x=>D.forEach(d=>d!==x&&(d.open=false));D.forEach(d=>d.addEventListener("toggle",()=>d.open&&shut(d)));
document.addEventListener("click",e=>{if(!e.target.closest(".nav details"))shut()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const o=D.find(d=>d.open);shut();if(o)o.querySelector("summary").focus()}});
// newest text from the Google Sheet, if one is connected; otherwise the built-in text stays
const C=g.SHEET||{},B=[...document.querySelectorAll("[data-tab]")];if(!B.length||!(C.id||C.base))return;
const tab=B[0].dataset.tab,url=C.base?C.base+encodeURIComponent(tab)+".csv":`https://docs.google.com/spreadsheets/d/${C.id}/export?format=csv&gid=${(C.tabs||{})[tab]}`;
fetch(url,{credentials:"omit"}).then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>{const A=toRows(csv(t));if(!A)return;
for(const e of B){const L=A.filter(r=>r.page===e.dataset.page);if(!L.length)continue;const o={only:e.dataset.only,skip:e.dataset.skip,bare:"bare" in e.dataset},h=e.dataset.intro!=null?intro(L,e.dataset.root):sections(L,e.dataset.root,o);const x=document.createElement(e.tagName);x.innerHTML=h;if(x.innerHTML!==e.innerHTML&&(h||e.dataset.intro!=null))e.innerHTML=h}}).catch(e=>console.info("Showing built-in text:",e));
})(typeof window==="undefined"?globalThis:window);
