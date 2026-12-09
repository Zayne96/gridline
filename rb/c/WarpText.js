import{a as ke,b as Re,c as Se,d as Le,f as Me}from"../chunks/chunk-NA4ZJ32F.js";import{a as be}from"../chunks/chunk-LFIZQRGP.js";import{c as oe,i as Y,k as We}from"../chunks/chunk-UWQYACJN.js";Y();Y();var b=oe(We(),1);var ae=oe(be(),1),Ee={bulge:0,pinch:1,swirl:2},Ie=1600,_e=1.6,Be=4,Oe=`#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`,ze=`#version 300 es
precision highp float;

uniform sampler2D uTextTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uTime;
uniform float uWarpStrength;
uniform float uWarpScale;
uniform float uSpeed;
uniform float uPointerInfluence;
uniform float uPointerStrength;
uniform float uRefraction;
uniform float uChromatic;
uniform float uRipple;
uniform float uMotion;
uniform float uLens;
uniform float uIntro;
uniform float uReveal;
uniform float uBackdrop;
uniform vec4 uClicks[4];

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

vec4 sampleText(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture(uTextTexture, uv);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float time = uTime * uSpeed;
  float scale = max(uWarpScale, 0.001);

  vec2 drift = vec2(time * 0.055, -time * 0.045);
  float n1 = fbm(uv * scale * 3.1 + drift);
  float n2 = fbm((uv + 19.17) * scale * 3.4 - drift.yx);
  vec2 ambient = (vec2(n1, n2) - 0.5) * (uWarpStrength * 0.045 * uMotion + uIntro * 0.18);

  vec2 pointerDelta = uv - uPointer;
  vec2 aspectDelta = vec2(pointerDelta.x * aspect, pointerDelta.y);
  float dist = length(aspectDelta);
  float radius = max(uPointerInfluence, 0.001);
  float t = clamp(dist / radius, 0.0, 1.0);
  float lens = smoothstep(radius, 0.0, dist) * uPointerActive;
  float bulge = t * (1.0 - t) * (1.0 - t) * 6.75 * uPointerActive;
  vec2 dir = dist > 0.0001 ? vec2(aspectDelta.x / aspect, aspectDelta.y) / dist : vec2(0.0);

  float rippleWave = sin(dist * 28.0 - time * 4.2) * 0.5 + 0.5;
  float rippleRing = (rippleWave - 0.5) * uRipple;
  vec2 pointerWarp = dir * rippleRing * bulge * uPointerStrength * 0.016;

  if (uLens > 1.5) {
    float twist = (1.0 - t) * (1.0 - t) * uPointerActive * uPointerStrength * 2.4;
    float s = sin(twist);
    float c = cos(twist);
    vec2 turned = vec2(aspectDelta.x * c - aspectDelta.y * s, aspectDelta.x * s + aspectDelta.y * c);
    pointerWarp += vec2(turned.x / aspect, turned.y) - pointerDelta;
  } else {
    float side = uLens > 0.5 ? -1.0 : 1.0;
    pointerWarp -= dir * side * bulge * uPointerStrength * 0.045;
  }

  vec2 shock = vec2(0.0);
  float shockLight = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 click = uClicks[i];
    if (click.w <= 0.0) continue;
    vec2 clickDelta = uv - click.xy;
    vec2 clickAspect = vec2(clickDelta.x * aspect, clickDelta.y);
    float clickDist = length(clickAspect);
    float age = click.z;
    float offset = (clickDist - age * 0.9) / (0.06 + age * 0.06);
    float fade = 1.0 - smoothstep(0.0, 1.6, age);
    float energy = exp(-offset * offset) * fade * smoothstep(0.0, 0.08, age) * click.w;
    vec2 clickDir = clickDist > 0.0001 ? vec2(clickAspect.x / aspect, clickAspect.y) / clickDist : vec2(0.0);
    shock -= clickDir * offset * energy * 0.09;
    shockLight += energy;
  }

  vec2 bend = pointerWarp + shock;
  vec2 rest = uv + ambient;
  vec2 splitDir = ambient + bend;
  float splitLen = length(splitDir);
  splitDir = splitLen > 0.00001 ? splitDir / splitLen : vec2(0.7071, 0.7071);
  vec2 split = splitDir * uRefraction * 0.16 * (0.35 + lens * 1.65 + uIntro * 3.0);
  float dispersion = uChromatic * 0.5;

  vec3 ink = vec3(0.0);
  vec3 cover = vec3(0.0);
  vec3 weight = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    float k = 1.0 - float(i) / 3.0;
    vec4 tap = sampleText(rest + bend * (1.0 + dispersion * k) + split * k);
    vec3 band = vec3(max(k, 0.0), 1.0 - abs(k), max(-k, 0.0));
    ink += tap.rgb * band;
    cover += tap.a * band;
    weight += band;
  }
  ink /= weight;
  cover /= weight;
  float a = max(max(cover.r, cover.g), cover.b);
  vec3 color = ink + (a - cover) * uBackdrop;
  color = min(color + (lens + shockLight * 0.5) * cover.g * 0.055, vec3(a));
  fragColor = vec4(color, a) * uReveal;
}
`,Q=i=>typeof i=="number"?`${i}px`:i,Ne=i=>i*i*(3-2*i),He=i=>{let e=document.createElement("canvas");e.width=1,e.height=1;let t=e.getContext("2d",{willReadFrequently:!0});if(!t)return 1;t.fillStyle=i,t.fillRect(0,0,1,1);let[v,r,f]=t.getImageData(0,0,1,1).data;return(.2126*v+.7152*r+.0722*f)/255},Te=(i,e,t)=>{let v=Array.from(e);return v.reduce((f,a)=>f+i.measureText(a).width,0)+Math.max(0,v.length-1)*t},Ue=(i,e,t,v,r)=>{let f=Array.from(e),a=t-Te(i,e,r)/2;f.forEach((p,h)=>{i.fillText(p,a,v),a+=i.measureText(p).width+(h===f.length-1?0:r)})},qe=({container:i,width:e,height:t,dpr:v,props:r})=>{let f=document.createElement("canvas");f.width=Math.max(1,Math.floor(e*v)),f.height=Math.max(1,Math.floor(t*v));let a=f.getContext("2d");if(!a)return{canvas:f,ink:r.color};let p=document.createElement("span");p.textContent=r.text,Object.assign(p.style,{position:"absolute",visibility:"hidden",pointerEvents:"none",whiteSpace:"pre",inset:"0 auto auto 0",color:r.color,fontFamily:r.fontFamily,fontSize:Q(r.fontSize),fontWeight:String(r.fontWeight),letterSpacing:Q(r.letterSpacing),lineHeight:typeof r.lineHeight=="number"?String(r.lineHeight):r.lineHeight}),i.appendChild(p);let h=window.getComputedStyle(p),L=parseFloat(h.fontSize)||96,A=h.color||r.color,I=h.fontFamily||"sans-serif",_=h.fontWeight||String(r.fontWeight),M=h.letterSpacing==="normal"?0:parseFloat(h.letterSpacing)||0,g=parseFloat(h.lineHeight);Number.isFinite(g)||(g=L*(typeof r.lineHeight=="number"?r.lineHeight:.92)),p.remove(),a.setTransform(v,0,0,v,0,0),a.clearRect(0,0,e,t),a.textAlign="left",a.textBaseline="middle",a.fillStyle=A,a.imageSmoothingEnabled=!0,a.imageSmoothingQuality="high";let y=String(r.text||"").split(`
`),R=()=>{a.font=`${_} ${L}px ${I}`};R();let P=e*.86,E=t*.78,j=Math.max(...y.map(k=>Te(a,k,M)),1),K=Math.max(g*y.length,1),T=Math.min(1,P/j,E/K);T<1&&(L*=T,M*=T,g*=T,R());let l=t/2-g*(y.length-1)/2;return y.forEach((k,J)=>Ue(a,k,e/2,l+J*g,M)),{canvas:f,ink:A}},Pe=(i,e)=>{let t=i.uniforms;t.uWarpStrength.value=e.warpStrength,t.uWarpScale.value=e.warpScale,t.uSpeed.value=e.speed,t.uPointerInfluence.value=e.pointerInfluence,t.uPointerStrength.value=e.pointerStrength,t.uRefraction.value=e.refraction,t.uChromatic.value=e.chromatic,t.uRipple.value=e.ripple?1:0,t.uLens.value=Ee[e.lens]??0},$e=({text:i="Bend the moment",color:e="currentColor",warpStrength:t=.08,warpScale:v=1.7,speed:r=.55,pointerInfluence:f=.42,pointerStrength:a=.38,refraction:p=.018,chromatic:h=0,ripple:L=!0,clickRipple:A=!0,idleDrift:I=.2,lens:_="bulge",intro:M=!0,fontSize:g="clamp(3rem, 10vw, 9rem)",fontWeight:y=800,fontFamily:R="inherit",letterSpacing:P="-0.06em",lineHeight:E=.9,className:j="",style:K})=>{let T=(0,b.useRef)(null),l=(0,b.useRef)({text:i,color:e,fontSize:g,fontWeight:y,fontFamily:R,letterSpacing:P,lineHeight:E,warpStrength:t,warpScale:v,speed:r,pointerInfluence:f,pointerStrength:a,refraction:p,chromatic:h,ripple:L,clickRipple:A,idleDrift:I,lens:_,intro:M}),k=(0,b.useRef)(null),[J,ce]=(0,b.useState)(!1);return(0,b.useEffect)(()=>{l.current={text:i,color:e,fontSize:g,fontWeight:y,fontFamily:R,letterSpacing:P,lineHeight:E,warpStrength:t,warpScale:v,speed:r,pointerInfluence:f,pointerStrength:a,refraction:p,chromatic:h,ripple:L,clickRipple:A,idleDrift:I,lens:_,intro:M},k.current&&Pe(k.current.program,l.current)},[i,e,g,y,R,P,E,t,v,r,f,a,p,h,L,A,I,_,M]),(0,b.useEffect)(()=>{k.current?.rasterize()},[i,e,g,y,R,P,E]),(0,b.useEffect)(()=>{let x=T.current;if(!x||typeof window>"u")return;let B,d,m,Z,le,D,ee,te,s=0,O=!1,C=!1,N=!0,H=!document.hidden,S=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,se=0,U=!1,W=l.current.intro&&!S?0:1,ne=0,ue=0,fe="",u={x:.5,y:.5,tx:.5,ty:.5,active:0,activeTarget:0},q=Array.from({length:Be},()=>[.5,.5,0,0]),ie=0,Ae=performance.now();try{B=new Re({webgl:2,alpha:!0,premultipliedAlpha:!0,antialias:!0,dpr:Math.min(window.devicePixelRatio||1,2)}),d=B.gl}catch(n){console.warn("WarpText: WebGL could not be initialized.",n),ce(!0);return}d.clearColor(0,0,0,0);let c=d.canvas;c.style.position="absolute",c.style.inset="0",c.style.width="100%",c.style.height="100%",c.style.display="block",c.setAttribute("aria-hidden","true"),x.appendChild(c),D=new Le(d,{generateMipmaps:!1,premultiplyAlpha:!0,minFilter:d.LINEAR,magFilter:d.LINEAR,wrapS:d.CLAMP_TO_EDGE,wrapT:d.CLAMP_TO_EDGE}),Z=new Me(d),m=new ke(d,{vertex:Oe,fragment:ze,transparent:!0,depthTest:!1,depthWrite:!1,uniforms:{uTextTexture:{value:D},uResolution:{value:new Float32Array([1,1])},uPointer:{value:new Float32Array([.5,.5])},uPointerActive:{value:0},uTime:{value:0},uWarpStrength:{value:l.current.warpStrength},uWarpScale:{value:l.current.warpScale},uSpeed:{value:l.current.speed},uPointerInfluence:{value:l.current.pointerInfluence},uPointerStrength:{value:l.current.pointerStrength},uRefraction:{value:l.current.refraction},uChromatic:{value:l.current.chromatic},uRipple:{value:l.current.ripple?1:0},uMotion:{value:S?0:1},uLens:{value:Ee[l.current.lens]??0},uIntro:{value:0},uReveal:{value:0},uBackdrop:{value:0},uClicks:{value:q}}}),le=new Se(d,{geometry:Z,program:m});let $=()=>{O||C||B.render({scene:le})},re=async()=>{let n=++se;if(document.fonts?.ready)try{await document.fonts.ready}catch(z){}if(O||C||n!==se)return;let o=x.getBoundingClientRect();if(o.width<=0||o.height<=0)return;let w=Math.min(window.devicePixelRatio||1,2);fe=window.getComputedStyle(x).color;let F=qe({container:x,width:o.width,height:o.height,dpr:w,props:l.current});D.image=F.canvas,D.needsUpdate=!0,m.uniforms.uBackdrop.value=He(F.ink)<.5?1:0,U=!0,$()},ve=()=>{if(O||C)return;let n=x.getBoundingClientRect();n.width<=0||n.height<=0||(B.dpr=Math.min(window.devicePixelRatio||1,2),B.setSize(n.width,n.height),m.uniforms.uResolution.value[0]=d.drawingBufferWidth,m.uniforms.uResolution.value[1]=d.drawingBufferHeight,$(),re())},de=n=>{if(n.pointerType==="touch")return;let o=c.getBoundingClientRect();o.width<=0||o.height<=0||(u.tx=(n.clientX-o.left)/o.width,u.ty=1-(n.clientY-o.top)/o.height,u.activeTarget=1)},me=()=>{u.activeTarget=0},he=n=>{if(!l.current.clickRipple)return;let o=c.getBoundingClientRect();if(o.width<=0||o.height<=0)return;let w=q[ie];ie=(ie+1)%q.length,w[0]=(n.clientX-o.left)/o.width,w[1]=1-(n.clientY-o.top)/o.height,w[2]=0,w[3]=S?.35:1},pe=n=>{n.preventDefault(),C=!0,s&&cancelAnimationFrame(s),s=0,ce(!0)},ge=()=>{H=!document.hidden,H&&N&&!s&&(s=requestAnimationFrame(G)),!H&&s&&(cancelAnimationFrame(s),s=0)},xe=window.matchMedia?.("(prefers-reduced-motion: reduce)"),we=n=>{S=n.matches,S&&(W=1),m.uniforms.uMotion.value=S?0:1,$()},G=n=>{if(O||C)return;let o=(n-Ae)*.001,w=ne?Math.min(n-ne,50):16;ne=n,ue+=1,U&&W<1&&(W=Math.min(1,W+w/Ie));let F=1-W;U&&ue%15===0&&window.getComputedStyle(x).color!==fe&&re();let z=Math.min(Math.max(l.current.idleDrift,0),1),V=u.activeTarget>0,De=.5+Math.sin(o*.33)*(.08+z*.2),Ce=.5+Math.cos(o*.27)*(.06+z*.2),ye=1-Math.exp(-w/(V?130:470));u.x+=((V?u.tx:De)-u.x)*ye,u.y+=((V?u.ty:Ce)-u.y)*ye,u.active+=((V?1:z)-u.active)*(1-Math.exp(-w/270)),q.forEach(X=>{X[3]<=0||(X[2]+=w/1e3,X[2]>_e&&(X[3]=0))}),m.uniforms.uPointer.value[0]=u.x,m.uniforms.uPointer.value[1]=u.y,m.uniforms.uPointerActive.value=S?u.active*.35:u.active,m.uniforms.uTime.value=S?0:o,m.uniforms.uIntro.value=F*F*F,m.uniforms.uReveal.value=U?Ne(Math.min(1,W/.45)):0,$(),s=requestAnimationFrame(G)};return ee=new ResizeObserver(ve),ee.observe(x),te=new IntersectionObserver(([n])=>{N=n.isIntersecting,N&&H&&!s&&(s=requestAnimationFrame(G)),!N&&s&&(cancelAnimationFrame(s),s=0)},{threshold:0}),te.observe(x),c.addEventListener("pointermove",de),c.addEventListener("pointerleave",me),c.addEventListener("pointerdown",he),c.addEventListener("webglcontextlost",pe,!1),document.addEventListener("visibilitychange",ge),xe?.addEventListener("change",we),Pe(m,l.current),k.current={program:m,rasterize:re},ve(),s=requestAnimationFrame(G),()=>{if(O=!0,k.current=null,s&&cancelAnimationFrame(s),ee?.disconnect(),te?.disconnect(),c.removeEventListener("pointermove",de),c.removeEventListener("pointerleave",me),c.removeEventListener("pointerdown",he),c.removeEventListener("webglcontextlost",pe),document.removeEventListener("visibilitychange",ge),xe?.removeEventListener("change",we),!C)try{D?.texture&&d.deleteTexture(D.texture),Z?.remove?.(),m?.remove?.(),d.getExtension("WEBGL_lose_context")?.loseContext()}catch(n){}c.parentNode===x&&x.removeChild(c)}},[]),(0,ae.jsx)("div",{ref:T,className:`warp-text ${j}`.trim(),style:K,role:"img","aria-label":i,children:J&&(0,ae.jsx)("span",{className:"warp-text__fallback","aria-hidden":"true",style:{color:e,fontFamily:R,fontWeight:y,fontSize:Q(g),letterSpacing:Q(P),lineHeight:E},children:i})})},Ge=$e;export{Ge as default};
