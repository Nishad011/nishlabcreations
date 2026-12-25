/* NISHLAB backup 3D: draws the same models on a plain 2D canvas, so they open even when
   the browser has WebGL (3D graphics) switched off. Used by the homepage and course pages.
   NISHLAB_soft3D(box, meshes, view)
     meshes: [{pos:Float32Array, ix:Uint16Array|Uint32Array, color:[r,g,b] 0..1}]
     view(now, dt): returns {rx, ry, dist, scale, wire, move:[{x,y,z,spin,cx,cy,cz}] } once per frame */
(function(){
"use strict";
function prep(m,smooth){
  var P=m.pos,I=m.ix,nf=I.length/3,F=new Float32Array(nf*3),f,c,k;
  for(f=0;f<nf;f++){
    var a=I[f*3]*3,b=I[f*3+1]*3,d=I[f*3+2]*3;
    var ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2];
    var x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;F[f*3]=x;F[f*3+1]=y;F[f*3+2]=z;
  }
  /* weld equal points */
  var lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(k=0;k<P.length;k++){var q=k%3;if(P[k]<lo[q])lo[q]=P[k];if(P[k]>hi[q])hi[q]=P[k]}
  var span=Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])||1,s=1/(span*1e-5),map=new Map(),W=new Uint32Array(P.length/3),nw=0;
  for(k=0;k<W.length;k++){
    var key=Math.round((P[k*3]-lo[0])*s)+","+Math.round((P[k*3+1]-lo[1])*s)+","+Math.round((P[k*3+2]-lo[2])*s),id=map.get(key);
    if(id===undefined){id=nw++;map.set(key,id)}W[k]=id;
  }
  var U=new Float32Array(nf*3);
  for(f=0;f<nf;f++){var l=Math.hypot(F[f*3],F[f*3+1],F[f*3+2])||1;U[f*3]=F[f*3]/l;U[f*3+1]=F[f*3+1]/l;U[f*3+2]=F[f*3+2]/l}
  var N=null;
  if(smooth){
    var at=new Array(nw);for(f=0;f<nf*3;f++){var w=W[I[f]];(at[w]||(at[w]=[])).push((f/3)|0)}
    N=new Float32Array(nf*9);
    for(f=0;f<nf;f++)for(c=0;c<3;c++){
      var L=at[W[I[f*3+c]]],nx=0,ny=0,nz=0;
      for(k=0;k<L.length;k++){var h=L[k]*3;if(U[f*3]*U[h]+U[f*3+1]*U[h+1]+U[f*3+2]*U[h+2]>.82){nx+=F[h];ny+=F[h+1];nz+=F[h+2]}}
      var nl=Math.hypot(nx,ny,nz)||1,o=f*9+c*3;N[o]=nx/nl;N[o+1]=ny/nl;N[o+2]=nz/nl;
    }
  }
  /* outline edges: kind 2 = sharp corner, 1 = slight bend (wireframe only) */
  var em=new Map(),E=[];
  for(f=0;f<nf;f++)for(c=0;c<3;c++){
    var i0=I[f*3+c],i1=I[f*3+(c+1)%3],w0=W[i0],w1=W[i1],kk=w0<w1?w0*nw+w1:w1*nw+w0,e=em.get(kk);
    if(e===undefined)em.set(kk,[i0,i1,f]);
    else if(e!==0){var d2=U[f*3]*U[e[2]*3]+U[f*3+1]*U[e[2]*3+1]+U[f*3+2]*U[e[2]*3+2];if(d2<.9945)E.push(e[0],e[1],d2<.88?2:1);em.set(kk,0)}
  }
  em.forEach(function(e){if(e!==0)E.push(e[0],e[1],2)});
  return {P:P,I:I,U:U,N:N,E:new Uint32Array(E),c:m.color||[.5,.58,.66],T:lut(m.color||[.5,.58,.66]),glass:!!(m.color&&m.color[0]<0),S:new Float32Array(P.length)};
}
/* material look from the part colour: bare metal, dark plastic or glossy paint */
function kind(c){
  var mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]),s=(mx-mn)/(mx+1e-6),gold=c[0]>.8&&c[1]>.6&&c[1]<.75&&c[2]<.35;
  if((s<.25&&mx>.4)||gold)return {metal:1,rough:mx>.8?.26:.34,coat:0};
  if(s<.35)return {metal:0,rough:.5,coat:.05};
  if(c[2]>c[0])return {metal:.5,rough:.36,coat:.2};
  return {metal:0,rough:.34,coat:.6};
}
function step(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
function studio(x,y,z,soft){ /* light arriving from one direction: sky, floor and three softboxes */
  var v=.24+.30*step(-.5,1,y)+.10*step(0,-1,y);
  function b(dx,dy,dz,w,g){var d=x*dx+y*dy+z*dz;return g*step(w-soft,w+soft,d)}
  return v+b(-.52,.62,.59,.84,1.15)+b(.86,.22,.46,.91,.75)+b(.08,.93,-.36,.90,.8);
}
function lut(c){if(c[0]<0)c=[.55,.78,.93]; /* ready-made shading for every facing direction */
  var K=kind(c),n=256,T=new Uint32Array(n*n),lin=function(v){return Math.pow(v,2.2)},C=[lin(c[0]),lin(c[1]),lin(c[2])],sf=.05+K.rough*.32;
  for(var j=0;j<n;j++)for(var i=0;i<n;i++){
    var x=(i+.5)/n*2-1,y=1-(j+.5)/n*2,q=x*x+y*y,z;if(q>1){q=Math.sqrt(q);x/=q;y/=q;z=0}else z=Math.sqrt(1-q);
    var rf=studio(2*z*x,2*z*y,2*z*z-1,sf),d=Math.max(0,-.5*x+.62*y+.6*z),e=Math.max(0,.8*x+.15*y+.4*z),df=.20+.13*y+.70*d+.14*e,hl=step(.90,.99,-.42*x+.52*y+.745*z),fr=.02+.5*Math.pow(1-z,5),o=[0,0,0];
    for(var k=0;k<3;k++){
      var me=C[k]*rf*1.05+.03*rf,pa=C[k]*df+(fr+K.coat*.02)*rf*(K.coat?1:.5)+hl*K.coat*.30,l=me*K.metal+pa*(1-K.metal);
      l=l>.76?.76+(1-Math.exp(-(l-.76)*1.6))*.24:l;o[k]=Math.max(0,Math.min(255,Math.pow(l,1/2.2)*255));
    }
    T[j*n+i]=0xff000000|o[2]<<16|o[1]<<8|o[0];
  }
  return T;
}
/* WebGL side: same softboxes as a reflection map */
window.NISHLAB_studio=function(R,scene){
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.88;
  var s=new THREE.Scene(),geo=new THREE.BoxGeometry(1,1,1),room=new THREE.Mesh(new THREE.SphereGeometry(20,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 p;void main(){float v=.32+.5*smoothstep(-.4,1.,p.y)+.12*smoothstep(0.,-1.,p.y);gl_FragColor=vec4(vec3(.96,.98,1.02)*v,1.);\n#include <encodings_fragment>\n}"}));
  s.add(room);
  [[-7,8,8,7,7,.2,7],[11,3,6,.2,8,3,6],[1,12,-5,10,.2,3,4],[-11,2,-3,.2,7,3,3]].forEach(function(b){
    var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:new THREE.Color(b[6],b[6],b[6])}));m.position.set(b[0],b[1],b[2]);m.scale.set(b[3],b[4],b[5]);m.lookAt(0,0,0);if(b[3]<.5||b[4]<.5)m.rotation.set(0,0,0);s.add(m)});
  var g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.035);g.dispose();scene.environment=t.texture;
};
window.NISHLAB_material=function(c){ /* a negative first value marks a see-through part, like a fluid domain */
  if(c[0]<0)return new THREE.MeshPhysicalMaterial({color:0xa9d2ee,metalness:0,roughness:.08,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
  var K=kind(c),o={color:new THREE.Color(c[0],c[1],c[2]).convertSRGBToLinear(),metalness:K.metal,roughness:K.rough,envMapIntensity:1,side:THREE.DoubleSide};
  if(K.coat){o.clearcoat=K.coat;o.clearcoatRoughness=.1}
  return new THREE.MeshPhysicalMaterial(o);
};
window.NISHLAB_soft3D=function(box,meshes,view){
  var total=0;meshes.forEach(function(m){total+=m.ix.length/3});
  var M=meshes.map(function(m){return prep(m,true)});
  var cv=document.createElement("canvas"),g=cv.getContext("2d");
  cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block";
  var q=2,W=0,H=0,img,px,zb,vis=true,last=0,slow=0,dead=false;
  function size(){
    var w=Math.max(2,Math.round(box.clientWidth*q)),h=Math.max(2,Math.round(box.clientHeight*q));
    if(w===W&&h===H)return;W=w;H=h;cv.width=W;cv.height=H;img=g.createImageData(W,H);px=new Uint32Array(img.data.buffer);zb=new Float32Array(W*H);
  }
  if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting}).observe(box);
  function draw(v){
    size();px.fill(0);zb.fill(0);
    var sx=Math.sin(v.rx),cx=Math.cos(v.rx),sy=Math.sin(v.ry),cy=Math.cos(v.ry),fl=H/2/Math.tan(16*Math.PI/180),hw=W/2,hh=H/2,sc=v.scale,D=v.dist;
    var vx=0,vy=0;
    function L(nx,ny,nz){ /* which way the surface faces, seen from the camera */
      var x=nx*cy+nz*sy,z=-nx*sy+nz*cy,y=ny*cx-z*sx;z=ny*sx+z*cx;if(z<0){x=-x;y=-y}
      vx=x;vy=y;
    }
    M.forEach(function(m,mi){
      var mv=v.move&&v.move[mi],P=m.P,S=m.S,I=m.I,i,j,cs=1,sn=0;
      if(mv&&mv.spin){cs=Math.cos(mv.spin);sn=Math.sin(mv.spin)}
      for(i=0;i<P.length;i+=3){
        var X=P[i],Y=P[i+1],Z=P[i+2];
        if(mv){if(mv.spin){var dy=Y-mv.cy,dz=Z-mv.cz;Y=mv.cy+dy*cs-dz*sn;Z=mv.cz+dy*sn+dz*cs}X+=mv.x;Y+=mv.y;Z+=mv.z}
        X*=sc;Y*=sc;Z*=sc;
        var x1=X*cy+Z*sy,z1=-X*sy+Z*cy,y1=Y*cx-z1*sx,z2=Y*sx+z1*cx,iw=1/Math.max(.01*D,D-z2);
        S[i]=hw+x1*fl*iw;S[i+1]=hh-y1*fl*iw;S[i+2]=iw;
      }
      var R=Math.max(0,m.c[0])*255,G=m.c[1]*255,B=m.c[2]*255,U=m.U,N=m.N;
      function nl(x,y,z){if(sn){var t=y*cs-z*sn;z=y*sn+z*cs;y=t}L(x,y,z)}
      if(!v.wire)for(i=0,j=0;i<I.length;i+=3,j++){
        var a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ax=S[a],ay=S[a+1],bx=S[b],by=S[b+1],qx=S[c],qy=S[c+1];
        var ar=(bx-ax)*(qy-ay)-(by-ay)*(qx-ax);if(ar>-.02&&ar<.02)continue;
        var x0=Math.max(0,Math.floor(Math.min(ax,bx,qx))),x9=Math.min(W-1,Math.ceil(Math.max(ax,bx,qx))),y0=Math.max(0,Math.floor(Math.min(ay,by,qy))),y9=Math.min(H-1,Math.ceil(Math.max(ay,by,qy)));
        if(x0>x9||y0>y9)continue;
        var ax0,ay0,bx0,by0,cx0,cy0,T=m.T;
        if(N){var o=j*9;nl(N[o],N[o+1],N[o+2]);ax0=vx;ay0=vy;nl(N[o+3],N[o+4],N[o+5]);bx0=vx;by0=vy;nl(N[o+6],N[o+7],N[o+8]);cx0=vx;cy0=vy}
        else{nl(U[i],U[i+1],U[i+2]);ax0=bx0=cx0=vx;ay0=by0=cy0=vy}
        var r=1/ar,e0x=(by-qy)*r,e0y=(qx-bx)*r,e1x=(qy-ay)*r,e1y=(ax-qx)*r,za=S[a+2],zb1=S[b+2],zc=S[c+2];
        for(var y=y0;y<=y9;y++){
          var u=(x0+.5-qx)*e0x+(y+.5-qy)*e0y,w=(x0+.5-qx)*e1x+(y+.5-qy)*e1y,p=y*W+x0;
          for(var x=x0;x<=x9;x++,p++,u+=e0x,w+=e1x){
            var t=1-u-w;if(u<-1e-4||w<-1e-4||t<-1e-4)continue;
            var z=u*za+w*zb1+t*zc;if(z<=zb[p])continue;
            if(m.glass){var gx=u*ax0+w*bx0+t*cx0,gy=u*ay0+w*by0+t*cy0,gq=Math.min(1,gx*gx+gy*gy),ga=.07+.3*gq*gq*gq,od=px[p],oa=(od>>>24)/255,na=ga+oa*(1-ga),f=oa*(1-ga);
              px[p]=(na*255)<<24|((222*ga+(od>>16&255)*f)/na)<<16|((178*ga+(od>>8&255)*f)/na)<<8|((128*ga+(od&255)*f)/na);continue}
            zb[p]=z;
            var ii=(u*ax0+w*bx0+t*cx0)*127.5+127.5|0,jj=127.5-(u*ay0+w*by0+t*cy0)*127.5|0;
            px[p]=T[jj*256+ii];
          }
        }
      }
      var E=m.E,bias=1.0025,up=v.ink?20:118,lr=R*.5+up,lg=G*.5+up,lb=B*.5+up,al=.85;
      if(v.wire)for(i=0;i<E.length;i+=3){
        var A=E[i]*3,C=E[i+1]*3,X0=S[A],Y0=S[A+1],X1=S[C],Y1=S[C+1],n=Math.ceil(Math.max(Math.abs(X1-X0),Math.abs(Y1-Y0)));
        if(n>4000||n<1)continue;
        for(var s=0;s<=n;s++){
          var k=s/n,xx=X0+(X1-X0)*k|0,yy=Y0+(Y1-Y0)*k|0;if(xx<0||yy<0||xx>=W||yy>=H)continue;
          var pp=yy*W+xx;if(!v.wire&&(S[A+2]+(S[C+2]-S[A+2])*k)*bias<zb[pp])continue;
          if(v.wire){px[pp]=(al*255)<<24|lb<<16|lg<<8|lr}
          else{var old=px[pp];if(old===0)continue;px[pp]=0xff000000|((old>>16&255)*(1-al)+lb*al)<<16|((old>>8&255)*(1-al)+lg*al)<<8|((old&255)*(1-al)+lr*al)}
        }
      }
    });
    g.putImageData(img,0,0);
  }
  function loop(now){
    if(dead)return;requestAnimationFrame(loop);
    if(!vis||document.hidden||now-last<30)return;
    var dt=Math.min(.06,(now-last)/1000);last=now;
    var t0=performance.now();draw(view(now,dt));var ms=performance.now()-t0;
    /* slower devices: fewer pixels, same picture */
    slow=slow*.8+ms*.2;if(slow>44&&q>.9){q=Math.max(.9,q*.85);slow=20}
  }
  requestAnimationFrame(loop);
  return {canvas:cv,stop:function(){dead=true;cv.remove()},stats:function(){return {ms:slow,q:q,tris:total}}};
};
})();
