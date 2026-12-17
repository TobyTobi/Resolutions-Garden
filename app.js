/* Set the colour mode before the data loads, so the page does not flash. */
(function(){let m;try{m=localStorage.getItem("garden-theme")}catch(e){}
  document.documentElement.dataset.theme=m||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark")})();

fetch("data.json?v=fc30845d").then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(DATA=>{
const NS="http://www.w3.org/2000/svg";
const REDUCED=matchMedia("(prefers-reduced-motion: reduce)").matches;
const REG=["Northeast","Midwest","South","West"];
const SHORT={"Time Management/Organization":"Time & Order","Family/Friends/Relationships":"Family & Friends","Education/Training":"Education","Recreation & Leisure":"Recreation"};
const short=c=>SHORT[c]||c;
const DAYS=DATA.days, PEAK=[DAYS.indexOf("2014-12-31"),DAYS.indexOf("2015-01-01")];
const pct=(v,dp)=>(v*100).toFixed(dp??(v<.1?1:0))+"%";
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

let gender="all", focus=null, S=DATA.slices.all;
const GLABEL={all:"Everyone",female:"Women",male:"Men"};

/* ---------- colour: one rose hue, deep (small share) to pale (large share) ---------- */
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const rgb=a=>`rgb(${a.join(",")})`;
let THEME=(()=>{try{const s=localStorage.getItem("garden-theme");if(s)return s}catch(e){}return matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"})();
document.documentElement.dataset.theme=THEME;
const PAL={
  dark:{stem:["#2f5240","#9cc7a9"],leaf:["#3d6a4f","#9cc7a9"],rib:"#2d4c3a",sepal:"#5f8f6f",shadow:["#05060f",.6],hl:.12,lightMix:[255,246,240],deepMix:[34,22,46],
    band:["#e9c46a",.09],grid:["#fff",.05],base:["#fff",.16],dot:"#efe7d6",dotRing:"#101228",axis:"#666385",hot:"#fff6ee",women:"#f3b443",men:"#9d8cf0",stamen:["#f6e3a6","#2a2038"]},
  light:{stem:["#3f6e52","#7fb08f"],leaf:["#4c7f5f","#8dbd9c"],rib:"#2d4c3a",sepal:"#5f8f6f",shadow:["#2a2d55",.22],hl:.18,lightMix:[255,250,246],deepMix:[60,30,60],
    band:["#9a6b00",.08],grid:["#1e2142",.07],base:["#1e2142",.22],dot:"#1e2142",dotRing:"#fbfbfd",axis:"#8b8da3",hot:"#1e2142",women:"#b06a00",men:"#5b46c9",stamen:["#d9a93a","#3a2a3e"]}};
const P_=()=>PAL[THEME];
const RAMPS_L={all:[[246,196,208],[214,104,138],[122,30,72]],female:[[250,214,150],[214,140,38],[124,70,8]],male:[[204,196,252],[130,110,226],[52,36,128]]};
const ramp=()=>(THEME==="light"?RAMPS_L:RAMPS)[gender];
const RAMPS={all:[[125,58,88],[198,96,122],[255,214,204]],female:[[120,70,18],[212,140,38],[255,226,160]],male:[[60,46,128],[128,108,224],[222,214,255]]}, DOM=[.12,.40];
function tone(v){
  const [R0,R1,R2]=ramp(),Q=P_();
  const t=Math.max(0,Math.min(1,(v-DOM[0])/(DOM[1]-DOM[0])));
  const base=t<.5?mix(R0,R1,t*2):mix(R1,R2,(t-.5)*2);
  return {base:rgb(base),light:rgb(mix(base,Q.lightMix,.25)),deep:rgb(mix(base,Q.deepMix,THEME==="light"?.3:.5)),vein:rgb(mix(base,[40,20,40],.6))};
}

/* ---------- scales (fixed across filters) ---------- */
const MAXS=Math.max(...Object.values(DATA.slices).flatMap(s=>s.cats.flatMap(c=>c.petals.map(p=>p.share))));
const PL=s=>Math.max(13,120*Math.sqrt(s/MAXS));
const STEM=l=>360*l;
const FAN=[-51,-17,17,51];

function petalD(L){const W=L*.44;return `M0 0 C${W*.55} ${-L*.12} ${W*1.02} ${-L*.5} ${W*.82} ${-L*.82} Q${W*.52} ${-L*1.02} ${W*.14} ${-L*.97} Q${W*.05} ${-L*.92} 0 ${-L*.9} Q${-W*.05} ${-L*.92} ${-W*.14} ${-L*.97} Q${-W*.52} ${-L*1.02} ${-W*.82} ${-L*.82} C${-W*1.02} ${-L*.5} ${-W*.55} ${-L*.12} 0 0Z`}
function bez(p0,p1,p2,p3,t){const u=1-t;return[u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]}
function rot(x,y,deg){const a=deg*Math.PI/180;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]}
const STAR="M0 -5.2 L1.3 -1.3 L5.2 0 L1.3 1.3 L0 5.2 L-1.3 1.3 L-5.2 0 L-1.3 -1.3Z";

let UID=0;
function defsFor(svg){
  const d=el("defs",{},svg);
  const f=el("filter",{id:svg.id+"-paint",x:"-40%",y:"-40%",width:"180%",height:"180%"},d);
  el("feTurbulence",{type:"fractalNoise",baseFrequency:".05",numOctaves:"2",seed:"11",result:"n"},f);
  el("feDisplacementMap",{in:"SourceGraphic",in2:"n",scale:"2.4",xChannelSelector:"R",yChannelSelector:"G",result:"d"},f);
  el("feDropShadow",{in:"d",dx:"0",dy:"3",stdDeviation:"4","flood-color":P_().shadow[0],"flood-opacity":P_().shadow[1]},f);
  const sg=el("linearGradient",{id:svg.id+"-stem",x1:"0",y1:"1",x2:"0",y2:"0"},d);
  el("stop",{offset:"0","stop-color":P_().stem[0]},sg);el("stop",{offset:"1","stop-color":P_().stem[1]},sg);
  const lg=el("linearGradient",{id:svg.id+"-leaf",x1:"0",y1:"0",x2:"1",y2:"0"},d);
  el("stop",{offset:"0","stop-color":P_().leaf[0]},lg);el("stop",{offset:"1","stop-color":P_().leaf[1]},lg);
  return d;
}

function drawFlower(svg,defs,c,x,y,o){
  const g=el("g",{class:"flower"},svg);
  const h=STEM(c.late), bend=o.bend, tilt=o.tilt;
  const p0=[x,y],p1=[x-7,y-h*.42],p2=[x+bend*.28,y-h*.84],p3=[x+bend,y-h];
  const [hx,hy]=p3;
  const info={g,x,y,hx,hy,tilt,h,tips:[]};
  if(o.hit!==false)info.hit=el("rect",{class:"hit",x:x-34,y:y-h,width:96,height:h+56},g);
  const sg=el("g",{},g); info.stemG=sg;
  const L=[],R=[];
  for(let k=0;k<=32;k++){const t=k/32,a=bez(p0,p1,p2,p3,Math.max(0,t-.01)),b=bez(p0,p1,p2,p3,Math.min(1,t+.01)),m=bez(p0,p1,p2,p3,t);
    const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,w=(2.2-1.3*t)/2;L.push([m[0]-dy/n*w,m[1]+dx/n*w]);R.push([m[0]+dy/n*w,m[1]-dx/n*w])}
  const pts=a=>a.map(p=>p.map(v=>v.toFixed(1)).join(" ")).join("L");
  el("path",{d:"M"+pts(L)+"L"+pts(R.reverse())+"Z",fill:`url(#${svg.id}-stem)`},sg);
  [[.26,o.side??1,27],[.5,-(o.side??1),c.n>150?21:0]].forEach(([t,s,len])=>{
    if(!len)return;
    const m=bez(p0,p1,p2,p3,t),a=bez(p0,p1,p2,p3,t+.02),ang=Math.atan2(a[1]-m[1],a[0]-m[0])*180/Math.PI+(s>0?62:-62);
    const lg=el("g",{transform:`translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${ang.toFixed(1)}) scale(1 ${s>0?-1:1})`},sg);
    el("path",{d:`M0 0 C${len*.25} ${-len*.28} ${len*.72} ${-len*.3} ${len} 0 C${len*.7} ${len*.2} ${len*.25} ${len*.18} 0 0Z`,fill:`url(#${svg.id}-leaf)`,opacity:.92},lg);
    el("path",{d:`M1 0 Q${len*.5} ${-len*.04} ${len*.94} 0`,stroke:"#2d4c3a","stroke-width":.6,fill:"none",opacity:.8},lg);
  });
  if(o.tufts!==false)[-8,-3,3,8].forEach((d,k)=>el("line",{class:"tuft",x1:x+d,y1:y,x2:x+d*1.6+(k%2?2:-2),y2:y-5-(k%2)*3},g));
  const head=el("g",{transform:`translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${tilt})`},g); info.head=head;
  const sep=el("g",{},head);
  [150,180,210].forEach(a=>{const gg=el("g",{transform:`rotate(${a})`},sep);el("path",{d:"M0 0 C3 -3 2.5 -8 0 -11 C-2.5 -8 -3 -3 0 0Z",fill:"#5f8f6f"},gg)});
  info.sep=sep;
  const paint=el("g",{filter:`url(#${svg.id}-paint)`},head);
  info.petals=[];
  [0,3,1,2].forEach(j=>{
    const p=c.petals[j], Lp=PL(p.share), T=tone(p.rshare), W=Lp*.44, id="g"+(UID++);
    const gr=el("linearGradient",{id,x1:".5",y1:"1",x2:".5",y2:"0"},defs);
    el("stop",{offset:"0","stop-color":T.deep},gr);el("stop",{offset:".5","stop-color":T.base},gr);
    el("stop",{offset:".9","stop-color":T.light},gr);el("stop",{offset:"1","stop-color":T.light,"stop-opacity":".9"},gr);
    const pg=el("g",{class:"petal-g",transform:`rotate(${FAN[j]})`,"data-r":p.r,tabindex:o.interactive===false?-1:0,
      "aria-label":`${c.cat}, ${p.r}: ${pct(p.share)} of the region's tweets, ${pct(p.rshare)} of the category`},paint);
    const sc=el("g",{},pg);
    el("path",{d:petalD(Lp),fill:`url(#${id})`},sc);
    el("path",{class:"hl",d:petalD(Lp*.8),fill:"#fff",opacity:P_().hl,transform:`translate(${(-W*.14).toFixed(1)} ${(-Lp*.08).toFixed(1)}) scale(.42 1)`},sc);
    el("path",{class:"vein",d:`M0 ${-Lp*.06} Q1 ${-Lp*.5} 0 ${-Lp*.86}`,stroke:T.vein,opacity:.5},sc);
    el("path",{class:"vein",d:`M0 ${-Lp*.08} Q${W*.34} ${-Lp*.45} ${W*.44} ${-Lp*.76}`,stroke:T.vein,opacity:.32},sc);
    el("path",{class:"vein",d:`M0 ${-Lp*.08} Q${-W*.34} ${-Lp*.45} ${-W*.44} ${-Lp*.76}`,stroke:T.vein,opacity:.32},sc);
    el("path",{class:"edge",d:petalD(Lp),stroke:T.light,opacity:.5},sc);
    const [lx,ly]=rot(0,-Lp,FAN[j]),[gx,gy]=rot(lx,ly,tilt);
    info.tips[j]={x:hx+gx,y:hy+gy,L:Lp,dir:FAN[j]+tilt};
    info.petals[j]={pg,sc,p};
  });
  const st=el("g",{},head);
  for(let k=0;k<9;k++){const a=k/9*Math.PI*2-Math.PI/2;el("circle",{cx:(Math.cos(a)*5.2).toFixed(1),cy:(Math.sin(a)*5.2).toFixed(1),r:1.1,fill:P_().stamen[0],opacity:.9},st)}
  el("circle",{r:3.4,fill:P_().stamen[1],stroke:P_().stamen[0],"stroke-width":.8},st);
  info.stamen=st;
  info.vals=c.petals.map((p,j)=>{const t=info.tips[j],a=t.dir*Math.PI/180;
    const tx=el("text",{class:"val",x:(t.x+Math.sin(a)*13).toFixed(1),y:(t.y-Math.cos(a)*13).toFixed(1),"text-anchor":"middle","dominant-baseline":"middle","data-r":p.r},g);
    tx.textContent=pct(p.share);return tx});
  return info;
}

/* ---------- summary sentence ---------- */
function renderSummary(){
  return;
  const n=v=>`<span class="n">${v}</span>`;
  const e=document.getElementById("summary");
  if(gender==="all") e.innerHTML=`${n(S.N.toLocaleString())} resolutions in 13 days. Women wrote ${n(pct(DATA.fem,1))} of them, and ${n(pct(S.late))} arrived on New Year's Eve or New Year's Day.`;
  else e.innerHTML=`${n(S.N.toLocaleString())} resolutions written by ${gender==="female"?"women":"men"}, ${n(pct(S.N/DATA.NALL,1))} of all tweets. Of these, ${n(pct(S.late))} arrived on New Year's Eve or New Year's Day.`;
}

/* ---------- garden ---------- */
const G=document.getElementById("garden");
/* Five equal columns across the 1066-unit width. Each stem sits at the centre of its column. */
const COLW=1066/5, X0=COLW/2, ROWS=[374,842];
const TILT=[6,10,4,8,12,5,9,7,11,6], BEND=[22,30,18,34,24,28,20,32,26,22];
let FL=[], MK=[];
function buildGarden(){
  G.innerHTML="";UID=0;const GD=defsFor(G);
  ROWS.forEach(y=>el("line",{class:"ground",x1:0,x2:1066,y1:y,y2:y},G));
  FL=S.cats.map((c,i)=>{
    const x=X0+(i%5)*COLW, y=ROWS[Math.floor(i/5)];
    const f=drawFlower(G,GD,c,x,y,{bend:BEND[i],tilt:TILT[i],side:i%2?1:-1});
    el("text",{class:"name",x,y:y+29,"text-anchor":"middle"},f.g).textContent=short(c.cat);
    const mt=el("text",{class:"meta",x,y:y+47,"text-anchor":"middle"},f.g);
    if(gender==="all"){const fw=c.f/(c.f+c.m);mt.innerHTML=`${c.n.toLocaleString()} tweets, <tspan class="${fw>=.5?"w":"m"}">${pct(fw>=.5?fw:1-fw)} ${fw>=.5?"women":"men"}</tspan>`}
    else mt.innerHTML=`${c.n.toLocaleString()} tweets by <tspan class="${gender==="female"?"w":"m"}">${gender==="female"?"women":"men"}</tspan>`;
    f.c=c;return f;
  });
  MK=[];
  wire();applyFocus();
}

/* ---------- notes (computed from all tweets) ---------- */
const A=DATA.slices.all;
const cand=[];A.cats.forEach((c,ci)=>c.petals.forEach((p,j)=>{if(p.n>=15)cand.push({ci,j,c,p,fw:p.f/(p.f+p.m),idx:p.share/c.nat})}));
const menMax=cand.reduce((a,b)=>b.fw<a.fw?b:a), womenMax=cand.reduce((a,b)=>b.fw>a.fw?b:a);
const idxMax=cand.filter(x=>x.p.n>=25).reduce((a,b)=>b.idx>a.idx?b:a);
const early=A.cats.map((c,ci)=>({c,ci})).reduce((a,b)=>b.c.late<a.c.late?b:a);
const NOTES=[
  {k:"petal",ci:menMax.ci,j:menMax.j,t:`${short(menMax.c.cat)} in the ${menMax.p.r} is ${pct(1-menMax.fw)} men`,s:`${menMax.p.m} of its ${menMax.p.n} tweets came from men, the most male petal in the garden.`},
  {k:"petal",ci:womenMax.ci,j:womenMax.j,t:`${short(womenMax.c.cat)} in the ${womenMax.p.r} is ${pct(womenMax.fw)} women`,s:`${womenMax.p.f} of ${womenMax.p.n} tweets came from women, the most female petal.`},
  {k:"petal",ci:idxMax.ci,j:idxMax.j,t:`The ${idxMax.p.r} cares more about ${short(idxMax.c.cat).toLowerCase()}`,s:`${pct(idxMax.p.share,1)} of its tweets, against ${pct(idxMax.c.nat,1)} across the US: ${idxMax.idx.toFixed(2)} times the national share.`},
  {k:"stem",ci:early.ci,t:`${short(early.c.cat)} is planned early`,s:`Only ${pct(early.c.late)} of these tweets came on the last two days, against ${pct(A.late)} overall. It has the shortest stem.`}
];
document.getElementById("notes").innerHTML=NOTES.map((n,k)=>`<li data-k="${k}" tabindex="0"><span class="g">✦</span><div class="t">${esc(n.t)}</div></li>`).join("");
document.querySelectorAll("#notes li").forEach(li=>{const k=+li.dataset.k;
  li.addEventListener("pointerenter",()=>{if(gender==="all"){MK[k]?.classList.add("pulse");setActive(NOTES[k].ci,NOTES[k].j)}});
  li.addEventListener("pointerleave",()=>{MK[k]?.classList.remove("pulse");restoreActive()});
  const go=e=>{e.stopPropagation();document.activeElement?.blur();if(gender!=="all"){setGender("all");setTimeout(()=>openNote(k),REDUCED?0:1500)}else openNote(k)};
  li.addEventListener("click",go);li.addEventListener("keydown",e=>{if(e.key==="Enter")go(e)})});
function openNote(k){
  const n=NOTES[k],f=FL[n.ci];
  const t=n.k==="petal"?f.petals[n.j].pg:f.stamen;
  t.scrollIntoView?.({block:"nearest"});
  const b=t.getBoundingClientRect();
  if(n.k==="petal")show("petal",n.ci,n.j,b.right,b.top,true);else show("cat",n.ci,null,b.right+30,b.top,true);
}

/* ---------- card parts ---------- */
const who=()=>gender==="all"?"":gender==="female"?" by women":" by men";
const ord=n=>n+(["th","st","nd","rd"][n]||"th");
const dayName=i=>i===PEAK[0]?"31 Dec":i===PEAK[1]?"1 Jan":(+DAYS[i].slice(8))+(i<PEAK[0]?" Dec":" Jan");
const lastTwo=(d,n)=>pct((d[PEAK[0]]+d[PEAK[1]])/Math.max(1,n));
function cmpUS(p,c){const d=(p.share-c.nat)*100,k=Math.abs(d)<.05?"eq":d>0?"up":"dn";
  return {k,arrow:k==="up"?"▲":k==="dn"?"▼":"●",text:k==="eq"?`level with the US share of ${pct(c.nat,1)}`:`${Math.abs(d).toFixed(1)} pts ${k==="up"?"over":"under"} the US share of ${pct(c.nat,1)}`,idx:Math.round(p.share/c.nat*100)}}

/* ---------- whisper ---------- */
function tipPetal(ci,j){const c=S.cats[ci],p=c.petals[j],u=cmpUS(p,c);
  return `<div class="a">${esc(c.cat)} in the ${p.r}</div>
  <div class="b"><strong>${pct(p.share,1)}</strong><span>of its tweets${who()} (${p.n.toLocaleString()} of ${S.regionN[p.r].toLocaleString()})</span></div>
  <div class="c"><i class="${u.k}">${u.arrow}</i>${u.text}</div><div class="d">Click for details and tweets</div>`}
function tipCat(ci){const c=S.cats[ci];
  return `<div class="a">${esc(c.cat)}, all regions</div>
  <div class="b"><strong>${c.n.toLocaleString()}</strong><span>tweets${who()}, ${pct(c.nat,1)} of all</span></div>
  <div class="c">${pct(c.late)} came on 31 Dec or 1 Jan</div><div class="d">Click for details and tweets</div>`}

/* ---------- panel parts ---------- */
function chart(series){
  const w=338,h=106,pb=18,pt=18,n=DAYS.length,X=i=>3+i*(w-6)/(n-1);
  const ymax=Math.max(1,...series.flatMap(s=>s.v)),Y=v=>h-pb-(v/ymax)*(h-pb-pt);
  const x0=X(PEAK[0]-.5),x1=X(PEAK[1]+.5);
  let s=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="display:block">`;
  s+=`<rect x="${x0}" y="2" width="${x1-x0}" height="${h-pb-2}" fill="${P_().band[0]}" opacity="${P_().band[1]}" rx="2"/>`;
  [.5,1].forEach(q=>s+=`<line x1="0" x2="${w}" y1="${Y(ymax*q)}" y2="${Y(ymax*q)}" stroke="${P_().grid[0]}" stroke-opacity="${P_().grid[1]}"/>`);
  s+=`<line x1="0" x2="${w}" y1="${Y(0)}" y2="${Y(0)}" stroke="${P_().base[0]}" stroke-opacity="${P_().base[1]}"/>`;
  let pk={v:-1};
  series.forEach(se=>{const pts=se.v.map((v,i)=>`${X(i).toFixed(1)} ${Y(v).toFixed(1)}`);
    s+=`<path d="M${pts.join("L")}L${X(n-1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="${se.c}" opacity="${series.length>1?.12:.18}"/>`;
    s+=`<path d="M${pts.join("L")}" fill="none" stroke="${se.c}" stroke-width="2" stroke-linejoin="round"/>`;
    se.v.forEach((v,i)=>{if(v>pk.v)pk={v,i}})});
  const L=X(pk.i)>140;
  s+=`<circle cx="${X(pk.i)}" cy="${Y(pk.v)}" r="3.5" fill="${P_().dot}" stroke="${P_().dotRing}" stroke-width="2"/><text x="${X(pk.i)+(L?-8:8)}" y="${Y(pk.v)+4}" font-size="13.5" fill="${P_().dot}" text-anchor="${L?"end":"start"}">${pk.v} on ${dayName(pk.i)}</text>`;
  s+=`<text x="1" y="${h-2}" font-size="13" fill="${P_().axis}">21 Dec</text><text x="${w-1}" y="${h-2}" font-size="13" fill="${P_().axis}" text-anchor="end">2 Jan</text>`;
  return s+"</svg>";
}
function miniFlower(c,cur){
  let s=`<svg width="128" height="91" viewBox="-59 -78 118 84" aria-hidden="true">`;
  [0,3,1,2].forEach(j=>{const q=c.petals[j];s+=`<g transform="rotate(${FAN[j]})"><path d="${petalD(PL(q.share)*.6)}" fill="${tone(q.rshare).base}" opacity="${!cur||q.r===cur?1:.4}" ${q.r===cur?`stroke="${P_().hot}" stroke-width="1.2"`:""}/></g>`});
  return s+`<circle r="3.2" fill="${P_().stamen[1]}" stroke="${P_().stamen[0]}" stroke-width=".8"/></svg>`;
}
function regionTable(c,cur){
  const mx=Math.max(...c.petals.map(p=>p.share),c.nat)*1.05;
  return `<div class="ptbl"><span class="th l">Region</span><span class="th" style="grid-column:span 2">Share of its tweets</span><span class="th">Of category</span>
  ${c.petals.map(p=>{const on=p.r===cur?" on":"";return `<span class="${on}">${p.r}</span><span class="ptrk"><i style="width:${p.share/mx*100}%;background:${tone(p.rshare).base};opacity:${!cur||on?1:.5}"></i><b style="left:${c.nat/mx*100}%"></b></span><span class="r${on}">${pct(p.share,1)}</span><span class="r${on}">${pct(p.rshare)}</span>`}).join("")}
  </div><div class="pcap">Dashed line: US share. Bar colour is the petal colour.</div>`;
}
function gender_(f,m){const t=f+m||1;return `<div class="gsplit"><i style="flex:${f};background:var(--women)"></i><i style="flex:${m};background:var(--men)"></i></div>
  <div class="glab"><span><i style="background:var(--women)"></i>Women ${pct(f/t)} <small>(${f})</small></span><span><i style="background:var(--men)"></i>Men ${pct(m/t)} <small>(${m})</small></span></div>`}
const head=(k,name)=>`<div class="top"><span class="k">${k}</span><button class="x" aria-label="Close details">×</button></div><div class="nm">${esc(name)}</div>`;

function panelPetal(ci,j){
  const c=S.cats[ci],p=c.petals[j],pa=A.cats[ci].petals[j],u=cmpUS(p,c);
  let pk=0;p.daily.forEach((v,i)=>{if(v>p.daily[pk])pk=i});
  return `<div class="in"><div class="blk">${head(`${p.r}, ${ord(p.rank)} of 4 regions`,c.cat)}
    <div class="hero"><div><div class="big">${pct(p.share,1)}</div><div class="sub">of ${p.r} tweets${who()} <span>(${p.n.toLocaleString()} of ${S.regionN[p.r].toLocaleString()})</span></div></div>${miniFlower(c,p.r)}</div>
    <p class="say">${u.text[0].toUpperCase()+u.text.slice(1)}, index ${u.idx}. The ${p.r} wrote <b>${pct(p.rshare)}</b> of all ${esc(short(c.cat).toLowerCase())} tweets${who()}.</p></div>
    <div class="blk"><h4>By region</h4>${regionTable(c,p.r)}</div>
    <div class="blk"><h4>Who wrote it <span>all tweets, ${p.r}</span></h4>${gender_(pa.f,pa.m)}
    <div class="facts"><div><b>${lastTwo(p.daily,p.n)}</b>on 31 Dec or 1 Jan</div><div><b>${p.daily[pk]}</b>busiest day, ${dayName(pk)}</div></div></div>
    <div class="blk"><h4>Tweets per day</h4>${chart([{v:p.daily,c:tone(p.rshare).base}])}<div class="pcap">Shaded: 31 Dec and 1 Jan.</div></div></div>`;
}
function panelCat(ci){
  const c=S.cats[ci],ca=A.cats[ci];
  const series=gender==="all"?[{v:c.dF,c:P_().women},{v:c.dM,c:P_().men}]:[{v:gender==="female"?c.dF:c.dM,c:gender==="female"?P_().women:P_().men}];
  const tot=c.dF.map((v,i)=>v+c.dM[i]),dl=gender==="all"?tot:gender==="female"?c.dF:c.dM;let pk=0;dl.forEach((v,i)=>{if(v>dl[pk])pk=i});
  return `<div class="in"><div class="blk">${head(`${ord(A.cats.indexOf(ca)+1)} of 10 categories`,c.cat)}
    <div class="hero"><div><div class="big">${c.n.toLocaleString()}</div><div class="sub">tweets${who()} <span>(${pct(c.nat,1)} of all)</span></div></div>${miniFlower(c,null)}</div>
    <p class="say"><b>${pct(c.late)}</b> of these tweets came on New Year's Eve or New Year's Day. Its signature words are <span class="words">${c.tags.map(x=>esc(x[0])).join(", ")}</span>.</p></div>
    <div class="blk"><h4>By region</h4>${regionTable(c,null)}</div>
    <div class="blk"><h4>Who wrote it <span>all tweets</span></h4>${gender_(ca.f,ca.m)}
    <div class="facts"><div><b>${pct(c.late)}</b>on 31 Dec or 1 Jan</div><div><b>${dl[pk]}</b>busiest day, ${dayName(pk)}</div></div></div>
    <div class="blk"><h4>Tweets per day ${gender==="all"?`<span><span style="color:var(--women)">women</span>, <span style="color:var(--men)">men</span></span>`:""}</h4>${chart(series)}<div class="pcap">Shaded: 31 Dec and 1 Jan.</div></div></div>`;
}

/* ---------- controller ---------- */
const tip=document.getElementById("tip"), panel=document.getElementById("panel");
let sel=null, hov=null;
function placeTip(x,y){const w=tip.offsetWidth,h=tip.offsetHeight,m=12,right=sel?panel.getBoundingClientRect().left:innerWidth;
  let L=x+18,T=y+14;if(L+w>right-m)L=x-w-18;if(L<m)L=m;if(T+h>innerHeight-m)T=innerHeight-h-m;tip.style.left=L+"px";tip.style.top=T+"px"}
function showTip(kind,ci,j,x,y){hov={kind,ci,j};tip.innerHTML=kind==="petal"?tipPetal(ci,j):tipCat(ci);placeTip(x,y);tip.classList.add("show");setActive(ci,kind==="petal"?j:null)}
function hideTip(){hov=null;tip.classList.remove("show");restoreActive()}
function openPanel(kind,ci,j){sel={kind,ci,j};hideTip();panel.innerHTML=kind==="petal"?panelPetal(ci,j):panelCat(ci);panel.scrollTop=0;
  panel.classList.add("open");panel.setAttribute("aria-hidden","false");setActive(ci,kind==="petal"?j:null);panel.querySelector(".x").focus({preventScroll:true})}
function closePanel(){if(!sel)return;sel=null;panel.classList.remove("open");panel.setAttribute("aria-hidden","true");restoreActive()}
function restoreActive(){if(sel)setActive(sel.ci,sel.kind==="petal"?sel.j:null);else clearActive()}
// compatibility for notes, filters and replay
function show(kind,ci,j,x,y,pin){pin?openPanel(kind,ci,j):showTip(kind,ci,j,x,y)}
function hide(force){hideTip();if(force)closePanel()}
panel.addEventListener("click",e=>{e.stopPropagation();if(e.target.closest(".x"))closePanel()});
document.addEventListener("click",e=>{if(sel&&!e.target.closest(".controls"))closePanel()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){hideTip();closePanel()}});
addEventListener("scroll",()=>{if(hov)hideTip()},{passive:true});

function setActive(ci,j){
  G.classList.add("hovering");
  FL.forEach((f,k)=>{const on=k===ci;f.g.classList.toggle("active",on);f.g.classList.toggle("has-hot",on&&j!=null);f.petals.forEach((pe,jj)=>pe.pg.classList.toggle("hot",on&&jj===j))});
}
function clearActive(){G.classList.remove("hovering");FL.forEach(f=>{f.g.classList.remove("active","has-hot");f.petals.forEach(pe=>pe.pg.classList.remove("hot"))})}

function wire(){
  FL.forEach((f,ci)=>{
    f.petals.forEach((pe,j)=>{
      const P=pe.pg;
      P.addEventListener("pointerenter",e=>showTip("petal",ci,j,e.clientX,e.clientY));
      P.addEventListener("pointermove",e=>{if(hov&&hov.kind==="petal"&&hov.ci===ci&&hov.j===j)placeTip(e.clientX,e.clientY)});
      P.addEventListener("pointerleave",hideTip);
      P.addEventListener("click",e=>{e.stopPropagation();openPanel("petal",ci,j)});
      P.addEventListener("focus",()=>{const b=P.getBoundingClientRect();showTip("petal",ci,j,b.right,b.top)});
      P.addEventListener("blur",hideTip);
      P.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openPanel("petal",ci,j)}});
    });
    [f.hit,f.stamen].forEach(t=>{
      t.addEventListener("pointerenter",e=>showTip("cat",ci,null,e.clientX,e.clientY));
      t.addEventListener("pointermove",e=>{if(hov&&hov.kind==="cat"&&hov.ci===ci)placeTip(e.clientX,e.clientY)});
      t.addEventListener("pointerleave",hideTip);
      t.addEventListener("click",e=>{e.stopPropagation();openPanel("cat",ci,null)});
    });
  });
}

/* ---------- filters ---------- */
function seg(id,items,onPick){
  const box=document.getElementById(id);
  items.forEach(([v,label,dot],k)=>{const b=document.createElement("button");b.innerHTML=(dot?`<i style="background:${dot}"></i>`:"")+label;b.dataset.v=v;if(!k)b.className="on";
    b.onclick=e=>{e.stopPropagation();box.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));onPick(v)};box.appendChild(b)});
  return box;
}
function applyFocus(){FL.forEach(f=>{f.petals.forEach(pe=>pe.pg.classList.toggle("faded",!!focus&&pe.p.r!==focus));f.vals.forEach(v=>v.classList.toggle("show",!!focus&&v.dataset.r===focus))})}
seg("segRegion",[["all","All"],...REG.map(r=>[r,r])],v=>{focus=v==="all"?null:v;applyFocus()});
const gBox=seg("segGender",[["all","Everyone"],["female","Women","var(--women)"],["male","Men","var(--men)"]],v=>setGender(v,true));
function setGender(v,fromUI){
  gender=v;S=DATA.slices[v];
  if(!fromUI)gBox.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.v===v));
  hide(true);renderSummary();buildGarden();drawLegend();play(.7);
}

/* ---------- legend ---------- */
function drawLegend(){
  const S2=document.getElementById("legend");S2.innerHTML="";const D=defsFor(S2);const keep=UID;UID=90000;
  const rp=ramp().map(rgb);document.getElementById("rampWord").textContent=THEME==="light"?"Deeper means larger.":"Paler means larger.";document.getElementById("ramp").style.background=`linear-gradient(90deg,${rp[0]},${rp[1]} 50%,${rp[2]})`;
  const ex={cat:"Example",n:400,nat:.16,late:.52,petals:REG.map((r,k)=>({r,share:.16,rshare:[.14,.21,.30,.38][k],f:50,m:50,n:100}))};
  const f=drawFlower(S2,D,ex,128,282,{bend:26,tilt:0,side:-1,hit:false,interactive:false});
  f.vals.forEach(v=>v.remove());
  const t=(x,y,s,cl="lg-t",a="start")=>{const e=el("text",{class:cl,x,y,"text-anchor":a},S2);e.textContent=s;return e};
  REG.forEach((r,k)=>{const p=f.tips[k],a=p.dir*Math.PI/180;t(p.x+Math.sin(a)*14,p.y-Math.cos(a)*14,r,"lg-s",k<2?"end":"start")});
  const tp=f.tips[3];el("path",{class:"lg-line",d:`M${tp.x-10} ${tp.y+18} L${tp.x+20} ${tp.y+18}`},S2);
  t(tp.x+24,tp.y+16,"length: share","lg-t");t(tp.x+24,tp.y+31,"of the region's","lg-t");t(tp.x+24,tp.y+46,"tweets","lg-t");
  const R=PL(.16);el("path",{class:"lg-line",d:`M${f.hx+R*.55} ${f.hy-R*.25} L${f.hx+R+12} ${f.hy+30} L330 ${f.hy+30}`},S2);
  t(330,f.hy+26,"colour: region's share","lg-t","end");t(330,f.hy+43,"of the category","lg-t","end");
  el("path",{class:"lg-line",d:`M100 282 L100 ${f.hy}`,"stroke-dasharray":"2 3"},S2);
  el("path",{class:"lg-line",d:`M96 ${f.hy} L104 ${f.hy} M96 282 L104 282`},S2);
  t(92,(282+f.hy)/2-8,"stem height","lg-t","end");t(92,(282+f.hy)/2+8,"share on the","lg-s","end");t(92,(282+f.hy)/2+23,"last two days","lg-s","end");
  el("line",{class:"ground",x1:6,x2:334,y1:282,y2:282},S2);
  UID=keep;
}
drawLegend();

/* ---------- entrance animation ---------- */
const easeOut=t=>1-Math.pow(1-t,3), easeBack=t=>{const c1=1.5,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
const c01=v=>Math.max(0,Math.min(1,v));
let animId=0;
function play(speed=1){
  const id=++animId, all=FL;
  if(REDUCED){MK.forEach(m=>m.style.opacity=1);return}
  const k=1/speed;
  requestAnimationFrame(t0=>{
    function step(now){
      if(id!==animId)return;
      const t=(now-t0)*speed;let done=true;
      all.forEach((f,i)=>{
        const d=t-i*110,s=easeOut(c01(d/750));
        f.stemG.setAttribute("transform",`translate(${f.x} ${f.y}) scale(1 ${Math.max(.001,s)}) translate(${-f.x} ${-f.y})`);
        f.head.setAttribute("transform",`translate(${(f.x+(f.hx-f.x)*s).toFixed(1)} ${(f.y+(f.hy-f.y)*s).toFixed(1)}) rotate(${f.tilt})`);
        f.sep.style.opacity=easeOut(c01((d-520)/400));f.stamen.style.opacity=c01((d-1100)/300);
        [0,3,1,2].forEach((j,q)=>f.petals[j].sc.setAttribute("transform",`scale(${Math.max(.001,easeBack(c01((d-640-q*70)/720)))})`));
        if(d<1900)done=false;
      });
      const md=c01((t-(all.length*110+1500))/500);MK.forEach(m=>m.style.opacity=md);
      if(!done||md<1)requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}
const themeBtn=document.getElementById("theme");
const SUN='<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="2.8" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M7 .8v1.6M7 11.6v1.6M.8 7h1.6M11.6 7h1.6M2.6 2.6l1.1 1.1M10.3 10.3l1.1 1.1M2.6 11.4l1.1-1.1M10.3 3.7l1.1-1.1" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
const MOON='<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M11.8 8.6A5.2 5.2 0 0 1 5.4 2.2a5.2 5.2 0 1 0 6.4 6.4Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';
function paintThemeBtn(){const l=THEME==="light";themeBtn.innerHTML=l?MOON:SUN;themeBtn.title=l?"Dark mode":"Light mode";themeBtn.setAttribute("aria-label",l?"Switch to dark mode":"Switch to light mode");themeBtn.setAttribute("aria-pressed",String(l))}
paintThemeBtn();
themeBtn.onclick=e=>{e.stopPropagation();THEME=THEME==="light"?"dark":"light";document.documentElement.dataset.theme=THEME;
  try{localStorage.setItem("garden-theme",THEME)}catch(_){}
  paintThemeBtn();hideTip();buildGarden();drawLegend();
  if(sel){panel.innerHTML=sel.kind==="petal"?panelPetal(sel.ci,sel.j):panelCat(sel.ci);setActive(sel.ci,sel.kind==="petal"?sel.j:null)}};
document.getElementById("replay").onclick=e=>{e.stopPropagation();hide(true);play()};

renderSummary();buildGarden();play();
}).catch(err=>{
  const g=document.getElementById("garden");
  const p=document.createElement("p");p.className="loaderr";
  p.textContent="The data did not load. Open this page from a web server (GitHub Pages or python -m http.server), not from the file on disk.";
  g.replaceWith(p);console.error(err);
});
