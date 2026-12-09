import{a as Ce}from"../chunks/chunk-LFIZQRGP.js";import{c as oe,i as Nt,k as Ge}from"../chunks/chunk-UWQYACJN.js";Nt();Nt();var J=oe(Ge(),1);var Ut=oe(Ce(),1),je=`#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec2 aCenter;
layout(location = 2) in vec4 aState;
uniform mat3 uView;
uniform vec2 uCanvas;
uniform vec2 uOffset;
uniform vec2 uLine;
uniform float uStretch;
uniform float uHead;
uniform float uPad;
uniform float uFar;
out vec2 vLocal;
out vec2 vHalf;
out float vEmphasis;
out float vFlash;
out float vAngle;
out float vShown;
void main() {
  float angle = aState.x;
  float emphasis = aState.y;
  float halfLength = uLine.x * (1.0 + uStretch * emphasis);
  float halfWidth = uLine.y;
  vec2 extent = vec2(halfLength + uPad, max(halfWidth, uHead * halfLength) + uPad);
  vec2 local = aCorner * extent;
  vec2 axis = vec2(cos(angle), sin(angle));
  vec2 point = aCenter + axis * local.x + vec2(-axis.y, axis.x) * local.y;
  vec3 screen = uView * vec3(point, 1.0);
  vec2 scale = vec2(2.0 / uCanvas.x, -2.0 / uCanvas.y);
  vec2 shift = vec2(-1.0 + 2.0 * uOffset.x / uCanvas.x, 1.0 - 2.0 * uOffset.y / uCanvas.y);
  gl_Position = vec4(screen.xy * scale + shift * screen.z, 0.0, screen.z);
  float depth = (uView * vec3(aCenter, 1.0)).z;
  vLocal = local;
  vHalf = vec2(halfLength, halfWidth);
  vEmphasis = emphasis;
  vFlash = aState.z;
  vAngle = angle;
  vShown = aState.w * (1.0 - smoothstep(uFar * 0.45, uFar, depth));
}`,Je=`#version 300 es
precision highp float;
in vec2 vLocal;
in vec2 vHalf;
in float vEmphasis;
in float vFlash;
in float vAngle;
in float vShown;
out vec4 fragColor;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAccentMix;
uniform float uOpacity;
uniform float uFade;
uniform int uShape;
uniform float uHead;
uniform float uRainbow;
uniform float uTone;
uniform float uPeriod;
uniform vec2 uCanvas;
uniform vec2 uOffset;
uniform vec2 uPixels;
uniform vec2 uEdge;

float ndot(vec2 a, vec2 b) {
  return a.x * b.x - a.y * b.y;
}

float rhombus(vec2 p, vec2 b) {
  p = abs(p);
  float h = clamp(ndot(b - 2.0 * p, b) / dot(b, b), -1.0, 1.0);
  float d = length(p - 0.5 * b * vec2(1.0 - h, 1.0 + h));
  return d * sign(p.x * b.y + p.y * b.x - b.x * b.y);
}

float triangle(vec2 p, vec2 q) {
  p.x = abs(p.x);
  vec2 a = p - q * clamp(dot(p, q) / dot(q, q), 0.0, 1.0);
  vec2 b = p - q * vec2(clamp(p.x / q.x, 0.0, 1.0), 1.0);
  float s = -sign(q.y);
  vec2 d = min(vec2(dot(a, a), s * (p.x * q.y - p.y * q.x)), vec2(dot(b, b), s * (p.y - q.y)));
  return -sqrt(d.x) * sign(d.y);
}

float capsule(vec2 p, float from, float to, float radius) {
  float x = clamp(p.x, from, to);
  return length(vec2(p.x - x, p.y)) - radius;
}

float feather(float distance, float zone) {
  if (zone <= 0.0) return 1.0;
  float t = clamp(distance / zone, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 spectrum(float hue, float tone) {
  vec3 k = clamp(abs(fract(hue + vec3(0.0, 2.0, 1.0) / 3.0) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  float chroma = (1.0 - abs(2.0 * tone - 1.0)) * 0.92;
  return tone + chroma * (k - 0.5);
}

void main() {
  vec2 p = vLocal;
  float aa = max(length(fwidth(p)) * 0.7071, 0.0001);
  float halfWidth = max(vHalf.y, aa * 0.5);
  float thin = vHalf.y / halfWidth;
  float halfLength = max(vHalf.x, halfWidth);
  float d;
  if (uShape == 1) {
    float head = min(halfLength * 0.9, max(halfWidth * 4.5, halfLength * 0.55));
    float wing = max(uHead * halfLength, halfWidth * 2.2);
    float shaft = capsule(p, -halfLength + halfWidth, halfLength - head * 0.6, halfWidth);
    float tip = triangle(vec2(p.y, halfLength - p.x), vec2(wing, head));
    d = min(shaft, tip);
  } else if (uShape == 2) {
    d = rhombus(p, vec2(halfLength, max(uHead * halfLength, halfWidth)));
  } else {
    d = capsule(p, -halfLength + halfWidth, halfLength - halfWidth, halfWidth);
  }
  float coverage = clamp(0.5 - d / aa, 0.0, 1.0) * thin;
  if (coverage <= 0.0) discard;

  float emphasis = clamp(vEmphasis + vFlash, 0.0, 1.0);
  vec3 color = mix(uColor, uAccent, uAccentMix * emphasis);
  if (uShape == 2) {
    float north = smoothstep(-aa, aa, p.x);
    color = mix(uColor, uAccent, north);
  }
  if (uRainbow > 0.5) {
    float hue = fract(vAngle / uPeriod);
    vec3 tint = spectrum(hue, uTone);
    color = uShape == 2 ? mix(tint, uColor, 1.0 - smoothstep(-aa, aa, p.x)) : tint;
  }
  float alpha = uOpacity * mix(1.0 - uFade, 1.0, clamp(vEmphasis, 0.0, 1.0));
  alpha = clamp(alpha + vFlash * 0.6, 0.0, 1.0) * coverage * vShown;
  vec2 point = vec2(gl_FragCoord.x, uPixels.y - gl_FragCoord.y) * (uCanvas / uPixels) - uOffset;
  vec2 inside = min(point, uCanvas - 2.0 * uOffset - point);
  alpha *= feather(inside.x, uEdge.x) * feather(inside.y, uEdge.y);
  fragColor = vec4(color * alpha, alpha);
}`,Qe=["orbit","attract","spiral","dipole"],_e={line:0,arrow:1,needle:2},re=Math.PI*2,Wt=520,se=.34,Be=700,Ze=1.1,tn=.65,ce=4,Dt=3e4,I=(e,o,a)=>Math.min(a,Math.max(o,e)),ie=e=>e*e*e*(e*(e*6-15)+10),mt=(e,o)=>{let a=o/2;return((e+a)%o+o)%o-a},en=(e,o)=>{let a=Math.imul(e+40503,2246822519)^Math.imul(o+9973,3266489917);return a=Math.imul(a^a>>>15,668265263),a=Math.imul(a^a>>>13,374761393),((a^a>>>16)>>>0)/4294967296*2-1},Vt=e=>{let o=String(e||"").trim(),a=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(o);if(a){let d=a[1].length===3?a[1].replace(/./g,u=>u+u):a[1];return[0,2,4].map(u=>parseInt(d.slice(u,u+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(o);if(r)return[r[1],r[2],r[3]].map(d=>I(parseFloat(d)/255,0,1));if(typeof document<"u"){let d=document.createElement("canvas").getContext("2d");if(d){d.fillStyle="#000000",d.fillStyle=o;let u=String(d.fillStyle);if(u!=="#000000"||/^(#0{3}|#0{6}|black)$/i.test(o))return Vt(u)}}return[.94,.94,.94]},nn=e=>(Math.max(...e)+Math.min(...e))/2,Te=(e,o,a)=>{let r=e.createShader(o);return r?(e.shaderSource(r,a),e.compileShader(r),r):null},an=e=>{let o=Te(e,e.VERTEX_SHADER,je),a=Te(e,e.FRAGMENT_SHADER,Je),r=o&&a?e.createProgram():null;return!o||!a||!r?(o&&e.deleteShader(o),a&&e.deleteShader(a),null):(e.attachShader(r,o),e.attachShader(r,a),e.linkProgram(r),{program:r,vertex:o,fragment:a})},Oe=(e,{program:o,vertex:a,fragment:r})=>{let d=e.getProgramParameter(o,e.LINK_STATUS);if(!d){let l=!0;for(let M of[a,r])e.getShaderParameter(M,e.COMPILE_STATUS)||(console.error(e.getShaderInfoLog(M)),l=!1);l&&console.error(e.getProgramInfoLog(o))}if(e.deleteShader(a),e.deleteShader(r),!d)return e.deleteProgram(o),null;let u={},p=e.getProgramParameter(o,e.ACTIVE_UNIFORMS);for(let l=0;l<p;l++){let M=e.getActiveUniform(o,l);M&&(u[M.name]=e.getUniformLocation(o,M.name))}return{program:o,uniforms:u}},ke=(e,o,a)=>{if(o&&e.getProgramParameter(a.program,o.COMPLETION_STATUS_KHR)===!1){requestAnimationFrame(()=>ke(e,o,a));return}e.deleteShader(a.vertex),e.deleteShader(a.fragment),e.deleteProgram(a.program)},Ue=(e,o)=>{let a=[];for(let r=0;r<3;r++)for(let d=0;d<3;d++)a.push(e[r*3]*o[d]+e[r*3+1]*o[d+3]+e[r*3+2]*o[d+6]);return a},Ye=e=>{let[o,a,r,d,u,p,l,M,R]=e,w=u*R-p*M,N=p*l-d*R,Q=d*M-u*l,tt=o*w+a*N+r*Q;return[w,r*M-a*R,a*p-r*u,N,o*R-r*l,r*d-o*p,Q,a*l-o*M,o*u-a*d].map(A=>A/tt)},Xt=(e,o,a)=>{let r=e[6]*o+e[7]*a+e[8];return[(e[0]*o+e[1]*a+e[2])/r,(e[3]*o+e[4]*a+e[5])/r,r]},on=(e,o,a,r,d)=>{let u=e*Math.PI/180,p=o*Math.PI/180,l=Math.max(a,r)*1.25,M=[Math.cos(p),0,0,Math.sin(u)*Math.sin(p),Math.cos(u),0,Math.sin(p)*Math.cos(u)/l,-Math.sin(u)/l,1];if(d){let X=Ue([1,0,a/2,0,1,r/2,0,0,1],M);return{forward:X,inverse:Ye(X),minScale:1,maxScale:1}}let R=[[-a/2,-r/2],[a/2,-r/2],[a/2,r/2],[-a/2,r/2]].map(([X,$t])=>Xt(M,X,$t)),w=R.map(X=>X[0]),N=R.map(X=>X[1]),Q=Math.max(...w)-Math.min(...w),tt=Math.max(...N)-Math.min(...N),A=Math.min(1,a/Math.max(1,Q),r/Math.max(1,tt)),et=(Math.max(...w)+Math.min(...w))/2,V=(Math.max(...N)+Math.min(...N))/2,ct=[A,0,a/2-et*A,0,A,r/2-V*A,0,0,1],pt=Ue(ct,M),xt=R.map(X=>A/Math.abs(X[2]));return{forward:pt,inverse:Ye(pt),minScale:Math.min(...xt),maxScale:Math.max(...xt)}},rn=(e,o,a,r,d)=>{let u=e.inverse,p=Math.max(r,d)*2,l=[[-p,-p],[o+p,-p],[o+p,a+p],[-p,a+p]],M=([A,et])=>u[6]*A+u[7]*et+u[8]-1/ce,R=[];if(l.forEach((A,et)=>{let V=l[(et+1)%l.length],ct=M(A),pt=M(V);if(ct>=0&&R.push(A),ct>=0!=pt>=0){let xt=ct/(ct-pt);R.push([A[0]+(V[0]-A[0])*xt,A[1]+(V[1]-A[1])*xt])}}),R.length<3)return null;let w=1/0,N=1/0,Q=-1/0,tt=-1/0;for(let[A,et]of R){let V=Xt(u,A,et);w=Math.min(w,V[0]),N=Math.min(N,V[1]),Q=Math.max(Q,V[0]),tt=Math.max(tt,V[1])}return{fromColumn:Math.floor((w+o/2)/r-.5)-1,toColumn:Math.ceil((Q+o/2)/r-.5)+1,fromRow:Math.floor((N+a/2)/d-.5)-1,toRow:Math.ceil((tt+a/2)/d-.5)+1}},sn=e=>{let o=e.length,a=1/0,r=-1/0;for(let l=0;l<o;l++)a=Math.min(a,e[l]),r=Math.max(r,e[l]);let d=r>a?(o-1)/(r-a):0,u=new Uint32Array(o+1);for(let l=0;l<o;l++)u[Math.floor((e[l]-a)*d)+1]+=1;for(let l=0;l<o;l++)u[l+1]+=u[l];let p=new Uint32Array(o);for(let l=0;l<o;l++)p[u[Math.floor((e[l]-a)*d)]++]=l;for(let l=1;l<o;l++){let M=p[l],R=e[M],w=l-1;for(;w>=0&&e[p[w]]>R;)p[w+1]=p[w],w-=1;p[w+1]=M}return p},cn=({spacing:e=30,rows:o,columns:a,containerSize:r,lineColor:d="#efefef",accentColor:u,lineWidth:p=2,lineHeight:l=18,baseAngle:M=-10,mode:R="orbit",shape:w="line",rainbow:N=!1,radius:Q=200,fade:tt=.65,edgeFade:A=0,stretch:et=.4,reach:V=0,scatter:ct=0,inertia:pt=.35,bounce:xt=.3,ripple:X=.3,clickPulse:$t=!0,intro:qe=!0,idle:He=!1,tiltX:Ne=0,tiltY:We=0,maxDevicePixelRatio:De=2,className:le="",style:fe})=>{let ue=(0,J.useRef)(null),he=(0,J.useRef)(null),de=(0,J.useRef)(null),zt=(0,J.useRef)(null),[me,Ve]=(0,J.useState)(0),pe=typeof r=="number"?`${r}px`:r,Gt=!!pe,Kt=Vt(d),xe=u?Vt(u):null,ve={square:Gt,spacing:Math.max(4,Number(e)||30),rows:o?I(Math.round(o),1,400):0,columns:a?I(Math.round(a),1,400):0,lineWidth:p,lineHeight:l,baseAngle:M*Math.PI/180,mode:Qe.includes(R)?R:"orbit",shape:_e[w]!==void 0?w:"line",color:Kt,accent:xe??(w==="needle"?Vt("#f43f5e"):Kt),accentMix:xe?1:0,rainbow:N,tone:I(nn(Kt),.42,.66),radius:Math.max(1,Q),fade:I(tt,0,1),edgeFade:I(A,0,1),stretch:I(et,0,2),reach:Math.max(0,V),scatter:I(ct,0,1),inertia:I(pt,0,1),bounce:I(xt,0,1),ripple:I(X,0,1),clickPulse:$t,intro:qe,idle:He,tiltX:I(Ne,-70,70),tiltY:I(We,-70,70),maxRatio:I(De,.5,3)},It=(0,J.useRef)(ve);return It.current=ve,(0,J.useEffect)(()=>{zt.current?.()}),(0,J.useEffect)(()=>{let Ct=ue.current,F=he.current,jt=de.current;if(!Ct||!F||!jt)return;let t=F.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"}),_t=t?t.getExtension("KHR_parallel_shader_compile"):null,St=t?an(t):null,Rt=t&&St&&!_t?Oe(t,St):null;if(!t||!St||!_t&&!Rt)return;let Bt=window.matchMedia("(prefers-reduced-motion: reduce)").matches,Jt=t.createVertexArray();t.bindVertexArray(Jt);let ye=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,ye),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let Qt=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,Qt),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,2,t.FLOAT,!1,0,0),t.vertexAttribDivisor(1,1);let Yt=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,Yt),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,0,0),t.vertexAttribDivisor(2,1),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let h={width:1,height:1,pad:0,ratio:1,view:null,length:20,thickness:2,fill:!0,edgePad:1,minScale:1,maxScale:1,introSpeed:Be,bounds:[0,0,0,0],span:[0,0,0,0],key:""},m={x:0,y:0,vx:0,vy:0,time:0,seen:!1,inside:!1,away:0},E={x:0,y:0,heading:0},nt=[],vt=0,Et=new Float32Array(0),Zt=new Int32Array(0),Me=new Float32Array(0),te=new Float32Array(0),ge=new Float32Array(0),at=new Float32Array(0),Lt=new Float32Array(0),yt=new Float32Array(0),Mt=new Float32Array(0),ee=new Uint8Array(0),gt=new Float32Array(0),kt=-1,wt=It.current.intro&&!Bt&&me===0,lt=0,Pt=0,K=0,qt=!0,Ht=document.visibilityState!=="hidden",Tt=!1,Ot=!0,we=s=>typeof s=="number"?s:(jt.style.width=String(s),jt.getBoundingClientRect().width),Xe=(s,i,c,x,B,L)=>{let y=s/x,T=i/B,P=L?rn(c,s,i,y,T):{fromColumn:0,toColumn:x-1,fromRow:0,toRow:B-1},S=c.forward,k=Xt(S,0,0),q=.49*Math.min(y,T),U=_=>{let O=0;if(!P)return O;for(let v=P.fromRow;v<=P.toRow;v++){let Y=(v+.5)*T-i/2;for(let H=P.fromColumn;H<=P.toColumn;H++){let j=(H+.5)*y-s/2,z=S[6]*j+S[7]*Y+S[8],it=(S[0]*j+S[1]*Y+S[2])/z,f=(S[3]*j+S[4]*Y+S[5])/z;if(L){if(z<=0||z>ce)continue;let b=q/z;if(it<-b||it>s+b||f<-b||f>i+b)continue}_&&_(O,H,v,j,Y,z,it,f),O+=1}}return O},ft=U(null),g=Math.min(ft,Dt),W=null;if(ft>Dt){let _=new Float64Array(ft);U((v,Y,H,j,z,it)=>{_[v]=it});let O=sn(_);W=new Int32Array(ft).fill(-1);for(let v=0;v<g;v++)W[O[v]]=v}let[bt,ut,rt,st]=h.span,Z=new Int32Array(rt*st);for(let _=0;_<vt;_++)Z[(Zt[_*2+1]-ut)*rt+Zt[_*2]-bt]=_+1;let D={centers:new Float32Array(g*2),cells:new Int32Array(g*2),reveal:new Float32Array(g),seeds:new Float32Array(g),rests:new Float32Array(g),angles:new Float32Array(g),speeds:new Float32Array(g),seenX:new Float32Array(g),seenY:new Float32Array(g),pending:new Uint8Array(g)},n=0,ht=1/0,At=0,$=[1/0,1/0,-1/0,-1/0],C=[1/0,1/0,-1/0,-1/0];U((_,O,v,Y,H,j,z,it)=>{let f=W?W[_]:_;if(f<0)return;let b=Math.hypot(z-k[0],it-k[1]);D.centers[f*2]=Y,D.centers[f*2+1]=H,D.cells[f*2]=O,D.cells[f*2+1]=v,D.reveal[f]=b,D.seeds[f]=en(O,v),n=Math.max(n,b),ht=Math.min(ht,j),At=Math.max(At,j),$[0]=Math.min($[0],Y),$[1]=Math.min($[1],H),$[2]=Math.max($[2],Y),$[3]=Math.max($[3],H),C[0]=Math.min(C[0],O),C[1]=Math.min(C[1],v),C[2]=Math.max(C[2],O),C[3]=Math.max(C[3],v);let G=O-bt,Ft=v-ut,dt=G>=0&&G<rt&&Ft>=0&&Ft<st?Z[Ft*rt+G]-1:-1;if(dt<0){D.pending[f]=1;return}D.angles[f]=at[dt],D.speeds[f]=Lt[dt],D.seenX[f]=yt[dt],D.seenY[f]=Mt[dt]}),vt=g,{centers:Et,cells:Zt,reveal:Me,seeds:ge,rests:te,angles:at,speeds:Lt,seenX:yt,seenY:Mt,pending:ee}=D,gt=new Float32Array(g*4),h.introSpeed=Math.max(Be,n/Ze),h.bounds=g?$:[0,0,0,0],h.span=g?[C[0],C[1],C[2]-C[0]+1,C[3]-C[1]+1]:[0,0,0,0],h.minScale=g?1/At:1,h.maxScale=g?1/ht:1,t.bindBuffer(t.ARRAY_BUFFER,Qt),t.bufferData(t.ARRAY_BUFFER,Et,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,Yt),t.bufferData(t.ARRAY_BUFFER,gt.byteLength||16,t.DYNAMIC_DRAW)},$e=()=>{let s=It.current,i=Ct.getBoundingClientRect(),c=Math.max(1,i.width),x=Math.max(1,i.height),B=Math.max(1,we(s.lineHeight)),L=Math.max(.25,we(s.lineWidth)),y=!s.square,T=y&&(s.tiltX!==0||s.tiltY!==0),P=on(s.tiltX,s.tiltY,c,x,y),S=Math.min(window.devicePixelRatio||1,s.maxRatio),k=Math.max(1,Math.round(s.columns||(s.rows?s.rows*c/x:c/s.spacing))),q=Math.max(1,Math.round(s.rows||(s.columns?s.columns*x/c:x/s.spacing)));if(k*q>Dt){let Z=Math.sqrt(k*q/Dt);k=Math.max(1,Math.floor(k/Z)),q=Math.max(1,Math.floor(q/Z))}let U=[y,k,q,c.toFixed(1),x.toFixed(1),T?`${s.tiltX},${s.tiltY}`:""].join("|");U!==h.key&&(h.key=U,Xe(c,x,P,k,q,T));let ft=y?h.minScale:P.minScale,g=y?h.maxScale:P.maxScale,W=y?0:Math.ceil((B*(1+s.stretch)+L*2)*Math.max(1,g)+8),bt=c+W*2,ut=x+W*2;F.style.left=`${-W}px`,F.style.top=`${-W}px`,F.style.width=`${bt}px`,F.style.height=`${ut}px`;let rt=Math.max(1,Math.round(bt*S)),st=Math.max(1,Math.round(ut*S));(F.width!==rt||F.height!==st)&&(F.width=rt,F.height=st),Object.assign(h,{width:c,height:x,pad:W,ratio:S,view:P,length:B,thickness:L,fill:y,edgePad:2/(S*Math.max(.05,ft))})},ze=(s,i,c,x)=>{let B=c-Et[i*2],L=x-Et[i*2+1];if(s.mode==="dipole"){let T=Math.hypot(B,L)||1,P=-B/T,S=-L/T,k=Math.cos(E.heading),q=Math.sin(E.heading),U=k*P+q*S;return Math.atan2(3*U*S-q,3*U*P-k)}let y=Math.atan2(L,B);return s.mode==="attract"?y:s.mode==="spiral"?y+Math.PI/4:y+Math.PI/2},ne=s=>{if(lt=0,Tt)return;if(!Rt){if(!_t||t.isContextLost())return;if(!t.getProgramParameter(St.program,_t.COMPLETION_STATUS_KHR)){Pt=Math.max(Pt,s),qt&&Ht&&(lt=requestAnimationFrame(ne));return}if(Rt=Oe(t,St),!Rt){Tt=!0;return}}let i=It.current,c=I((s-Pt)/1e3||0,0,.05);Pt=Math.max(Pt,s),K+=c,Ot&&$e(),Ot=!1;let x=i.shape==="line"?Math.PI:re,B=i.scatter*Math.PI*.5;for(let n=0;n<vt;n++)te[n]=i.baseAngle+Math.PI/2+ge[n]*B;let L=i.idle&&!Bt&&(!m.seen||m.away>1.2);m.seen&&!m.inside&&(m.away+=c);let y=m.seen?m.x:0,T=m.seen?m.y:0;if(L){let n=Math.min(h.width,h.height)*.32;y=Math.cos(K*.37)*n+Math.sin(K*.21)*n*.35,T=Math.sin(K*.53+1.3)*n*.8}let P=1-Math.exp(-c/(m.seen&&!L?.035:.6));if(E.x+=(y-E.x)*P,E.y+=(T-E.y)*P,Math.hypot(m.vx,m.vy)>40){let n=mt(Math.atan2(m.vy,m.vx)-E.heading,re);E.heading+=n*(1-Math.exp(-c/.25))}m.vx*=Math.exp(-c/.12),m.vy*=Math.exp(-c/.12),wt&&kt<0&&(kt=K);let k=wt?K-kt:1/0,q=!1,U=i.inertia<=0||Bt?0:Math.pow(6+42*Math.pow(1-i.inertia,2),2),ft=U?2*Math.sqrt(U)*(1-.75*i.bounce):0,g=U?Math.max(1,Math.ceil(c/(1/240))):0,W=g?c/g:0,bt=Bt?0:i.ripple/900,ut=i.radius,rt=i.reach*.55,st=i.reach;for(let n=nt.length-1;n>=0;n--)K-nt[n].start>nt[n].life&&nt.splice(n,1);let Z=!1;for(let n=0;n<vt;n++){let ht=Et[n*2],At=Et[n*2+1],$=ee[n]===1;if($)yt[n]=E.x,Mt[n]=E.y;else{let f=Math.hypot(E.x-ht,E.y-At),b=bt*f,G=b>0?1-Math.exp(-c/b):1;yt[n]+=(E.x-yt[n])*G,Mt[n]+=(E.y-Mt[n])*G,Math.abs(E.x-yt[n])+Math.abs(E.y-Mt[n])>.05&&(Z=!0)}let C=yt[n],_=Mt[n],O=Math.hypot(C-ht,_-At),v=ze(i,n,C,_),Y=te[n];if(st>0){let f=I((st-O)/Math.max(1,st-rt),0,1);v=Y+mt(v-Y,x)*ie(f)}let H=1;if(wt){let f=(k-Me[n]/h.introSpeed)/tn,b=ie(I(f,0,1));f<1&&(q=!0),v=Y+mt(v-Y,x)*b,H=I(f*2.5,0,1)}if($)at[n]=wt?Y:v,Lt[n]=0,ee[n]=0;else if(!U)at[n]=at[n]+mt(v-at[n],x),Lt[n]=0;else{let f=at[n],b=Lt[n];for(let G=0;G<g;G++)b+=(U*mt(v-f,x)-ft*b)*W,f+=b*W;Math.abs(b)<.002&&Math.abs(mt(v-f,x))<5e-4?(f+=mt(v-f,x),b=0):Z=!0,(f>40||f<-40)&&(f=mt(f,re)),at[n]=f,Lt[n]=b}let j=0,z=0;for(let f of nt){let b=(K-f.start)*Wt,G=Math.hypot(ht-f.x,At-f.y),Ft=(b-G)/(Wt*se);Ft>0&&Ft<1&&(j+=ie(Ft)*x);let dt=(b-G-Wt*se*.5)/60;z+=Math.exp(-dt*dt)*Math.max(0,1-(K-f.start)/f.life)}let it=Math.exp(-(O*O)/(ut*ut))*H;gt[n*4]=at[n]+j,gt[n*4+1]=it,gt[n*4+2]=Math.min(1,z*.9)*H,gt[n*4+3]=H}if(wt&&!q&&K-kt>.2&&(wt=!1),Math.abs(y-E.x)+Math.abs(T-E.y)>.05&&(Z=!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,F.width,F.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),vt&&h.view){let n=Rt.uniforms;t.useProgram(Rt.program),t.uniformMatrix3fv(n.uView,!0,h.view.forward),t.uniform2f(n.uCanvas,h.width+h.pad*2,h.height+h.pad*2),t.uniform2f(n.uOffset,h.pad,h.pad),t.uniform2f(n.uLine,h.length/2,h.thickness/2),t.uniform1f(n.uStretch,i.stretch),t.uniform1f(n.uHead,i.shape==="needle"?.16:i.shape==="arrow"?.32:0),t.uniform1f(n.uPad,h.edgePad),t.uniform1f(n.uFar,h.fill?ce:1e6),t.uniform3fv(n.uColor,i.color),t.uniform3fv(n.uAccent,i.accent),t.uniform1f(n.uAccentMix,i.accentMix),t.uniform1f(n.uOpacity,1),t.uniform1f(n.uFade,i.fade),t.uniform1i(n.uShape,_e[i.shape]),t.uniform1f(n.uRainbow,i.rainbow?1:0),t.uniform1f(n.uTone,i.tone),t.uniform1f(n.uPeriod,x),t.uniform2f(n.uPixels,F.width,F.height),t.uniform2f(n.uEdge,i.edgeFade*.34*h.width,i.edgeFade*.44*h.height),t.bindVertexArray(Jt),t.bindBuffer(t.ARRAY_BUFFER,Yt),t.bufferSubData(t.ARRAY_BUFFER,0,gt),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,vt)}(Z||wt||nt.length>0||L)&&qt&&Ht&&(lt=requestAnimationFrame(ne))},ot=()=>{lt||Tt||!qt||!Ht||(Pt=performance.now(),lt=requestAnimationFrame(ne))};zt.current=()=>{Ot=!0,ot()};let be=(s,i)=>{if(!h.view)return null;let c=Ct.getBoundingClientRect(),[x,B,L]=Xt(h.view.inverse,s-c.left,i-c.top);if(L<=0)return null;let y=s>=c.left&&s<=c.right&&i>=c.top&&i<=c.bottom;return{x,y:B,inside:y}},ae=s=>{let i=be(s.clientX,s.clientY);if(!i)return;let c=performance.now(),x=Math.max(1,c-m.time)/1e3;m.seen&&x<.2&&(m.vx=m.vx*.6+(i.x-m.x)/x*.4,m.vy=m.vy*.6+(i.y-m.y)/x*.4),m.time=c,m.x=i.x,m.y=i.y,m.seen=!0,m.inside=i.inside,i.inside&&(m.away=0),ot()},Ae=s=>{if(ae(s),!It.current.clickPulse||Bt||!vt)return;let c=be(s.clientX,s.clientY);if(!c||!(h.fill?c.inside:Math.abs(c.x)<=h.width/2&&Math.abs(c.y)<=h.height/2))return;let[B,L,y,T]=h.bounds,P=Math.max(Math.hypot(c.x-B,c.y-L),Math.hypot(c.x-y,c.y-L),Math.hypot(c.x-B,c.y-T),Math.hypot(c.x-y,c.y-T));nt.push({x:c.x,y:c.y,start:K,life:Math.min(6,P/Wt+se+.1)}),nt.length>6&&nt.shift(),ot()},Fe=()=>{m.inside=!1,ot()};window.addEventListener("pointermove",ae,{passive:!0}),window.addEventListener("pointerdown",Ae,{passive:!0}),document.documentElement.addEventListener("pointerleave",Fe);let Se=s=>{s.preventDefault(),Tt=!0,cancelAnimationFrame(lt),lt=0},Re=()=>Ve(s=>s+1);F.addEventListener("webglcontextlost",Se),F.addEventListener("webglcontextrestored",Re);let Ee=new ResizeObserver(()=>{Ot=!0,ot()});Ee.observe(Ct);let Le=()=>{Ot=!0,ot()};window.addEventListener("resize",Le);let Pe=new IntersectionObserver(s=>{qt=s.some(i=>i.isIntersecting),ot()});Pe.observe(Ct);let Ie=()=>{Ht=document.visibilityState!=="hidden",ot()};return document.addEventListener("visibilitychange",Ie),ot(),()=>{cancelAnimationFrame(lt),zt.current=null,Ee.disconnect(),Pe.disconnect(),window.removeEventListener("pointermove",ae),window.removeEventListener("pointerdown",Ae),window.removeEventListener("resize",Le),document.documentElement.removeEventListener("pointerleave",Fe),document.removeEventListener("visibilitychange",Ie),F.removeEventListener("webglcontextlost",Se),F.removeEventListener("webglcontextrestored",Re),t.isContextLost()||(t.deleteBuffer(ye),t.deleteBuffer(Qt),t.deleteBuffer(Yt),t.deleteVertexArray(Jt),F.isConnected?Tt||ke(t,_t,St):t.getExtension("WEBGL_lose_context")?.loseContext())}},[me]),(0,Ut.jsxs)("div",{ref:ue,className:`magnet-lines${Gt?" magnet-lines--square":""}${le?` ${le}`:""}`,style:Gt?{width:pe,...fe}:fe,children:[(0,Ut.jsx)("canvas",{ref:he,className:"magnet-lines__canvas","aria-hidden":"true"}),(0,Ut.jsx)("span",{ref:de,className:"magnet-lines__probe","aria-hidden":"true"})]})},ln=cn;export{ln as default};
