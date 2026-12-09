import{a as Q}from"../chunks/chunk-LFIZQRGP.js";import{c as P,i as A,k as _e}from"../chunks/chunk-UWQYACJN.js";A();A();var x=P(_e(),1);var ne=P(Q(),1),He="molten-metal-container",Ie="molten-metal-canvas",D=6,v=16,S=8,Z=.06,ie=.9,ae=1.8,Ge=2.4,ze=.4,We={molten:.5,ember:.3,frost:.7},$e=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ve=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uClock;
uniform float uScale;
uniform float uDetail;
uniform float uGlow;
uniform float uThickness;
uniform float uSwirl;
uniform float uFold;
uniform float uBlackPoint;
uniform float uBrightness;
uniform float uBalance;
uniform float uGrain;
uniform float uOpacity;
uniform vec2 uOffset;
uniform vec2 uRotation;
uniform vec2 uDrift;
uniform vec3 uColors[${D}];
uniform int uColorCount;
uniform vec3 uBackground;
uniform float uOpaque;
uniform float uLight;
uniform vec3 uReveal;
uniform vec4 uTrail[${v}];
uniform float uTrailWeight[${v}];
uniform int uTrailCount;
uniform vec4 uFlares[${S}];
uniform int uFlareCount;
uniform vec4 uHeat;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 palette(float g) {
  if (uColorCount <= 1) return uColors[0];
  float t = g < uBalance ? 0.5 * g / uBalance : 0.5 + 0.5 * (g - uBalance) / (1.0 - uBalance);
  float scaled = t * float(uColorCount - 1);
  int index = int(min(floor(scaled), float(uColorCount - 2)));
  return mix(uColors[index], uColors[index + 1], smoothstep(0.0, 1.0, scaled - float(index)));
}

float warmth(float age, float weight, vec2 offset) {
  float life = clamp(age / ${ie.toFixed(2)}, 0.0, 1.0);
  vec2 spread = offset / (uHeat.z * (1.0 + 0.8 * life));
  return weight * (1.0 - life) * (1.0 - life) * exp(-dot(spread, spread));
}

float trailHeat(vec2 q) {
  float heat = 0.0;
  for (int k = 0; k < ${v}; k++) {
    if (k >= uTrailCount) break;
    vec4 a = uTrail[k];
    float weight = uTrailWeight[k];
    heat = max(heat, warmth(a.z, weight, q - a.xy));
    int next = min(k + 1, ${v-1});
    if (next == k || next >= uTrailCount) continue;
    vec4 b = uTrail[next];
    float older = uTrailWeight[next];
    vec2 ab = b.xy - a.xy;
    float span = dot(ab, ab);
    float t = span > 1e-10 ? clamp(dot(q - a.xy, ab) / span, 0.0, 1.0) : 0.0;
    float even = smoothstep(0.0, uHeat.z, sqrt(span));
    float age = mix(min(a.w, b.z), mix(a.w, b.z, t), even);
    float strength = mix(max(weight, older), mix(weight, older, t), even);
    heat = max(heat, warmth(age, strength, q - a.xy - ab * t));
  }
  return heat;
}

float flareHeat(vec2 q) {
  float heat = 0.0;
  for (int k = 0; k < ${S}; k++) {
    if (k >= uFlareCount) break;
    vec4 f = uFlares[k];
    float life = clamp(f.z / ${ae.toFixed(2)}, 0.0, 1.0);
    float rise = 1.0 - exp(-f.z / 0.07);
    float fall = exp(-3.0 * life) * (1.0 - life) * (1.0 - life);
    vec2 offset = (q - f.xy) / (uHeat.z * (0.9 + 1.6 * sqrt(life)));
    heat += rise * fall * exp(-dot(offset, offset));
  }
  return heat;
}

void main() {
  float time = uTime;
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 q = uv - uOffset;
  vec2 view = vec2(q.x * uRotation.x - q.y * uRotation.y, q.x * uRotation.y + q.y * uRotation.x);
  vec2 p = uScale * view - 0.5;
  p += uDrift;

  float heat = 0.0;
  float flare = 0.0;
  if (uHeat.w > 0.5) {
    heat = trailHeat(uv) * uHeat.x;
    flare = flareHeat(uv) * uHeat.y;
  }
  float power = uThickness * (1.0 + (heat + flare) * 0.45);

  vec2 i = p;
  float c = 0.0;
  float blurred = 0.0;
  float r = length(p + vec2(sin(time), sin(time * 0.3 + 5.0)) * 0.5);
  float d = length(p);
  float rot = d + time + p.x * uSwirl;
  float cosRot = cos(rot);
  mat2 warp = mat2(cos(rot - sin(time / 5.0)), sin(rot), -sin(cosRot - time), cosRot) * uFold;
  float layers = ceil(uDetail);

  for (float n = 0.0; n < 8.0; n++) {
    if (n >= layers) break;
    p *= warp;
    float t = r - time / (n + 3.0);
    i -= p + vec2(cos(t - i.x - r) + sin(t + i.y), sin(t - i.y) + cos(t + i.x) + r);
    float l = length(vec2(sin(i.x + t), cos(i.y + t)));
    float footprint = 0.5 * length(vec2(dFdx(l), dFdy(l)));
    l = sqrt(l * l + footprint * footprint);
    float weight = clamp(uDetail - n, 0.0, 1.0);
    c += weight * uGlow / (power == 1.0 ? l : pow(max(l, 1e-6), power));
    if (uReveal.y > 0.5) blurred += weight * uGlow / sqrt(l * l + 0.0025);
  }

  c /= 6.0;
  c *= 1.0 + heat * 0.25 + flare * 0.6;

  float reveal = 1.0;
  float front = 0.0;
  if (uReveal.y > 0.5) {
    float level = log(max(blurred / 6.0, 1e-5)) - uReveal.x;
    reveal = smoothstep(-1.0, 1.0, level) * smoothstep(0.0, 0.08, uReveal.z);
    front = 0.2 * exp(-level * level * 1.5) * smoothstep(-2.6, -0.6, uReveal.x);
  }

  float g = clamp(max(c - uBlackPoint, 0.0) * uBrightness + front, 0.0, 1.0);
  vec3 col = palette(g);
  float noise = hash(gl_FragCoord.xy + fract(uClock) * 97.0) - 0.5;
  float a;
  if (uLight < 0.5) {
    a = g + noise * uGrain;
  } else {
    float lift = max(g - 0.03, 0.0) / 0.97;
    a = (1.0 - exp(-6.0 * lift)) / (1.0 - exp(-6.0)) + noise * uGrain * g;
  }
  a = clamp(a + noise / 255.0, 0.0, 1.0) * reveal * uOpacity;

  if (uOpaque > 0.5) {
    outColor = vec4(mix(uBackground, col, a), 1.0);
  } else {
    outColor = vec4(col * a, a);
  }
}`,y=(f,h,c)=>Math.min(c,Math.max(h,f)),R=null,ee=(f,h)=>{if(f==="transparent")return null;if(typeof document>"u"||(R||(R=document.createElement("canvas").getContext("2d")),!R))return h;R.fillStyle="#000000",R.fillStyle=f;let c=R.fillStyle;if(c.startsWith("#")){let b=parseInt(c.slice(1),16);return[(b>>16&255)/255,(b>>8&255)/255,(b&255)/255]}let l=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c);return l?l[4]!==void 0&&Number(l[4])===0?null:[Number(l[1])/255,Number(l[2])/255,Number(l[3])/255]:h},te=(f,h,c)=>{let l=f.createShader(h);return l?(f.shaderSource(l,c),f.compileShader(l),f.getShaderParameter(l,f.COMPILE_STATUS)?l:(f.deleteShader(l),null)):null},oe=()=>typeof window<"u"&&(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1);function re({colors:f=["#5227FF","#FF9FFC"],coreColor:h="#FFFFFF",backgroundColor:c="transparent",lightMode:l=!1,speed:b=.35,scale:le=4,detail:se=3,glow:ue=1.6,thickness:fe=1,swirl:ce=1,turbulence:me=.2,haze:he=.75,brightness:de=1.3,colorMode:pe="molten",rotation:ge=0,offsetX:ve=0,offsetY:xe=0,drift:we=.3,grain:T=.05,opacity:ye=1,intro:Re=!0,mouseInteraction:be=!0,mouseStrength:ke=.5,flareOnClick:Ce=!0,paused:Fe=!1,dpr:Ae=2,className:Se="",style:Te}){let _=(0,x.useRef)(null),N=[...f.slice(0,D-1),h].join("|"),Ee=(0,x.useMemo)(()=>N.split("|").map(d=>ee(d,[1,1,1])??[1,1,1]),[N]),Me=(0,x.useMemo)(()=>ee(c,null),[c]),H={palette:Ee,paper:Me,lightMode:l,speed:b,scale:Math.max(.1,le),detail:y(se,1,8),glow:Math.max(0,ue),thickness:y(fe,.2,3),swirl:ce,fold:-me,blackPoint:.2*(1-y(he,0,1)),brightness:Math.max(0,de),balance:We[pe]??.5,rotation:ge*Math.PI/180,offset:[ve,xe],drift:Math.max(0,we),grain:typeof T=="number"?Math.max(0,T):T?.05:0,opacity:y(ye,0,1),intro:Re,mouseInteraction:be,mouseStrength:y(ke,0,1),flareOnClick:Ce,paused:Fe,dpr:Math.max(.5,Ae)},k=(0,x.useRef)(H);return k.current=H,(0,x.useEffect)(()=>{let d=_.current;if(!d)return;let p=document.createElement("canvas");p.className=Ie,d.appendChild(p);let t=p.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance"});if(!t){p.remove();return}let E=te(t,t.VERTEX_SHADER,$e),M=te(t,t.FRAGMENT_SHADER,Ve),m=t.createProgram();if(!E||!M||!m){p.remove();return}if(t.attachShader(m,E),t.attachShader(m,M),t.bindAttribLocation(m,0,"aPosition"),t.linkProgram(m),t.deleteShader(E),t.deleteShader(M),!t.getProgramParameter(m,t.LINK_STATUS)){t.deleteProgram(m),p.remove();return}let Be=["uResolution","uTime","uClock","uScale","uDetail","uGlow","uThickness","uSwirl","uFold","uBlackPoint","uBrightness","uBalance","uGrain","uOpacity","uOffset","uRotation","uDrift","uColors","uColorCount","uBackground","uOpaque","uLight","uReveal","uTrail","uTrailWeight","uTrailCount","uFlares","uFlareCount","uHeat"],a={};Be.forEach(i=>{a[i]=t.getUniformLocation(m,i)});let I=t.createVertexArray();t.bindVertexArray(I);let G=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,G),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.useProgram(m);let B=new Float32Array(D*3),O=new Float32Array(v*4),q=new Float32Array(v),L=new Float32Array(S*4),e={width:1,height:1,time:ze,clock:0,last:0,raf:0,visible:!1,introAt:-1,pointer:[.5,.5],inside:!1,presence:0,drift:[0,0],trail:[],flares:[],quiet:0,seen:null},z=()=>{let i=k.current,o=Math.min(window.devicePixelRatio||1,i.dpr),n=Math.max(1,Math.round(d.clientWidth*o)),r=Math.max(1,Math.round(d.clientHeight*o));n===e.width&&r===e.height||(e.quiet=0,e.width=n,e.height=r,p.width=n,p.height=r)},W=i=>[(i[0]-.5)*(e.width/Math.max(e.height,1)),.5-i[1]],$=(i,o)=>!i.intro||o||e.introAt<0?1:y((e.clock-e.introAt)/Ge,0,1),Oe=i=>{let o=k.current,n=$(o,i),r=e.width/Math.max(e.height,1);t.viewport(0,0,e.width,e.height),t.uniform2f(a.uResolution,e.width,e.height),t.uniform1f(a.uTime,e.time),t.uniform1f(a.uClock,e.clock),t.uniform1f(a.uScale,o.scale),t.uniform1f(a.uDetail,o.detail),t.uniform1f(a.uGlow,o.glow*.1),t.uniform1f(a.uThickness,o.thickness),t.uniform1f(a.uSwirl,o.swirl),t.uniform1f(a.uFold,o.fold),t.uniform1f(a.uBlackPoint,o.blackPoint),t.uniform1f(a.uBrightness,o.brightness),t.uniform1f(a.uBalance,o.balance),t.uniform1f(a.uGrain,o.grain),t.uniform1f(a.uOpacity,o.opacity),t.uniform2f(a.uOffset,o.offset[0]*r,-o.offset[1]),t.uniform2f(a.uRotation,Math.cos(o.rotation),Math.sin(o.rotation)),t.uniform2f(a.uDrift,e.drift[0],e.drift[1]),B.fill(0),o.palette.forEach((u,g)=>B.set(u,g*3)),t.uniform3fv(a.uColors,B),t.uniform1i(a.uColorCount,o.palette.length);let s=o.paper??[0,0,0];t.uniform3f(a.uBackground,s[0],s[1],s[2]),t.uniform1f(a.uOpaque,o.paper?1:0),t.uniform1f(a.uLight,o.lightMode?1:0),t.uniform3f(a.uReveal,Math.log(1.6)+Math.log(.01/1.6)*n,n<1?1:0,n),O.fill(0),q.fill(0),e.trail.forEach((u,g)=>{let[C,F]=W(u.at);O.set([C,F,e.clock-u.time,e.clock-u.arrive],g*4),q[g]=u.weight}),t.uniform4fv(a.uTrail,O),t.uniform1fv(a.uTrailWeight,q),t.uniform1i(a.uTrailCount,e.trail.length),L.fill(0),e.flares.forEach((u,g)=>{let[C,F]=W(u.at);L.set([C,F,e.clock-u.time,1],g*4)}),t.uniform4fv(a.uFlares,L),t.uniform1i(a.uFlareCount,e.flares.length);let w=e.trail.length>0||e.flares.length>0;t.uniform4f(a.uHeat,o.mouseStrength*2,3.2,.2,w?1:0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.drawArrays(t.TRIANGLES,0,3)},qe=(i,o)=>{let n=i.mouseInteraction&&e.inside&&i.mouseStrength>0;e.presence+=((n?1:0)-e.presence)*(1-Math.exp(-o/.25)),e.trail=e.trail.filter(s=>s.live||e.clock-s.time<ie);let r=e.trail[0];if(!n)return r?.live&&(r.live=!1),e.trail.length>0;if(!r?.live)e.trail.unshift({at:[...e.pointer],time:e.clock,arrive:e.clock,weight:e.presence,live:!0});else{if(r.at[0]!==e.pointer[0]||r.at[1]!==e.pointer[1]){let s=e.trail[1],w=s?Math.hypot(s.at[0]-r.at[0],s.at[1]-r.at[1]):1/0,u=e.clock-r.arrive>Z;w>.004&&(!s||u||e.clock-s.time>=Z)&&e.trail.splice(1,0,{...r,at:[...r.at],time:e.clock,live:!1}),r.at=[...e.pointer],r.arrive=e.clock}r.time=e.clock,r.weight=e.presence}return e.trail.length>v&&(e.trail.length=v),e.trail.length>0},V=i=>{if(e.raf=requestAnimationFrame(V),!e.visible||document.hidden){e.last=i;return}let o=k.current,n=e.last?Math.min((i-e.last)/1e3,.1):0;e.last=i;let r=oe();e.clock+=n,e.introAt<0&&(e.introAt=e.clock),!o.paused&&!r&&(e.time+=n*o.speed);let s=o.mouseInteraction&&e.inside&&!r,w=s?(e.pointer[0]-.5)*o.drift*2:0,u=s?(.5-e.pointer[1])*o.drift*2:0,g=1-Math.exp(-n/.33);e.drift[0]+=(w-e.drift[0])*g,e.drift[1]+=(u-e.drift[1])*g;let C=Math.abs(w-e.drift[0])+Math.abs(u-e.drift[1])>5e-4,F=qe(o,n);e.flares=e.flares.filter(De=>e.clock-De.time<ae);let Le=o.paused||r,Pe=F||C||e.flares.length>0||$(o,r)<1;e.seen!==o||Pe||!Le?e.quiet=0:e.quiet+=1,e.seen=o,!(e.quiet>3)&&(z(),Oe(r))},X=i=>{let o=d.getBoundingClientRect();return{x:(i.clientX-o.left)/Math.max(o.width,1),y:(i.clientY-o.top)/Math.max(o.height,1),inside:i.clientX>=o.left&&i.clientX<=o.right&&i.clientY>=o.top&&i.clientY<=o.bottom}},U=i=>{let o=X(i);e.inside=o.inside,o.inside&&(e.pointer=[o.x,o.y])},Y=()=>{e.inside=!1},K=i=>{if(!k.current.flareOnClick||i.button!==0||oe()||i.target instanceof Element&&i.target.closest('a, button, input, textarea, select, label, [role="button"]'))return;let n=X(i);n.inside&&(e.flares.push({at:[n.x,n.y],time:e.clock}),e.flares.length>S&&e.flares.shift())},j=new IntersectionObserver(i=>{e.visible=i.some(o=>o.isIntersecting)});j.observe(d);let J=new ResizeObserver(()=>{e.quiet=0});return J.observe(d),z(),window.addEventListener("pointermove",U,{passive:!0}),window.addEventListener("pointerdown",K),document.documentElement.addEventListener("pointerleave",Y),e.raf=requestAnimationFrame(V),()=>{cancelAnimationFrame(e.raf),j.disconnect(),J.disconnect(),window.removeEventListener("pointermove",U),window.removeEventListener("pointerdown",K),document.documentElement.removeEventListener("pointerleave",Y),t.deleteProgram(m),t.deleteBuffer(G),t.deleteVertexArray(I),t.getExtension("WEBGL_lose_context")?.loseContext(),p.remove()}},[]),(0,ne.jsx)("div",{ref:_,className:[He,Se].filter(Boolean).join(" "),style:Te})}export{re as default};
