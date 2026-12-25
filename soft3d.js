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
  return {P:P,I:I,U:U,N:N,E:new Uint32Array(E),c:m.color||[.5,.58,.66],S:new Float32Array(P.length)};
}
window.NISHLAB_soft3D=function(box,meshes,view){
  var total=0;meshes.forEach(function(m){total+=m.ix.length/3});
  var M=meshes.map(function(m){return prep(m,total<60000)});
  var cv=document.createElement("canvas"),g=cv.getContext("2d");
  cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block";
  var q=1.4,W=0,H=0,img,px,zb,vis=true,last=0,slow=0,dead=false;
  function size(){
    var w=Math.max(2,Math.round(box.clientWidth*q)),h=Math.max(2,Math.round(box.clientHeight*q));
    if(w===W&&h===H)return;W=w;H=h;cv.width=W;cv.height=H;img=g.createImageData(W,H);px=new Uint32Array(img.data.buffer);zb=new Float32Array(W*H);
  }
  if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting}).observe(box);
  var K1=[.3,.42,.86],K2=[-.78,-.33,.53];
  function draw(v){
    size();px.fill(0);zb.fill(0);
    var sx=Math.sin(v.rx),cx=Math.cos(v.rx),sy=Math.sin(v.ry),cy=Math.cos(v.ry),fl=H/2/Math.tan(16*Math.PI/180),hw=W/2,hh=H/2,sc=v.scale,D=v.dist;
    function L(nx,ny,nz){ /* light on a surface facing any way */
      var x=nx*cy+nz*sy,z=-nx*sy+nz*cy,y=ny*cx-z*sx;z=ny*sx+z*cx;if(z<0){x=-x;y=-y;z=-z}
      var a=x*K1[0]+y*K1[1]+z*K1[2],b=x*K2[0]+y*K2[1]+z*K2[2];a=a>0?a:0;b=b>0?b:0;
      lit=.42+.72*a+.32*Math.pow(a,18);warm=b*.28;
    }
    var lit=0,warm=0;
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
      var R=m.c[0]*255,G=m.c[1]*255,B=m.c[2]*255,U=m.U,N=m.N;
      function nl(x,y,z){if(sn){var t=y*cs-z*sn;z=y*sn+z*cs;y=t}L(x,y,z)}
      if(!v.wire)for(i=0,j=0;i<I.length;i+=3,j++){
        var a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ax=S[a],ay=S[a+1],bx=S[b],by=S[b+1],qx=S[c],qy=S[c+1];
        var ar=(bx-ax)*(qy-ay)-(by-ay)*(qx-ax);if(ar>-.02&&ar<.02)continue;
        var x0=Math.max(0,Math.floor(Math.min(ax,bx,qx))),x9=Math.min(W-1,Math.ceil(Math.max(ax,bx,qx))),y0=Math.max(0,Math.floor(Math.min(ay,by,qy))),y9=Math.min(H-1,Math.ceil(Math.max(ay,by,qy)));
        if(x0>x9||y0>y9)continue;
        var l0,l1,l2,wm;
        if(N){var o=j*9;nl(N[o],N[o+1],N[o+2]);l0=lit;wm=warm;nl(N[o+3],N[o+4],N[o+5]);l1=lit;wm+=warm;nl(N[o+6],N[o+7],N[o+8]);l2=lit;wm=(wm+warm)/3}
        else{nl(U[i],U[i+1],U[i+2]);l0=l1=l2=lit;wm=warm}
        var r=1/ar,e0x=(by-qy)*r,e0y=(qx-bx)*r,e1x=(qy-ay)*r,e1y=(ax-qx)*r,za=S[a+2],zb1=S[b+2],zc=S[c+2];
        for(var y=y0;y<=y9;y++){
          var u=(x0+.5-qx)*e0x+(y+.5-qy)*e0y,w=(x0+.5-qx)*e1x+(y+.5-qy)*e1y,p=y*W+x0;
          for(var x=x0;x<=x9;x++,p++,u+=e0x,w+=e1x){
            var t=1-u-w;if(u<-1e-4||w<-1e-4||t<-1e-4)continue;
            var z=u*za+w*zb1+t*zc;if(z<=zb[p])continue;zb[p]=z;
            var li=u*l0+w*l1+t*l2,rr=R*(li+wm),gg=G*(li+wm*.6),bb=B*(li+wm*.35);
            px[p]=0xff000000|(bb>255?255:bb)<<16|(gg>255?255:gg)<<8|(rr>255?255:rr);
          }
        }
      }
      var E=m.E,bias=1.0025,lr=v.wire?R*.5+118:235,lg=v.wire?G*.5+118:235,lb=v.wire?B*.5+118:235,al=v.wire?.85:.3;
      if(total<200000)for(i=0;i<E.length;i+=3){
        if(!v.wire&&E[i+2]!==2)continue;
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
    slow=slow*.8+ms*.2;if(slow>30&&q>.6){q=Math.max(.6,q*.82);slow=15}
  }
  requestAnimationFrame(loop);
  return {canvas:cv,stop:function(){dead=true;cv.remove()},stats:function(){return {ms:slow,q:q,tris:total}}};
};
})();
