import{a as we}from"../chunks/chunk-LFIZQRGP.js";import{c as Q,i as z,k as Qe}from"../chunks/chunk-UWQYACJN.js";z();z();var g=Q(Qe(),1);var q=Q(we(),1),G=8,W=3,ye=2400,V=3.4,Se=2.8,be=["#4a3a9c","#8eb2ea","#6e8c3c","#d6f2ef","#f2d48c"],Ye=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,je=`#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uColors[${G}];
uniform float uColorCount;
uniform vec4 uBackground;
uniform vec2 uOrigin;
uniform float uScale;
uniform float uAngle;
uniform float uSpacing;
uniform float uSpread;
uniform float uStretch;
uniform float uSharpness;
uniform float uHeat;
uniform float uFill;
uniform float uHaze;
uniform float uGrain;
uniform float uSeed;
uniform float uShimmer;
uniform float uFlow;
uniform vec4 uCursor;
uniform vec2 uDrag;
uniform vec2 uWaves[${W}];
uniform vec2 uIntro;
uniform float uFade;
uniform float uOpacity;
out vec4 outColor;

uint hashu(uint x) {
  x ^= x >> 16u; x *= 0x7feb352du;
  x ^= x >> 15u; x *= 0x846ca68bu;
  x ^= x >> 16u; return x;
}
float hash12(vec2 p) {
  ivec2 c = ivec2(floor(p));
  uint h = hashu(uint(c.x) * 0x9e3779b9u ^ hashu(uint(c.y) + 0x7f4a7c15u));
  return float(h) / 4294967295.0;
}
float speckle(vec2 p) {
  ivec2 c = ivec2(floor(p));
  uint h = hashu(uint(c.x) * 0x9e3779b9u ^ hashu(uint(c.y) + 0x7f4a7c15u + uint(uSeed) * 0x632be5abu));
  return float(h) / 4294967295.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec4 ramp(float v) {
  float x = clamp(v, 0.0, 1.0) * uColorCount;
  vec3 c = vec3(0.0);
  float keep = 1.0;
  for (int i = 0; i < ${G}; i++) {
    if (float(i) >= uColorCount) break;
    float w = smoothstep(float(i), float(i) + 1.0, x);
    c = mix(c, uColors[i], w);
    keep *= 1.0 - w;
  }
  return vec4(c, 1.0 - keep);
}

float feather(float x, float w) {
  if (w <= 0.0) return 1.0;
  float t = clamp(min(x, 1.0 - x) / w, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 R  = max(uRes, vec2(1.0));
  vec2 uv = gl_FragCoord.xy / R;
  float t = uTime;

  vec2 P = (uv - uOrigin) * vec2(R.x / R.y, 1.0) * uScale;
  vec2 toCursor = P - uCursor.xy;
  float spot = dot(toCursor, toCursor);
  float near = exp(-spot / 0.035);
  P -= toCursor * uCursor.w * near + uDrag * exp(-spot / 0.07);
  if (uShimmer > 0.0) {
    vec2 drift = vec2(0.0, -uFlow);
    float n1 = noise(P * vec2(6.0, 4.0) + drift) + 0.5 * noise(P * vec2(13.0, 9.0) + drift * 1.7 + 17.0);
    float n2 = noise(P * vec2(5.0, 7.0) + drift * 1.3 + 31.0);
    P += uShimmer * vec2(0.02 * (n1 - 0.75), 0.01 * (n2 - 0.5));
  }
  float ca = cos(uAngle);
  float sa = sin(uAngle);
  P = vec2(ca * P.x - sa * P.y, sa * P.x + ca * P.y);
  vec2 Q = P * vec2(uStretch, 1.0);
  float r  = length(Q);
  float th = atan(Q.x, Q.y);

  float rise = pow(max(r, 1e-4), 0.65) * 6.5;
  float u = rise / uSpacing - t * 0.15;
  float f = fract(u);

  float sp = f < 0.6 ? 0.5 * f / 0.6 : 0.5 + 0.5 * (f - 0.6) / 0.4;

  float ang  = exp(-pow(abs(th) / (0.68 * uSpread), 2.4));
  float wave = pow(sin(3.14159265 * sp), (1.6 + 2.6 * (1.0 - ang)) * uSharpness);

  float amp = 0.55 + 0.10 * smoothstep(0.14, 0.28, r)
                   + 0.10 * smoothstep(0.28, 0.43, r)
                   + 0.13 * smoothstep(0.43, 0.63, r)
                   + 0.12 * smoothstep(0.63, 0.85, r);
  float core = smoothstep(0.02, 0.12, r);
  amp *= core;

  float floorv = uFill * smoothstep(0.45, 0.85, r);
  float v = amp * ang * mix(wave, 1.0, floorv);
  v += uHaze * exp(-pow(th / uSpread, 2.0)) * smoothstep(0.03, 0.3, r);
  v *= uHeat;

  for (int k = 0; k < ${W}; k++) {
    vec2 pulse = uWaves[k];
    if (pulse.y <= 0.0) continue;
    float band = rise - pulse.x;
    v += pulse.y * exp(-band * band / 0.2) * ang * core * mix(0.35, 1.0, wave);
  }
  v *= 1.0 + uCursor.z * near;
  v += uCursor.z * near * 0.05 * ang;
  v *= 1.0 - smoothstep(uIntro.x - 1.1, uIntro.x, rise);
  v += uIntro.y * exp(-pow((rise - uIntro.x + 0.45) / 0.4, 2.0)) * ang * core * mix(0.3, 1.0, wave) * 0.5;

  vec4 ink = ramp(v);
  ink *= feather(uv.x, uFade * 0.34) * feather(uv.y, uFade * 0.44);
  float speck = (speckle(gl_FragCoord.xy) - 0.5) * uGrain + (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
  if (uBackground.a > 0.5) {
    vec3 col = ink.rgb + uBackground.rgb * (1.0 - ink.a) + speck;
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0) * uOpacity;
    return;
  }
  vec3 col = ink.rgb + speck * ink.a;
  outColor = vec4(clamp(col, 0.0, ink.a), ink.a) * uOpacity;
}`,Je=["uRes","uTime","uColors","uColorCount","uBackground","uOrigin","uScale","uAngle","uSpacing","uSpread","uStretch","uSharpness","uHeat","uFill","uHaze","uGrain","uSeed","uShimmer","uFlow","uCursor","uDrag","uWaves","uIntro","uFade","uOpacity"],Ze=["bottom","top","left","right","center"],m=(n,l,h)=>Math.min(h,Math.max(l,n)),d=(n,l)=>{let h=Number(n);return Number.isFinite(h)?h:l},Ce=(n,l,h)=>{let u=n.createShader(l);return u?(n.shaderSource(u,h),n.compileShader(u),!n.getShaderParameter(u,n.COMPILE_STATUS)&&!n.isContextLost()&&console.error(n.getShaderInfoLog(u)),u):null},et=n=>{let l=Ce(n,n.VERTEX_SHADER,Ye),h=Ce(n,n.FRAGMENT_SHADER,je),u=l&&h?n.createProgram():null;if(!l||!h||!u)return l&&n.deleteShader(l),h&&n.deleteShader(h),null;if(n.attachShader(u,l),n.attachShader(u,h),n.linkProgram(u),n.deleteShader(l),n.deleteShader(h),!n.getProgramParameter(u,n.LINK_STATUS))return n.isContextLost()||console.error(n.getProgramInfoLog(u)),n.deleteProgram(u),null;let A={};for(let F of Je)A[F]=n.getUniformLocation(u,F);return{program:u,uniforms:A}},tt=(n,l)=>n==="top"?{x:.5,y:.92,angle:Math.PI,scale:1}:n==="left"?{x:.08,y:.5,angle:Math.PI/2,scale:1/l}:n==="right"?{x:.92,y:.5,angle:-Math.PI/2,scale:1/l}:n==="center"?{x:.5,y:.5,angle:0,scale:1.84}:{x:.5,y:.08,angle:0,scale:1},ot=({colors:n=be,backgroundColor:l="transparent",source:h="bottom",tilt:u=0,spacing:A=1,spread:F=1,stretch:ke=1,sharpness:Me=1,heat:Ee=1,fill:Re=.3,haze:Pe=.25,shimmer:Ae=0,speed:Fe=1,grain:Le=.25,fade:Ie=0,opacity:Oe=1,intro:De=!0,mouseInteraction:_e=!0,mouseStrength:Te=1,clickWave:He=!0,paused:Ne=!1,dpr:ze,className:Y="",...Ve})=>{let j=(0,g.useRef)(null),J=(0,g.useRef)(null),B=(0,g.useRef)(null),[Ge,We]=(0,g.useState)(0),Z={colors:(Array.isArray(n)&&n.length?n:be).slice(0,G).map(String),backgroundColor:String(l||"transparent"),source:Ze.includes(h)?h:"bottom",tilt:m(d(u,0),-180,180),spacing:m(d(A,1),.2,4),spread:m(d(F,1),.1,6),stretch:m(d(ke,1),.25,4),sharpness:m(d(Me,1),.1,6),heat:m(d(Ee,1),0,4),fill:m(d(Re,.3),0,1),haze:m(d(Pe,.25),0,1),shimmer:m(d(Ae,0),0,2),speed:m(d(Fe,1),-10,10),grain:m(d(Le,.25),0,1),fade:m(d(Ie,0),0,1),opacity:m(d(Oe,1),0,1),intro:De,mouseInteraction:_e,mouseStrength:m(d(Te,1),0,3),clickWave:He,paused:Ne,dpr:ze},w=(0,g.useRef)(Z);return w.current=Z,(0,g.useEffect)(()=>{B.current?.()}),(0,g.useEffect)(()=>{let k=j.current,p=J.current;if(!k||!p)return;let r=p.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"});if(!r)return;let L=et(r);if(!L)return;let ee=r.createVertexArray(),X=document.createElement("canvas");X.width=1,X.height=1;let M=X.getContext("2d",{willReadFrequently:!0}),I=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,$=new Float32Array(G*3),O=new Float32Array(W*2),v=[0,0,0,0],t={time:0,flow:0,clock:0,frame:0,surge:0,intro:w.current.intro&&!I&&!w.current.paused?0:V+1,width:1,height:1,paletteKey:"",backgroundKey:"",colorCount:1,pointer:{x:0,y:0,inside:!1,placed:!1},cursor:{x:.5,y:.5,glow:0,energy:0},trail:{x:.5,y:.5},drag:{x:0,y:0},waves:[]},x=0,E=0,D=!0,K=!0,_=!1,te=o=>{if(!M||!o)return[0,0,0,0];let a=/^[0-9a-f]{3,8}$/i.test(o)?`#${o}`:o;M.clearRect(0,0,1,1),M.fillStyle="rgba(0, 0, 0, 0)",M.fillStyle=a,M.fillRect(0,0,1,1);let[i,s,c,e]=M.getImageData(0,0,1,1).data;return[i/255,s/255,c/255,e/255]},Be=o=>{let a=o.colors.join("|");if(a!==t.paletteKey&&(t.paletteKey=a,$.fill(0),o.colors.forEach((i,s)=>$.set(te(i).slice(0,3),s*3)),t.colorCount=o.colors.length),o.backgroundColor!==t.backgroundKey){t.backgroundKey=o.backgroundColor;let[i,s,c,e]=te(o.backgroundColor);v[0]=i,v[1]=s,v[2]=c,v[3]=e>.5?1:0}},U=()=>{if(_)return;let o=w.current;Be(o);let a=p.width,i=p.height,s=t.width/t.height,c=tt(o.source,s),e=L.uniforms;r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,a,i),r.disable(r.BLEND),r.useProgram(L.program),r.bindVertexArray(ee),r.uniform2f(e.uRes,a,i),r.uniform1f(e.uTime,t.time),r.uniform3fv(e.uColors,$),r.uniform1f(e.uColorCount,t.colorCount),r.uniform4f(e.uBackground,v[0],v[1],v[2],v[3]),r.uniform2f(e.uOrigin,c.x,c.y),r.uniform1f(e.uScale,c.scale),r.uniform1f(e.uAngle,c.angle+o.tilt*Math.PI/180),r.uniform1f(e.uSpacing,o.spacing),r.uniform1f(e.uSpread,o.spread),r.uniform1f(e.uStretch,.68/o.stretch),r.uniform1f(e.uSharpness,o.sharpness),r.uniform1f(e.uHeat,o.heat),r.uniform1f(e.uFill,o.fill),r.uniform1f(e.uHaze,o.haze*.1),r.uniform1f(e.uGrain,o.grain),r.uniform1f(e.uSeed,t.frame),r.uniform1f(e.uShimmer,o.shimmer),r.uniform1f(e.uFlow,t.flow);let{cursor:f}=t,S=f.glow*Math.min(.3,.1*o.mouseStrength),R=f.glow*o.mouseStrength*(.28+.5*f.energy);r.uniform4f(e.uCursor,(f.x-c.x)*s*c.scale,(f.y-c.y)*c.scale,R,S),r.uniform2f(e.uDrag,t.drag.x*s*c.scale,t.drag.y*c.scale),O.fill(0),t.waves.forEach((C,P)=>{let H=t.clock-C.start,N=m(1-H/Se,0,1);O[P*2]=-.4+H*3.8,O[P*2+1]=.7*Math.pow(N,1.6)*C.strength}),r.uniform2fv(e.uWaves,O);let b=m(t.intro/V,0,1),T=1-(1-b)*(1-b);r.uniform2f(e.uIntro,b>=1?1e3:-.6+T*10.6,b>=1?0:1-T),r.uniform1f(e.uFade,o.fade),r.uniform1f(e.uOpacity,o.opacity),r.drawArrays(r.TRIANGLES,0,3),r.bindVertexArray(null)},oe=()=>{let o=w.current,a=Math.max(1,k.clientWidth),i=Math.max(1,k.clientHeight),s=Math.min(o.dpr||window.devicePixelRatio||1,2),c=Math.max(a,i)*s,e=c>ye?s*ye/c:s,f=Math.max(1,Math.round(a*e)),S=Math.max(1,Math.round(i*e));(p.width!==f||p.height!==S)&&(p.width=f,p.height=S),t.width=a,t.height=i,U()},re=o=>{if(x=0,!K||!D||document.hidden||_)return;let a=w.current,i=E?Math.min(.05,(o-E)/1e3):0;E=o;let s=!a.paused&&!I,{pointer:c,cursor:e,trail:f,drag:S}=t;s?(t.clock+=i,t.frame=(t.frame+1)%4096,t.intro+=i,t.surge*=Math.exp(-i/.6),t.time+=i*a.speed*(1+t.surge*2.5),t.flow+=i*(.7+Math.abs(a.speed)*.3),t.waves=t.waves.filter(C=>t.clock-C.start<Se)):t.intro<V&&(t.intro=V+1);let R=a.mouseInteraction&&c.inside&&!I,b=R?1:0;if(i>0){if(R){let Xe=c.x/t.width,$e=1-c.y/t.height,ge=1-Math.exp(-i/.06),ve=(Xe-e.x)*ge,xe=($e-e.y)*ge;e.x+=ve,e.y+=xe;let Ke=t.width/t.height,Ue=Math.hypot(ve*Ke,xe)/i;e.energy+=(Math.min(1,Ue*.8)-e.energy)*(1-Math.exp(-i/.25))}else e.energy*=Math.exp(-i/.4);let C=1-Math.exp(-i/.22);f.x+=(e.x-f.x)*C,f.y+=(e.y-f.y)*C;let P=.035*Math.min(a.mouseStrength,2)*e.glow,H=t.width/t.height,N=(e.x-f.x)*.7,me=(e.y-f.y)*.7,de=Math.hypot(N*H,me),pe=de>P?P/de:1;S.x=N*pe,S.y=me*pe,e.glow+=(b-e.glow)*(1-Math.exp(-i/(R?.3:.55)))}U();let T=Math.hypot(e.x-f.x,e.y-f.y)>5e-4||e.energy>.002||Math.abs(b-e.glow)>.002;s||T?x=requestAnimationFrame(re):E=0},y=()=>{!x&&K&&D&&!document.hidden&&!_&&(x=requestAnimationFrame(re))},ne=o=>{let a=k.getBoundingClientRect(),i=o.clientX-a.left,s=o.clientY-a.top;return{x:i,y:s,inside:i>=0&&s>=0&&i<=a.width&&s<=a.height}},ae=o=>{let a=ne(o),{pointer:i,cursor:s,trail:c}=t;a.inside&&!i.placed&&s.glow<.05&&(s.x=a.x/Math.max(t.width,1),s.y=1-a.y/Math.max(t.height,1),c.x=s.x,c.y=s.y),i.x=a.x,i.y=a.y,i.inside=a.inside,i.placed=a.inside,y()},ie=o=>{let a=w.current;if(!(!a.mouseInteraction||!a.clickWave||o.button!==0||I||a.paused||o.target instanceof Element&&o.target.closest('a, button, input, textarea, select, label, [role="button"]')||!ne(o).inside)){for(t.surge=Math.min(1.5,t.surge+1),t.waves.push({start:t.clock,strength:Math.min(1.5,.5+.5*a.mouseStrength)});t.waves.length>W;)t.waves.shift();y()}},se=()=>{t.pointer.inside=!1,t.pointer.placed=!1,y()},ce=()=>{E=0,y()},ue=o=>{o.preventDefault(),_=!0,cancelAnimationFrame(x),x=0},le=()=>We(o=>o+1),fe=new ResizeObserver(oe);fe.observe(k);let he=new IntersectionObserver(o=>{D=o.some(a=>a.isIntersecting),D&&(E=0,y())});return he.observe(k),window.addEventListener("pointermove",ae,{passive:!0}),window.addEventListener("pointerdown",ie),document.documentElement.addEventListener("pointerleave",se),document.addEventListener("visibilitychange",ce),p.addEventListener("webglcontextlost",ue),p.addEventListener("webglcontextrestored",le),oe(),y(),B.current=()=>{x||U(),y()},()=>{K=!1,cancelAnimationFrame(x),B.current=null,fe.disconnect(),he.disconnect(),window.removeEventListener("pointermove",ae),window.removeEventListener("pointerdown",ie),document.documentElement.removeEventListener("pointerleave",se),document.removeEventListener("visibilitychange",ce),p.removeEventListener("webglcontextlost",ue),p.removeEventListener("webglcontextrestored",le),r.isContextLost()||(r.deleteVertexArray(ee),r.deleteProgram(L.program))}},[Ge]),(0,q.jsx)("div",{ref:j,className:`heatwave-container${Y?` ${Y}`:""}`,...Ve,children:(0,q.jsx)("canvas",{ref:J,className:"heatwave-canvas","aria-hidden":"true"})})},rt=ot;export{rt as default};
