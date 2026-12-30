// The menu, and small movements shared by every page
(()=>{const q=s=>document.querySelector(s),n=q(".top"),b=q(".tog"),foot=q(".foot"),hero=q(".sky")||q(".hero");document.documentElement.classList.add("js");
const open=v=>{n.classList.toggle("open",v);b.setAttribute("aria-expanded",v);document.documentElement.style.overflow=v?"hidden":""};
b.onclick=()=>open(!n.classList.contains("open"));addEventListener("keydown",e=>{if(e.key==="Escape"){if(n.classList.contains("open")){open(false);b.focus()}else if(n.contains(document.activeElement))document.activeElement.blur()}});matchMedia("(min-width:1121px)").addEventListener("change",()=>open(false));n.querySelectorAll(".sheetm a").forEach(a=>a.addEventListener("click",()=>open(false)));
// clear over the picture; hidden while reading down; back, in white, when scrolling up
let last=scrollY;const f=()=>{const y=scrollY,past=y>(hero?hero.offsetHeight-70:200),nb=q("[data-mood=night]"),pb=q("#phys");if(Math.abs(y-last)>6||!past){n.classList.toggle("away",past&&y>last&&!n.classList.contains("open"));last=y}n.classList.toggle("solid",past);n.classList.toggle("dark",!past&&!!nb&&nb.getAttribute("aria-pressed")==="true"&&pb.getAttribute("aria-pressed")!=="true")};
for(const e of[q("[data-mood=night]"),q("#phys")])if(e)new MutationObserver(f).observe(e,{attributes:true});addEventListener("scroll",f,{passive:true});f();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add("in")}}),{rootMargin:"0px 0px -6% 0px"});document.querySelectorAll(".card,.rv").forEach(x=>io.observe(x));
// photos open large on the same page
const d=document.createElement("dialog");d.className="big-photo";d.innerHTML='<img alt=""><p></p><button type="button">Close</button>';document.body.append(d);d.onclick=e=>{if(e.target===d||e.target.tagName==="BUTTON")d.close()};
document.addEventListener("click",e=>{const a=e.target.closest(".prints a");if(!a||e.metaKey||e.ctrlKey||!d.showModal)return;e.preventDefault();const i=a.querySelector("img");d.firstChild.src=a.href;d.firstChild.alt=i.alt;d.children[1].textContent=i.alt;d.showModal()})})();
