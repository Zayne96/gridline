import{a as Le}from"../chunks/chunk-LFIZQRGP.js";import{c as Z,i as k,k as We}from"../chunks/chunk-UWQYACJN.js";k();k();var m=Z(We(),1);var ee=Z(Le(),1),Qe=24e5,H=4,Ae={"top-left":{anchor:[0,-.2],dir:[0,1]},"top-center":{anchor:[.5,-.2],dir:[0,1]},"top-right":{anchor:[1,-.2],dir:[0,1]},left:{anchor:[-.2,.5],dir:[1,0]},right:{anchor:[1.2,.5],dir:[-1,0]},"bottom-left":{anchor:[0,1.2],dir:[0,-1]},"bottom-center":{anchor:[.5,1.2],dir:[0,-1]},"bottom-right":{anchor:[1,1.2],dir:[0,-1]}},Ze=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,je=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uScale;
uniform float uTime;
uniform vec2 uSource;
uniform vec2 uAim;
uniform float uReach;
uniform vec3 uColor;
uniform float uSpread;
uniform float uLength;
uniform float uFade;
uniform float uSaturation;
uniform float uPulsating;
uniform float uNoise;
uniform float uDistortion;
uniform float uDensity;
uniform float uSharpness;
uniform float uGlow;
uniform float uHaze;
uniform float uAtmosphere;
uniform float uIntensity;
uniform vec4 uShadow;
uniform vec4 uPulses[${H}];
uniform vec2 uIntro;
uniform float uLight;
uniform float uOpacity;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
}

float shape(float strength, float width) {
  float edge = max(mix(0.5, 0.08, uSharpness), width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;
  vec2 delta = coord - uSource;
  float distance = length(delta);
  vec2 dir = delta / max(distance, 1e-4);
  float cosAngle = dot(dir, uAim);
  float angle = cosAngle + uDistortion * sin(uTime * 2.0 + distance * 0.02) * 0.2;
  float slope = fwidth(angle);
  float depth = distance / uReach;

  float source = exp(-depth * depth * 9.0) * 0.9 + exp(-depth * 3.2) * 0.25;
  float glowLight = uGlow * source * smoothstep(-0.2, 0.6, cosAngle);
  float spread = pow(max(angle, 0.0), 1.0 / uSpread);
  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);
  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.5, 1.0);
  float envelope = spread * lengthFalloff * fadeFalloff;
  float reveal = uIntensity * uIntro.y * (1.0 - smoothstep(uIntro.x - 0.35, uIntro.x, depth));
  if ((envelope * 1.6 + glowLight) * reveal < 0.0015) {
    fragColor = vec4(0.0);
    return;
  }

  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5;
  float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;
  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1;
  float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);
  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;
  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;
  float pulseA = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 4.5) : 1.0;
  float pulseB = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 3.3) : 1.0;
  float rayLight = envelope * (0.5 * shape(strengthA, widthA) * pulseA + 0.4 * shape(strengthB, widthB) * pulseB);

  if (uHaze > 0.0) {
    float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);
    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.6 - uTime * 0.11);
    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);
    rayLight *= mix(1.0, 0.25 + 1.2 * fog, uHaze);
  }

  if (uShadow.z > 0.0) {
    vec2 toCursor = uShadow.xy - uSource;
    float cursorDistance = length(toCursor);
    float along = dot(delta, toCursor) / max(cursorDistance * cursorDistance, 1e-4);
    float side = abs(delta.x * toCursor.y - delta.y * toCursor.x) / max(cursorDistance, 1e-4);
    float trail = max(along - 1.0, 0.0);
    float width = uShadow.w * along + 0.22 * trail * cursorDistance;
    float behind = smoothstep(0.97, 1.25, along) * exp(-trail * 1.1);
    float shade = (1.0 - smoothstep(width * 0.3, width * 1.6, side)) * behind;
    rayLight *= 1.0 - uShadow.z * 0.62 * shade;
  }

  float boost = 0.0;
  for (int i = 0; i < ${H}; i++) {
    vec4 wave = uPulses[i];
    if (wave.z <= 0.0) continue;
    float x = (depth - wave.x) / wave.y;
    boost += wave.z * exp(-x * x);
  }
  float light = (rayLight * (1.0 + boost) + glowLight) * reveal;

  if (uNoise > 0.0) {
    float n = fract(sin(dot(coord * 0.02 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453123);
    light *= 1.0 - uNoise + uNoise * n;
  }

  float near = clamp(1.2 - distance / (uResolution.y / uScale), 0.0, 1.0);
  vec3 tint = mix(vec3(0.9), vec3(0.1, 0.3, 0.5) + near * vec3(0.8, 0.6, 0.5), uAtmosphere);
  float gray = dot(tint, vec3(0.299, 0.587, 0.114));
  vec3 hue = max(mix(vec3(gray), tint, uSaturation), 0.0) * uColor;

  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  if (uLight > 0.5) {
    vec3 color = hue * light;
    float energy = max(color.r, max(color.g, color.b));
    vec3 tone = clamp(1.0 - (1.0 - hue / max(max(hue.r, max(hue.g, hue.b)), 1e-4)) * 1.8, 0.0, 1.0);
    float warm = clamp((min(tone.r, tone.g) - tone.b) * 2.0, 0.0, 1.0);
    vec3 ink = tone * (mix(0.66, 0.94, warm) - 0.1 * smoothstep(0.4, 1.2, energy));
    float density = clamp(0.82 * (1.0 - exp(-1.5 * energy * energy)) * uOpacity + grain, 0.0, 1.0);
    fragColor = vec4(ink * density, density);
    return;
  }
  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));
  float top = max(hue.r, max(hue.g, hue.b));
  hue = mix(hue, vec3(top), smoothstep(0.8, 1.0, level) * 0.45);
  vec3 shown = clamp(hue * level, 0.0, 1.0) * level;
  fragColor = vec4(clamp(shown + grain, 0.0, level) * uOpacity, level * uOpacity);
}`,f=(o,a,s)=>Math.min(s,Math.max(a,o)),et=o=>{let a=String(o||"").trim(),s=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(s){let x=s[1].length===3?s[1].replace(/./g,p=>p+p):s[1];return[0,2,4].map(p=>parseInt(x.slice(p,p+2),16)/255)}let n=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(a);return n?[n[1],n[2],n[3]].map(x=>f(parseFloat(x)/255,0,1)):null},Ee=(o,a,s)=>{let n=o.createShader(a);return n?(o.shaderSource(n,s),o.compileShader(n),o.getShaderParameter(n,o.COMPILE_STATUS)?n:(console.error(o.getShaderInfoLog(n)),o.deleteShader(n),null)):null},tt=o=>{let a=Ee(o,o.VERTEX_SHADER,Ze),s=Ee(o,o.FRAGMENT_SHADER,je),n=a&&s?o.createProgram():null;if(!a||!s||!n)return a&&o.deleteShader(a),s&&o.deleteShader(s),null;if(o.attachShader(n,a),o.attachShader(n,s),o.linkProgram(n),o.deleteShader(a),o.deleteShader(s),!o.getProgramParameter(n,o.LINK_STATUS))return console.error(o.getProgramInfoLog(n)),o.deleteProgram(n),null;let x={},p=o.getProgramParameter(n,o.ACTIVE_UNIFORMS);for(let P=0;P<p;P++){let C=o.getActiveUniform(n,P);C&&(x[C.name.replace(/\[0\]$/,"")]=o.getUniformLocation(n,C.name))}return{program:n,uniforms:x}},j=o=>{let a=f(o,0,1);return a*a*a*(a*(a*6-15)+10)},ot=({raysOrigin:o="top-center",raysColor:a="#ffffff",raysSpeed:s=1,lightSpread:n=.5,rayLength:x=3,rayDensity:p=1,tilt:P=0,raySharpness:C=.35,glow:Re=.6,haze:Pe=.25,atmosphere:Ce=1,intensity:De=1,pulsating:Te=!1,fadeDistance:Ie=1,saturation:Fe=1,followMouse:_e=!0,mouseInfluence:ze=.1,cursorShadow:Ne=!0,clickPulse:Be=!0,noiseAmount:Oe=0,distortion:Xe=0,intro:Ge=!0,lightMode:Ue=!1,opacity:Ve=1,maxDevicePixelRatio:ke=2,className:te="",style:He})=>{let oe=(0,m.useRef)(null),ne=(0,m.useRef)(null),Y=(0,m.useRef)(null),[ie,Ye]=(0,m.useState)(0),re={origin:Ae[o]||Ae["top-center"],color:et(a)||[1,1,1],speed:Math.max(0,s),spread:Math.max(.001,n),length:Math.max(.01,x),density:f(p,.1,6),tilt:f(P,-90,90)*Math.PI/180,sharpness:f(C,0,1),glow:Math.max(0,Re),haze:f(Pe,0,1),atmosphere:f(Ce,0,1),intensity:Math.max(0,De),pulsating:Te,fade:Math.max(.01,Ie),saturation:Math.max(0,Fe),follow:_e,influence:f(ze,0,1),cursorShadow:Ne,clickPulse:Be,noise:f(Oe,0,1),distortion:Xe,intro:Ge,light:Ue,opacity:f(Ve,0,1),maxRatio:f(ke,.5,3)},D=(0,m.useRef)(re);return D.current=re,(0,m.useEffect)(()=>{Y.current?.()}),(0,m.useEffect)(()=>{let T=oe.current,u=ne.current;if(!T||!u)return;let t=u.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),_=t?tt(t):null;if(!t||!_)return;let z=window.matchMedia("(prefers-reduced-motion: reduce)").matches,ae=t.createVertexArray(),L={width:1,height:1,ratio:1},c={x:.5,y:.5,inside:!1,seen:!1},w={x:.5,y:.5},l={x:.5,y:.5,presence:0},g=[],I=new Float32Array(H*4),se=0,A=D.current.intro&&!z&&ie===0?0:1,y=0,N=0,$=!0,q=document.visibilityState!=="hidden",K=!1,W=!1,$e=()=>{let i=D.current,e=T.getBoundingClientRect(),h=Math.max(1,e.width),E=Math.max(1,e.height),O=i.density*(.35+.65*i.sharpness),X=Math.max(f(.35+.3*O,.5,2),i.noise>0?1:0),F=Math.min(window.devicePixelRatio||1,i.maxRatio,X,Math.sqrt(Qe/(h*E))),S=Math.max(1,Math.round(h*F)),b=Math.max(1,Math.round(E*F));(u.width!==S||u.height!==b)&&(u.width=S,u.height=b),L.width=h,L.height=E,L.ratio=S/h},J=()=>{W=!0,v()},ce=i=>{if(y=0,W&&(W=!1,$e()),K)return;let e=D.current,h=f((i-N)/1e3||0,0,.05);N=Math.max(N,i),se+=h*e.speed*(z?.35:1),A<1&&(A=Math.min(1,A+h/1.8));let E=1-Math.exp(-h/.2),O=e.follow&&c.seen?c.x:.5,X=e.follow&&c.seen?c.y:.5;w.x+=(O-w.x)*E,w.y+=(X-w.y)*E;let F=1-Math.exp(-h/.08);l.x+=(c.x-l.x)*F,l.y+=(c.y-l.y)*F;let S=c.inside&&e.cursorShadow&&!z;l.presence+=((S?1:0)-l.presence)*(1-Math.exp(-h/(S?.25:.5)));for(let d=g.length-1;d>=0;d--)g[d].age+=h,g[d].age>=2&&g.splice(d,1);I.fill(0),g.forEach((d,R)=>{let M=d.age;I[R*4]=.05+M*1.05,I[R*4+1]=.14+M*.14,I[R*4+2]=.9*j(M/.15)*(1-j(M/2))});let b=L.width,G=L.height,ve=e.origin.anchor[0]*b,xe=e.origin.anchor[1]*G,we=Math.cos(e.tilt),ye=Math.sin(e.tilt),U=e.origin.dir[0]*we-e.origin.dir[1]*ye,V=e.origin.dir[0]*ye+e.origin.dir[1]*we;if(e.follow&&e.influence>0){let d=w.x*b-ve,R=w.y*G-xe,M=Math.hypot(d,R)||1,Se=U+(d/M-U)*e.influence,be=V+(R/M-V)*e.influence,Me=Math.hypot(Se,be)||1;U=Se/Me,V=be/Me}let qe=1-Math.pow(1-A,3);t.viewport(0,0,u.width,u.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.useProgram(_.program),t.bindVertexArray(ae);let r=_.uniforms;t.uniform2f(r.uResolution,u.width,u.height),t.uniform1f(r.uScale,L.ratio),t.uniform1f(r.uTime,se),t.uniform2f(r.uSource,ve,xe),t.uniform2f(r.uAim,U,V),t.uniform1f(r.uReach,Math.max(b,G)),t.uniform3f(r.uColor,e.color[0],e.color[1],e.color[2]),t.uniform1f(r.uSpread,e.spread),t.uniform1f(r.uLength,e.length),t.uniform1f(r.uFade,e.fade),t.uniform1f(r.uSaturation,e.saturation),t.uniform1f(r.uPulsating,e.pulsating?1:0),t.uniform1f(r.uNoise,e.noise),t.uniform1f(r.uDistortion,e.distortion),t.uniform1f(r.uDensity,e.density),t.uniform1f(r.uSharpness,e.sharpness),t.uniform1f(r.uGlow,e.glow),t.uniform1f(r.uHaze,e.haze),t.uniform1f(r.uAtmosphere,e.atmosphere),t.uniform1f(r.uIntensity,e.intensity),t.uniform4f(r.uShadow,l.x*b,l.y*G,l.presence,16),t.uniform4fv(r.uPulses,I),t.uniform2f(r.uIntro,qe*2.6,j(A/.5)),t.uniform1f(r.uLight,e.light?1:0),t.uniform1f(r.uOpacity,e.opacity),t.drawArrays(t.TRIANGLES,0,3);let Ke=Math.abs(w.x-O)>1e-4||Math.abs(w.y-X)>1e-4||l.presence>.001&&Math.abs(l.x-c.x)+Math.abs(l.y-c.y)>1e-4||Math.abs((S?1:0)-l.presence)>.001||g.length>0;(e.speed>0||A<1||Ke)&&$&&q&&(y=requestAnimationFrame(ce))},v=()=>{y||K||!$||!q||(N=performance.now(),y=requestAnimationFrame(ce))};Y.current=()=>{J(),v()};let le=i=>{let e=T.getBoundingClientRect();return{x:(i.clientX-e.left)/Math.max(1,e.width),y:(i.clientY-e.top)/Math.max(1,e.height),inside:i.clientX>=e.left&&i.clientX<=e.right&&i.clientY>=e.top&&i.clientY<=e.bottom}},ue=i=>{let e=le(i);!c.inside&&e.inside&&(l.x=e.x,l.y=e.y),c.x=e.x,c.y=e.y,c.inside=e.inside,c.seen=!0,v()},fe=i=>{let e=D.current;!le(i).inside||!e.clickPulse||z||(g.push({age:0}),g.length>H&&g.shift(),v())},Q=()=>{c.inside=!1,v()},B=i=>{i.pointerType!=="mouse"&&Q()};window.addEventListener("pointermove",ue,{passive:!0}),window.addEventListener("pointerdown",fe,{passive:!0}),window.addEventListener("pointerup",B,{passive:!0}),window.addEventListener("pointercancel",B,{passive:!0}),document.documentElement.addEventListener("pointerleave",Q);let he=i=>{i.preventDefault(),K=!0,cancelAnimationFrame(y),y=0},de=()=>Ye(i=>i+1);u.addEventListener("webglcontextlost",he),u.addEventListener("webglcontextrestored",de);let me=new ResizeObserver(()=>{J(),v()});me.observe(T);let pe=new IntersectionObserver(i=>{$=i.some(e=>e.isIntersecting),v()});pe.observe(T);let ge=()=>{q=document.visibilityState!=="hidden",v()};return document.addEventListener("visibilitychange",ge),J(),v(),()=>{cancelAnimationFrame(y),Y.current=null,me.disconnect(),pe.disconnect(),window.removeEventListener("pointermove",ue),window.removeEventListener("pointerdown",fe),window.removeEventListener("pointerup",B),window.removeEventListener("pointercancel",B),document.documentElement.removeEventListener("pointerleave",Q),document.removeEventListener("visibilitychange",ge),u.removeEventListener("webglcontextlost",he),u.removeEventListener("webglcontextrestored",de),t.isContextLost()||(t.deleteVertexArray(ae),t.deleteProgram(_.program))}},[ie]),(0,ee.jsx)("div",{ref:oe,className:`light-rays${te?` ${te}`:""}`,style:He,children:(0,ee.jsx)("canvas",{ref:ne,className:"light-rays__canvas","aria-hidden":"true"})})},nt=ot;export{nt as default};
