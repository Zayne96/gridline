import{a as Ue}from"../chunks/chunk-LFIZQRGP.js";import{c as fe,i as Q,k as mt}from"../chunks/chunk-UWQYACJN.js";Q();Q();var y=fe(mt(),1);var de=fe(Ue(),1),vt=`#version 300 es
in vec2 aCorner;
in vec4 aShape;
in vec4 aTop;
in vec4 aBottom;
uniform vec2 uView;
uniform float uAngle;
out vec2 vLocal;
out vec4 vShape;
out vec4 vTop;
out vec4 vBottom;
void main() {
  float halo = aShape.z + 5.0;
  float reachX = aShape.z + max(aTop.w * 2.5, halo * 2.0);
  float reachY = aShape.w + max(aTop.w * 2.5, halo * 2.0);
  vec2 local = aCorner * vec2(reachX, reachY);
  vLocal = local;
  vShape = aShape;
  vTop = aTop;
  vBottom = aBottom;
  float c = cos(uAngle);
  float s = sin(uAngle);
  vec2 p = aShape.xy + local - uView * 0.5;
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + uView * 0.5;
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
}`,xt=`#version 300 es
precision highp float;
in vec2 vLocal;
in vec4 vShape;
in vec4 vTop;
in vec4 vBottom;
uniform float uGlow;
uniform float uSlices;
uniform float uBase;
uniform float uHalfBar;
uniform float uScale;
out vec4 outColor;

float erfApprox(float x) {
  float a = x * x;
  float t = 1.0 - exp(-a * (1.2732395 + 0.147 * a) / (1.0 + 0.147 * a));
  return sign(x) * sqrt(max(t, 0.0));
}

float box(float d, float h, float s) {
  float k = 0.70710678 / max(s, 0.3);
  return 0.5 * (erfApprox((h - d) * k) + erfApprox((h + d) * k));
}

void main() {
  float blur = vTop.w;
  float body = box(vLocal.x, vShape.z, blur) * box(vLocal.y, vShape.w, blur * 1.15);
  float halo = vShape.z + 5.0;
  float glow = box(vLocal.x, vShape.z, halo) * box(vLocal.y, vShape.w, halo);
  float t = clamp(vLocal.y / max(vShape.w, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec3 color = mix(vTop.rgb, vBottom.rgb, t);
  float v = clamp(vLocal.y / max(vShape.w, 0.001), -1.0, 1.0);
  float core = exp(-pow(vLocal.x / max(vShape.z + blur * 0.5, 0.5), 2.0) * 1.5);
  body *= (1.0 + 0.35 * core) * (1.0 - 0.35 * v * v * v * v);
  if (uSlices > 0.0) {
    float cell = vShape.z / max(uHalfBar, 0.00001) / uSlices;
    float y = (uBase - vShape.y - vLocal.y) / max(cell, 0.001);
    float f = 1.0 - abs(fract(y) - 0.5) * 2.0;
    float soft = clamp(blur / max(cell, 0.001) * 1.6, 0.04, 1.0);
    body *= smoothstep(0.28 - soft, 0.28 + soft, f);
  }
  vec3 tint = color * color / max(max(color.r, max(color.g, color.b)), 0.05);
  outColor = vec4((color * body + tint * uGlow * glow * 0.16) * vBottom.w * uScale, 1.0);
}`,bt=`#version 300 es
in vec2 aCorner;
void main() {
  gl_Position = vec4(aCorner, 0.0, 1.0);
}`,gt=`#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform vec2 uResolution;
uniform float uScale;
uniform float uExposure;
uniform float uGrain;
uniform float uTime;
uniform float uFade;
uniform float uOpacity;
uniform float uLightMode;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float smootherstep(float edge, float x) {
  float t = clamp(x / max(edge, 0.0001), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec3 hdr = texelFetch(uLight, ivec2(gl_FragCoord.xy), 0).rgb / uScale * uExposure;
  vec2 uv = gl_FragCoord.xy / uResolution;
  float edge = uFade * 0.5;
  float mask = smootherstep(edge, uv.x) * smootherstep(edge, 1.0 - uv.x) * smootherstep(edge, uv.y) * smootherstep(edge, 1.0 - uv.y);
  mask *= uOpacity;
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 7.31) * 113.0) - 0.5) * uGrain;
  float peak = max(hdr.r, max(hdr.g, hdr.b));
  if (uLightMode > 0.5) {
    vec3 hue = hdr / max(peak, 0.0001);
    float tone = dot(hue, vec3(0.2126, 0.7152, 0.0722));
    vec3 color = pow(clamp(hue * min(1.0, 0.66 / max(tone, 0.001)), 0.0, 1.0), vec3(1.0 / 2.2));
    float alpha = clamp((1.0 - exp(-peak * 1.1)) * 0.85 * (1.0 + grain), 0.0, 1.0) * mask;
    outColor = vec4(color * alpha, alpha);
  } else {
    vec3 mapped = 1.0 - exp(-hdr);
    mapped = mix(mapped, vec3(1.0), smoothstep(1.1, 3.2, peak) * 0.75);
    float level = max(mapped.r, max(mapped.g, mapped.b));
    mapped = clamp(mapped + grain * (0.25 + level), 0.0, 1.0) * mask;
    outColor = vec4(mapped, max(mapped.r, max(mapped.g, mapped.b)));
  }
}`,he=Math.PI*2,Et=6,At=1.1,C=2.6,Rt=1.5,De=2560,A=(r,u,m)=>Math.min(m,Math.max(u,r)),Ce=r=>{let u=Math.sin(r*127.1+311.7)*43758.5453;return u-Math.floor(u)},Tt=r=>{let u=Math.floor(r),m=r-u,f=m*m*(3-2*m);return Ce(u)*(1-f)+Ce(u+1)*f},Ve=(r,u,m)=>{let f=r.createShader(u);return f?(r.shaderSource(f,m),r.compileShader(f),r.getShaderParameter(f,r.COMPILE_STATUS)?f:(r.deleteShader(f),null)):null},Ie=(r,u,m,f)=>{let w=Ve(r,r.VERTEX_SHADER,u),V=Ve(r,r.FRAGMENT_SHADER,m),g=r.createProgram();return!w||!V||!g?null:(r.attachShader(g,w),r.attachShader(g,V),f.forEach((J,j)=>r.bindAttribLocation(g,j,J)),r.linkProgram(g),r.deleteShader(w),r.deleteShader(V),r.getProgramParameter(g,r.LINK_STATUS)?g:(r.deleteProgram(g),null))},Xe=(r,u,m)=>{let f={};for(let w of m)f[w]=r.getUniformLocation(u,w);return f},wt=({color1:r="#ffd9a8",color2:u="#ff5fa2",color3:m="#5b8cff",ribbons:f=3,spacing:w=28,barWidth:V=.5,ribbonHeight:g=.26,spread:J=.1,amplitude:j=.1,frequency:Oe=1,speed:Ne=1,perspective:Ge=.45,curve:ke=.5,blur:Ye=.6,glow:He=1,brightness:We=1.25,position:ze=.78,rotation:qe=0,slices:$e=0,grain:Ze=.08,mouseInteraction:Ke=!0,intro:Qe=!0,fade:Je=0,opacity:je=1,lightMode:et=!1,paused:tt=!1,dpr:ot,className:me="",...at})=>{let pe=(0,y.useRef)(null),ve=(0,y.useRef)(null),ee=(0,y.useRef)(null),xe={color1:String(r),color2:String(u),color3:String(m),ribbons:Math.round(A(f,1,Et)),spacing:A(w,4,200),barWidth:A(V,.05,1),ribbonHeight:Math.max(0,g),spread:Math.max(0,J),amplitude:Math.max(0,j),frequency:Math.max(0,Oe),speed:Ne,perspective:A(Ge,0,1),curve:A(ke,0,1),blur:A(Ye,0,2),glow:Math.max(0,He),brightness:Math.max(0,We),position:A(ze,0,1),rotation:qe,slices:Math.max(0,Math.round($e)),grain:Math.max(0,Ze),mouseInteraction:Ke,intro:Qe,fade:A(Je,0,1),opacity:A(je,0,1),lightMode:et,paused:tt,dpr:ot},I=(0,y.useRef)(xe);return I.current=xe,(0,y.useEffect)(()=>{let F=pe.current,s=ve.current,e=s?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!F||!s||!e)return;let be=!!e.getExtension("EXT_color_buffer_float"),ge=be?1:.25,H=Ie(e,vt,xt,["aCorner","aShape","aTop","aBottom"]),W=Ie(e,bt,gt,["aCorner"]);if(!H||!W)return;let S=Xe(e,H,["uView","uAngle","uGlow","uSlices","uBase","uHalfBar","uScale"]),R=Xe(e,W,["uLight","uResolution","uScale","uExposure","uGrain","uTime","uFade","uOpacity","uLightMode"]),te=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,te),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let oe=e.createBuffer(),ae=e.createVertexArray();e.bindVertexArray(ae),e.bindBuffer(e.ARRAY_BUFFER,te),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,oe);for(let t=1;t<=3;t++)e.enableVertexAttribArray(t),e.vertexAttribPointer(t,4,e.FLOAT,!1,48,(t-1)*16),e.vertexAttribDivisor(t,1);let Ee=e.createBuffer(),re=e.createVertexArray();e.bindVertexArray(re),e.bindBuffer(e.ARRAY_BUFFER,Ee),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null);let X=e.createTexture();e.bindTexture(e.TEXTURE_2D,X),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let ne=e.createFramebuffer(),B=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),z=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,ie=new Map,E=new Float32Array(0),x={x:0,y:0,inside:!1},o={width:1,height:1,targetWidth:0,targetHeight:0,time:0,intro:I.current.intro&&!z?0:1,focus:C,focusVelocity:0,lift:0,liftX:0},_=0,L=0,q=!0,ce=!0,rt=t=>{if(ie.has(t))return ie.get(t);let a=[1,1,1];if(B&&t){B.clearRect(0,0,1,1),B.fillStyle="#000000",B.fillStyle=/^[0-9a-f]{3,8}$/i.test(t)?`#${t}`:t,B.fillRect(0,0,1,1);let[n,i,c]=B.getImageData(0,0,1,1).data;a=[n,i,c].map(l=>Math.pow(l/255,2.2))}return ie.set(t,a),a},Ae=(t,a,n)=>{let i=t.length,c=(a%i+i)%i,l=Math.floor(c),d=c-l;d=d*d*(3-2*d);let b=t[l],p=t[(l+1)%i];for(let v=0;v<3;v++)E[n+v]=b[v]+(p[v]-b[v])*d},nt=()=>{o.targetWidth===s.width&&o.targetHeight===s.height||(o.targetWidth=s.width,o.targetHeight=s.height,e.bindTexture(e.TEXTURE_2D,X),be?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,s.width,s.height,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA,s.width,s.height,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,ne),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,X,0),e.bindFramebuffer(e.FRAMEBUFFER,null))},Re=t=>{let{width:a,height:n}=o,i=n*At,c=i/C,l=t.spacing/c,d=l*t.barWidth*.5,b=t.perspective*.66,p=Math.cos(b),v=Math.sin(b),le=t.curve*.6,$=t.rotation*Math.PI/180,O=Math.abs(Math.cos($))*a*.5+Math.abs(Math.sin($))*n*.5,N=Math.ceil(Math.max(a,n)/i*C*2.4/l),Z=[];for(let U=-N;U<=N;U++){let D=U*l,G=le*Math.sin(D*.9+.8),k=D*p-G*v,h=D*v+G*p+C;if(h<.45)continue;let Y=i/h,K=a*.5+k*Y;Math.abs(K-a*.5)>O+d*Y+80||Z.push({i:U,x:D,Z:h,sx:K,scale:Y})}return{bars:Z,halfBar:d,centerScale:c}},it=(t,a)=>{let{width:n,height:i}=o,{bars:c,halfBar:l,centerScale:d}=a,b=[t.color1,t.color2,t.color3].map(rt),p=o.time,v=t.ribbonHeight*i*.5/d,le=t.spread*i/d,$=t.amplitude*i/d,O=.22*t.frequency,N=i*t.position,Z=o.focus,U=t.blur*16,D=1.6+.04*(t.ribbons-1),G=c.length*t.ribbons*12;G>E.length&&(E=new Float32Array(G+1200));let k=0;for(let h of c){let Y=l*h.scale,K=h.sx/Math.max(n,1),st=o.lift*Math.exp(-Math.pow((h.sx-o.liftX)/Math.max(n*.12,60),2)),lt=(.5+t.blur*.6+U*Math.abs(Z/h.Z-1))*(t.lightMode?.55:1);for(let T=0;T<t.ribbons;T++){let ut=(T-(t.ribbons-1)/2)*le,ft=.62*Math.sin(he*O*h.x-p*1.6+T*2.1)+.38*Math.sin(he*O*1.9*h.x+p*2.25+T*1.3),ht=ut+ft*$,dt=.5+.5*Math.sin(he*O*.7*h.x+p*1.1+T*2.7),ue=A((o.intro*D-K-T*.04)/.6,0,1),_e=ue*ue*(3-2*ue),Le=v*(.6+.4*dt)*_e*h.scale;if(Le<.4)continue;let Pe=T*1.15+h.x*.3+p*.12,M=k*12;E[M]=h.sx,E[M+1]=N-ht*h.scale,E[M+2]=Y,E[M+3]=Le,Ae(b,Pe-.22,M+4),E[M+7]=lt,Ae(b,Pe+.22,M+8),E[M+11]=(.75+.25*Tt(h.i*.9+T*7.7-p*1.2))*(1+st*.6)*(.4+.6*_e),k++}}return{count:k,halfBar:l,base:N}},se=(t,a=Re(t))=>{nt();let{count:n,halfBar:i,base:c}=it(t,a);e.bindFramebuffer(e.FRAMEBUFFER,ne),e.viewport(0,0,s.width,s.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),n>0&&(e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(H),e.uniform2f(S.uView,o.width,o.height),e.uniform1f(S.uAngle,t.rotation*Math.PI/180),e.uniform1f(S.uGlow,t.lightMode?t.glow*.4:t.glow),e.uniform1f(S.uSlices,t.slices),e.uniform1f(S.uBase,c),e.uniform1f(S.uHalfBar,i),e.uniform1f(S.uScale,ge),e.bindVertexArray(ae),e.bindBuffer(e.ARRAY_BUFFER,oe),e.bufferData(e.ARRAY_BUFFER,E.subarray(0,n*12),e.DYNAMIC_DRAW),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,n),e.disable(e.BLEND)),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,s.width,s.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(W),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,X),e.uniform1i(R.uLight,0),e.uniform2f(R.uResolution,s.width,s.height),e.uniform1f(R.uScale,ge),e.uniform1f(R.uExposure,1.6*t.brightness),e.uniform1f(R.uGrain,t.grain),e.uniform1f(R.uTime,o.time%1e3),e.uniform1f(R.uFade,t.fade),e.uniform1f(R.uOpacity,t.opacity),e.uniform1f(R.uLightMode,t.lightMode?1:0),e.bindVertexArray(re),e.drawArrays(e.TRIANGLES,0,3),e.bindVertexArray(null)},ct=(t,a)=>{let n=null;for(let i of t.bars)(!n||Math.abs(i.sx-a)<Math.abs(n.sx-a))&&(n=i);return n?n.Z:C},Te=t=>{if(_=0,!ce||!q||document.hidden)return;let a=I.current,n=L?Math.min(.05,(t-L)/1e3):1/60;L=t;let i=!a.paused&&!z;i&&(o.time+=n*a.speed),!a.intro||z?o.intro=1:o.intro<1&&(o.intro=Math.min(1,o.intro+n/Rt));let c=a.mouseInteraction&&x.inside&&!z,l=a.rotation*Math.PI/180,d=Math.cos(l)*(x.x-o.width*.5)+Math.sin(l)*(x.y-o.height*.5)+o.width*.5,b=Re(a),p=c?ct(b,d):C;o.focusVelocity+=(36*(p-o.focus)-11*o.focusVelocity)*n,o.focus+=o.focusVelocity*n,o.lift+=((c?1:0)-o.lift)*(1-Math.exp(-n/(c?.25:.6))),o.liftX+=(d-o.liftX)*(1-Math.exp(-n/.12)),se(a,b);let v=o.intro<1||Math.abs(p-o.focus)>.001||Math.abs(o.focusVelocity)>.001||o.lift>.002||c;i||v?_=requestAnimationFrame(Te):L=0},P=()=>{!_&&ce&&q&&!document.hidden&&(_=requestAnimationFrame(Te))},we=()=>{let t=I.current,a=Math.max(1,F.clientWidth),n=Math.max(1,F.clientHeight),i=Math.min(t.dpr||window.devicePixelRatio||1,2),c=Math.max(a,n)*i,l=c>De?i*De/c:i;o.width=a,o.height=n,s.width=Math.max(1,Math.round(a*l)),s.height=Math.max(1,Math.round(n*l)),se(t),P()},Me=t=>{let a=F.getBoundingClientRect();x.x=t.clientX-a.left,x.y=t.clientY-a.top,x.inside=x.x>=0&&x.y>=0&&x.x<=a.width&&x.y<=a.height,P()},ye=()=>{x.inside=!1,P()},Se=()=>{L=0,P()},Fe=new ResizeObserver(we);Fe.observe(F);let Be=new IntersectionObserver(t=>{q=t.some(a=>a.isIntersecting),q&&(L=0,P())});return Be.observe(F),window.addEventListener("pointermove",Me,{passive:!0}),document.documentElement.addEventListener("pointerleave",ye),document.addEventListener("visibilitychange",Se),we(),ee.current=()=>{_||se(I.current),P()},()=>{ce=!1,cancelAnimationFrame(_),ee.current=null,Fe.disconnect(),Be.disconnect(),window.removeEventListener("pointermove",Me),document.documentElement.removeEventListener("pointerleave",ye),document.removeEventListener("visibilitychange",Se),e.deleteFramebuffer(ne),e.deleteTexture(X),e.deleteBuffer(te),e.deleteBuffer(oe),e.deleteBuffer(Ee),e.deleteVertexArray(ae),e.deleteVertexArray(re),e.deleteProgram(H),e.deleteProgram(W)}},[]),(0,y.useEffect)(()=>{ee.current?.()}),(0,de.jsx)("div",{ref:pe,className:`sliced-waves-container${me?` ${me}`:""}`,...at,children:(0,de.jsx)("canvas",{ref:ve,className:"sliced-waves-canvas","aria-hidden":"true"})})},Mt=wt;export{Mt as default};
