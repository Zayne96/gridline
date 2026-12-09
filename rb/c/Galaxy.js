import{a as ve}from"../chunks/chunk-LFIZQRGP.js";import{c as K,i as _,k as He}from"../chunks/chunk-UWQYACJN.js";_();_();var g=K(He(),1);var X=K(ve(),1),pe=8,$=4,Be=2.2,We=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,qe=`#version 300 es
precision highp float;
precision highp int;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uFocal;
uniform vec2 uRotation;
uniform float uGloss;
uniform float uDepth;
uniform float uDensity;
uniform float uHueShift;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uStarGlow;
uniform float uFlareGain;
uniform float uSquash;
uniform float uSaturation;
uniform float uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRotationAngle;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform float uAutoCenterRepulsion;
uniform int uLayers;
uniform vec3 uColors[${$}];
uniform int uColorCount;
uniform float uWarp;
uniform float uReveal;
uniform float uMode;
uniform vec3 uBackground;
uniform float uOpacity;
out vec4 outColor;

#define STAR_COLOR_CUTOFF 0.2
#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float Star(vec2 uv, float flare, vec2 radial, float invReach) {
#ifdef WARP
  float along = dot(uv, radial);
  float d = sqrt(max(dot(uv, uv) - uSquash * along * along, 0.0));
#else
  float d = length(uv);
#endif
  float m = uStarGlow / d;
  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * uFlareGain;
  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * uFlareGain;
  m *= smoothstep(1.0, 0.2, d * invReach);
#ifdef WARP
  m *= mix(1.0, smoothstep(1.0, 0.55, length(uv) * invReach), min(uWarp * 4.0, 1.0));
#endif
  return m;
}

vec3 StarLayer(vec2 uv, vec2 radial, vec2 repelAt, float pushCells, float spread) {
  vec3 col = vec3(0.0);
  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + offset;
      float seed = Hash21(si);
      float size = fract(seed * 345.32);
      float glossLocal = tri(uGloss / (PERIOD * seed + 1.0));
      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;

#ifdef PALETTE
      float pick = Hash21(si + 7.0) * float(uColorCount);
      vec3 base = uColors[int(min(floor(pick), float(uColorCount - 1)))];
#else
      float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;
      float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;
      float grn = min(red, blu) * seed;
      vec3 base = vec3(red, grn, blu);
      float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;
      hue = fract(hue + uHueShift / 360.0);
      float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * uSaturation;
      float val = max(max(base.r, base.g), base.b);
      base = hsv2rgb(vec3(hue, sat, val));
#endif

      vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;
      vec2 shift = vec2(0.0);
      float invReach = 1.0;
#ifdef REPEL
      vec2 away = si + 0.5 + pad - repelAt;
      float dist = length(away);
      float q = dist * spread;
      float cells = pushCells * exp(-q * q);
      float moved = cells * inversesqrt(1.0 + cells * cells * 2.78);
      shift = away * (moved / max(dist, 0.0001));
      invReach = 1.0 / (1.0 - moved);
#endif
      float star = Star(gv - offset - pad - shift, flareSize, radial, invReach);
      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;
      twinkle = mix(1.0, twinkle, uTwinkleIntensity);
      col += star * twinkle * size * base;
    }
  }
  return col;
}

void main() {
  vec2 focalPx = uFocal * uResolution;
  vec2 uv = (gl_FragCoord.xy - focalPx) / uResolution.y;
  vec2 mouseNorm = uMouse - vec2(0.5);

  vec2 repelAt = vec2(0.0);
  float strength = 0.0;
  float push = 0.0;
  if (uAutoCenterRepulsion > 0.0) {
    strength = uAutoCenterRepulsion;
    push = strength * 0.05;
  } else if (uMouseRepulsion > 0.5) {
    repelAt = (uMouse * uResolution - focalPx) / uResolution.y;
    strength = max(uRepulsionStrength, 0.0);
    push = strength * 0.05 * uMouseActiveFactor;
  } else {
    uv += mouseNorm * 0.1 * uMouseActiveFactor;
  }
  float radius = 0.16 + 0.04 * strength;

  vec2 radial = length(uv) > 0.0001 ? normalize(uv) : vec2(1.0, 0.0);
  float angle = uRotationAngle;
  uv = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * uv;
  uv = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * uv;
  radial = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * radial;
  radial = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * radial;
  repelAt = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * repelAt;
  repelAt = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * repelAt;

  vec3 col = vec3(0.0);
  float layers = float(uLayers);
  for (int k = 0; k < ${pe}; k++) {
    if (k >= uLayers) break;
    float i = float(k) / layers;
    float depth = fract(i + uDepth);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    vec2 offset = vec2(i * 453.32);
    col += StarLayer(uv * scale + offset, radial, repelAt * scale + offset, push * scale, 1.0 / (scale * radius)) * fade;
  }
  col *= uReveal;

  if (uMode > 1.5) {
    vec3 lit = col * smoothstep(0.0, 0.3, length(col));
    float energy = max(max(lit.r, lit.g), lit.b);
    vec3 tint = lit / max(energy, 0.0001);
    vec3 ink = tint * (0.16 / max(dot(tint, vec3(0.2126, 0.7152, 0.0722)), 0.16));
    float coverage = pow(min(energy * 1.3, 1.0), 1.3) * 0.92 * uOpacity;
    outColor = uMode > 2.5 ? vec4(ink * coverage, coverage) : vec4(mix(uBackground, ink, coverage), 1.0);
  } else if (uMode > 0.5) {
    float alpha = min(smoothstep(0.0, 0.3, length(col)), 1.0) * uOpacity;
    outColor = vec4(col * alpha, alpha);
  } else {
    outColor = vec4(mix(uBackground, col, uOpacity), 1.0);
  }
}`,I=(a,u,f)=>Math.min(f,Math.max(u,a)),Ne=(a,u,f)=>(a?4:0)+(u?2:0)+(f?1:0),Ve=(a,u,f,k)=>{let y=`${u?`#define PALETTE
`:""}${f?`#define REPEL
`:""}${k?`#define WARP
`:""}`,c=a.createProgram(),R=a.createShader(a.VERTEX_SHADER),x=a.createShader(a.FRAGMENT_SHADER);return!c||!R||!x?null:(a.shaderSource(R,We),a.shaderSource(x,qe.replace(`
`,`
${y}`)),a.compileShader(R),a.compileShader(x),a.attachShader(c,R),a.attachShader(c,x),a.bindAttribLocation(c,0,"aPosition"),a.linkProgram(c),a.deleteShader(R),a.deleteShader(x),c)},Ke=(a,u)=>{if(!a.getProgramParameter(u,a.LINK_STATUS))return null;let f={},k=a.getProgramParameter(u,a.ACTIVE_UNIFORMS);for(let y=0;y<k;y++){let c=a.getActiveUniform(u,y);c&&(f[c.name.replace("[0]","")]=a.getUniformLocation(u,c.name))}return{program:u,uniforms:f}},$e=({focal:a=[.5,.5],rotation:u=[1,0],starSpeed:f=.5,density:k=1,hueShift:y=140,disableAnimation:c=!1,speed:R=1,mouseInteraction:x=!0,glowIntensity:he=.3,saturation:ge=0,mouseRepulsion:ye=!0,repulsionStrength:Re=2,twinkleIntensity:xe=.3,rotationSpeed:be=.1,autoCenterRepulsion:Ae=0,transparent:we=!0,lightMode:Se=!1,starColors:Y,starSize:Me=1,flareIntensity:Ee=1,layers:Ce=4,direction:Te="forward",clickWarp:ke=!0,intro:Le=!0,backgroundColor:Fe,opacity:Oe=1,dpr:Pe,className:J="",style:_e,...Ie})=>{let Q=(0,g.useRef)(null),Z=(0,g.useRef)(null),D=(0,g.useRef)(null),De=Array.isArray(Y)?Y.filter(Boolean).slice(0,$):[],j={focal:Array.isArray(a)?a:[.5,.5],rotation:Array.isArray(u)?u:[1,0],starSpeed:f,density:Math.max(.01,k),hueShift:y,disableAnimation:c,speed:R,mouseInteraction:x,glowIntensity:Math.max(0,he),saturation:Math.max(0,ge),mouseRepulsion:ye,repulsionStrength:Re,twinkleIntensity:I(xe,0,1),rotationSpeed:be,autoCenterRepulsion:Math.max(0,Ae),transparent:we,lightMode:Se,palette:De,starSize:Math.max(0,Me),flareIntensity:Math.max(0,Ee),layers:I(Math.round(Ce),2,pe),reverse:Te==="backward",clickWarp:ke,intro:Le,backgroundColor:Fe,opacity:I(Oe,0,1),dpr:Pe},m=(0,g.useRef)(j);return m.current=j,(0,g.useEffect)(()=>{let w=Q.current,d=Z.current,t=d?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!w||!d||!t)return;let ee=t.getExtension("KHR_parallel_shader_compile"),L=new Map,F=(e,n,i)=>{let s=Ne(e,n,i),l=L.get(s);return l||(l={program:Ve(t,e,n,i),linked:null,done:!1},L.set(s,l)),l},G=(e,n,i,s)=>{let l=F(e,n,i);if(!l.done&&l.program){if(!s&&ee&&!t.getProgramParameter(l.program,ee.COMPLETION_STATUS_KHR))return null;l.linked=Ke(t,l.program),l.done=!0}return l.linked},p=m.current;if(!G(p.palette.length>0,!1,!1,!0)){L.forEach(e=>e.program&&t.deleteProgram(e.program));return}let te=t.createBuffer(),z=t.createVertexArray();t.bindVertexArray(z),t.bindBuffer(t.ARRAY_BUFFER,te),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let S=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),M=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,H=new Map,oe=(e,n)=>{if(!e)return n;let i=String(e);if(H.has(i))return H.get(i);let s=n;if(S){S.clearRect(0,0,1,1),S.fillStyle="#000000",S.fillStyle=i,S.fillRect(0,0,1,1);let[l,h,b]=S.getImageData(0,0,1,1).data;s=[l/255,h/255,b/255]}return H.set(i,s),s},ne=new Float32Array($*3),v={x:.5,y:.5,inside:!1},o={time:0,gloss:0,depth:0,angle:0,mx:.5,my:.5,active:0,boost:0,reveal:m.current.intro&&!M?0:1},E=0,C=0,O=!0,U=()=>{let e=m.current;e.palette.forEach((Ge,ze)=>ne.set(oe(Ge,[1,1,1]),ze*3));let n=e.lightMode?e.transparent?3:2:e.transparent?1:0,i=oe(e.backgroundColor,e.lightMode?[1,1,1]:[0,0,0]),s=o.reveal,l=e.palette.length>0,h=e.autoCenterRepulsion>0||e.mouseRepulsion&&e.repulsionStrength>0&&o.active>0,b=o.boost>0,A=G(l,!1,!1,!0);if(!A)return;let q=(h||b?G(l,h,b,!1):null)??A,r=q.uniforms;t.viewport(0,0,d.width,d.height),t.useProgram(q.program),t.bindVertexArray(z),t.uniform1f(r.uTime,o.time),t.uniform2f(r.uResolution,d.width,d.height),t.uniform2f(r.uFocal,e.focal[0],e.focal[1]),t.uniform2f(r.uRotation,e.rotation[0],e.rotation[1]),t.uniform1f(r.uGloss,o.gloss),t.uniform1f(r.uDepth,o.depth),t.uniform1f(r.uDensity,e.density),t.uniform1f(r.uHueShift,e.hueShift),t.uniform1f(r.uSpeed,e.speed),t.uniform2f(r.uMouse,o.mx,o.my);let N=1+o.boost*5;t.uniform1f(r.uStarGlow,.05*e.glowIntensity*e.starSize/Math.pow(N,.6)),t.uniform1f(r.uFlareGain,e.glowIntensity*e.flareIntensity),t.uniform1f(r.uSquash,1-1/(N*N)),t.uniform1f(r.uSaturation,e.saturation),t.uniform1f(r.uMouseRepulsion,e.mouseRepulsion?1:0),t.uniform1f(r.uTwinkleIntensity,e.twinkleIntensity),t.uniform1f(r.uRotationAngle,o.angle),t.uniform1f(r.uRepulsionStrength,e.repulsionStrength),t.uniform1f(r.uMouseActiveFactor,o.active),t.uniform1f(r.uAutoCenterRepulsion,e.autoCenterRepulsion),t.uniform1i(r.uLayers,e.layers),t.uniform3fv(r.uColors,ne),t.uniform1i(r.uColorCount,e.palette.length),t.uniform1f(r.uWarp,o.boost);let V=Math.min(1,s/.35);t.uniform1f(r.uReveal,V*V*(3-2*V)),t.uniform1f(r.uMode,n),t.uniform3fv(r.uBackground,i),t.uniform1f(r.uOpacity,e.opacity),t.drawArrays(t.TRIANGLES,0,3)},ae=e=>{if(E=0,!O||document.hidden)return;let n=m.current,i=C?I((e-C)/1e3,5e-4,.05):1/60;C=e;let s=n.disableAnimation||M?0:1;n.intro&&!M&&o.reveal<1?(o.reveal=Math.min(1,o.reveal+i/Be),o.boost=Math.max(o.boost,Math.pow(1-o.reveal,2)*1.4)):(!n.intro||M)&&(o.reveal=1);let l=n.starSpeed/10*(n.reverse?-1:1);o.time+=i*s,o.gloss+=i*l*s,o.depth+=i*l*n.speed*s*(1+o.boost*14),o.angle+=i*n.rotationSpeed*s,o.boost*=Math.exp(-i*1.3),o.boost<.001&&(o.boost=0);let h=1-Math.exp(-i/.325),b=n.mouseInteraction&&v.inside&&!M;b&&(o.mx+=(v.x-o.mx)*h,o.my+=(v.y-o.my)*h);let A=b?1:0;o.active+=(A-o.active)*h,Math.abs(A-o.active)<.001&&(o.active=A),U(),s>0||o.boost>0||o.active!==A||o.reveal<1?E=requestAnimationFrame(ae):C=0},T=()=>{!E&&O&&!document.hidden&&(E=requestAnimationFrame(ae))},B=()=>{let e=m.current,n=Math.max(1,w.clientWidth),i=Math.max(1,w.clientHeight),s=Math.min(e.dpr||window.devicePixelRatio||1,2);d.width=Math.max(1,Math.round(n*s)),d.height=Math.max(1,Math.round(i*s)),U(),T()},re=e=>{let n=w.getBoundingClientRect(),i=e.clientX-n.left,s=e.clientY-n.top;v.inside=i>=0&&s>=0&&i<=n.width&&s<=n.height,v.x=i/Math.max(1,n.width),v.y=1-s/Math.max(1,n.height)},ie=e=>{re(e),T()},se=e=>{let n=m.current;re(e),!(!v.inside||!n.clickWarp||M)&&(o.boost=Math.min(1.6,o.boost+1),T())},P=e=>{e.pointerType!=="mouse"&&(v.inside=!1)},le=()=>{v.inside=!1},ue=()=>{C=0,T()},ce=new ResizeObserver(B);ce.observe(w);let fe=new IntersectionObserver(e=>{O=e.some(n=>n.isIntersecting),O&&(C=0,T())});fe.observe(w),window.addEventListener("pointermove",ie,{passive:!0}),window.addEventListener("pointerdown",se,{passive:!0}),window.addEventListener("pointerup",P,{passive:!0}),window.addEventListener("pointercancel",P,{passive:!0}),document.documentElement.addEventListener("pointerleave",le),document.addEventListener("visibilitychange",ue),B();let me=p.autoCenterRepulsion>0||p.mouseInteraction&&p.mouseRepulsion,W=p.palette.length>0;(p.clickWarp||p.intro)&&F(W,!1,!0),me&&F(W,!0,!1),me&&p.clickWarp&&F(W,!0,!0);let de=m.current.dpr;return D.current=()=>{let e=m.current;if(e.dpr!==de){de=e.dpr,B();return}E||U(),T()},()=>{cancelAnimationFrame(E),D.current=null,ce.disconnect(),fe.disconnect(),window.removeEventListener("pointermove",ie),window.removeEventListener("pointerdown",se),window.removeEventListener("pointerup",P),window.removeEventListener("pointercancel",P),document.documentElement.removeEventListener("pointerleave",le),document.removeEventListener("visibilitychange",ue),L.forEach(e=>e.program&&t.deleteProgram(e.program)),t.deleteBuffer(te),t.deleteVertexArray(z),d.isConnected||t.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,g.useEffect)(()=>{D.current?.()}),(0,X.jsx)("div",{ref:Q,className:`galaxy-container${J?` ${J}`:""}`,style:_e,...Ie,children:(0,X.jsx)("canvas",{ref:Z,className:"galaxy-canvas","aria-hidden":"true"})})},Xe=$e;export{Xe as default};
