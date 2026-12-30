// Turns rows of the content sheet into HTML. Used when the site is built and again in the browser.
(function(g){
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const safe=(u,root)=>{u=String(u||"").trim();if(/^(https?:\/\/|mailto:)/i.test(u))return u;if(/^\/(?!\/)/.test(u))return root+u.slice(1);if(/^www\./i.test(u))return"https://"+u;return""};
const link=(u,t,root)=>{const h=safe(u,root);return h?`<a href="${esc(h)}">${t}</a>`:t};
const rich=(s,root)=>{let o="",p=0,m;const R=/\[([^\]]+)\]\(([^)\s]+)\)/g;s=String(s||"");while(m=R.exec(s)){o+=esc(s.slice(p,m.index))+link(m[2],esc(m[1]),root);p=R.lastIndex}return o+esc(s.slice(p))};
const yid=u=>(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/.exec(u||"")||[])[1];
const pic=(u,root)=>{const d=/drive\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/.exec(u||"");if(d)return"https://lh3.googleusercontent.com/d/"+d[1]+"=w1600";return safe(u,root)||(/^[\w .()-]+\.(webp|jpe?g|png)$/i.test(u||"")?root+"assets/photos/"+encodeURIComponent(u):"")};
const me=s=>s.replace(/Rajesh Kumar/g,"<b>Rajesh Kumar</b>");
const year=r=>{const m=[...r.text.matchAll(/\((20\d\d)\)/g)].pop();if(m)return m[1];const a=/arXiv:(\d\d)\d\d\./.exec(r.text);return a?"20"+a[1]:""};

const ARR='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5l5 5-5 5"/></svg>';
const whole=s=>/^\[[^\]]+\]\([^)\s]+\)\s*(\([^)]*\))?$/.test(s);
const talk=h=>h.replace(/``/g,"“").replace(/(“[^”]{6,}?(?:”|&quot;)|&quot;.{6,}?&quot;)/g,"<b>$1</b>");
const ini=s=>s.replace(/^(Mr|Ms|Mrs|Dr|Prof)\.?\s+/i,"").split(/[\s-]+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join("");
const yr=t=>(String(t).match(/(?:19|20)\d\d/g)||[]).pop()||"";
const big=L=>Math.max(...L.map(r=>r.text.replace(/\]\([^)]*\)/g,"").length));
const paper=(r,root,n)=>{const ed=/\s*\(Editor[’']?s[’']? Suggestion\)/i,t=r.title.replace(ed,"");return`<li><i>${n}</i><div>${ed.test(r.title)?"<em>Editors’ Suggestion</em>":""}<b>${r.link?link(r.link,esc(t),root):esc(t)}</b><span>${me(rich(r.text,root))}</span></div></li>`};
const row=(r,R,no)=>`<li><time>${no?"":esc(r.title)}</time><p>${talk(rich(r.text,R))}${r.link?" "+link(r.link,"Open link",R):""}</p></li>`;
const K={
paragraph:(L,R)=>'<div class="prose">'+L.map(r=>(r.title?`<h3>${esc(r.title)}</h3>`:"")+`<p>${rich(r.text,R)}</p>`).join("")+"</div>",
bullet:(L,R,v)=>{if(v==="chips"&&big(L)<130)return'<ul class="chipset">'+L.map(r=>"<li>"+r.text.split(/,\s*(?:and\s+)?/).map(x=>`<span>${rich(x,R)}</span>`).join("")+"</li>").join("")+"</ul>";
if(v==="people")return'<ul class="people">'+L.map(r=>{const m=/^\[([^\]]+)\]\(([^)\s]+)\),?\s*(\([^)]*\))?\s*(.*)$/.exec(r.text);return m?`<li><i aria-hidden="true">${esc(ini(m[1]))}</i><b>${link(m[2],esc(m[1]),R)}</b>${m[3]?`<em>${esc(m[3].slice(1,-1))}</em>`:""}<span>${esc(m[4])}</span></li>`:`<li><span>${rich(r.text,R)}</span></li>`}).join("")+"</ul>";
if(L.every(r=>r.link||whole(r.text)))return'<ul class="linkset">'+L.map(r=>`<li>${r.link?link(r.link,esc(r.text||r.link)+ARR,R):rich(r.text,R).replace("</a>",ARR+"</a>")}</li>`).join("")+"</ul>";
if(big(L)<72)return'<ul class="ticks">'+L.map(r=>`<li>${r.title?`<b>${esc(r.title)}</b> `:""}${rich(r.text,R)}</li>`).join("")+"</ul>";
return'<ol class="nums">'+L.map(r=>`<li>${r.title?`<b>${esc(r.title)}</b> `:""}${r.link?link(r.link,esc(r.text||r.link),R):talk(rich(r.text,R))}</li>`).join("")+"</ol>"},
number:(L,R)=>'<ol class="ruled">'+L.map(r=>`<li>${r.title?`<b>${esc(r.title)}</b> `:""}${rich(r.text,R)}</li>`).join("")+"</ol>",
dated:(L,R,v)=>{if(v==="steps"||L.length<9)return'<ol class="road">'+L.map(r=>row(r,R)).join("")+"</ol>";let y="",G=[];for(const r of L){const q=yr(r.title)||y;if(q!==y||!G.length)G.push([y=q,[]]);G[G.length-1][1].push(r)}return'<div class="years">'+G.map(([q,l])=>`<div><h3>${q}</h3><ol class="road">${l.map(r=>row(r,R)).join("")}</ol></div>`).join("")+"</div>"},
detail:(L,R)=>'<dl class="spec">'+L.map(r=>`<div><dt>${esc(r.title)}</dt><dd>${rich(r.text,R)}</dd></div>`).join("")+"</dl>",
card:(L,R)=>'<div class="tiles">'+L.map((r,i)=>`<article><i aria-hidden="true">${String(i+1).padStart(2,"0")}</i><h3>${link(r.link,esc(r.title),R)}</h3><p>${rich(r.text,R)}</p></article>`).join("")+"</div>",
paper:(L,R)=>{let n=L.length;const ol=l=>'<ol class="papers">'+l.map(r=>paper(r,R,n--)).join("")+"</ol>";if(L.length<7||L.some(r=>!year(r)))return ol(L);const Y=[...new Set(L.map(year))];return'<div class="years">'+Y.map(y=>`<div><h3>${y}</h3>${ol(L.filter(r=>year(r)===y))}</div>`).join("")+"</div>"},
quote:(L,R)=>L.length===1&&!L[0].title?`<blockquote class="lone">${rich(L[0].text,R)}</blockquote>`:'<div class="stick">'+L.map(r=>{const i=r.title.indexOf(","),n=i<0?r.title:r.title.slice(0,i),w=i<0?"":r.title.slice(i+1).trim();return`<figure><blockquote>${rich(r.text,R)}</blockquote>${n?`<figcaption><i aria-hidden="true">${esc(ini(n))}</i><span><b>${esc(n)}</b>${esc(w)}</span></figcaption>`:""}</figure>`}).join("")+"</div>",
video:(L,R)=>'<div class="films">'+L.map(r=>{const v=yid(r.link),t=`<b>${esc(r.title)}</b>${r.text?`<span>${esc(r.text)}</span>`:""}`;return v?`<a href="https://www.youtube.com/watch?v=${v}"><i><img loading="lazy" src="https://i.ytimg.com/vi/${v}/hqdefault.jpg" alt="" width="480" height="270"></i>${t}</a>`:`<p>${link(r.link,t,R)}</p>`}).join("")+"</div>",
photo:(L,R)=>'<div class="prints">'+L.map(r=>{const s=pic(r.link,R);return s?`<figure><a href="${esc(s)}"><img loading="lazy" src="${esc(s)}" alt="${esc(r.title)}"></a><figcaption>${esc(r.title)}${r.text?" "+esc(r.text):""}</figcaption></figure>`:""}).join("")+"</div>",
button:(L,R)=>'<p class="go">'+L.map(r=>{const h=safe(r.link,R);return h?`<a class="btn" href="${esc(h)}">${esc(r.title||r.text)}</a>`:""}).join("")+"</p>"};
const WIDE=/^(quote|video|photo|card|paper)$/;
function sections(rows,root,o){o=o||{};const S=new Map();for(const r of rows){if(r.as==="intro")continue;if(!S.has(r.section))S.set(r.section,[]);S.get(r.section).push(r)}
return[...S].map(([n,L])=>{let h="",i=0;while(i<L.length){let j=i;while(j<L.length&&L[j].as===L[i].as)j++;h+=(K[L[i].as]||K.paragraph)(L.slice(i,j),root,o.v);i=j}
return`<section class="${n?(L.some(r=>WIDE.test(r.as))||L.length>8?"wide":"split"):"wide bare"}">${n?`<h2>${esc(n)}</h2>`:""}<div>${h}</div></section>`}).join("")}
// a fact such as {n}, {n:Section} or {n:Section|Section}: counts the rows, so it stays right when the sheet changes
const fact=(s,rows)=>s.replace(/\{n(?::([^}]*))?\}/g,(m,q)=>rows.filter(r=>!/^(intro|button)$/.test(r.as)&&(!q||q.split("|").includes(r.section))).length);
const intro=(rows,root)=>rows.filter(r=>r.as==="intro").map(r=>rich(r.text,root)).join(" ");
function toRows(T){const H=(T[0]||[]).map(x=>String(x).trim().toLowerCase()),I=["page","section","show as","title or date","text","link"].map(k=>H.indexOf(k));if(I.some(i=>i<0))return null;return T.slice(1).map(r=>{const v=I.map(i=>String(r[i]==null?"":r[i]).trim());return{page:v[0],section:v[1],as:v[2].toLowerCase()||"paragraph",title:v[3],text:v[4],link:v[5]}}).filter(r=>r.page&&(r.title||r.text||r.link))}
function csv(t){const R=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const a=t[i];if(q){if(a==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=a}else if(a==='"')q=true;else if(a===","){r.push(c);c=""}else if(a==="\n"){r.push(c.replace(/\r$/,""));R.push(r);r=[];c=""}else c+=a}if(c||r.length){r.push(c);R.push(r)}return R}
g.SiteRender={fact,sections,intro,toRows,csv,esc};
if(typeof document==="undefined")return;
// newest text from the Google Sheet, if one is connected; otherwise the built-in text stays
const C=g.SHEET||{},B=[...document.querySelectorAll("[data-tab]")];if(!B.length||!(C.id||C.base))return;
const tab=B[0].dataset.tab,url=C.base?C.base+encodeURIComponent(tab)+".csv":`https://docs.google.com/spreadsheets/d/${C.id}/export?format=csv&gid=${(C.tabs||{})[tab]}`;
fetch(url,{credentials:"omit"}).then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>{const A=toRows(csv(t));if(!A)return;
for(const e of B){const L=A.filter(r=>r.page===e.dataset.page);if(!L.length)continue;const h=e.dataset.fact!=null?fact(e.dataset.fact,L):e.dataset.intro!=null?intro(L,e.dataset.root):sections(L,e.dataset.root,{v:e.dataset.v});const x=document.createElement(e.tagName);x.innerHTML=h;if(x.innerHTML!==e.innerHTML&&(h||e.dataset.intro!=null))e.innerHTML=h}}).catch(e=>console.info("Showing built-in text:",e));
})(typeof window==="undefined"?globalThis:window);
