import{a as le}from"../chunks/chunk-LFIZQRGP.js";import{c as q,i as N,k as ke}from"../chunks/chunk-UWQYACJN.js";N();N();var v=q(ke(),1);var U=q(le(),1),R=6,Ne=2,Oe={vertical:0,horizontal:1,diagonal:2},We=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Ge=`#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uWave;
uniform float uSweep;
uniform float uSweepWidth;
uniform float uTrail;
uniform float uScale;
uniform float uFrequency;
uniform float uRipple;
uniform float uDensity;
uniform float uLineWidth;
uniform float uGlow;
uniform float uDirection;
uniform float uSpread;
uniform float uBrightness;
uniform float uVignette;
uniform float uOpacity;
uniform float uScanline;
uniform float uRatio;
uniform float uGrain;
uniform float uTime;
uniform vec2 uMouse;
uniform float uPresence;
uniform float uMouseRadius;
uniform float uMouseStrength;
uniform float uAttract;
uniform vec3 uPings[${R}];
uniform float uIntro;
uniform float uLightMode;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float signal(vec2 p, float t) {
  float w = sin(p.x * 1.3 + t * 0.7);
  w += sin(p.y * 1.7 - t * 0.52) * 0.8;
  w += sin((p.x + p.y) * 0.9 + t * 0.91) * 0.6;
  w += sin((p.x - p.y) * 1.53 - t * 0.63) * 0.42;
  return w * 0.35;
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

vec2 axes(vec2 p) {
  if (uDirection < 0.5) return vec2(p.y, p.x);
  if (uDirection < 1.5) return vec2(p.x, -p.y);
  return vec2((p.x + p.y) * 0.70710678, (p.x - p.y) * 0.70710678);
}

float coverage(float lc, float width) {
  float fw = max(fwidth(lc), 1e-5);
  float dist = abs(fract(lc + 0.5) - 0.5) / fw;
  float crowd = smoothstep(0.2, 0.55, fw);
  float cover = clamp(width * 0.5 + 0.5 - dist, 0.0, 1.0) * min(width, 1.0);
  return mix(cover, min(width * fw, 1.0), crowd);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / uResolution.y;
  vec2 p = uv / max(uScale, 0.001);
  vec2 ax = axes(p);

  float sig = signal(p * uFrequency, uWave);
  float coord = ax.x + sig * uRipple;

  vec2 mp = uMouse / max(uScale, 0.001);
  vec2 md = p - mp;
  float radius = max(uMouseRadius / max(uScale, 0.001), 0.01);
  float lens = exp(-dot(md, md) / (radius * radius)) * uPresence;
  float mouseAxis = axes(mp).x + signal(mp * uFrequency, uWave) * uRipple;
  coord -= (coord - mouseAxis) * lens * uMouseStrength * mix(0.55, -0.9, uAttract);

  float pingLight = 0.0;
  for (int i = 0; i < ${R}; i++) {
    vec3 ping = uPings[i];
    if (ping.z < 0.0) continue;
    float d = length(uv - ping.xy);
    float age = ping.z;
    float r = age * 1.1;
    float w = 0.12 + age * 0.1;
    float band = exp(-((d - r) * (d - r)) / (w * w));
    float fade = exp(-age * 0.9) * smoothstep(0.0, 0.12, age);
    coord += band * fade * 0.018 / max(uScale, 0.001);
    pingLight += band * fade;
  }

  float u = fract(uSweep - coord / max(uSweepWidth, 0.05));
  float tail = mix(11.0, 1.8, clamp(uTrail, 0.0, 1.0));
  float lead = smoothstep(0.84, 1.0, u);
  lead *= lead;
  float sweep = max(exp(-u * tail), lead);
  float head = max(exp(-u * 26.0), lead * lead * lead);

  float introFront = mix(-1.6, 1.6, smoother(uIntro)) / max(uScale, 0.001);
  float reveal = 1.0 - smoothstep(introFront - 0.05, introFront + 0.3, coord);
  float introHead = exp(-abs(coord - introFront) * 14.0) * (1.0 - uIntro) * step(0.0001, 1.0 - uIntro);
  reveal = mix(reveal, 1.0, step(0.9999, uIntro));

  float lit = clamp(sweep * 0.86 + lens * uMouseStrength * 0.7 + pingLight * 0.9 + introHead, 0.0, 1.6);
  float hot = clamp(head + introHead + pingLight * 0.35, 0.0, 1.0);

  float lc = coord * uDensity;
  float width = uLineWidth * (1.0 + lit * 1.4 + hot * 0.9);
  float thread = 0.62 + 0.38 * hash(vec2(floor(lc + 0.5), 3.7));
  float split = uSpread * (0.5 + lit * 1.3) * max(fwidth(lc), 1e-5);
  float cg = coverage(lc, width);
  float cr = coverage(lc + split, width);
  float cb = coverage(lc - split, width);

  float fw = max(fwidth(lc), 1e-5);
  float dist = abs(fract(lc + 0.5) - 0.5) / fw;
  float crowd = smoothstep(0.2, 0.55, fw);
  float halo = exp(-dist / (3.0 + uGlow * 9.0)) * (1.0 - crowd) * uGlow * lit * 1.15;

  float base = 0.11 * reveal;
  float level = (base + lit * (1.0 - base)) * thread * uBrightness;

  vec3 tone = mix(uColor1, uColor2, smoothstep(0.05, 0.75, lit));
  tone = mix(tone, uColor3, hot);
  vec3 haloTone = mix(uColor1, uColor2, 0.65);

  float vx = smoother((1.0 - abs(uv.x / (uResolution.x / uResolution.y))) / 0.6);
  float vy = smoother((1.0 - abs(uv.y)) / 0.6);
  float vignette = mix(1.0, vx * vy, uVignette);

  vec3 cover3 = vec3(cr, cg, cb);
  float alphaLine = max(max(cr, cg), cb) * level;
  vec3 colLine = tone * cover3 * level;

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * uGrain;
  float scan = 1.0 - uScanline * 0.55 * (0.5 + 0.5 * cos(gl_FragCoord.y * 6.2831853 / (3.0 * uRatio)));

  if (uLightMode > 0.5) {
    float ink = clamp(alphaLine * vignette * scan, 0.0, 1.0);
    float wash = clamp(halo * 0.28 * vignette, 0.0, 1.0);
    float alpha = clamp(ink + wash * (1.0 - ink) + grain * 0.5 * ink, 0.0, 1.0) * uOpacity;
    vec3 col = (tone * ink + haloTone * wash * (1.0 - ink)) / max(ink + wash * (1.0 - ink), 1e-4);
    fragColor = vec4(col * alpha, alpha);
    return;
  }

  vec3 col = (colLine + haloTone * halo) * vignette * scan;
  float alpha = clamp(max(alphaLine, halo) * vignette * scan + grain * max(alphaLine, 0.04), 0.0, 1.0);
  col = clamp(col + grain * 0.6 * alpha, 0.0, 1.0);
  col = min(col, vec3(alpha));
  fragColor = vec4(col * uOpacity, alpha * uOpacity);
}`,M=(n,l,u)=>Math.min(u,Math.max(l,n)),ue=(n,l,u)=>{let i=n.createShader(l);return i?(n.shaderSource(i,u),n.compileShader(i),n.getShaderParameter(i,n.COMPILE_STATUS)?i:(n.deleteShader(i),null)):null},Ve=n=>{let l=ue(n,n.VERTEX_SHADER,We),u=ue(n,n.FRAGMENT_SHADER,Ge),i=n.createProgram();if(!l||!u||!i)return null;if(n.attachShader(i,l),n.attachShader(i,u),n.linkProgram(i),n.deleteShader(l),n.deleteShader(u),!n.getProgramParameter(i,n.LINK_STATUS))return n.deleteProgram(i),null;let b={},O=n.getProgramParameter(i,n.ACTIVE_UNIFORMS);for(let F=0;F<O;F++){let L=n.getActiveUniform(i,F);L&&(b[L.name.replace(/\[0\]$/,"")]=n.getUniformLocation(i,L.name))}return{program:i,uniforms:b}},B=n=>{let l=String(n||"#ffffff").replace("#","").trim();(l.length===3||l.length===4)&&(l=l.slice(0,3).split("").map(i=>i+i).join(""));let u=parseInt(l.slice(0,6),16);return Number.isNaN(u)?[1,1,1]:[(u>>16&255)/255,(u>>8&255)/255,(u&255)/255]},qe=({color1:n="#5227FF",color2:l="#FF9FFC",color3:u="#FFFFFF",speed:i=.5,sweepSpeed:b=.25,sweepWidth:O=1.6,trail:F=.5,reverse:L=!1,scale:ce=1.5,frequency:se=2,ripple:fe=.22,bandDensity:me=11,lineWidth:de=1.2,glow:he=.6,scanDirection:pe="vertical",colorSpread:ve=.7,brightness:ge=1,vignette:xe=.3,scanline:we=!0,scanlineIntensity:ye=.5,grain:Se=!0,grainIntensity:Me=.04,opacity:Re=1,mouseInteraction:be=!0,mouseRadius:Fe=.5,mouseStrength:Le=.7,mouseMode:Ee="repel",clickEffect:Ce="ping",intro:Ae=!0,lightMode:Ie=!1,dpr:Pe,className:Te="",style:_e})=>{let z=(0,v.useRef)(null),H=(0,v.useRef)(null),W=(0,v.useRef)(null),X={color1:n,color2:l,color3:u,speed:i,sweepSpeed:L?-b:b,sweepWidth:Math.max(.05,O),trail:M(F,0,1),scale:Math.max(.05,ce),frequency:se,ripple:fe,bandDensity:Math.max(.5,me),lineWidth:Math.max(.2,de),glow:Math.max(0,he),direction:Oe[pe]??0,colorSpread:M(ve,0,1),brightness:Math.max(0,ge),vignette:M(xe,0,1),scanline:we?M(ye,0,1):0,grain:Se?Math.max(0,Me):0,opacity:M(Re,0,1),mouseInteraction:be,mouseRadius:Math.max(.05,Fe),mouseStrength:Math.max(0,Le),attract:Ee==="attract",clickEffect:Ce,intro:Ae,lightMode:Ie,dpr:Pe},g=(0,v.useRef)(X);return g.current=X,(0,v.useEffect)(()=>{let y=z.current,d=H.current,e=d?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!y||!d||!e)return;let I=Ve(e);if(!I)return;let o=I.uniforms,$=e.createVertexArray(),P=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,c={width:1,height:1,ratio:1},p={x:0,y:0,inside:!1},f={x:0,y:0,ready:!1},h=new Float32Array(R*3);for(let t=0;t<R;t++)h[t*3+2]=-1;let E=0,T=0,K=0,Y=-.39,j=0,C=g.current.intro&&!P?0:1,A=0,_=0,k=!0,D=0,G=(t,a)=>[(t*2-c.width)/c.height,(c.height-a*2)/c.height],J=()=>{let t=g.current;e.viewport(0,0,d.width,d.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(I.program),e.uniform2f(o.uResolution,d.width,d.height),e.uniform1f(o.uWave,K),e.uniform1f(o.uSweep,Y),e.uniform1f(o.uSweepWidth,t.sweepWidth),e.uniform1f(o.uTrail,t.trail),e.uniform1f(o.uScale,t.scale),e.uniform1f(o.uFrequency,t.frequency),e.uniform1f(o.uRipple,t.ripple),e.uniform1f(o.uDensity,t.bandDensity),e.uniform1f(o.uLineWidth,t.lineWidth*c.ratio),e.uniform1f(o.uGlow,t.glow),e.uniform1f(o.uDirection,t.direction),e.uniform1f(o.uSpread,t.colorSpread),e.uniform1f(o.uBrightness,t.brightness),e.uniform1f(o.uVignette,t.vignette),e.uniform1f(o.uOpacity,t.opacity),e.uniform1f(o.uScanline,t.scanline),e.uniform1f(o.uRatio,c.ratio),e.uniform1f(o.uGrain,t.grain),e.uniform1f(o.uTime,j),e.uniform2f(o.uMouse,f.x,f.y),e.uniform1f(o.uPresence,t.mouseInteraction?T:0),e.uniform1f(o.uMouseRadius,t.mouseRadius),e.uniform1f(o.uMouseStrength,t.mouseStrength),e.uniform1f(o.uAttract,t.attract?1:0),e.uniform3fv(o.uPings,h),e.uniform1f(o.uIntro,C),e.uniform1f(o.uLightMode,t.lightMode?1:0),e.uniform3fv(o.uColor1,B(t.color1)),e.uniform3fv(o.uColor2,B(t.color2)),e.uniform3fv(o.uColor3,B(t.color3)),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.bindVertexArray($),e.drawArrays(e.TRIANGLES,0,3)},Q=g.current.dpr,V=()=>{let t=g.current;Q=t.dpr,c.width=Math.max(1,y.clientWidth),c.height=Math.max(1,y.clientHeight),c.ratio=Math.min(t.dpr||window.devicePixelRatio||1,2),d.width=Math.max(1,Math.round(c.width*c.ratio)),d.height=Math.max(1,Math.round(c.height*c.ratio)),J(),x()},Z=t=>{if(A=0,!k||document.hidden)return;let a=g.current;a.dpr!==Q&&V();let r=_?M((t-_)/1e3,0,1/20):1/60;_=t,j+=r,P||(K+=r*a.speed,Y+=r*a.sweepSpeed),C<1&&(C=Math.min(1,C+r/Ne));let s=G(p.x,p.y),w=1-Math.exp(-r/.09);f.x+=(s[0]-f.x)*w,f.y+=(s[1]-f.y)*w,T+=((p.inside&&a.mouseInteraction?1:0)-T)*(1-Math.exp(-r/.3));let S=!P&&(a.speed!==0||a.sweepSpeed!==0)||C<1||T>.001;for(let m=0;m<R;m++)h[m*3+2]<0||(h[m*3+2]+=r,h[m*3+2]>4?h[m*3+2]=-1:S=!0);J(),D=S?0:D+r,D<.5&&(A=requestAnimationFrame(Z))};function x(){D=0,!A&&k&&!document.hidden&&(_=0,A=requestAnimationFrame(Z))}let ee=t=>{let a=y.getBoundingClientRect(),r=t.clientX-a.left,s=t.clientY-a.top;return{x:r,y:s,inside:r>=0&&s>=0&&r<=a.width&&s<=a.height}},te=t=>{let{x:a,y:r,inside:s}=ee(t),w=p.inside;if(p.inside=s,s&&(p.x=a,p.y=r,!w||!f.ready)){let[S,m]=G(a,r);f.x=S,f.y=m,f.ready=!0}(s||w)&&x()},oe=t=>{if(g.current.clickEffect!=="ping"||P)return;let{x:r,y:s,inside:w}=ee(t);if(!w)return;let[S,m]=G(r,s);h[E*3]=S,h[E*3+1]=m,h[E*3+2]=0,E=(E+1)%R,x()},ne=()=>{p.inside=!1,x()},ie=()=>x(),ae=new ResizeObserver(V);ae.observe(y);let re=new IntersectionObserver(t=>{k=t.some(a=>a.isIntersecting),k&&x()});return re.observe(y),window.addEventListener("pointermove",te,{passive:!0}),window.addEventListener("pointerdown",oe,{passive:!0}),document.documentElement.addEventListener("pointerleave",ne),document.addEventListener("visibilitychange",ie),V(),W.current=x,()=>{cancelAnimationFrame(A),W.current=null,ae.disconnect(),re.disconnect(),window.removeEventListener("pointermove",te),window.removeEventListener("pointerdown",oe),document.documentElement.removeEventListener("pointerleave",ne),document.removeEventListener("visibilitychange",ie),e.deleteVertexArray($),e.deleteProgram(I.program),d.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,v.useEffect)(()=>{W.current?.()}),(0,U.jsx)("div",{ref:z,className:`scanner-container ${Te}`.trim(),style:_e,children:(0,U.jsx)("canvas",{ref:H,className:"scanner-canvas","aria-hidden":"true"})})},Be=qe;export{Be as default};
