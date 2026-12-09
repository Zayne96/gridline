import{a as xe}from"../chunks/chunk-LFIZQRGP.js";import{c as j,i as H,k as et}from"../chunks/chunk-UWQYACJN.js";H();H();var x=j(et(),1);var J=j(xe(),1),O=6,ge=2400,ot=52,V=1.15,I=2.4,rt=4,nt={none:0,dither:1,ascii:2},ye={full:[400,700,0],warm:[565,700,0],cool:[405,565,0],pearl:[420,690,.55]},it=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,at=`#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uPixel;
uniform float uTime;
uniform float uClock;
uniform float uTile;
uniform vec2 uRot;
uniform float uGap;
uniform float uRound;
uniform float uBevel;
uniform float uScatter;
uniform float uTilt;
uniform float uSwirl;
uniform float uRipple;
uniform float uBands;
uniform float uSoft;
uniform float uIntensity;
uniform float uSaturation;
uniform vec3 uSpectrum;
uniform float uGlitter;
uniform float uSheen;
uniform float uGrain;
uniform vec3 uColor;
uniform vec3 uMetal;
uniform vec2 uLight;
uniform vec4 uHover;
uniform vec4 uWaves[${O}];
uniform vec4 uIntro;
uniform float uFade;
uniform float uOpacity;
uniform float uLightMode;
uniform float uSeed;
uniform float uFrame;
uniform float uFilter;
uniform float uFilterSize;
out vec4 outColor;

float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float h31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float vn3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}

vec3 bump3y(vec3 x, vec3 yo) {
  return clamp(1.0 - x * x - yo, 0.0, 1.0);
}

vec3 spectral(float w) {
  float x = clamp((w - 400.0) / 300.0, 0.0, 1.0);
  vec3 c1 = vec3(3.54585104, 2.93225262, 2.41593945);
  vec3 x1 = vec3(0.69549072, 0.49228336, 0.27699880);
  vec3 y1 = vec3(0.02312639, 0.15225084, 0.52607955);
  vec3 c2 = vec3(3.90307140, 3.21182957, 3.96587128);
  vec3 x2 = vec3(0.11748627, 0.86755042, 0.66077860);
  vec3 y2 = vec3(0.84897130, 0.88445281, 0.73949448);
  return bump3y(c1 * (x - x1), y1) + bump3y(c2 * (x - x2), y2);
}

vec3 band(float lam) {
  float window = smoothstep(380.0, 425.0, lam) * (1.0 - smoothstep(680.0, 780.0, lam));
  if (window <= 0.0) return vec3(0.0);
  return spectral(mix(uSpectrum.x, uSpectrum.y, clamp((lam - 380.0) / 400.0, 0.0, 1.0))) * window;
}

float boxDist(vec2 p, float b, float r, out vec2 grad) {
  vec2 q = abs(p) - b + r;
  vec2 m = max(q, 0.0);
  float outside = length(m);
  vec2 sg = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  grad = outside > 0.0 ? sg * m / outside : sg * (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
  return outside + min(max(q.x, q.y), 0.0) - r;
}

vec4 shade(vec2 frag, float solid) {
  vec2 c = frag - 0.5 * uRes;
  vec2 s = c / uRes.y;
  vec2 g = vec2(uRot.x * c.x + uRot.y * c.y, uRot.x * c.y - uRot.y * c.x) / uTile;
  vec2 id = floor(g);
  vec2 f = g - id - 0.5;
  vec2 gc = (id + 0.5) * uTile;
  vec2 cell = vec2(uRot.x * gc.x - uRot.y * gc.y, uRot.y * gc.x + uRot.x * gc.y) / uRes.y;
  vec2 seed = vec2(uSeed * 17.13, uSeed * 31.71);
  float h1 = h21(id + seed);
  float h2 = h21(id + seed + 19.7);
  float h3 = h21(id + seed + 41.3);

  float flip = 0.0;
  float presence = 1.0;
  if (uIntro.w > 0.0) {
    float k = clamp((uIntro.z - length(cell - uIntro.xy) * 0.85 - h1 * 0.22) / 0.75, 0.0, 1.0);
    float e = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    flip = (1.0 - e) * 1.5707963;
    presence = e;
  }
  for (int i = 0; i < ${O}; i++) {
    vec4 w = uWaves[i];
    if (w.w <= 0.0) continue;
    float k = clamp(((uClock - w.z) * 0.95 - length(cell - w.xy)) / 0.2, 0.0, 1.0);
    flip += k * k * (3.0 - 2.0 * k) * 3.1415927;
  }

  float ca = cos(flip);
  float sa = sin(flip);
  float squash = max(abs(ca), 0.02);
  float half_ = 0.5 - 0.5 * uGap;
  vec2 grad;
  float d = boxDist(vec2(f.x / squash, f.y), half_, uRound * half_, grad);
  float aa = 1.2 / uTile;
  float aaD = mix(aa, aa / squash, abs(grad.x));
  float cover = mix((1.0 - smoothstep(-aaD, aaD, d)) * smoothstep(0.02, 0.08, abs(ca)), 1.0, solid);
  float alpha = cover * uOpacity;
  if (uFade > 0.0) {
    vec2 uv = frag / uRes;
    vec2 m = clamp(min(uv, 1.0 - uv) / max(uFade * 0.5, 1e-4), 0.0, 1.0);
    m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
    alpha *= m.x * m.y;
  }
  if (alpha <= 0.002) return vec4(0.0);

  float edge = smoothstep(-0.02 - 0.07 * uBevel, 0.0, d) * uBevel;
  float inner = smoothstep(0.0, -0.09, d);
  vec3 n = normalize(vec3((vec2(h2, h3) - 0.5) * (0.5 * uTilt) + grad * edge * 0.55, 1.0));
  n = vec3(n.x * ca + n.z * sa, n.y, abs(n.z * ca - n.x * sa));
  vec3 N = vec3(uRot.x * n.x - uRot.y * n.y, uRot.y * n.x + uRot.x * n.y, n.z);
  vec2 hv = cell - uHover.xy;
  float hw = exp(-dot(hv, hv) / (uHover.z * uHover.z)) * uHover.w;
  N = normalize(N + vec3(-hv / uHover.z * hw * 1.3, 0.0));
  float turn = abs(sin(flip));

  float t = uTime;
  float flow = vn3(vec3(s * (1.4 * uSwirl) + seed * 0.013, t * 0.05));
  vec2 rc = vec2(0.15 + 0.22 * sin(t * 0.07), -0.05 + 0.16 * cos(t * 0.053));
  float rip = sin(length(s - rc) * 26.0 - t * 1.2) * 0.5 + 0.5;
  float phi = 6.2831853 * mix(flow, h1, uScatter) + uRipple * 0.9 * rip;
  vec3 T = vec3(cos(phi), sin(phi), 0.0);
  T = normalize(T - dot(T, N) * N);
  vec3 V = normalize(vec3(-s, ${V.toFixed(1)}));
  vec3 L = normalize(vec3(uLight, 1.0));
  float D = 1450.0 * uBands;
  vec3 sh = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float a = float(k) * 2.39996 + 0.7;
    vec3 Lk = normalize(vec3(uLight + vec2(cos(a), sin(a)) * sqrt((float(k) + 0.5) / 3.0) * uSoft, 1.0));
    float x = abs(dot(Lk + V, T)) * D;
    sh += band(x) + 0.6 * band(x * 0.5);
  }
  sh *= presence * (0.62 + 0.38 * inner) / 3.0;
  float lum = dot(sh, vec3(0.2126, 0.7152, 0.0722));
  sh = mix(vec3(lum), sh, uSaturation);
  sh = mix(sh, vec3(lum * 1.15 + 0.08 * presence), uSpectrum.z * 0.6);

  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float wide = pow(ndh, 34.0);
  float tight = pow(ndh, 700.0);
  vec2 spot = uLight * ${V.toFixed(1)};
  float pool = pow(max(1.0 - length(s - spot) * 2.1, 0.0), 2.5) * uSheen;

  float spark = 0.0;
  vec3 sparkColor = vec3(1.0);
  if (uGlitter > 0.0) {
    vec2 gq = frag / (uPixel * 6.0);
    vec2 gid = floor(gq) + seed;
    float gh = h21(gid + 3.7);
    if (gh < 0.05 + 0.25 * uGlitter) {
      vec2 off = vec2(h21(gid + 1.3), h21(gid + 5.9)) - 0.5;
      float r = length(fract(gq) - 0.5 - off * 0.45);
      vec3 gn = normalize(vec3((vec2(h21(gid + 9.1), h21(gid + 2.2)) - 0.5) * 0.7 + N.xy, 1.0));
      float twinkle = 0.55 + 0.45 * sin(t * (2.0 + 5.0 * gh) + gh * 70.0);
      spark = smoothstep(0.991, 0.9995, dot(gn, H)) * (1.0 - smoothstep(0.07, 0.24, r)) * twinkle * presence * uGlitter;
      sparkColor = spectral(420.0 + 260.0 * h21(gid + 7.7));
    }
  }

  float grainNoise = h31(vec3(floor(frag / uPixel), uFrame)) - 0.5;
  vec3 col;
  if (uLightMode > 0.5) {
    float ink = max(max(sh.r, sh.g), sh.b) * uIntensity;
    float top = max(max(sh.r, sh.g), sh.b);
    vec3 hue = sh / max(top, 1e-3);
    float chroma = (top - min(min(sh.r, sh.g), sh.b)) / max(top, 1e-3);
    hue = clamp(mix(vec3(dot(hue, vec3(0.2126, 0.7152, 0.0722))), hue, 1.35) * 0.92, 0.0, 1.0);
    hue = mix(uMetal * 0.85, hue, smoothstep(0.08, 0.45, chroma));
    float density = 0.86 * smoothstep(0.0, 0.85, ink);
    vec3 paper = uColor * (1.0 - 0.035 * (1.0 - wide) - 0.05 * edge) + uMetal * (0.08 * tight);
    col = mix(paper, hue * mix(vec3(1.0), uColor, 0.15), density);
    col = mix(col, sparkColor * 0.9, min(spark * 1.4, 0.9));
    col -= abs(grainNoise) * uGrain * 0.35 * clamp(density * 1.6 + spark, 0.0, 1.0);
    col = mix(col, uColor, 0.12 * (1.0 - wide) * (1.0 - density) * pool);
  } else {
    vec3 base = uColor + vec3(0.018, 0.018, 0.024);
    col = base + uMetal * (0.025 + 0.07 * wide + 1.1 * tight + 0.2 * pool + 0.55 * turn * turn) * (0.75 + 0.25 * inner);
    col += sh * (1.65 * uIntensity);
    col += mix(sparkColor, vec3(1.0), 0.45) * spark * 2.4;
    col = col * (1.0 + col / 5.0) / (1.0 + col * 0.55);
    col += grainNoise * uGrain * 0.24;
  }
  col = clamp(col, 0.0, 1.0);
  return vec4(col * alpha, alpha);
}

float bayer(vec2 p) {
  int i = int(mod(p.x, 4.0)) + int(mod(p.y, 4.0)) * 4;
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[i]) + 0.5) / 16.0;
}

float glyph(float level, vec2 uv) {
  int codes[8] = int[8](0, 4194304, 131200, 14336, 459200, 145536, 703136, 11512810);
  vec2 g = floor(uv * 7.0) - 1.0;
  if (g.x < 0.0 || g.y < 0.0 || g.x > 4.0 || g.y > 4.0) return 0.0;
  int code = codes[int(clamp(level * 8.0, 0.0, 7.0))];
  return float((code >> (int(g.x) + 5 * int(4.0 - g.y))) & 1);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  if (uFilter > 1.5) {
    float size = max(4.0, floor(uPixel * 10.0 * uFilterSize + 0.5));
    vec2 cellId = floor(frag / size);
    vec4 sampled = shade((cellId + 0.5) * size, 1.0);
    if (sampled.a <= 0.002) {
      outColor = vec4(0.0);
      return;
    }
    vec3 col = sampled.rgb / sampled.a;
    float ink = pow(clamp(length(col - uColor) * 1.25, 0.0, 1.0), 0.85);
    float on = glyph(ink, (frag - cellId * size) / size);
    float top = max(max(col.r, col.g), col.b);
    vec3 tone = uLightMode > 0.5 ? col * 0.82 : mix(col, col / max(top, 0.25), 0.4);
    float alpha = on * sampled.a;
    outColor = vec4(clamp(tone, 0.0, 1.0) * alpha, alpha);
  } else if (uFilter > 0.5) {
    float size = max(1.0, floor(uPixel * 2.0 * uFilterSize + 0.5));
    vec2 cellId = floor(frag / size);
    vec4 sampled = shade((cellId + 0.5) * size, 0.0);
    float threshold = bayer(cellId);
    float alpha = sampled.a >= 0.999 ? 1.0 : step(threshold, sampled.a);
    if (alpha <= 0.0) {
      outColor = vec4(0.0);
      return;
    }
    vec3 col = sampled.rgb / max(sampled.a, 1e-3);
    vec3 levels = clamp(uColor + floor((col - uColor) * 4.0 + threshold) / 4.0, 0.0, 1.0);
    outColor = vec4(levels * alpha, alpha);
  } else {
    outColor = shade(frag, 0.0);
  }
}`,lt=["uRes","uPixel","uTime","uClock","uTile","uRot","uGap","uRound","uBevel","uScatter","uTilt","uSwirl","uRipple","uBands","uSoft","uIntensity","uSaturation","uSpectrum","uGlitter","uSheen","uGrain","uColor","uMetal","uLight","uHover","uWaves","uIntro","uFade","uOpacity","uLightMode","uSeed","uFrame","uFilter","uFilterSize"],s=(n,m,c)=>Math.min(c,Math.max(m,n)),a=(n,m)=>{let c=Number(n);return Number.isFinite(c)?c:m},we=(n,m,c)=>{let d=n.createShader(m);return d?(n.shaderSource(d,c),n.compileShader(d),d):null},ct=n=>{let m=we(n,n.VERTEX_SHADER,it),c=we(n,n.FRAGMENT_SHADER,at),d=m&&c?n.createProgram():null;return!m||!c||!d?(m&&n.deleteShader(m),c&&n.deleteShader(c),null):(n.attachShader(d,m),n.attachShader(d,c),n.linkProgram(d),{program:d,vertex:m,fragment:c})},Se=(n,m)=>{let{program:c,vertex:d,fragment:P}=m,A=n.getProgramParameter(c,n.LINK_STATUS);if(!A&&!n.isContextLost()){let R=[d,P].filter(z=>!n.getShaderParameter(z,n.COMPILE_STATUS));R.length?R.forEach(z=>console.error(n.getShaderInfoLog(z))):console.error(n.getProgramInfoLog(c))}if(n.deleteShader(d),n.deleteShader(P),!A)return n.deleteProgram(c),null;let q={};for(let R of lt)q[R]=n.getUniformLocation(c,R);return{program:c,uniforms:q}},st=({color:n="#120f17",metalColor:m="#e8ebf1",spectrum:c="full",tileSize:d=1,gap:P=.08,roundness:A=.15,bevel:q=.35,rotation:R=0,scatter:z=.3,tilt:Re=.35,swirl:be=1,ripple:Me=.6,bands:ke=1.3,softness:Ce=.5,intensity:Ee=1.25,saturation:Le=.1,glitter:ze=.85,sheen:Te=.8,grain:Fe=.08,speed:Ie=.5,variation:Pe=0,filter:Ae="none",filterSize:qe=1,fade:_e=0,opacity:Ne=1,intro:Ge=!0,mouseInteraction:De=!0,mouseStrength:He=1,mouseRadius:Oe=.25,flipOnClick:Ve=!0,lightMode:Be=!1,paused:$e=!1,dpr:We,className:Q="",...Ke})=>{let Z=(0,x.useRef)(null),ee=(0,x.useRef)(null),B=(0,x.useRef)(null),_=(0,x.useRef)(0),[Ue,Xe]=(0,x.useState)(0),te={color:String(n),metalColor:String(m),spectrum:ye[c]||ye.full,tileSize:s(a(d,1),.2,6),gap:s(a(P,0),0,.6),roundness:s(a(A,0),0,1),bevel:s(a(q,0),0,1),rotation:a(R,0)*Math.PI/180,scatter:s(a(z,0),0,1),tilt:s(a(Re,0),0,2),swirl:s(a(be,0),0,5),ripple:s(a(Me,0),0,3),bands:s(a(ke,1),.3,3),softness:s(a(Ce,0),0,1),intensity:Math.max(0,a(Ee,0)),saturation:s(a(Le,0),0,1.5),glitter:s(a(ze,0),0,1),sheen:s(a(Te,0),0,2),grain:s(a(Fe,0),0,1),speed:Math.max(0,a(Ie,0)),variation:a(Pe,0),filter:nt[Ae]??0,filterSize:s(a(qe,1),.5,4),fade:s(a(_e,0),0,1),opacity:s(a(Ne,1),0,1),intro:Ge,mouseInteraction:De,mouseStrength:s(a(He,0),0,3),mouseRadius:s(a(Oe,.25),.05,1),flipOnClick:Ve,lightMode:Be,paused:$e,dpr:We},S=(0,x.useRef)(te);return S.current=te,(0,x.useEffect)(()=>{B.current?.()}),(0,x.useEffect)(()=>{let k=Z.current,h=ee.current;if(!k||!h)return;cancelAnimationFrame(_.current),_.current=0;let r=h.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"});if(!r)return;let T=r.getExtension("KHR_parallel_shader_compile"),v=ct(r);if(!v)return;let g=null;if(!T&&(g=Se(r,v),v=null,!g))return;let oe=r.createVertexArray(),$=document.createElement("canvas");$.width=1,$.height=1;let C=$.getContext("2d",{willReadFrequently:!0}),N=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,E=new Float32Array(O*4),o={time:17+S.current.variation%97*3.1,clock:0,frame:0,intro:S.current.intro&&!N&&!S.current.paused?0:I,started:!1,width:1,height:1,ratio:1,colorKey:"",color:[.07,.06,.09],metal:[.78,.8,.85],pointer:{x:0,y:0,inside:!1},light:{x:0,y:0,vx:0,vy:0,placed:!1},hover:{x:0,y:0,vx:0,vy:0,presence:0,placed:!1},follow:0,waves:[]},w=0,L=0,G=!0,W=!0,D=!1,re=(e,t)=>{if(!C||!e)return t;let i=/^[0-9a-f]{3,8}$/i.test(e)?`#${e}`:e;C.clearRect(0,0,1,1),C.fillStyle="#000000",C.fillStyle=i,C.fillRect(0,0,1,1);let[l,u,y]=C.getImageData(0,0,1,1).data;return[l/255,u/255,y/255]},Ye=e=>{let t=`${e.color}|${e.metalColor}`;t!==o.colorKey&&(o.colorKey=t,o.color=re(e.color,[.07,.06,.09]),o.metal=re(e.metalColor,[.78,.8,.85]))},je=()=>o.width/Math.max(o.height,1),ne=()=>{let e=o.time;return{x:.46*je()*Math.cos(e*.29+.4),y:.36*Math.sin(e*.41+1.1)}},ie=(e,t)=>({x:(e-o.width/2)/o.height,y:(o.height/2-t)/o.height}),K=()=>{if(!g||D)return;let e=S.current;Ye(e);let t=g.uniforms;r.viewport(0,0,h.width,h.height),r.disable(r.BLEND),r.useProgram(g.program),r.bindVertexArray(oe),E.fill(0),o.waves.forEach((l,u)=>{E[u*4]=l.x,E[u*4+1]=l.y,E[u*4+2]=l.start,E[u*4+3]=1});let i=o.intro<I;r.uniform2f(t.uRes,h.width,h.height),r.uniform1f(t.uPixel,o.ratio),r.uniform1f(t.uTime,o.time),r.uniform1f(t.uClock,o.clock),r.uniform1f(t.uTile,ot*e.tileSize*o.ratio),r.uniform2f(t.uRot,Math.cos(e.rotation),Math.sin(e.rotation)),r.uniform1f(t.uGap,e.gap),r.uniform1f(t.uRound,e.roundness),r.uniform1f(t.uBevel,e.bevel),r.uniform1f(t.uScatter,e.scatter),r.uniform1f(t.uTilt,e.tilt),r.uniform1f(t.uSwirl,e.swirl),r.uniform1f(t.uRipple,e.ripple),r.uniform1f(t.uBands,e.bands),r.uniform1f(t.uSoft,.02+.2*e.softness),r.uniform1f(t.uIntensity,e.intensity),r.uniform1f(t.uSaturation,e.saturation),r.uniform3f(t.uSpectrum,e.spectrum[0],e.spectrum[1],e.spectrum[2]),r.uniform1f(t.uGlitter,e.glitter),r.uniform1f(t.uSheen,e.sheen),r.uniform1f(t.uGrain,e.grain),r.uniform3f(t.uColor,o.color[0],o.color[1],o.color[2]),r.uniform3f(t.uMetal,o.metal[0],o.metal[1],o.metal[2]),r.uniform2f(t.uLight,o.light.x/V,o.light.y/V),r.uniform4f(t.uHover,o.hover.x,o.hover.y,e.mouseRadius,.8*o.hover.presence*e.mouseStrength),r.uniform4fv(t.uWaves,E),r.uniform4f(t.uIntro,0,0,o.intro,i?1:0),r.uniform1f(t.uFade,e.fade),r.uniform1f(t.uOpacity,e.opacity),r.uniform1f(t.uLightMode,e.lightMode?1:0),r.uniform1f(t.uSeed,e.variation%1e3*.618),r.uniform1f(t.uFrame,o.frame%613),r.uniform1f(t.uFilter,e.filter),r.uniform1f(t.uFilterSize,e.filterSize),r.drawArrays(r.TRIANGLES,0,3),r.bindVertexArray(null)},ae=()=>{let e=S.current,t=Math.max(1,k.clientWidth),i=Math.max(1,k.clientHeight),l=Math.min(e.dpr||window.devicePixelRatio||1,2),u=Math.max(t,i)*l,y=u>ge?l*ge/u:l,f=Math.max(1,Math.round(t*y)),M=Math.max(1,Math.round(i*y));if((h.width!==f||h.height!==M)&&(h.width=f,h.height=M),o.width=t,o.height=i,o.ratio=M/i,!o.light.placed){let p=ne();o.light.x=p.x,o.light.y=p.y,o.light.placed=!0}K()},le=(e,t,i,l,u)=>{e.vx+=(i*(t.x-e.x)-l*e.vx)*u,e.vy+=(i*(t.y-e.y)-l*e.vy)*u,e.x+=e.vx*u,e.y+=e.vy*u},Je=()=>g?!0:!v||!T||!r.getProgramParameter(v.program,T.COMPLETION_STATUS_KHR)?!1:(g=Se(r,v),v=null,!!g),U=e=>{if(w=0,!W||!G||document.hidden||D)return;if(!Je()){v&&(w=requestAnimationFrame(U));return}let t=S.current,i=L&&o.started?Math.min(.05,(e-L)/1e3):0;L=e,o.started=!0;let l=!t.paused&&!N;l?(o.frame+=1,o.clock+=i,o.intro+=i,o.time+=i*t.speed,o.waves=o.waves.filter(Ze=>o.clock-Ze.start<rt)):o.intro<I&&(o.intro=I);let{pointer:u,light:y,hover:f}=o,M=t.mouseInteraction&&u.inside&&!N,p=M?ie(u.x,u.y):null;o.follow+=((M?1:0)-o.follow)*(1-Math.exp(-i/(M?.45:1.2)));let F=ne(),X=p?{x:F.x+(p.x-F.x)*o.follow,y:F.y+(p.y-F.y)*o.follow}:F;i>0&&le(y,X,38,11,i),p&&(f.placed||(f.x=p.x,f.y=p.y,f.vx=0,f.vy=0,f.placed=!0),i>0&&le(f,p,90,18,i));let Y=p?1:0;f.presence+=(Y-f.presence)*(1-Math.exp(-i/(Y>f.presence?.3:.6))),!p&&f.presence<.001&&(f.placed=!1),K();let Qe=Math.abs(Y-f.presence)>.002||Math.hypot(y.vx,y.vy)>5e-4||Math.hypot(X.x-y.x,X.y-y.y)>5e-4||Math.hypot(f.vx,f.vy)>5e-4;l&&(t.speed>0||o.intro<I||o.waves.length>0)||Qe?w=requestAnimationFrame(U):L=0},b=()=>{!w&&W&&G&&!document.hidden&&!D&&(w=requestAnimationFrame(U))},ce=e=>{let t=k.getBoundingClientRect(),i=e.clientX-t.left,l=e.clientY-t.top;return{x:i,y:l,inside:i>=0&&l>=0&&i<=t.width&&l<=t.height}},se=e=>{let t=ce(e);o.pointer.x=t.x,o.pointer.y=t.y,o.pointer.inside=t.inside,b()},ue=e=>{let t=S.current;if(!t.mouseInteraction||!t.flipOnClick||e.button!==0||N||t.paused||e.target instanceof Element&&e.target.closest('a, button, input, textarea, select, label, [role="button"]'))return;let i=ce(e);if(!i.inside)return;let l=ie(i.x,i.y);for(o.waves.push({x:l.x,y:l.y,start:o.clock});o.waves.length>O;)o.waves.shift();b()},fe=()=>{o.pointer.inside=!1,b()},me=()=>{L=0,b()},he=e=>{e.preventDefault(),D=!0,cancelAnimationFrame(w),w=0},de=()=>Xe(e=>e+1),ve=new ResizeObserver(ae);ve.observe(k);let pe=new IntersectionObserver(e=>{G=e.some(t=>t.isIntersecting),G&&(L=0,b())});return pe.observe(k),window.addEventListener("pointermove",se,{passive:!0}),window.addEventListener("pointerdown",ue),document.documentElement.addEventListener("pointerleave",fe),document.addEventListener("visibilitychange",me),h.addEventListener("webglcontextlost",he),h.addEventListener("webglcontextrestored",de),ae(),b(),B.current=()=>{w||K(),b()},()=>{if(W=!1,cancelAnimationFrame(w),B.current=null,ve.disconnect(),pe.disconnect(),window.removeEventListener("pointermove",se),window.removeEventListener("pointerdown",ue),document.documentElement.removeEventListener("pointerleave",fe),document.removeEventListener("visibilitychange",me),h.removeEventListener("webglcontextlost",he),h.removeEventListener("webglcontextrestored",de),!r.isContextLost()){r.deleteVertexArray(oe),g&&r.deleteProgram(g.program);let t=()=>{if(!(!v||r.isContextLost())){if(T&&!r.getProgramParameter(v.program,T.COMPLETION_STATUS_KHR)){requestAnimationFrame(t);return}r.deleteShader(v.vertex),r.deleteShader(v.fragment),r.deleteProgram(v.program),v=null}};t()}let e=()=>{_.current=0,!h.isConnected&&!r.isContextLost()&&r.getExtension("WEBGL_lose_context")?.loseContext()};h.isConnected?_.current=requestAnimationFrame(e):e()}},[Ue]),(0,J.jsx)("div",{ref:Z,className:`holo-mosaic-container${Q?` ${Q}`:""}`,...Ke,children:(0,J.jsx)("canvas",{ref:ee,className:"holo-mosaic-canvas","aria-hidden":"true"})})},ut=st;export{ut as default};
