import{a as Kt}from"../chunks/chunk-LFIZQRGP.js";import{c as wt,i as dt,k as me}from"../chunks/chunk-UWQYACJN.js";dt();dt();var G=wt(me(),1);var Mt=wt(Kt(),1),pe=`#version 300 es
precision highp float;

layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aMotion;
layout(location = 2) in vec2 aState;

uniform vec2 uResolution;
uniform float uSize;
uniform float uSwell;
uniform float uStretch;
uniform float uGlow;

out vec2 vLocal;
out vec2 vPoint;
out float vLength;
out float vRadius;
out float vEnergy;

void main() {
  float energy = aState.x;
  float radius = 0.5 * uSize * aState.y * (1.0 + uSwell * energy);
  float speed = length(aMotion.zw);
  float angle = speed > 0.001 ? atan(aMotion.w, aMotion.z) : 0.0;
  float axis = floor(angle / 1.5707963 + 0.5) * 1.5707963;
  angle = axis + (angle - axis) * smoothstep(8.0, 70.0, speed);
  vec2 dir = vec2(cos(angle), sin(angle));
  float halfLength = min(uSize * 2.0, speed * uStretch * 0.02);
  float pad = radius * (1.0 + uGlow * energy * 2.5) + 2.0;
  vec2 local = aCorner * vec2(halfLength + pad, pad);
  vec2 point = aMotion.xy + dir * local.x + vec2(-dir.y, dir.x) * local.y;
  vLocal = local;
  vPoint = point;
  vLength = halfLength;
  vRadius = radius;
  vEnergy = energy;
  vec2 clip = point / uResolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}
`,ye=`#version 300 es
precision highp float;

in vec2 vLocal;
in vec2 vPoint;
in float vLength;
in float vRadius;
in float vEnergy;

uniform vec2 uResolution;
uniform vec3 uBase;
uniform vec3 uActive;
uniform float uGlow;
uniform float uOpacity;
uniform float uFade;
uniform int uShape;

out vec4 outColor;

float smootherstep01(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  float d;
  if (uShape == 1) {
    float corner = vRadius * 0.3;
    vec2 q = abs(vLocal) - vec2(vLength + vRadius, vRadius) + corner;
    d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
  } else {
    d = length(vec2(max(abs(vLocal.x) - vLength, 0.0), vLocal.y)) - vRadius;
  }
  float aa = max(fwidth(d), 0.0001);
  float body = clamp(0.5 - d / aa, 0.0, 1.0);
  float halo = uGlow * vEnergy * 0.5 * exp(-max(d, 0.0) / max(vRadius * 1.3, 0.6));
  float alpha = body + (1.0 - body) * halo;
  vec3 color = mix(uBase, uActive, clamp(vEnergy * 1.2, 0.0, 1.0));
  float fade = 1.0;
  if (uFade > 0.0) {
    vec2 edge = min(vPoint, uResolution - vPoint) / (uFade * 0.4 * min(uResolution.x, uResolution.y));
    fade = smootherstep01(edge.x) * smootherstep01(edge.y);
  }
  alpha *= uOpacity * fade;
  outColor = vec4(color * alpha, alpha);
}
`,Jt=w=>{let m=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(w).trim());if(!m)return[1,1,1];let S=m[1].length===3?m[1].replace(/./g,A=>A+A):m[1];return[0,2,4].map(A=>parseInt(S.slice(A,A+2),16)/255)},At=w=>{let m=Math.min(1,Math.max(0,w));return m*m*m*(m*(m*6-15)+10)},xe=w=>{let S=w-1;return 1+S*S*((1.9+1)*S+1.9)},Qt=(w,m,S)=>{let A=w.createShader(m);return w.shaderSource(A,S),w.compileShader(A),A},ge=({dotSize:w=5,gap:m=18,baseColor:S="#3a3446",activeColor:A="#ffffff",proximity:bt=140,strength:Zt=1,bounce:te=.6,tension:ee=.4,returnDuration:ne=.8,shockRadius:oe=320,shockStrength:re=5,swell:Rt=.8,stretch:Ft=.5,glow:St=.5,shape:Et="circle",fade:Lt=0,opacity:Bt=1,intro:ae=!0,mouseInteraction:_t=!0,clickShock:ie=!0,paused:Ot=!1,dpr:se,className:ce="",style:le})=>{let Pt=(0,G.useRef)(null),ot=(0,G.useRef)(null),Tt={dotSize:w,gap:m,baseColor:S,activeColor:A,proximity:bt,strength:Zt,bounce:te,tension:ee,returnDuration:ne,shockRadius:oe,shockStrength:re,swell:Rt,stretch:Ft,glow:St,shape:Et,fade:Lt,opacity:Bt,intro:ae,mouseInteraction:_t,clickShock:ie,paused:Ot,dpr:se},b=(0,G.useRef)(Tt);return b.current=Tt,(0,G.useEffect)(()=>{let E=Pt.current;if(!E)return;let t=E.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!t)return;let q=t.createProgram();if(t.attachShader(q,Qt(t,t.VERTEX_SHADER,pe)),t.attachShader(q,Qt(t,t.FRAGMENT_SHADER,ye)),t.linkProgram(q),!t.getProgramParameter(q,t.LINK_STATUS))return;let R={};for(let o of["uResolution","uSize","uSwell","uStretch","uGlow","uBase","uActive","uOpacity","uFade","uShape"])R[o]=t.getUniformLocation(q,o);let mt=t.createVertexArray();t.bindVertexArray(mt);let It=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,It),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let rt=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,rt),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.FLOAT,!1,24,0),t.vertexAttribDivisor(1,1),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,2,t.FLOAT,!1,24,16),t.vertexAttribDivisor(2,1),t.bindVertexArray(null);let Q=window.matchMedia("(prefers-reduced-motion: reduce)").matches,h={width:0,height:0,left:0,top:0,ratio:1},v={count:0,cols:1,rows:1,cell:1,centerX:0,centerY:0,reach:1},O=new Float32Array(0),s=new Float32Array(0),c=new Float32Array(0),Z=new Float32Array(0),at=new Float32Array(0),x=new Float32Array(0),vt=new Float32Array(0),P=new Float32Array(0),e={x:0,y:0,vx:0,vy:0,time:0,inside:!1,presence:0},X=[],F=b.current.intro&&!Q?-1:null,it=!0,H=0,pt=0,Dt=()=>{let{dotSize:o,gap:n}=b.current,r=Math.max(2,o+n),d=Math.max(1,Math.floor((h.width+n)/r)),M=Math.max(1,Math.floor((h.height+n)/r)),L=(h.width-(d*r-n))/2+o/2,g=(h.height-(M*r-n))/2+o/2,u=d*M;O=new Float32Array(u*2),s=new Float32Array(u*2),c=new Float32Array(u*2),Z=new Float32Array(u*2),at=new Float32Array(u*2),x=new Float32Array(u*4),vt=new Float32Array(u),P=new Float32Array(u*6);for(let y=0;y<M;y++)for(let f=0;f<d;f++){let B=(y*d+f)*2;O[B]=L+f*r,O[B+1]=g+y*r}Object.assign(v,{count:u,cols:d,rows:M,cell:r,centerX:h.width/2,centerY:h.height/2,reach:Math.hypot(h.width,h.height)/2}),t.bindBuffer(t.ARRAY_BUFFER,rt),t.bufferData(t.ARRAY_BUFFER,P.byteLength,t.DYNAMIC_DRAW)},Yt=()=>{let o=E.getBoundingClientRect(),n=Math.min(b.current.dpr??window.devicePixelRatio??1,2),r=Math.max(1,Math.round(o.width)),d=Math.max(1,Math.round(o.height));Object.assign(h,{width:r,height:d,left:o.left,top:o.top,ratio:n}),E.width=Math.round(r*n),E.height=Math.round(d*n),Dt(),st(performance.now())},ue=(o,n)=>{let r=b.current,d=Q?0:1,M=1-.85*Math.min(1,Math.max(0,r.bounce)),L=4/(M*Math.max(.2,r.returnDuration)),g=L*L,u=2*M*L,y=Math.max(1,r.proximity),f=Math.hypot(e.vx,e.vy),B=r.mouseInteraction&&e.inside?6500*Math.tanh(f/900)*r.strength*d:0,ct=f>.001?e.vx/f:0,lt=f>.001?e.vy/f:0,I=v.cell*1.4,tt=650,D=X.map(l=>{let i=(n-l.start)/1e3*tt,p=At(1-i/Math.max(1,r.shockRadius));return{...l,front:i,amplitude:p*r.shockStrength*v.cell*.24*d}}),_=(Math.max(0,r.tension)*900)**2/(v.cell*v.cell),W=Math.sqrt(_)*.06,he=Math.sqrt(g+8*_)+u+8*W,Xt=Math.min(24,Math.max(1,Math.ceil(o/Math.min(1/120,1.2/he)))),xt=o/Xt;for(let l=0;l<v.count;l++){let i=l*2,p=O[i],a=O[i+1],j=0,K=0;if(B>0){let Y=p+s[i]-e.x,et=a+s[i+1]-e.y,z=Math.hypot(Y,et);if(z<y){let $=At(1-z/y)*B,J=z>.001?Y/z:0,nt=z>.001?et/z:0;j+=$*(ct+J*.6),K+=$*(lt+nt*.6)}}let V=0,N=0,U=0,k=0;for(let Y of D){if(Y.amplitude<=0)continue;let et=p-Y.x,z=a-Y.y,$=Math.hypot(et,z),J=($-Y.front)/I;if(Math.abs(J)<3&&$>.001){let nt=et/$,gt=z/$,$t=Math.exp(-J*J),ht=Y.amplitude*$t,jt=Y.amplitude*2*J*$t/I*tt;V+=nt*ht,N+=gt*ht,U+=nt*jt,k+=gt*jt,j+=nt*ht*g*.35,K+=gt*ht*g*.35}}Z[i]=j,Z[i+1]=K;let ft=l*4;x[ft]=V,x[ft+1]=N,x[ft+2]=U,x[ft+3]=k}let{cols:ut,rows:Ht}=v,C=ut*2;for(let l=0;l<Xt;l++){for(let i=0;i<Ht;i++)for(let p=0;p<ut;p++){let a=(i*ut+p)*2,j=Z[a]-g*s[a]-u*c[a],K=Z[a+1]-g*s[a+1]-u*c[a+1];if(_>0){let V=-4*s[a],N=-4*s[a+1],U=-4*c[a],k=-4*c[a+1];p>0&&(V+=s[a-2],N+=s[a-1],U+=c[a-2],k+=c[a-1]),p<ut-1&&(V+=s[a+2],N+=s[a+3],U+=c[a+2],k+=c[a+3]),i>0&&(V+=s[a-C],N+=s[a-C+1],U+=c[a-C],k+=c[a-C+1]),i<Ht-1&&(V+=s[a+C],N+=s[a+C+1],U+=c[a+C],k+=c[a+C+1]),j+=_*V+W*U,K+=_*N+W*k}at[a]=c[a]+j*xt,at[a+1]=c[a+1]+K*xt}for(let i=0;i<s.length;i++)c[i]=at[i],s[i]+=c[i]*xt}for(let l=0;l<v.count;l++){let i=l*2,p=l*4;vt[l]=Math.min(1,Math.hypot(c[i]+x[p+2],c[i+1]+x[p+3])/380*.85+Math.hypot(s[i]+x[p],s[i+1]+x[p+1])/(v.cell*2.2)*.35)}for(let l=X.length-1;l>=0;l--)D[l].front>r.shockRadius+I*3&&X.splice(l,1);let Wt=1-Math.exp(-o/.08);e.vx-=e.vx*Wt,e.vy-=e.vy*Wt;let de=r.mouseInteraction&&e.inside?1:0;e.presence+=(de-e.presence)*(1-Math.exp(-o/.2))},st=o=>{let n=b.current,r=Math.max(1,n.proximity),M=(F===null?1/0:F<0?0:(o-F)/1e3)*v.reach*1.25,L=v.cell*4;for(let y=0;y<v.count;y++){let f=y*2,B=y*4,ct=O[f]+s[f]+x[B],lt=O[f+1]+s[f+1]+x[B+1],I=vt[y];if(e.presence>.001){let _=Math.hypot(ct-e.x,lt-e.y);_<r&&(I=Math.max(I,At(1-_/r)*.4*e.presence))}let tt=1;if(F!==null){let _=Math.hypot(O[f]-v.centerX,O[f+1]-v.centerY),W=Math.min(1,Math.max(0,(M-_)/L));tt=W>=1?1:Math.max(0,xe(W)),I=Math.max(I,Math.sin(W*Math.PI)*.6)}let D=y*6;P[D]=ct,P[D+1]=lt,P[D+2]=c[f]+x[B+2],P[D+3]=c[f+1]+x[B+3],P[D+4]=I,P[D+5]=tt}let g=Jt(n.baseColor),u=Jt(n.activeColor);t.viewport(0,0,E.width,E.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(q),t.uniform2f(R.uResolution,h.width,h.height),t.uniform1f(R.uSize,Math.max(.5,n.dotSize)),t.uniform1f(R.uSwell,Q?0:Math.max(0,n.swell)),t.uniform1f(R.uStretch,Q?0:Math.max(0,n.stretch)),t.uniform1f(R.uGlow,Math.max(0,n.glow)),t.uniform3f(R.uBase,g[0],g[1],g[2]),t.uniform3f(R.uActive,u[0],u[1],u[2]),t.uniform1f(R.uOpacity,Math.min(1,Math.max(0,n.opacity))),t.uniform1f(R.uFade,Math.min(1,Math.max(0,n.fade))),t.uniform1i(R.uShape,n.shape==="square"?1:0),t.bindVertexArray(mt),t.bindBuffer(t.ARRAY_BUFFER,rt),t.bufferSubData(t.ARRAY_BUFFER,0,P),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,v.count),t.bindVertexArray(null)},fe=o=>{if(X.length)return!1;if(F!==null){if(F<0||(o-F)/1e3<1.6)return!1;F=null}if(Math.abs(e.vx)+Math.abs(e.vy)>1)return!1;let n=b.current.mouseInteraction&&e.inside?1:0;if(Math.abs(n-e.presence)>.002)return!1;for(let r=0;r<s.length;r++)if(Math.abs(s[r])>.02||Math.abs(c[r])>.5)return!1;return!0},zt=o=>{if(H=0,b.current.paused||!it)return;F!==null&&F<0&&(F=o);let n=Math.min(.05,(o-pt)/1e3||0);pt=o,ue(n,o),st(o),fe(o)||(H=requestAnimationFrame(zt))},T=()=>{H||b.current.paused||!it||(pt=performance.now(),H=requestAnimationFrame(zt))},Ct=o=>{let n=E.getBoundingClientRect();return h.left=n.left,h.top=n.top,[o.clientX-n.left,o.clientY-n.top]},Vt=o=>{if(!b.current.mouseInteraction)return;let[n,r]=Ct(o),d=n>=0&&r>=0&&n<=h.width&&r<=h.height,M=o.timeStamp||performance.now();if(d&&e.inside&&e.time){let L=Math.max(4,M-e.time)/1e3,g=(n-e.x)/L,u=(r-e.y)/L;e.vx+=(g-e.vx)*.6,e.vy+=(u-e.vy)*.6}else e.vx=0,e.vy=0;e.x=n,e.y=r,e.time=M,(d!==e.inside||d)&&(e.inside=d,T())},yt=()=>{e.inside=!1,e.time=0,T()},Nt=o=>{o.relatedTarget||yt()},Ut=o=>{if(!b.current.clickShock||Q)return;let[n,r]=Ct(o);n<0||r<0||n>h.width||r>h.height||(X.push({x:n,y:r,start:performance.now()}),X.length>6&&X.shift(),T())};window.addEventListener("pointermove",Vt,{passive:!0}),window.addEventListener("pointerdown",Ut,{passive:!0}),window.addEventListener("pointerout",Nt),window.addEventListener("blur",yt);let kt=new ResizeObserver(()=>{Yt(),T()});kt.observe(E);let Gt=new IntersectionObserver(([o])=>{it=o.isIntersecting,it&&T()});Gt.observe(E);let qt=()=>{document.hidden?(cancelAnimationFrame(H),H=0):T()};return document.addEventListener("visibilitychange",qt),Yt(),T(),ot.current={rebuild:()=>{Dt(),st(performance.now()),T()},refresh:()=>{st(performance.now()),T()}},()=>{cancelAnimationFrame(H),kt.disconnect(),Gt.disconnect(),window.removeEventListener("pointermove",Vt),window.removeEventListener("pointerdown",Ut),window.removeEventListener("pointerout",Nt),window.removeEventListener("blur",yt),document.removeEventListener("visibilitychange",qt),t.deleteBuffer(It),t.deleteBuffer(rt),t.deleteVertexArray(mt),t.deleteProgram(q),ot.current=null}},[]),(0,G.useEffect)(()=>{ot.current?.rebuild()},[w,m]),(0,G.useEffect)(()=>{ot.current?.refresh()},[S,A,Rt,Ft,St,Et,Lt,Bt,Ot,bt,_t]),(0,Mt.jsx)("div",{className:`dot-grid ${ce}`.trim(),style:le,children:(0,Mt.jsx)("canvas",{ref:Pt,className:"dot-grid__canvas"})})},we=ge;export{we as default};
