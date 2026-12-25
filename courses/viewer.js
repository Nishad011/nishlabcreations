/* NISHLAB project viewer: loads STEP / IGES / BREP in the browser and shows it with drag-to-orbit.
   Used by every course page. Needs three.js (r128) loaded first. */
(function(){
var SOFT=(document.currentScript&&document.currentScript.src||"/courses/viewer.js").replace(/(courses\/)?viewer\.js.*$/,"soft3d.js");
var OCCT_BASE="https://cdn.jsdelivr.net/npm/occt-import-js@0.0.23/dist/";
var occtP=null;
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=function(){rej(new Error("Could not load 3D engine"))};document.head.appendChild(s)})}
function getOcct(){
  if(!occtP)occtP=loadScript(OCCT_BASE+"occt-import-js.js").then(function(){return occtimportjs({locateFile:function(f){return OCCT_BASE+f}})});
  return occtP;
}
/* smooth shading only where faces are nearly flat, so sharp corners stay crisp */
function creaseGeo(pos,ix,span,deg){
  var nf=ix.length/3,cs=Math.cos(deg*Math.PI/180),q=1/(span*1e-5),fn=new Float32Array(nf*3),map=new Map(),vk=new Array(nf*3),f,c,i;
  function key(v){return Math.round(pos[v*3]*q)+","+Math.round(pos[v*3+1]*q)+","+Math.round(pos[v*3+2]*q)}
  for(f=0;f<nf;f++){
    var a=ix[f*3],b=ix[f*3+1],d=ix[f*3+2];
    var ux=pos[b*3]-pos[a*3],uy=pos[b*3+1]-pos[a*3+1],uz=pos[b*3+2]-pos[a*3+2],vx=pos[d*3]-pos[a*3],vy=pos[d*3+1]-pos[a*3+1],vz=pos[d*3+2]-pos[a*3+2];
    fn[f*3]=uy*vz-uz*vy;fn[f*3+1]=uz*vx-ux*vz;fn[f*3+2]=ux*vy-uy*vx;
    for(c=0;c<3;c++){var k=key(ix[f*3+c]);var L=map.get(k);if(!L){L=[];map.set(k,L)}L.push(f);vk[f*3+c]=k}
  }
  var P=new Float32Array(nf*9),N=new Float32Array(nf*9);
  for(f=0;f<nf;f++){
    var fx=fn[f*3],fy=fn[f*3+1],fz=fn[f*3+2],fl=Math.sqrt(fx*fx+fy*fy+fz*fz)||1;
    for(c=0;c<3;c++){
      var v=ix[f*3+c],o=f*9+c*3;P[o]=pos[v*3];P[o+1]=pos[v*3+1];P[o+2]=pos[v*3+2];
      var L2=map.get(vk[f*3+c]),nx=0,ny=0,nz=0;
      for(i=0;i<L2.length;i++){var h=L2[i],hx=fn[h*3],hy=fn[h*3+1],hz=fn[h*3+2],hl=Math.sqrt(hx*hx+hy*hy+hz*hz)||1;
        if((fx*hx+fy*hy+fz*hz)/(fl*hl)>cs){nx+=hx;ny+=hy;nz+=hz}}
      var nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;N[o]=nx/nl;N[o+1]=ny/nl;N[o+2]=nz/nl;
    }
  }
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));return g;
}
var PAL=[0x7f93a8,0xff6a1a,0xd9dee4,0x3b4550,0x5d7a96,0xb8c4d0,0x2b3540];

function mount(box,model){
  var wrap=box.querySelector(".pv-stage"),btn=box.querySelector(".pv-load"),msg=box.querySelector(".pv-msg");
  if(/\.(png|jpe?g|webp)(\?|$)/i.test(model)){ /* a drawing, report or sheet instead of a 3D model */
    var im=document.createElement("img");im.src=model;im.alt=(box.querySelector("h3")||{}).textContent||"Project sheet";im.loading="lazy";
    im.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top";
    var lk=document.createElement("a");lk.className="btn";lk.href=model;lk.target="_blank";lk.rel="noopener";lk.textContent="View full size";
    lk.style.cssText="position:absolute;right:12px;bottom:12px;padding:9px 16px;font-size:.9rem";
    wrap.textContent="";wrap.appendChild(im);wrap.appendChild(lk);return;
  }
  btn.addEventListener("click",function(){btn.disabled=true;start()});
  if(/\.mesh(\?|$)/i.test(model)){var pst=model.replace(/\.mesh(\?.*)?$/i,".jpg");wrap.style.background="url("+pst+") center/cover no-repeat";look()}
  function say(t){msg.textContent=t}
  /* the card shows the finished render; the button sits in the corner */
  function look(){
    box.querySelector(".pv-bar").style.display="none";
    var i=box.querySelector(".pv-intro");i.style.cssText="position:absolute;right:12px;bottom:12px;padding:0;text-align:right";
    btn.textContent="Rotate in 3D";btn.style.cssText="padding:9px 16px;font-size:.9rem";msg.style.cssText="color:#1b242c;font-weight:600;min-height:0;margin:0 0 6px";i.insertBefore(msg,btn);
  }
  var STAGE="radial-gradient(ellipse at 50% 38%,#f1f4f6 0%,#dfe4e8 55%,#c3cad1 100%)";
  function ready(r){ /* studio lighting lives in soft3d.js */
    if(window.NISHLAB_studio){show(r);return}
    var sc=document.createElement("script");sc.src=SOFT;sc.onload=function(){show(r)};
    sc.onerror=function(){say("Could not load the 3D view");btn.disabled=false;btn.textContent="Try again"};document.head.appendChild(sc);
  }
  function parseMesh(buf){
    var dv=new DataView(buf);
    if(buf.byteLength>=8&&dv.getUint32(0,true)===0x324d4c4e){ /* NLM2: several coloured parts */
      var out=[],o=8;
      for(var n=dv.getUint32(4,true);n>0;n--){
        var c=[dv.getFloat32(o,true),dv.getFloat32(o+4,true),dv.getFloat32(o+8,true)],v=dv.getUint32(o+12,true),t=dv.getUint32(o+16,true);o+=20;
        out.push({color:c,attributes:{position:{array:new Float32Array(buf,o,v*3)}},index:{array:new Uint32Array(buf,o+v*12,t*3)}});o+=v*12+t*12;
      }
      return {success:true,meshes:out};
    }
    if(buf.byteLength<12||dv.getUint32(0,true)!==0x314d4c4e)throw new Error("Could not read this model file");
    var nv=dv.getUint32(4,true),nf=dv.getUint32(8,true);
    return {success:true,meshes:[{attributes:{position:{array:new Float32Array(buf,12,nv*3)}},index:{array:new Uint32Array(buf,12+nv*12,nf*3)}}]};
  }
  function start(){
    say("Downloading model…");
    if(/\.mesh(\?|$)/i.test(model)){
      fetch(model).then(function(r){if(!r.ok)throw new Error("Model file not found ("+r.status+")");return r.arrayBuffer()})
      .then(function(buf){say("Building model…");return new Promise(function(res){setTimeout(function(){res(buf)},30)})})
      .then(function(buf){ready(parseMesh(buf))})
      .catch(function(e){say(e.message||"Could not load the model");btn.disabled=false;btn.textContent="Try again"});
      return;
    }
    fetch(model).then(function(r){if(!r.ok)throw new Error("Model file not found ("+r.status+")");return r.arrayBuffer()})
    .then(function(buf){say("Starting 3D engine…");return getOcct().then(function(oc){return [oc,buf]})})
    .then(function(a){
      say("Building model…");
      return new Promise(function(res){setTimeout(function(){res(a)},30)});
    })
    .then(function(a){
      var oc=a[0],u8=new Uint8Array(a[1]),ext=(model.split("?")[0].split(".").pop()||"").toLowerCase();
      var opt={linearUnit:"millimeter",linearDeflectionType:"bounding_box_ratio",linearDeflection:.002,angularDeflection:.4};
      var r=(ext==="igs"||ext==="iges")?oc.ReadIgesFile(u8,opt):(ext==="brep"?oc.ReadBrepFile(u8,opt):oc.ReadStepFile(u8,opt));
      if(!r||!r.success||!r.meshes.length)throw new Error("Could not read this CAD file");
      ready(r);
    })
    .catch(function(e){say(e.message||"Could not load the model");btn.disabled=false;btn.textContent="Try again"});
  }
  /* same model on a plain canvas, for browsers with WebGL switched off */
  function softShow(r){
    var lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
    r.meshes.forEach(function(m){var p=m.attributes.position.array;for(var i=0;i<p.length;i++){var a=i%3;if(p[i]<lo[a])lo[a]=p[i];if(p[i]>hi[a])hi[a]=p[i]}});
    var mv=[],span=Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])||1;
    var parts=r.meshes.map(function(m,k){
      var c=PAL[k%PAL.length];mv.push({x:-(lo[0]+hi[0])/2,y:-(lo[1]+hi[1])/2,z:-(lo[2]+hi[2])/2});
      return {pos:m.attributes.position.array,ix:m.index.array,color:m.color||[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]};
    });
    var st={dist:4.6,rx:.5,ry:-.6,auto:!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),wire:false},d=null;
    var S=window.NISHLAB_soft3D(wrap,parts,function(now,dt){if(st.auto)st.ry+=dt*.24;return {rx:st.rx,ry:st.ry,dist:st.dist,scale:2.7/span,wire:st.wire,ink:true,move:mv}}),c=S.canvas;
    wrap.insertBefore(c,wrap.firstChild);wrap.dataset.soft="1";wrap.__soft=S;
    function zoom(f){st.dist=Math.max(1.6,Math.min(12,st.dist*f))}
    c.addEventListener("pointerdown",function(e){d={x:e.clientX,y:e.clientY};st.auto=false;wrap.classList.add("on");c.setPointerCapture(e.pointerId)});
    c.addEventListener("pointermove",function(e){if(!d)return;st.ry+=(e.clientX-d.x)*.008;st.rx=Math.max(-1.5,Math.min(1.5,st.rx+(e.clientY-d.y)*.008));d.x=e.clientX;d.y=e.clientY});
    c.addEventListener("pointerup",function(){d=null});c.addEventListener("pointercancel",function(){d=null});
    wrap.addEventListener("pointerleave",function(){wrap.classList.remove("on")});
    c.addEventListener("wheel",function(e){if(!wrap.classList.contains("on"))return;e.preventDefault();zoom(e.deltaY>0?1.08:.92)},{passive:false});
    var b=function(a){return box.querySelector('[data-a="'+a+'"]')};
    b("zin").onclick=function(){zoom(.85)};b("zout").onclick=function(){zoom(1.18)};
    b("reset").onclick=function(){st.dist=4.6;st.rx=.5;st.ry=-.6;st.auto=true};
    b("wire").setAttribute("aria-pressed","false");b("wire").onclick=function(){st.wire=!st.wire;b("wire").setAttribute("aria-pressed",String(st.wire))};
    b("full").onclick=function(){if(document.fullscreenElement)document.exitFullscreen();else if(wrap.requestFullscreen)wrap.requestFullscreen()};
    var pb=box.querySelector(".pv-bar");pb.hidden=false;pb.style.display="";
  }
  function show(r){
    wrap.classList.add("live");wrap.style.background=STAGE;box.querySelector(".pv-intro").style.display="none";
    var canvas=document.createElement("canvas");wrap.insertBefore(canvas,wrap.firstChild);
    var R=null;
    try{if(window.THREE)R=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true})}catch(e){R=null}
    if(!R){canvas.remove();softShow(r);return}
    canvas.addEventListener("webglcontextlost",function(e){e.preventDefault();if(canvas.parentNode){canvas.remove();softShow(r)}});
    R.setPixelRatio(Math.min(2,Math.max(1.5,window.devicePixelRatio||1)));var scene=new THREE.Scene();window.NISHLAB_studio(R,scene);
    var cam=new THREE.PerspectiveCamera(32,1,.01,1e5);
    var grp=new THREE.Group();scene.add(grp);
    var bb=new THREE.Box3(),meshes=[],lines=[],tris=0;
    r.meshes.forEach(function(m){tris+=m.index.array.length/3;});
    r.meshes.forEach(function(m){
      var pos=m.attributes.position.array,ix=m.index.array;
      var mb=new THREE.Box3();for(var i=0;i<pos.length;i+=3)mb.expandByPoint(new THREE.Vector3(pos[i],pos[i+1],pos[i+2]));bb.union(mb);
    });
    var span=bb.getSize(new THREE.Vector3()).length()||1,ctr=bb.getCenter(new THREE.Vector3());
    r.meshes.forEach(function(m,k){
      var pos=m.attributes.position.array,ix=m.index.array,g;
      if(tris<400000)g=creaseGeo(pos,ix,span,35);
      else{g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeVertexNormals()}
      var pc=PAL[k%PAL.length],mat=window.NISHLAB_material(m.color||[(pc>>16&255)/255,(pc>>8&255)/255,(pc&255)/255]);
      var me=new THREE.Mesh(g,mat);grp.add(me);meshes.push(me);
      var wl=new THREE.LineSegments(new THREE.EdgesGeometry(g,6),new THREE.LineBasicMaterial({color:0x2b3a48,transparent:true,opacity:.7,depthWrite:false}));
      wl.visible=false;grp.add(wl);me.userData.wire=wl;
    });
    grp.position.set(-ctr.x,-ctr.y,-ctr.z);
    var holder=new THREE.Group();scene.remove(grp);holder.add(grp);scene.add(holder);
    var s=1/span;holder.scale.setScalar(s*2.7);
    (function(){
      var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d"),gr=x.createRadialGradient(64,64,4,64,64,64);
      gr.addColorStop(0,"rgba(20,28,36,.42)");gr.addColorStop(.55,"rgba(20,28,36,.16)");gr.addColorStop(1,"rgba(20,28,36,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
      var sz=bb.getSize(new THREE.Vector3()),pl=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(sz.x,span*.25)*1.55,Math.max(sz.z,span*.25)*1.55),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}));
      pl.rotation.x=-Math.PI/2;pl.position.set(0,-sz.y/2-span*.004,0);holder.add(pl);
    })();
    var dist=4.6,rx=.5,ry=-.6,auto=true,wire=false,drag=null;
    var dist0=dist;
    function size(){var w=wrap.clientWidth,h=wrap.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
    size();if(window.ResizeObserver)new ResizeObserver(size).observe(wrap);else window.addEventListener("resize",size);
    canvas.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY};auto=false;wrap.classList.add("on");canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener("pointermove",function(e){if(!drag)return;ry+=(e.clientX-drag.x)*.008;rx+=(e.clientY-drag.y)*.008;rx=Math.max(-1.5,Math.min(1.5,rx));drag.x=e.clientX;drag.y=e.clientY});
    function up(){drag=null}canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);
    wrap.addEventListener("pointerleave",function(){wrap.classList.remove("on")});
    canvas.addEventListener("wheel",function(e){if(!wrap.classList.contains("on"))return;e.preventDefault();dist=Math.max(1.6,Math.min(12,dist*(e.deltaY>0?1.08:.92)))},{passive:false});
    function zoom(f){dist=Math.max(1.6,Math.min(12,dist*f))}
    box.querySelector('[data-a="zin"]').onclick=function(){zoom(.85)};
    box.querySelector('[data-a="zout"]').onclick=function(){zoom(1.18)};
    box.querySelector('[data-a="reset"]').onclick=function(){dist=dist0;rx=.5;ry=-.6;auto=true};
    var wb=box.querySelector('[data-a="wire"]');
    wb.onclick=function(){wire=!wire;wb.setAttribute("aria-pressed",String(wire));
      meshes.forEach(function(m){m.visible=!wire;m.userData.wire.visible=wire});};
    box.querySelector('[data-a="full"]').onclick=function(){
      if(document.fullscreenElement)document.exitFullscreen();else if(wrap.requestFullscreen)wrap.requestFullscreen()};
    var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,vis=true;
    if(window.IntersectionObserver)new IntersectionObserver(function(en){vis=en[0].isIntersecting}).observe(wrap);
    (function loop(){
      requestAnimationFrame(loop);if(!vis)return;
      if(auto&&!reduce)ry+=.004;
      holder.rotation.set(rx,ry,0);cam.position.set(0,0,dist);cam.lookAt(0,0,0);R.render(scene,cam);
    })();
    var pb=box.querySelector(".pv-bar");pb.hidden=false;pb.style.display="";
  }
}
window.NISHLAB_mountViewer=mount;
})();
