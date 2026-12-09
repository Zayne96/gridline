import{a as Pe}from"../chunks/chunk-LFIZQRGP.js";import{c as ce,i as K,k as Je}from"../chunks/chunk-UWQYACJN.js";K();K();var b=ce(Je(),1);var fe=ce(Pe(),1),Ze=24e5,Q=4,De=8,Ue=90,je=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,et=`#version 300 es
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uSize;
uniform vec2 uCss;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform vec2 uPush;
uniform float uRadius;
uniform float uDecay;
out vec4 fragColor;

void main() {
  vec2 cell = gl_FragCoord.xy / uSize;
  vec2 p = vec2(cell.x, 1.0 - cell.y) * uCss;
  vec2 seg = uTo - uFrom;
  float len2 = max(dot(seg, seg), 1e-6);
  float h = clamp(dot(p - uFrom, seg) / len2, 0.0, 1.0);
  vec2 gap = p - uFrom - seg * h;
  vec2 delta = uPush * exp(-dot(gap, gap) / (uRadius * uRadius));
  vec2 src = p - delta;
  vec2 prev = texture(uPrev, vec2(src.x / uCss.x, 1.0 - src.y / uCss.y)).xy;
  fragColor = vec4((prev + delta) * uDecay, 0.0, 1.0);
}`,tt=`#version 300 es
precision highp float;
uniform vec2 uCss;
uniform vec2 uCanvas;
uniform float uBlock;
uniform float uFlow;
uniform float uSpin;
uniform vec2 uOffset;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform float uContrast;
uniform float uLighting;
uniform float uSwirl;
uniform float uScale;
uniform int uDetail;
uniform sampler2D uField;
uniform float uFieldOn;
uniform vec4 uTwirls[${Q}];
uniform float uReveal;
uniform float uLight;
uniform float uOpacity;
out vec4 fragColor;

vec3 paint(vec2 screenSize, vec2 coords) {
  vec2 uv = (coords - 0.5 * screenSize) / length(screenSize) - uOffset;
  float radius = length(uv);
  float speed = uSpin + 302.2;
  float angle = atan(uv.y, uv.x) + speed - 20.0 * (uSwirl * radius + (1.0 - uSwirl));
  vec2 mid = (screenSize / length(screenSize)) / 2.0;
  uv = vec2(radius * cos(angle) + mid.x, radius * sin(angle) + mid.y) - mid;

  uv *= 30.0 / uScale;
  speed = uFlow;
  vec2 uv2 = vec2(uv.x + uv.y);
  for (int i = 0; i < 8; i++) {
    if (i >= uDetail) break;
    uv2 += sin(max(uv.x, uv.y)) + uv;
    uv += 0.5 * vec2(cos(5.1123314 + 0.353 * uv2.y + speed * 0.131121), sin(uv2.x - 0.113 * speed));
    uv -= cos(uv.x + uv.y) - sin(uv.x * 0.711 - uv.y);
  }

  float contrastMod = 0.25 * uContrast + 0.5 * uSwirl + 1.2;
  float amount = min(2.0, max(0.0, length(uv) * 0.035 * contrastMod));
  float c1 = max(0.0, 1.0 - contrastMod * abs(1.0 - amount));
  float c2 = max(0.0, 1.0 - contrastMod * abs(amount));
  float c3 = 1.0 - min(1.0, c1 + c2);
  float light = (uLighting - 0.2) * max(c1 * 5.0 - 4.0, 0.0) + uLighting * max(c2 * 5.0 - 4.0, 0.0);
  vec3 gap = uLight > 0.5 ? mix(uColor3, vec3(1.0), 0.9) : uColor3;
  float base = 0.3 / uContrast;
  vec3 color = base * uColor1 + (1.0 - base) * (uColor1 * c1 + uColor2 * c2 + gap * c3) + light;
  return mix(gap, color, uReveal);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy) + 0.5;
  vec2 p = vec2(cell.x, uCanvas.y - cell.y) * uBlock;
  if (uFieldOn > 0.5) {
    p -= texture(uField, vec2(p.x / uCss.x, 1.0 - p.y / uCss.y)).xy;
  }
  for (int i = 0; i < ${Q}; i++) {
    vec4 twirl = uTwirls[i];
    if (twirl.w <= 0.0) continue;
    vec2 rel = p - twirl.xy;
    float turn = twirl.z * exp(-dot(rel, rel) / (twirl.w * twirl.w));
    float c = cos(turn);
    float s = sin(turn);
    p = twirl.xy + vec2(c * rel.x - s * rel.y, s * rel.x + c * rel.y);
  }
  vec3 color = paint(uCss, vec2(p.x, uCss.y - p.y));
  float grain = (fract(52.9829189 * fract(dot(cell, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  color = clamp(color + grain, 0.0, 1.0);
  fragColor = vec4(color * uOpacity, uOpacity);
}`,rt=`#version 300 es
precision highp float;
uniform sampler2D uPaint;
uniform vec2 uCanvas;
uniform vec2 uSource;
uniform float uDevice;
uniform float uCrt;
out vec4 fragColor;

float smoother(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 device = vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y);
  vec2 cell = floor(device / uDevice);
  vec4 texel = texture(uPaint, vec2((cell.x + 0.5) / uSource.x, 1.0 - (cell.y + 0.5) / uSource.y));
  vec3 color = texel.rgb;
  float glow = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float period = max(uDevice, 3.0);
  float row = fract(device.y / period);
  float line = smoother(0.5, 0.92, row) * (1.0 - smoother(0.92, 1.0, row));
  color *= 1.0 - uCrt * 0.34 * line * (1.0 - 0.7 * glow);
  vec2 screen = gl_FragCoord.xy / uCanvas;
  float edge = smoother(0.0, 0.18, screen.x) * smoother(0.0, 0.18, 1.0 - screen.x);
  edge *= smoother(0.0, 0.24, screen.y) * smoother(0.0, 0.24, 1.0 - screen.y);
  color *= mix(1.0, 0.78 + 0.22 * edge, uCrt);
  color *= 1.0 + uCrt * 0.1;
  fragColor = vec4(min(color, vec3(texel.a)), texel.a);
}`,g=(r,v,f)=>Math.min(f,Math.max(v,r)),ue=r=>{let v=String(r||"").trim(),f=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);if(f){let m=f[1].length===3?f[1].replace(/./g,F=>F+F):f[1];return[0,2,4].map(F=>parseInt(m.slice(F,F+2),16)/255)}let u=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(v);return u?[u[1],u[2],u[3]].map(m=>g(parseFloat(m)/255,0,1)):null},Xe=(r,v,f)=>{let u=r.createShader(v);return u?(r.shaderSource(u,f),r.compileShader(u),r.getShaderParameter(u,r.COMPILE_STATUS)?u:(console.error(r.getShaderInfoLog(u)),r.deleteShader(u),null)):null},le=(r,v)=>{let f=Xe(r,r.VERTEX_SHADER,je),u=Xe(r,r.FRAGMENT_SHADER,v),m=f&&u?r.createProgram():null;if(!f||!u||!m)return f&&r.deleteShader(f),u&&r.deleteShader(u),null;if(r.attachShader(m,f),r.attachShader(m,u),r.linkProgram(m),r.deleteShader(f),r.deleteShader(u),!r.getProgramParameter(m,r.LINK_STATUS))return console.error(r.getProgramInfoLog(m)),r.deleteProgram(m),null;let F={},Z=r.getProgramParameter(m,r.ACTIVE_UNIFORMS);for(let U=0;U<Z;U++){let X=r.getActiveUniform(m,U);X&&(F[X.name.replace(/\[0\]$/,"")]=r.getUniformLocation(m,X.name))}return{program:m,uniforms:F}},J=r=>{let v=g(r,0,1);return v*v*v*(v*(v*6-15)+10)},ot=({color1:r="#DE443B",color2:v="#006BB4",color3:f="#162325",contrast:u=3.5,lighting:m=.4,swirl:F=.25,speed:Z=1,rotationSpeed:U=0,scale:X=1,detail:Ie=5,offset:j=[0,0],pixelSize:Oe=1.5,crt:Be=0,mouseInteraction:Ne=!0,mouseStrength:ze=1,clickSwirl:Ge=!0,intro:ke=!0,lightMode:We=!1,opacity:He=1,maxDevicePixelRatio:Ye=2,className:me="",style:Ve})=>{let de=(0,b.useRef)(null),ve=(0,b.useRef)(null),ee=(0,b.useRef)(null),[he,$e]=(0,b.useState)(0),ge={color1:ue(r)||[.871,.267,.231],color2:ue(v)||[0,.42,.706],color3:ue(f)||[.086,.137,.145],contrast:g(u,.5,10),lighting:g(m,0,1.5),swirl:g(F,0,1),speed:Math.max(0,Z),rotation:g(U,-10,10),scale:g(X,.2,5),detail:g(Math.round(Ie),1,8),offset:Array.isArray(j)?[Number(j[0])||0,Number(j[1])||0]:[0,0],pixelSize:g(Oe,0,24),crt:g(Be,0,1),mouse:Ne,strength:g(ze,0,3),clickSwirl:Ge,intro:ke,light:We,opacity:g(He,0,1),maxRatio:g(Ye,.5,3)},I=(0,b.useRef)(ge);return I.current=ge,(0,b.useEffect)(()=>{ee.current?.()}),(0,b.useEffect)(()=>{let O=de.current,d=ve.current;if(!O||!d)return;let e=d.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),N=e?le(e,tt):null,z=e?le(e,rt):null;if(!e||!N||!z)return;let S=!!(e.getExtension("EXT_color_buffer_float")||e.getExtension("EXT_color_buffer_half_float"))?le(e,et):null,G=window.matchMedia("(prefers-reduced-motion: reduce)").matches,Ee=e.createVertexArray(),c={cssWidth:1,cssHeight:1,block:1,device:1,width:1,height:1,crt:!1},y={texture:e.createTexture(),framebuffer:e.createFramebuffer(),width:0,height:0},i={width:0,height:0,targets:[],energy:0},a={x:0,y:0,lastX:0,lastY:0,vx:0,inside:!1,ready:!1},k={value:0},_=[],L=new Float32Array(Q*4),pe=14,xe=0,P=I.current.intro&&!G&&he===0?0:1,A=0,W=0,te=!0,re=document.visibilityState!=="hidden",oe=!1,Te=(o,t)=>{let l=e.createTexture();e.bindTexture(e.TEXTURE_2D,l),e.texImage2D(e.TEXTURE_2D,0,e.RG16F,o,t,0,e.RG,e.HALF_FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let R=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,R),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,l,0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,null),{texture:l,framebuffer:R}},Re=()=>{i.targets.forEach(o=>{e.deleteTexture(o.texture),e.deleteFramebuffer(o.framebuffer)}),i.targets=[],i.width=0,i.height=0,i.energy=0},ne=!1,qe=()=>{let o=I.current,t=O.getBoundingClientRect(),l=Math.max(1,t.width),R=Math.max(1,t.height),x=Math.min(window.devicePixelRatio||1,o.maxRatio),D=Math.ceil(Math.sqrt(l*R*x*x/Ze)-.05),w=Math.max(o.pixelSize>0?Math.round(o.pixelSize*x):1,D,1),p=Math.max(1,Math.ceil(l*x/w)),n=Math.max(1,Math.ceil(R*x/w)),h=o.crt>0,se=h?p*w:p,s=h?n*w:n;if((d.width!==se||d.height!==s)&&(d.width=se,d.height=s),d.style.width=`${p*w/x}px`,d.style.height=`${n*w/x}px`,d.style.imageRendering=!h&&o.pixelSize>0&&w>=2?"pixelated":"auto",h&&(y.width!==p||y.height!==n)&&(e.bindTexture(e.TEXTURE_2D,y.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,p,n,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,y.framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,y.texture,0),e.bindFramebuffer(e.FRAMEBUFFER,null),y.width=p,y.height=n),c.cssWidth=l,c.cssHeight=R,c.block=w/x,c.device=w,c.width=p,c.height=n,c.crt=h,!S)return;let E=g(Math.ceil(l/De),8,320),T=g(Math.ceil(R/De),8,320);E===i.width&&T===i.height||(Re(),i.width=E,i.height=T,i.targets=[Te(E,T),Te(E,T)])},ie=()=>{ne=!0,C()},Ke=(o,t,l,R,x,D,w)=>{if(!S)return;let[p,n]=i.targets;e.bindFramebuffer(e.FRAMEBUFFER,n.framebuffer),e.viewport(0,0,i.width,i.height),e.useProgram(S.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,p.texture);let h=S.uniforms;e.uniform1i(h.uPrev,0),e.uniform2f(h.uSize,i.width,i.height),e.uniform2f(h.uCss,c.cssWidth,c.cssHeight),e.uniform2f(h.uFrom,o,t),e.uniform2f(h.uTo,l,R),e.uniform2f(h.uPush,x,D),e.uniform1f(h.uRadius,Ue),e.uniform1f(h.uDecay,w),e.drawArrays(e.TRIANGLES,0,3),i.targets=[n,p]},we=o=>{if(A=0,ne&&(ne=!1,qe()),oe)return;let t=I.current,l=g((o-W)/1e3||0,0,.05);W=Math.max(W,o);let R=G?.2:1;pe+=l*t.speed*7*R,xe+=l*t.rotation*.2*R,P<1&&(P=Math.min(1,P+l/2.2));let x=t.mouse&&a.inside,D=x?(a.x/c.cssWidth-.5)*.35*t.strength:0;if(k.value+=(D-k.value)*(1-Math.exp(-l/.8)),e.bindVertexArray(Ee),S&&i.targets.length){let s=a.x-a.lastX,E=a.y-a.lastY,T=x&&a.ready&&(s!==0||E!==0),Y=Math.exp(-l/1.6);if(T||i.energy>.05){let B=.85*t.strength*(G?.4:1),Le=T?Math.hypot(s,E)*B:0,V=Math.max(1,Math.ceil(Le/(Ue*.3)));for(let M=0;M<V;M++){let $=M/V,q=(M+1)/V;Ke(a.lastX+s*$,a.lastY+E*$,a.lastX+s*q,a.lastY+E*q,T?s*(q-$)*B:0,T?E*(q-$)*B:0,M===V-1?Y:1)}i.energy=i.energy*Y+Le,i.energy<=.05&&i.targets.forEach(M=>{e.bindFramebuffer(e.FRAMEBUFFER,M.framebuffer),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT)})}}a.lastX=a.x,a.lastY=a.y;for(let s=_.length-1;s>=0;s--)_[s].age+=l,_[s].age>=3.2&&_.splice(s,1);L.fill(0),_.forEach((s,E)=>{let T=s.age,Y=J(T/.25),B=1-J((T-.25)/2.95);L[E*4]=s.x,L[E*4+1]=s.y,L[E*4+2]=s.direction*1.9*Y*B,L[E*4+3]=150*(1+.6*J(T/3.2))});let p=1-(1-Math.pow(1-P,3));e.bindFramebuffer(e.FRAMEBUFFER,c.crt?y.framebuffer:null),e.viewport(0,0,c.width,c.height),e.useProgram(N.program);let n=N.uniforms;if(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i.targets.length?i.targets[0].texture:null),e.uniform1i(n.uField,0),e.uniform1f(n.uFieldOn,i.targets.length&&i.energy>.05?1:0),e.uniform2f(n.uCss,c.cssWidth,c.cssHeight),e.uniform2f(n.uCanvas,c.width,c.height),e.uniform1f(n.uBlock,c.block),e.uniform1f(n.uFlow,pe),e.uniform1f(n.uSpin,-.4+xe+k.value+2.6*p*p),e.uniform2f(n.uOffset,t.offset[0],t.offset[1]),e.uniform3f(n.uColor1,t.color1[0],t.color1[1],t.color1[2]),e.uniform3f(n.uColor2,t.color2[0],t.color2[1],t.color2[2]),e.uniform3f(n.uColor3,t.color3[0],t.color3[1],t.color3[2]),e.uniform1f(n.uContrast,t.contrast),e.uniform1f(n.uLighting,t.lighting),e.uniform1f(n.uSwirl,Math.min(1,t.swirl+.55*p)),e.uniform1f(n.uScale,t.scale),e.uniform1i(n.uDetail,t.detail),e.uniform4fv(n.uTwirls,L),e.uniform1f(n.uReveal,J(P/.45)),e.uniform1f(n.uLight,t.light?1:0),e.uniform1f(n.uOpacity,t.opacity),e.drawArrays(e.TRIANGLES,0,3),c.crt){e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,d.width,d.height),e.useProgram(z.program);let s=z.uniforms;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,y.texture),e.uniform1i(s.uPaint,0),e.uniform2f(s.uCanvas,d.width,d.height),e.uniform2f(s.uSource,c.width,c.height),e.uniform1f(s.uDevice,c.device),e.uniform1f(s.uCrt,t.crt),e.drawArrays(e.TRIANGLES,0,3)}let h=Math.abs(D-k.value)>5e-4||i.energy>.05||_.length>0;(t.speed>0||t.rotation!==0||P<1||h)&&te&&re&&(A=requestAnimationFrame(we))},C=()=>{A||oe||!te||!re||(W=performance.now(),A=requestAnimationFrame(we))};ee.current=()=>{ie(),C()};let ye=o=>{let t=O.getBoundingClientRect();return{x:o.clientX-t.left,y:o.clientY-t.top,inside:o.clientX>=t.left&&o.clientX<=t.right&&o.clientY>=t.top&&o.clientY<=t.bottom}},Fe=o=>{let t=ye(o);(!a.ready||!a.inside)&&(a.lastX=t.x,a.lastY=t.y),a.vx=t.x-a.x,a.x=t.x,a.y=t.y,a.inside=t.inside,a.ready=!0,C()},be=o=>{let t=I.current,l=ye(o);!l.inside||!t.clickSwirl||G||(_.push({x:l.x,y:l.y,age:0,direction:a.vx<0?1:-1}),_.length>Q&&_.shift(),C())},ae=()=>{a.inside=!1,C()},H=o=>{o.pointerType!=="mouse"&&ae()};window.addEventListener("pointermove",Fe,{passive:!0}),window.addEventListener("pointerdown",be,{passive:!0}),window.addEventListener("pointerup",H,{passive:!0}),window.addEventListener("pointercancel",H,{passive:!0}),document.documentElement.addEventListener("pointerleave",ae);let _e=o=>{o.preventDefault(),oe=!0,cancelAnimationFrame(A),A=0},Ce=()=>$e(o=>o+1);d.addEventListener("webglcontextlost",_e),d.addEventListener("webglcontextrestored",Ce);let Se=new ResizeObserver(()=>{ie(),C()});Se.observe(O);let Ae=new IntersectionObserver(o=>{te=o.some(t=>t.isIntersecting),C()});Ae.observe(O);let Me=()=>{re=document.visibilityState!=="hidden",C()};return document.addEventListener("visibilitychange",Me),ie(),C(),()=>{cancelAnimationFrame(A),ee.current=null,Se.disconnect(),Ae.disconnect(),window.removeEventListener("pointermove",Fe),window.removeEventListener("pointerdown",be),window.removeEventListener("pointerup",H),window.removeEventListener("pointercancel",H),document.documentElement.removeEventListener("pointerleave",ae),document.removeEventListener("visibilitychange",Me),d.removeEventListener("webglcontextlost",_e),d.removeEventListener("webglcontextrestored",Ce),e.isContextLost()||(Re(),e.deleteTexture(y.texture),e.deleteFramebuffer(y.framebuffer),e.deleteVertexArray(Ee),e.deleteProgram(N.program),e.deleteProgram(z.program),S&&e.deleteProgram(S.program))}},[he]),(0,fe.jsx)("div",{ref:de,className:`balatro${me?` ${me}`:""}`,style:Ve,children:(0,fe.jsx)("canvas",{ref:ve,className:"balatro__canvas","aria-hidden":"true"})})},nt=ot;export{nt as default};
