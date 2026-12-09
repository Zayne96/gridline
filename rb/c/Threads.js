import{a as se}from"../chunks/chunk-LFIZQRGP.js";import{c as X,i as F,k as Le}from"../chunks/chunk-UWQYACJN.js";F();F();var x=X(Le(),1);var V=X(se(),1),Ie=`#version 300 es
precision highp float;
in vec2 aPoint;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uFrame;
uniform float uAmplitude;
uniform float uDistance;
uniform vec2 uMouse;
uniform float uCount;
uniform float uThickness;
uniform float uSoftness;
uniform float uWaves;
uniform float uSplit;
uniform float uFray;
uniform float uSeed;
uniform vec2 uTurn;
uniform vec4 uPart;
uniform float uTaper;
out float vEdge;
out float vBand;
out float vDraw;
out float vAlpha;
out float vIndex;

float Perlin2D(vec2 P) {
  vec2 Pi = floor(P);
  vec4 Pf_Pfmin1 = P.xyxy - vec4(Pi, Pi + 1.0);
  vec4 Pt = vec4(Pi.xy, Pi.xy + 1.0);
  Pt = Pt - floor(Pt * (1.0 / 71.0)) * 71.0;
  Pt += vec2(26.0, 161.0).xyxy;
  Pt *= Pt;
  Pt = Pt.xzxz * Pt.yyww;
  vec4 hash_x = fract(Pt * (1.0 / 951.135664));
  vec4 hash_y = fract(Pt * (1.0 / 642.949883));
  vec4 grad_x = hash_x - 0.49999;
  vec4 grad_y = hash_y - 0.49999;
  vec4 grad_results = inversesqrt(grad_x * grad_x + grad_y * grad_y) * (grad_x * Pf_Pfmin1.xzxz + grad_y * Pf_Pfmin1.yyww);
  grad_results *= 1.4142135623730950;
  vec2 blend = Pf_Pfmin1.xy * Pf_Pfmin1.xy * Pf_Pfmin1.xy * (Pf_Pfmin1.xy * (Pf_Pfmin1.xy * 6.0 - 15.0) + 10.0);
  vec4 blend2 = vec4(blend, vec2(1.0 - blend));
  return dot(grad_results, blend2.zxzx * blend2.wwyy);
}

void main() {
  float perc = float(gl_InstanceID) / uCount;
  float x = aPoint.x;
  float pixel = 1.0 / max(uResolution.x, uResolution.y);
  float splitPoint = uSplit + perc * uFray;
  float amplitudeNormal = smoothstep(splitPoint, max(0.7, splitPoint + 0.2), x);
  float finalAmplitude = amplitudeNormal * 0.5 * uAmplitude * (1.0 + (uMouse.y - 0.5) * 0.2);
  float timeScaled = uTime / 10.0 + (uMouse.x - 0.5);
  float blur = smoothstep(splitPoint, splitPoint + 0.05, x) * perc;
  float xnoise = mix(
    Perlin2D(vec2(timeScaled * 2.5 + uSeed, (x * uWaves + perc) * 2.5)),
    Perlin2D(vec2(timeScaled * 3.5 + uSeed, (x * uWaves + timeScaled) * 3.5)) / 1.5,
    x * 0.3
  );
  float y = 0.5 + (perc - 0.5) * uDistance + xnoise / 2.0 * finalAmplitude;
  vec2 local = vec2((x - 0.5) * uFrame.x, (y - 0.5) * uFrame.y);
  if (uPart.z > 0.0) {
    vec2 delta = local - uPart.xy;
    float reach = uPart.w;
    float pull = exp(-dot(delta, delta) / (reach * reach));
    local.y += delta.y * pull * uPart.z;
  }
  float width = 7.0 * uThickness * pixel * (1.0 - perc);
  float band = (width / 2.0 + 10.0 * uSoftness * pixel * blur) * uFrame.y;
  float draw = max(band, 1.0);
  local.y += aPoint.y * draw;
  vec2 turned = vec2(local.x * uTurn.x - local.y * uTurn.y, local.x * uTurn.y + local.y * uTurn.x);
  gl_Position = vec4(turned / (uResolution * 0.5), 0.0, 1.0);
  vEdge = aPoint.y * draw;
  vBand = band;
  vDraw = draw;
  vAlpha = 1.0 - smoothstep(0.0, 1.0, pow(perc, 0.3)) * uTaper;
  vIndex = perc;
}`,Ne=`#version 300 es
precision highp float;
in float vEdge;
in float vBand;
in float vDraw;
in float vAlpha;
in float vIndex;
uniform vec3 uColor;
uniform vec3 uAccent;
out vec4 outColor;
void main() {
  float coverage = (1.0 - smoothstep(0.0, vDraw, abs(vEdge))) * (vBand / vDraw) * vAlpha;
  outColor = vec4(mix(uColor, uAccent, vIndex) * coverage, coverage);
}`,Oe=`#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Xe=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uLines;
uniform vec2 uResolution;
uniform float uFade;
uniform float uOpacity;
uniform float uCurve;
out vec4 outColor;

float smootherstep(float edge, float x) {
  float t = clamp(x / edge, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec4 lines = texture(uLines, vUv);
  float alpha = lines.a;
  vec3 color = alpha > 0.0001 ? lines.rgb / alpha : vec3(0.0);
  float mask = uOpacity;
  if (uFade > 0.0) {
    vec2 px = vUv * uResolution;
    float edge = uFade * min(uResolution.x, uResolution.y) * 0.5;
    mask *= smootherstep(edge, px.x) * smootherstep(edge, uResolution.x - px.x);
    mask *= smootherstep(edge, px.y) * smootherstep(edge, uResolution.y - px.y);
  }
  outColor = vec4(color * pow(alpha, uCurve), alpha) * mask;
}`,ue=1920,f=(o,l,d)=>Math.min(d,Math.max(l,o)),ce=(o,l,d)=>{let c=o.createShader(l);return c?(o.shaderSource(c,d),o.compileShader(c),o.getShaderParameter(c,o.COMPILE_STATUS)?c:(o.deleteShader(c),null)):null},le=(o,l,d)=>{let c=ce(o,o.VERTEX_SHADER,l),h=ce(o,o.FRAGMENT_SHADER,d),m=o.createProgram();return!c||!h||!m?null:(o.attachShader(m,c),o.attachShader(m,h),o.linkProgram(m),o.deleteShader(c),o.deleteShader(h),o.getProgramParameter(m,o.LINK_STATUS)?m:(o.deleteProgram(m),null))},fe=(o,l,d)=>{let c={};for(let h of d)c[h]=o.getUniformLocation(l,h);return c},Ve=({color:o=[1,1,1],accentColor:l,amplitude:d=1.7,distance:c=.4,enableMouseInteraction:h=!1,lineCount:m=90,thickness:de=.6,softness:me=1.3,speed:he=.6,waves:pe=1.05,split:ve=.04,fray:xe=.5,angle:Ee=25,seed:Pe=0,parting:Re=0,taper:ge=.85,brightness:ye=1.4,fade:Ae=0,opacity:Te=1,paused:be=!1,..._e})=>{let k=(0,x.useRef)(null),z=(0,x.useRef)(null),w=(0,x.useRef)(null),Me=`${Array.isArray(o)?o.join(","):String(o)}|${Array.isArray(l)?l.join(","):String(l??"")}`,G={color:o,accentColor:l,colorKey:Me,amplitude:d,distance:c,enableMouseInteraction:h,lineCount:f(Math.round(m),1,400),thickness:Math.max(0,de),softness:Math.max(0,me),speed:he,waves:Math.max(0,pe),split:f(ve,0,1),fray:f(xe,0,1),angle:Ee,seed:Pe,parting:f(Re,0,1),taper:f(ge,0,1),brightness:f(ye,.25,2),fade:f(Ae,0,1),opacity:f(Te,0,1),paused:be},S=(0,x.useRef)(G);S.current=G,(0,x.useEffect)(()=>{let E=k.current,p=z.current,e=p?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!E||!p||!e)return;let y=le(e,Ie,Ne),A=le(e,Oe,Xe);if(!y||!A)return;let i=fe(e,y,["uTime","uResolution","uFrame","uAmplitude","uDistance","uMouse","uCount","uThickness","uSoftness","uWaves","uSplit","uFray","uSeed","uTurn","uPart","uTaper","uColor","uAccent"]),T=fe(e,A,["uLines","uResolution","uFade","uOpacity","uCurve"]),D=e.createVertexArray(),U=e.createBuffer();e.bindVertexArray(D),e.bindBuffer(e.ARRAY_BUFFER,U);let Y=e.getAttribLocation(y,"aPoint");e.enableVertexAttribArray(Y),e.vertexAttribPointer(Y,2,e.FLOAT,!1,0,0);let C=e.createVertexArray(),K=e.createBuffer();e.bindVertexArray(C),e.bindBuffer(e.ARRAY_BUFFER,K),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let H=e.getAttribLocation(A,"aPosition");e.enableVertexAttribArray(H),e.vertexAttribPointer(H,2,e.FLOAT,!1,0,0),e.bindVertexArray(null);let b=e.createTexture(),L=e.createFramebuffer();e.bindTexture(e.TEXTURE_2D,b),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let B=document.createElement("canvas");B.width=1,B.height=1;let P=B.getContext("2d",{willReadFrequently:!0}),we=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,t={time:0,width:1,height:1,segments:0,colorKey:"",color:[1,1,1],accent:[1,1,1],mouse:[.5,.5],targetMouse:[.5,.5],pointer:[0,0],targetPointer:[0,0],presence:0,inside:!1},R=0,g=0,M=!0,I=!0,q=r=>{if(Array.isArray(r))return[0,1,2].map(u=>f(Number(r[u]??1),0,1));if(!P)return[1,1,1];P.clearRect(0,0,1,1),P.fillStyle="#ffffff",P.fillStyle=String(r),P.fillRect(0,0,1,1);let[n,a,s]=P.getImageData(0,0,1,1).data;return[n/255,a/255,s/255]},Se=r=>{r.colorKey!==t.colorKey&&(t.colorKey=r.colorKey,t.color=q(r.color),t.accent=r.accentColor===void 0||r.accentColor===null?t.color:q(r.accentColor))},De=r=>{if(r===t.segments)return;t.segments=r;let n=new Float32Array((r+1)*4);for(let a=0;a<=r;a++){let s=a/r;n.set([s,-1,s,1],a*4)}e.bindBuffer(e.ARRAY_BUFFER,U),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW)},$=()=>{let r=Math.max(1,E.clientWidth),n=Math.max(1,E.clientHeight),a=Math.min(window.devicePixelRatio||1,2),s=Math.max(r,n)*a,u=s>ue?a*ue/s:a;p.width=Math.max(1,Math.round(r*u)),p.height=Math.max(1,Math.round(n*u)),t.width=r,t.height=n,e.bindTexture(e.TEXTURE_2D,b),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,p.width,p.height,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,L),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,b,0),e.bindFramebuffer(e.FRAMEBUFFER,null),De(f(Math.round(r/3),96,640)),N()},N=()=>{let r=S.current;Se(r);let n=p.width,a=p.height,s=r.angle*Math.PI/180,u=Math.cos(s),v=Math.sin(s),O=Math.abs(n*u)+Math.abs(a*v),Ue=Math.abs(n*v)+Math.abs(a*u),re=n/t.width,ne=r.enableMouseInteraction?t.mouse:[.5,.5],Ce=r.parting*t.presence*2,oe=t.pointer[0]*re,ae=t.pointer[1]*re,ie=[oe*u+ae*v,-oe*v+ae*u];e.bindFramebuffer(e.FRAMEBUFFER,L),e.viewport(0,0,n,a),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(y),e.uniform1f(i.uTime,t.time),e.uniform2f(i.uResolution,n,a),e.uniform2f(i.uFrame,O,Ue),e.uniform1f(i.uAmplitude,r.amplitude),e.uniform1f(i.uDistance,r.distance),e.uniform2f(i.uMouse,ne[0],ne[1]),e.uniform1f(i.uCount,r.lineCount),e.uniform1f(i.uThickness,r.thickness),e.uniform1f(i.uSoftness,r.softness),e.uniform1f(i.uWaves,r.waves),e.uniform1f(i.uSplit,r.split),e.uniform1f(i.uFray,r.fray),e.uniform1f(i.uSeed,r.seed*13.37),e.uniform2f(i.uTurn,u,v),e.uniform4f(i.uPart,ie[0],ie[1],Ce,Math.min(n,a)*.16),e.uniform1f(i.uTaper,r.taper),e.uniform3f(i.uColor,t.color[0],t.color[1],t.color[2]),e.uniform3f(i.uAccent,t.accent[0],t.accent[1],t.accent[2]),e.bindVertexArray(D),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,(t.segments+1)*2,r.lineCount),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,n,a),e.disable(e.BLEND),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(A),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,b),e.uniform1i(T.uLines,0),e.uniform2f(T.uResolution,n,a),e.uniform1f(T.uFade,r.fade),e.uniform1f(T.uOpacity,r.opacity),e.uniform1f(T.uCurve,2/r.brightness),e.bindVertexArray(C),e.drawArrays(e.TRIANGLES,0,3),e.bindVertexArray(null)},j=r=>{if(R=0,!I||!M||document.hidden)return;let n=S.current,a=g?Math.min(.05,(r-g)/1e3):1/60;g=r;let s=!n.paused&&!we;s&&(t.time+=a*n.speed);let u=1-Math.exp(-a*3);t.mouse[0]+=(t.targetMouse[0]-t.mouse[0])*u,t.mouse[1]+=(t.targetMouse[1]-t.mouse[1])*u;let v=1-Math.exp(-a*10);t.pointer[0]+=(t.targetPointer[0]-t.pointer[0])*v,t.pointer[1]+=(t.targetPointer[1]-t.pointer[1])*v,t.presence+=((t.inside&&n.parting>0?1:0)-t.presence)*(1-Math.exp(-a*4)),N();let O=Math.abs(t.targetMouse[0]-t.mouse[0])>5e-4||Math.abs(t.targetMouse[1]-t.mouse[1])>5e-4||Math.abs(t.targetPointer[0]-t.pointer[0])>.05||Math.abs(t.targetPointer[1]-t.pointer[1])>.05||Math.abs((t.inside&&n.parting>0?1:0)-t.presence)>.002;s||O?R=requestAnimationFrame(j):g=0},_=()=>{!R&&I&&M&&!document.hidden&&(R=requestAnimationFrame(j))},J=r=>{let n=E.getBoundingClientRect(),a=(r.clientX-n.left)/Math.max(1,n.width),s=(r.clientY-n.top)/Math.max(1,n.height),u=a>=0&&a<=1&&s>=0&&s<=1;u?(t.targetMouse=[a,1-s],t.targetPointer=[r.clientX-n.left-n.width/2,n.height/2-(r.clientY-n.top)],!t.inside&&t.presence<.01&&(t.pointer=[...t.targetPointer])):t.inside&&(t.targetMouse=[.5,.5]),t.inside=u,_()},Q=()=>{t.inside=!1,t.targetMouse=[.5,.5],_()},Z=()=>{g=0,_()},ee=new ResizeObserver($);ee.observe(E);let te=new IntersectionObserver(r=>{M=r.some(n=>n.isIntersecting),M&&(g=0,_())});return te.observe(E),window.addEventListener("pointermove",J,{passive:!0}),document.documentElement.addEventListener("pointerleave",Q),document.addEventListener("visibilitychange",Z),$(),w.current=()=>{R||N(),_()},()=>{I=!1,cancelAnimationFrame(R),w.current=null,ee.disconnect(),te.disconnect(),window.removeEventListener("pointermove",J),document.documentElement.removeEventListener("pointerleave",Q),document.removeEventListener("visibilitychange",Z),e.deleteFramebuffer(L),e.deleteTexture(b),e.deleteBuffer(U),e.deleteBuffer(K),e.deleteVertexArray(D),e.deleteVertexArray(C),e.deleteProgram(y),e.deleteProgram(A)}},[]),(0,x.useEffect)(()=>{w.current?.()});let{className:W="",...Fe}=_e;return(0,V.jsx)("div",{ref:k,className:`threads-container${W?` ${W}`:""}`,...Fe,children:(0,V.jsx)("canvas",{ref:z,className:"threads-canvas","aria-hidden":"true"})})},ke=Ve;export{ke as default};
