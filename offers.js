/* NISHLAB festive offers. One file runs the theme, the prices and the countdown.
   It switches by India time on its own, and after the last date the normal site comes back.
   To stop everything early: remove the <script src="/offers.js"> line, or set ON to false. */
(function(){
"use strict";
var ON=true;
var T={
  xmasEnd:Date.parse("2026-12-31T00:00:00+05:30"),   /* 30 Dec, 11:59 pm IST */
  nyEnd:Date.parse("2027-01-01T00:00:00+05:30"),     /* 1 Jan, 12:00 am IST */
  workshopEnd:Date.parse("2027-01-09T12:00:00+05:30")
};
var FORM="https://docs.google.com/forms/d/e/1FAIpQLSfpgJ_Z2748lgW3c-Q0E2xXLykWBY_U9_z6o36z0snlyTnnYw/viewform";
var WA="https://wa.me/918424099617?text=",PAY="https://payments.nishlabcreations.online/";
/* fee = normal fee, xmas = Christmas fee (leave out for no Christmas discount) */
var COURSES=[
 {s:"autocad-professional",p:"ac",n:"AutoCAD",h:36,fee:5999,xmas:3999},
 {s:"solidworks-professional",p:"sw",n:"SolidWorks",h:48,fee:7999,xmas:5999},
 {s:"ansys-workbench-professional",p:"ansys",n:"ANSYS",h:48,fee:11999,xmas:5999},
 {s:"advanced-solidworks-spm",p:"spm",n:"SolidWorks SPM",h:40,fee:14999,xmas:5999},
 {s:"catia-v5-professional",p:"catia",n:"CATIA V5",h:48,fee:9999},
 {s:"creo-parametric",p:"creo",n:"Creo",h:48,fee:9999},
 {s:"fusion-360",p:"f360",n:"Fusion 360",h:30,fee:5999},
 {s:"keyshot",p:"keyshot",n:"KeyShot",h:20,fee:3999},
 {s:"python-for-engineers",p:"python",n:"Python",h:24,fee:3999},
 {s:"advanced-excel-vba-for-engineers",p:"vba",n:"Excel + VBA",h:18,fee:3999}
];
/* New Year combo: any PICK courses for COMBO. Courses under COMBO_MIN are left out,
   because two of them can cost less than the combo at normal fees. */
var COMBO=9999,COMBO_FIRST=5999,PICK=2,COMBO_MIN=5000;
var PAIR=COURSES.filter(function(c){return c.fee>=COMBO_MIN});

var skew=window.NISHLAB_PREVIEW_NOW?Date.parse(window.NISHLAB_PREVIEW_NOW)-Date.now():0;
function now(){return Date.now()+skew}
function phaseAt(t){return !ON||t>=T.nyEnd?"":t>=T.xmasEnd?"ny":"xmas"}
var phase=phaseAt(now());
var WS='<div class="f-ws"><div class="wrap"><span><b>Free online workshop:</b> AutoCAD and SolidWorks, Sat 9 Jan, 10 am to 12 pm IST</span><a href="'+FORM+'" target="_blank" rel="noopener">Reserve a free seat →</a></div></div>';
if(!phase){ /* normal site: only the workshop strip, until the workshop ends */
  var hd=document.querySelector("header");
  if(ON&&hd&&now()<T.workshopEnd){
    var st=document.createElement("style");
    st.textContent=".f-ws{background:#f4c95d;color:#1b1200;font-size:.96rem}.f-ws .wrap{display:flex;gap:6px 18px;align-items:center;justify-content:center;flex-wrap:wrap;padding-top:9px;padding-bottom:9px;text-align:center}.f-ws a{font-weight:600;color:#1b1200;padding:4px 0}";
    document.head.appendChild(st);hd.insertAdjacentHTML("beforebegin",WS);
    var wt=setInterval(function(){if(now()>=T.workshopEnd){clearInterval(wt);var w=document.querySelector(".f-ws");if(w)w.remove()}},1000);
  }
  return;
}
var end=phase==="xmas"?T.xmasEnd:T.nyEnd;
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var inr=function(v){return "₹"+v.toLocaleString("en-IN")};
var wa=function(t){return WA+encodeURIComponent(t)};
var root=document.documentElement;
root.classList.add("fest",phase);

var css=`
.xmas{--bg:#0a1713;--panel:#10221c;--panel-2:#162c25;--line:#294238;--muted:#a3b5ac;--steel:#b9d3c6;--hot:#ff5a4f;--gold:#f4c95d;--deep:#a3161f}
.ny{--bg:#080c20;--panel:#0f1534;--panel-2:#161e45;--line:#2c376b;--muted:#a6aed0;--steel:#b9c4ee;--hot:#f6c453;--gold:#f6c453;--deep:#1a2466}
.xmas header{background:rgba(10,23,19,.9)}.ny header{background:rgba(8,12,32,.9)}
.xmas .viewport{background:radial-gradient(120% 90% at 70% 30%,#1c3a30 0%,#10221c 60%,#0a1713 100%)}
.ny .viewport{background:radial-gradient(120% 90% at 70% 30%,#232f6e 0%,#0f1534 60%,#080c20 100%)}
.fest .node[aria-pressed=true],.fest .project{background:rgba(255,255,255,.05)}
.fest .band .mono{color:#2a0a05}
@media(max-width:1000px){.xmas header nav{background:#0a1713}.ny header nav{background:#080c20}}
.f-lights{position:absolute;left:0;right:0;top:100%;height:30px;pointer-events:none;overflow:hidden}
.f-lights svg{display:block;max-width:none;height:30px}
.f-lights .b{animation:f-tw 2.4s infinite}.f-lights .b:nth-child(3n){animation-delay:.8s}.f-lights .b:nth-child(3n+1){animation-delay:1.6s}
@keyframes f-tw{50%{opacity:.35}}
#f-fall{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15}
.f-ws{background:var(--gold);color:#1b1200;font-size:.96rem}
.f-ws .wrap{display:flex;gap:6px 18px;align-items:center;justify-content:center;flex-wrap:wrap;padding-top:9px;padding-bottom:9px;text-align:center}
.f-ws a{font-weight:600;color:#1b1200;padding:4px 0}
.f-offer{position:relative;margin-top:52px;border-radius:18px;overflow:hidden;background:var(--deep);color:#fff}
.xmas .f-offer{background:linear-gradient(120deg,#7d0f18,#b01c26)}
.ny .f-offer{background:linear-gradient(160deg,#0f1650,#2a2a86)}
.f-offer>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.f-in{position:relative;padding:38px 36px 34px}
.f-top{display:flex;justify-content:space-between;align-items:center;gap:24px 40px;flex-wrap:wrap}
.f-top>div:first-child{flex:1 1 380px}
.f-offer h2{font-size:clamp(2rem,4.6vw,3.3rem)}
.f-offer p{margin:12px 0 0;color:rgba(255,255,255,.88);max-width:54ch}
.f-cd{display:flex;gap:8px}
.f-cd div{background:rgba(0,0,0,.28);border-radius:12px;padding:12px 6px 10px;width:76px;text-align:center}
.f-cd b{display:block;font-family:var(--display);font-size:2.1rem;line-height:1;font-weight:800;font-variant-numeric:tabular-nums;color:var(--gold)}
.f-cd span{font-size:.8rem;color:rgba(255,255,255,.85)}
.ny .f-cd div{width:92px;padding:16px 6px 13px}.ny .f-cd b{font-size:2.9rem}
.f-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:26px}
.f-tile{display:flex;flex-direction:column;background:#fffaf0;color:#24130f;border-radius:12px;padding:18px}
.f-tile h3{font-size:1.12rem}
.f-tile small{color:#6b574f;font-size:.86rem}
.f-tile .now{font-family:var(--display);font-weight:800;font-size:2.1rem;line-height:1;margin-top:14px;color:#a3161f}
.f-tile .was{font-size:.92rem;margin:5px 0 14px;color:#5c4a43}
.f-tile a{margin-top:auto;min-height:44px;display:flex;align-items:center;justify-content:center;background:#a3161f;color:#fff;border-radius:999px;text-decoration:none;font-weight:600;font-size:.95rem}
.f-pick{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.f-pick button{font:inherit;font-size:.97rem;min-height:46px;padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:rgba(8,12,32,.45);color:#fff;cursor:pointer}
.f-pick button small{opacity:.8;margin-left:6px}
.f-pick button[aria-pressed=true]{background:var(--gold);color:#1b1200;border-color:var(--gold);font-weight:600}
.f-pick button:disabled{opacity:.45;cursor:not-allowed}
.f-sum{display:flex;justify-content:space-between;align-items:center;gap:16px 28px;flex-wrap:wrap;margin-top:22px;padding-top:20px;border-top:1px solid rgba(255,255,255,.25)}
.f-sum p{margin:0;font-size:1.05rem}
.f-sum strong{color:var(--gold)}
.f-sum .btn[aria-disabled=true]{opacity:.5;pointer-events:none}
.f-was{text-decoration:line-through;opacity:.75;margin-right:6px}
.f-now{color:var(--gold);font-weight:600}
.ptable .big dd .f-was{font-size:1.2rem;font-weight:500;letter-spacing:0}
.ptable .big dd .f-now{color:var(--gold);font-weight:800}
.f-note{display:block;font-size:.9rem;color:var(--muted);margin-top:8px;font-family:var(--body);letter-spacing:0;font-weight:400;line-height:1.45}
.f-bar{margin-top:44px;display:flex;gap:10px 24px;justify-content:space-between;align-items:center;flex-wrap:wrap;background:var(--deep);color:#fff;border-radius:12px;padding:14px 20px}
.f-bar a{color:var(--gold);font-weight:600}
@media(max-width:900px){.f-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.f-offer{margin-top:42px}.f-in{padding:26px 18px 22px}.f-cd,.ny .f-cd{width:100%}.f-cd div,.ny .f-cd div{flex:1;width:auto}.ny .f-cd b{font-size:2.2rem}.f-tile{padding:14px 12px}.f-tile .now{font-size:1.7rem}.f-sum .btn{width:100%;justify-content:center}}
@media(prefers-reduced-motion:reduce){.f-lights .b{animation:none}}
`;
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.content=phase==="xmas"?"#0a1713":"#080c20";

function add(html,where,pos){var d=document.createElement("div");d.innerHTML=html.trim();var e=d.firstElementChild;where.insertAdjacentElement(pos,e);return e}

/* string of lights under the header */
var header=document.querySelector("header");
(function(){
  var cols=phase==="xmas"?["#ff5a4f","#f4c95d","#5fd08a","#fff3d6"]:["#f6c453","#fff3d6","#8ea2ff"],w=2600,step=46,wire="M0 4",b="";
  for(var x=0,i=0;x<w;x+=step,i++){wire+=" q"+step/2+" 12 "+step+" 0";
    b+='<g class="b"><circle cx="'+(x+step/2)+'" cy="17" r="8" fill="'+cols[i%cols.length]+'" opacity=".22"/><circle cx="'+(x+step/2)+'" cy="17" r="3.8" fill="'+cols[i%cols.length]+'"/></g>'}
  add('<div class="f-lights" aria-hidden="true"><svg width="'+w+'" height="30"><path d="'+wire+'" fill="none" stroke="rgba(255,255,255,.35)"/>'+b+'</svg></div>',header,"beforeend");
})();

/* free workshop strip, removed when the workshop ends */
var ws=null;
if(now()<T.workshopEnd)ws=add(WS,header,"beforebegin");

var CD='<div class="f-cd" role="timer" aria-label="Time left"><div><b data-u="d">0</b><span>days</span></div><div><b data-u="h">0</b><span>hours</span></div><div><b data-u="m">0</b><span>min</span></div><div><b data-u="s">0</b><span>sec</span></div></div>';
var bySlug={};COURSES.forEach(function(c){bySlug[c.s]=c});
var home=document.querySelector(".hero"),slug=(document.querySelector('link[rel="canonical"]')||{href:""}).href.split("/courses/")[1],fwCv=null;

if(home&&phase==="xmas"){
  add('<div class="f-offer" id="offer"><div class="f-in"><div class="f-top"><div><h2>Christmas fees, until 30 December.</h2><p>Same live classes, same mentor, same certificate. This offer ends on 30 December, 11:59 pm IST.</p></div>'+CD+'</div><div class="f-tiles">'+
    COURSES.filter(function(c){return c.xmas}).map(function(c){return '<div class="f-tile"><h3>'+c.n+'</h3><small>'+c.h+' hours, live online</small><span class="now">'+inr(c.xmas)+'</span><span class="was"><s>'+inr(c.fee)+'</s> <span style="white-space:nowrap">save '+inr(c.fee-c.xmas)+'</span></span><a href="'+PAY+'?course='+c.p+'" aria-label="Enrol in '+c.n+' at '+inr(c.xmas)+'">Enrol now</a></div>'}).join("")+
    '</div></div></div>',home,"beforebegin");
}
if(home&&phase==="ny"){
  var box=add('<div class="f-offer" id="offer"><canvas aria-hidden="true"></canvas><div class="f-in"><div class="f-top"><div><h2>Any '+PICK+' courses for '+inr(COMBO)+'. Today only.</h2><p>Choose from the '+PAIR.length+' courses below. The offer closes at midnight, when 2027 begins. Pay '+inr(COMBO_FIRST)+' at admission and '+inr(COMBO-COMBO_FIRST)+' later.</p></div>'+CD+'</div><div class="f-pick" role="group" aria-label="Pick two courses">'+
    PAIR.map(function(c,i){return '<button type="button" aria-pressed="false" data-i="'+i+'">'+c.n+'<small>'+inr(c.fee)+'</small></button>'}).join("")+
    '</div><div class="f-sum"><p aria-live="polite"></p><a class="btn">Enrol in this combo →</a></div></div></div>',home,"beforebegin");
  fwCv=box.querySelector("canvas");
  var sel=[],msg=box.querySelector(".f-sum p"),go=box.querySelector(".f-sum .btn"),bt=[].slice.call(box.querySelectorAll(".f-pick button"));
  var paint=function(){
    bt.forEach(function(b,i){var on=sel.indexOf(i)>-1;b.setAttribute("aria-pressed",String(on));b.disabled=!on&&sel.length===PICK});
    var full=sel.length===PICK,sum=sel.reduce(function(a,i){return a+PAIR[i].fee},0);
    msg.innerHTML=full?'<s>'+inr(sum)+'</s> <strong>'+inr(COMBO)+'</strong>, you save <strong>'+inr(sum-COMBO)+'</strong>':sel.length?"Pick "+(PICK-sel.length)+" more":"Pick any "+PICK+" courses to see your saving";
    go.setAttribute("aria-disabled",String(!full));
    if(full)go.href=PAY+"?course=combo&pair="+sel.map(function(i){return PAIR[i].p}).join(",");else go.removeAttribute("href");
  };
  bt.forEach(function(b,i){b.addEventListener("click",function(){var k=sel.indexOf(i);k>-1?sel.splice(k,1):sel.push(i);paint()})});
  paint();
}
/* fees on the homepage course cards */
if(phase==="xmas")document.querySelectorAll(".ccard").forEach(function(a){
  var c=COURSES.filter(function(c){return a.getAttribute("href").indexOf(c.s)>-1})[0],m=a.querySelector(".cmeta span");
  if(c&&c.xmas)m.innerHTML=m.textContent.replace(inr(c.fee),'<span class="f-was">'+inr(c.fee)+'</span><span class="f-now">'+inr(c.xmas)+'</span>');
});
/* course pages */
if(slug){
  var c=bySlug[slug.replace(/\/.*/,"")],dd=document.querySelector(".ptable .big dd"),base=(document.querySelector("a.brand")||{}).href||"/";
  if(phase==="xmas"&&c&&c.xmas&&dd)dd.innerHTML='<span class="f-was">'+inr(c.fee)+'</span><span class="f-now">'+inr(c.xmas)+'</span><span class="f-note">Christmas fee until 30 December</span>';
  if(phase==="ny"&&c&&c.fee>=COMBO_MIN&&dd)dd.insertAdjacentHTML("beforeend",'<span class="f-note">Or any '+PICK+' courses for '+inr(COMBO)+', today only</span>');
  add('<div class="wrap"><div class="f-bar"><span>'+(phase==="xmas"?"Christmas fees on AutoCAD, SolidWorks, ANSYS and SPM until 30 December":"New Year combo: any "+PICK+" of "+PAIR.length+" courses for "+inr(COMBO)+" until midnight")+'</span><a href="'+base+'">See the offer →</a></div></div>',document.querySelector("main"),"afterbegin");
}

/* countdown, plus the automatic switch */
var u={};document.querySelectorAll(".f-cd b").forEach(function(b){u[b.dataset.u]=b});
function tick(){
  var t=now();
  if(phaseAt(t)!==phase){location.reload();return}
  if(ws&&t>=T.workshopEnd){ws.remove();ws=null}
  if(!u.d)return;
  var s=Math.max(0,Math.floor((end-t)/1000)),p=function(n){return n<10?"0"+n:n};
  u.d.textContent=Math.floor(s/86400);u.h.textContent=p(Math.floor(s/3600)%24);u.m.textContent=p(Math.floor(s/60)%60);u.s.textContent=p(s%60);
}
tick();setInterval(tick,1000);

/* snow or gold dust, and fireworks in the New Year panel */
if(reduce)return;
var cv=add('<canvas id="f-fall" aria-hidden="true"></canvas>',document.body,"beforeend"),g=cv.getContext("2d"),W,H,F=[];
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;if(fwCv){fwCv.width=fwCv.clientWidth;fwCv.height=fwCv.clientHeight}}
size();addEventListener("resize",size);
for(var i=0,n=innerWidth<700?32:70;i<n;i++)F.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.2,v:.25+Math.random()*.6,p:Math.random()*6});
var S=[],next=0,FC=["#f6c453","#fff3d6","#8ea2ff","#ff8f7a"];
function frame(ts){
  requestAnimationFrame(frame);
  if(document.hidden)return;
  g.clearRect(0,0,W,H);g.fillStyle=phase==="xmas"?"rgba(255,255,255,.6)":"rgba(246,196,83,.45)";
  F.forEach(function(f){f.y+=f.v/H*1.6;if(f.y>1.02){f.y=-.02;f.x=Math.random()}
    g.beginPath();g.arc(f.x*W+Math.sin(ts/1600+f.p)*14,f.y*H,phase==="xmas"?f.r:f.r*.6,0,6.3);g.fill()});
  if(!fwCv||scrollY>1200)return;
  var k=fwCv.getContext("2d");k.clearRect(0,0,fwCv.width,fwCv.height);
  if(ts>next){next=ts+900+Math.random()*900;var X=Math.random()*fwCv.width,Y=fwCv.height*(.1+Math.random()*.4),col=FC[Math.floor(Math.random()*4)];
    for(var j=0;j<46;j++){var a=j/46*6.283,q=1.2+Math.random()*1.9;S.push({x:X,y:Y,a:Math.cos(a)*q,b:Math.sin(a)*q,l:1,c:col})}}
  S=S.filter(function(s){s.x+=s.a;s.y+=s.b;s.b+=.018;s.a*=.985;s.l-=.013;if(s.l<=0)return false;k.globalAlpha=s.l*.6;k.fillStyle=s.c;k.beginPath();k.arc(s.x,s.y,1.8,0,6.3);k.fill();return true});
  k.globalAlpha=1;
}
requestAnimationFrame(frame);
})();
