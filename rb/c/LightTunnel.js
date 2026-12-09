import{a as se}from"../chunks/chunk-LFIZQRGP.js";import{c as z,i as B,k as Ve}from"../chunks/chunk-UWQYACJN.js";B();B();var v=z(Ve(),1);var H=z(se(),1),qe=1.8,ze=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,He=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uScale;
uniform float uRatio;
uniform float uTime;
uniform float uDrift;
uniform vec2 uSteer;
uniform float uBend;
uniform float uCount;
uniform float uSwing;
uniform float uWave;
uniform float uWidth;
uniform float uPulseWidth;
uniform float uHead;
uniform float uTail;
uniform float uChance;
uniform float uSpacing;
uniform float uPulseSpeed;
uniform float uFlow;
uniform float uHalo;
uniform float uGlow;
uniform float uBrightness;
uniform float uVariance;
uniform float uBody;
uniform float uFadeNear;
uniform float uFadeFar;
uniform vec3 uCable;
uniform vec3 uPulse;
uniform vec3 uTunnel;
uniform vec3 uSurge;
uniform float uReveal;
uniform float uGrain;
uniform float uSeed;
uniform float uLight;
uniform float uOpacity;
out vec4 outColor;

const float TAU = 6.2831853;

vec3 inkOf(vec3 color, float depthOfInk) {
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float peak = max(color.r, max(color.g, color.b));
  float chroma = (peak - min(color.r, min(color.g, color.b))) / max(peak, 0.001);
  return color * min(1.0, mix(depthOfInk, depthOfInk * 1.7, chroma) / max(luma, 0.001));
}

float hash(float n) {
  return fract(sin(n * 127.1 + uSeed * 311.7) * 43758.5453);
}

vec2 bendAt(float depth) {
  float reach = 1.0 - exp(-max(depth, 0.0) * 0.55);
  vec2 wobble = vec2(sin(uDrift * 0.37 + depth * 0.31), cos(uDrift * 0.29 + depth * 0.23)) * uBend;
  return (wobble + uSteer) * reach;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution - uCenter) / uScale;
  float depth = -log(max(length(p), 1e-5));
  vec2 q = p;
  for (int i = 0; i < 4; i++) {
    q = p - bendAt(depth);
    depth = -log(max(length(q), 1e-5));
  }
  float r = length(q);
  float px = r * uScale;
  float turn = atan(q.y, q.x) / TAU;
  float s = turn - uSwing - uWave * sin(depth * 1.2 + uDrift * 0.5);
  float cell = floor(s * uCount);
  float spacing = TAU * px / uCount;
  float near = smoothstep(0.55, 1.25, r);
  float width = uWidth * (1.0 + near * 1.2);
  float soft = uRatio * (0.55 + near * 0.9);
  float tight = uRatio * uHalo * (1.0 + near);
  float wide = tight * 4.5;

  float lines = 0.0;
  float body = 0.0;
  vec3 glow = vec3(0.0);
  float strokes = 0.0;
  for (int k = -3; k <= 3; k++) {
    float i = cell + float(k);
    float id = mod(i, uCount);
    float h1 = hash(id);
    float h2 = hash(id + 17.0);
    float h3 = hash(id + 41.0);
    float h4 = hash(id + 73.0);
    float center = (i + 0.5 + (h1 - 0.5) * 0.55) / uCount;
    center += 0.12 * sin(depth * (0.8 + h2 * 0.9) + uDrift * (0.4 + h3 * 0.5) + h4 * TAU) / uCount;
    float d = abs(s - center) * TAU * px;
    float shade = 1.0 + uVariance * (h3 - 0.5) * 0.9;
    float reach = smoothstep(spacing * 2.4, spacing * 1.4, d);

    lines += smoothstep(width + soft, width - soft, d) * shade;
    body += exp(-d / max(spacing * 0.22, 0.001)) * shade * reach;

    float x = depth * uSpacing + uTime * uPulseSpeed * (0.55 + h2 * 0.6) * uFlow + h4 * 7.0;
    float lead = (fract(x) - 0.5) / uSpacing * uFlow;
    float lit = step(hash(id * 3.7 + floor(x) * 13.1), uChance);
    float limit = 0.5 / uSpacing;
    float head = exp(-pow(max(-lead, 0.0) / uHead, 2.0)) * smoothstep(-limit, -limit * 0.8, lead);
    float tail = exp(-max(lead, 0.0) / uTail) * smoothstep(limit, limit * 0.55, lead);
    float pulse = (lead < 0.0 ? head : tail) * lit;
    float ring = uSurge.y * exp(-pow((depth - uSurge.x) / uSurge.z, 2.0));
    pulse = max(pulse, ring);
    float hot = pulse * (lead < 0.0 ? 1.0 : exp(-max(lead, 0.0) / (uTail * 0.35)));

    float core = uPulseWidth * width + 0.35 * uRatio;
    float stroke = smoothstep(core + soft, core - soft, d);
    float bloom = (exp(-d / tight) * 0.7 + exp(-d / wide) * 0.18) * uGlow * reach;
    vec3 tint = mix(uPulse, vec3(1.0), hot * 0.55 * (1.0 - uLight));
    glow += tint * pulse * (stroke * 1.5 + bloom) * shade;
    strokes += pulse * stroke * shade;
  }

  float lod = smoothstep(4.0, 1.2, spacing);
  float average = min(2.0 * uWidth / max(spacing, 0.001), 1.0);
  lines = mix(lines, average, lod);
  glow = mix(glow, uPulse * average * 0.6 * uChance, lod);
  strokes = mix(strokes, average * 0.6 * uChance, lod);
  body = mix(body, 1.0, lod) * uBody;

  float rr = r * 0.25;
  float fade = smoothstep(0.0, uFadeNear, rr) * smoothstep(uFadeFar, uFadeFar * 0.55, rr);
  fade *= smoothstep(uReveal - 0.6, uReveal, depth);

  float grain = 1.0;
  if (uGrain > 0.0) {
    grain += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime * 7.0) * 43758.5453) - 0.5) * uGrain * 4.0;
  }

  if (uLight > 0.5) {
    float hairline = clamp(lines * 0.26 + body * 0.2, 0.0, 1.0);
    float stroke = clamp(strokes * 1.6, 0.0, 1.0);
    float haze = clamp(length(glow) * 0.12, 0.0, 0.25);
    float ink = clamp(hairline + stroke + haze, 0.0, 1.0) * fade * uOpacity * grain;
    vec3 tone = mix(inkOf(uCable, 0.3), inkOf(uPulse, 0.16), clamp(stroke + haze * 2.0, 0.0, 1.0));
    tone = mix(tone, inkOf(uTunnel, 0.3), clamp(body * uBody, 0.0, 1.0) * 0.5);
    outColor = vec4(tone * ink, ink);
    return;
  }

  vec3 light = (uCable * lines * 0.12 + uTunnel * body * 0.35 + glow) * uBrightness * fade * grain;
  vec3 mapped = (1.0 - exp(-light * 1.4)) * uOpacity;
  outColor = vec4(mapped, max(mapped.r, max(mapped.g, mapped.b)));
}`,s=(n,f,c)=>Math.min(c,Math.max(f,n)),fe=(n,f,c)=>{let i=n.createShader(f);return i?(n.shaderSource(i,c),n.compileShader(i),n.getShaderParameter(i,n.COMPILE_STATUS)?i:(n.deleteShader(i),null)):null},Xe=n=>{let f=fe(n,n.VERTEX_SHADER,ze),c=fe(n,n.FRAGMENT_SHADER,He),i=n.createProgram();if(!f||!c||!i)return null;if(n.attachShader(i,f),n.attachShader(i,c),n.bindAttribLocation(i,0,"aPosition"),n.linkProgram(i),n.deleteShader(f),n.deleteShader(c),!n.getProgramParameter(i,n.LINK_STATUS))return n.deleteProgram(i),null;let E={},W=n.getProgramParameter(i,n.ACTIVE_UNIFORMS);for(let k=0;k<W;k++){let P=n.getActiveUniform(i,k);P&&(E[P.name]=n.getUniformLocation(i,P.name))}return{program:i,uniforms:E}},Ye=({cableColor:n="#ffffff",pulseColor:f="#ffffff",tunnelColor:c="#ffffff",tunnelOpacity:i=0,speed:E=.1,flowDirection:W="inward",pulseSpeed:k=2,pulseLength:P=.28,pulseBlend:ce=.6,pulseWidth:de=1,pulseDensity:me=.5,cableCount:he=56,thickness:pe=.35,rimWidth:ge=.15,waviness:ve=.3,sway:xe=.5,bend:we=.4,size:be=1,centerX:ye=0,centerY:Se=0,glow:Me=1,fadeNear:Re=.5,fadeFar:Ce=2,brightness:Ae=1,colorVariance:ke=!0,grain:Pe=!1,grainIntensity:Te=.05,opacity:Ee=1,mouseInteraction:Fe=!0,mouseStrength:Le=.1,clickSurge:Oe=!0,intro:Be=!0,variation:We=0,lightMode:De=!1,dpr:Ie,className:X="",style:_e,...Ne})=>{let Y=(0,v.useRef)(null),$=(0,v.useRef)(null),D=(0,v.useRef)(null),K={cableColor:n,pulseColor:f,tunnelColor:c,tunnelOpacity:s(i,0,1),speed:Math.max(0,E),flow:W==="outward"?1:-1,pulseSpeed:Math.max(0,k),pulseLength:s(P,.02,1),pulseBlend:s(ce,0,1),pulseWidth:s(de,.1,3),pulseDensity:s(me,0,1),cableCount:s(Math.round(he),4,200),thickness:s(pe,.05,2),rimWidth:s(ge,0,1),waviness:Math.max(0,ve),sway:Math.max(0,xe),bend:Math.max(0,we),size:Math.max(.05,be),centerX:ye,centerY:Se,glow:Math.max(0,Me),fadeNear:Math.max(.001,Re),fadeFar:Math.max(.01,Ce),brightness:Math.max(0,Ae),colorVariance:ke,grain:Pe,grainIntensity:Math.max(0,Te),opacity:s(Ee,0,1),mouseInteraction:Fe,mouseStrength:Math.max(0,Le),clickSurge:Oe,intro:Be,variation:We,lightMode:De,dpr:Ie},m=(0,v.useRef)(K);return m.current=K,(0,v.useEffect)(()=>{let x=Y.current,w=$.current,e=w?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!x||!w||!e)return;let F=Xe(e);if(!F)return;let o=F.uniforms,J=e.createBuffer(),I=e.createVertexArray();e.bindVertexArray(I),e.bindBuffer(e.ARRAY_BUFFER,J),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let S=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),_=new Map,N=(t,a)=>{if(!t)return a;let r=String(t);if(_.has(r))return _.get(r);let u=a;if(S){S.clearRect(0,0,1,1),S.fillStyle="#000000",S.fillStyle=r,S.fillRect(0,0,1,1);let[l,y,g]=S.getImageData(0,0,1,1).data;u=[l/255,y/255,g/255]}return _.set(r,u),u},M=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,d={x:0,y:0,inside:!1},h={x:0,y:0},b={age:10},Q=0,U=0,p=m.current.intro&&!M?0:1,R=0,C=0,L=!0,V=()=>{let t=m.current,a=w.width,r=w.height,u=a/Math.max(1,x.clientWidth),l=Math.min(a,r),y=t.flow,g=3.4,T=b.age*2.6,q=y>0?g-T:-.6+T,ue=b.age<2.4?Math.min(1,b.age/.12)*Math.exp(-b.age*1.1):0,Ue=p*p*(3-2*p);e.viewport(0,0,a,r),e.useProgram(F.program),e.bindVertexArray(I),e.uniform2f(o.uResolution,a,r),e.uniform2f(o.uCenter,t.centerX*l,t.centerY*l),e.uniform1f(o.uScale,l*.5*t.size),e.uniform1f(o.uRatio,u),e.uniform1f(o.uTime,Q),e.uniform1f(o.uDrift,U),e.uniform2f(o.uSteer,h.x,h.y),e.uniform1f(o.uBend,t.bend*.45),e.uniform1f(o.uCount,t.cableCount),e.uniform1f(o.uSwing,Math.sin(U*.9)*t.sway*.5/(Math.PI*2)),e.uniform1f(o.uWave,t.waviness*.15),e.uniform1f(o.uWidth,(.25+t.thickness*1.5)*u),e.uniform1f(o.uPulseWidth,.6+t.pulseWidth*.9);let le=t.pulseLength*1.2;e.uniform1f(o.uHead,le*(.08+t.pulseBlend*.22)),e.uniform1f(o.uTail,le*(.5+t.pulseBlend*.7)),e.uniform1f(o.uChance,t.pulseDensity),e.uniform1f(o.uSpacing,.4),e.uniform1f(o.uPulseSpeed,t.pulseSpeed*4),e.uniform1f(o.uFlow,y),e.uniform1f(o.uHalo,1.2+t.rimWidth*8),e.uniform1f(o.uGlow,t.glow),e.uniform1f(o.uBrightness,t.brightness),e.uniform1f(o.uVariance,t.colorVariance?1:0),e.uniform1f(o.uBody,t.tunnelOpacity),e.uniform1f(o.uFadeNear,t.fadeNear),e.uniform1f(o.uFadeFar,t.fadeFar),e.uniform3fv(o.uCable,N(t.cableColor,[1,1,1])),e.uniform3fv(o.uPulse,N(t.pulseColor,[1,1,1])),e.uniform3fv(o.uTunnel,N(t.tunnelColor,[1,1,1])),e.uniform3f(o.uSurge,q,ue,.22),e.uniform1f(o.uReveal,1.7-Ue*3.6),e.uniform1f(o.uGrain,t.grain?t.grainIntensity:0),e.uniform1f(o.uSeed,t.variation),e.uniform1f(o.uLight,t.lightMode?1:0),e.uniform1f(o.uOpacity,t.opacity),e.drawArrays(e.TRIANGLES,0,3)},Z=t=>{if(R=0,!L||document.hidden)return;let a=m.current,r=C?s((t-C)/1e3,5e-4,.05):1/60;C=t;let u=M?0:1;Q+=r*a.speed*u,U+=r*(a.speed+.2)*u,b.age+=r,a.intro&&!M&&p<1?p=Math.min(1,p+r/qe):(!a.intro||M)&&(p=1);let l=a.mouseInteraction&&d.inside&&!M,y=a.mouseStrength*2.5,g=l?[d.x*y,d.y*y]:[0,0],T=1-Math.exp(-r/.6);h.x+=(g[0]-h.x)*T,h.y+=(g[1]-h.y)*T,V();let q=Math.abs(g[0]-h.x)<5e-4&&Math.abs(g[1]-h.y)<5e-4;u>0||!q||p<1||b.age<2.4?R=requestAnimationFrame(Z):C=0},A=()=>{!R&&L&&!document.hidden&&(R=requestAnimationFrame(Z))},G=()=>{let t=m.current,a=Math.max(1,x.clientWidth),r=Math.max(1,x.clientHeight),u=Math.min(t.dpr||window.devicePixelRatio||1,2);w.width=Math.max(1,Math.round(a*u)),w.height=Math.max(1,Math.round(r*u)),V(),A()},j=t=>{let a=x.getBoundingClientRect(),r=t.clientX-a.left,u=t.clientY-a.top;d.inside=r>=0&&u>=0&&r<=a.width&&u<=a.height;let l=Math.min(a.width,a.height)*.5;d.x=(r-a.width/2)/Math.max(1,l),d.y=(a.height/2-u)/Math.max(1,l)},ee=t=>{j(t),A()},te=t=>{j(t),!(!d.inside||!m.current.clickSurge||M)&&(b.age=0,A())},O=t=>{t.pointerType!=="mouse"&&(d.inside=!1)},oe=()=>{d.inside=!1},ne=()=>{C=0,A()},ae=new ResizeObserver(G);ae.observe(x);let ie=new IntersectionObserver(t=>{L=t.some(a=>a.isIntersecting),L&&(C=0,A())});ie.observe(x),window.addEventListener("pointermove",ee,{passive:!0}),window.addEventListener("pointerdown",te,{passive:!0}),window.addEventListener("pointerup",O,{passive:!0}),window.addEventListener("pointercancel",O,{passive:!0}),document.documentElement.addEventListener("pointerleave",oe),document.addEventListener("visibilitychange",ne),G();let re=m.current.dpr;return D.current=()=>{let t=m.current;if(t.dpr!==re){re=t.dpr,G();return}R||V(),A()},()=>{cancelAnimationFrame(R),D.current=null,ae.disconnect(),ie.disconnect(),window.removeEventListener("pointermove",ee),window.removeEventListener("pointerdown",te),window.removeEventListener("pointerup",O),window.removeEventListener("pointercancel",O),document.documentElement.removeEventListener("pointerleave",oe),document.removeEventListener("visibilitychange",ne),e.deleteProgram(F.program),e.deleteBuffer(J),e.deleteVertexArray(I),w.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,v.useEffect)(()=>{D.current?.()}),(0,H.jsx)("div",{ref:Y,className:`light-tunnel-container${X?` ${X}`:""}`,style:_e,...Ne,children:(0,H.jsx)("canvas",{ref:$,className:"light-tunnel-canvas","aria-hidden":"true"})})},$e=Ye;export{$e as default};
