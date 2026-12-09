import{a as de}from"../chunks/chunk-LFIZQRGP.js";import{c as $,i as B,k as Xe}from"../chunks/chunk-UWQYACJN.js";B();B();var v=$(Xe(),1);var K=$(de(),1),Ge=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ve=`#version 300 es
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uTarget;
uniform vec2 uRot;
uniform vec2 uPillarRot;
uniform vec2 uWave;
uniform float uShift;
uniform float uPillarWidth;
uniform float uPillarHeight;
uniform int uDetail;
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
uniform float uGlowAmount;
uniform float uWidthNorm;
out vec4 outColor;

void main() {
  vec2 vUv = gl_FragCoord.xy / uTarget;
  vec2 uv = (vUv * 2.0 - 1.0) * vec2(uResolution.x / uResolution.y, 1.0);
  uv.x -= uShift;
  uv = vec2(uPillarRot.x * uv.x - uPillarRot.y * uv.y, uPillarRot.y * uv.x + uPillarRot.x * uv.y);

  vec3 ro = vec3(0.0, 0.0, -10.0);
  vec3 rd = normalize(vec3(uv, 1.0));
  vec3 origin = vec3(uRot.x * ro.x - uRot.y * ro.z, ro.y, uRot.y * ro.x + uRot.x * ro.z);
  vec3 dir = vec3(uRot.x * rd.x - uRot.y * rd.z, rd.y, uRot.y * rd.x + uRot.x * rd.z);

  float glow = 0.0;
  float lift = 0.0;
  float t = 0.1;
  for (int i = 0; i < 80; i++) {
    vec3 p = origin + dir * t;
    vec3 q = p;
    q.y = p.y * uPillarHeight + uTime;

    float freq = 1.0;
    float amp = 1.0;
    for (int j = 0; j < 6; j++) {
      if (j >= uDetail) break;
      q.xz = vec2(uWave.y * q.x - uWave.x * q.z, uWave.x * q.x + uWave.y * q.z);
      q += cos(q.zxy * freq - uTime * float(j) * 2.0) * amp;
      freq *= 2.0;
      amp *= 0.5;
    }

    float d = length(cos(q.xz)) - 0.2;
    float bound = length(p.xz) - uPillarWidth;
    float h = max(4.0 - abs(d - bound), 0.0);
    d = max(d, bound) + h * h * 0.015625;
    d = abs(d) * 0.15 + 0.01;

    float weight = 1.0 / d;
    glow += weight;
    lift += clamp((15.0 - p.y) / 30.0, 0.0, 1.0) * weight;

    t += d;
    if (t > 50.0) break;
  }

  vec3 col = tanh((uBottomColor * glow + (uTopColor - uBottomColor) * lift) * uGlowAmount / uWidthNorm);
  float peak = max(col.r, max(col.g, col.b));
  outColor = vec4(col, smoothstep(0.62, 1.0, peak));
}`,He=`#version 300 es
precision highp float;
uniform sampler2D uField;
uniform vec2 uFieldSize;
uniform vec2 uView;
uniform vec2 uAspect;
uniform vec2 uPillarRot;
uniform float uShift;
uniform float uIntensity;
uniform float uNoiseIntensity;
uniform float uLightMode;
uniform float uNeutral;
uniform float uBloom;
uniform float uFade;
uniform float uReveal;
uniform float uFlare;
uniform vec4 uPulses[3];
out vec4 outColor;

vec3 tap(vec2 uv) {
  return textureLod(uField, uv, 0.0).rgb;
}

vec3 bicubic(vec2 uv) {
  vec2 position = uv * uFieldSize;
  vec2 center = floor(position - 0.5) + 0.5;
  vec2 f = position - center;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (center - 1.0) / uFieldSize;
  vec2 t3 = (center + 2.0) / uFieldSize;
  vec2 t12 = (center + w2 / w12) / uFieldSize;
  vec3 result = vec3(0.0);
  result += tap(vec2(t0.x, t0.y)) * w0.x * w0.y;
  result += tap(vec2(t12.x, t0.y)) * w12.x * w0.y;
  result += tap(vec2(t3.x, t0.y)) * w3.x * w0.y;
  result += tap(vec2(t0.x, t12.y)) * w0.x * w12.y;
  result += tap(vec2(t12.x, t12.y)) * w12.x * w12.y;
  result += tap(vec2(t3.x, t12.y)) * w3.x * w12.y;
  result += tap(vec2(t0.x, t3.y)) * w0.x * w3.y;
  result += tap(vec2(t12.x, t3.y)) * w12.x * w3.y;
  result += tap(vec2(t3.x, t3.y)) * w3.x * w3.y;
  return max(result, 0.0);
}

float smootherstep01(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uView;
  vec3 col = bicubic(uv);

  if (uBloom > 0.0) {
    vec4 l3 = textureLod(uField, uv, 3.0);
    vec4 l4 = textureLod(uField, uv, 4.0);
    vec4 l5 = textureLod(uField, uv, 5.0);
    vec4 l6 = textureLod(uField, uv, 6.0);
    float halo = l3.a * 0.3 + l4.a * 0.3 + l5.a * 0.25 + l6.a * 0.15;
    vec3 tint = l4.rgb + l5.rgb;
    tint /= max(max(tint.r, max(tint.g, tint.b)), 0.001);
    vec3 glow = clamp(tint * halo * uBloom * 1.1, 0.0, 1.0);
    col = 1.0 - (1.0 - clamp(col, 0.0, 1.0)) * (1.0 - glow);
  }

  vec2 p = (uv * 2.0 - 1.0) * uAspect;
  p.x -= uShift;
  float axis = uPillarRot.y * p.x + uPillarRot.x * p.y;

  float boost = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.y <= 0.0) continue;
    float offset = (axis - pulse.x) / 0.24;
    boost += exp(-offset * offset) * pulse.y;
  }
  float head = (axis - uReveal + 0.35) / 0.3;
  boost += exp(-head * head) * uFlare;
  float lum = max(col.r, max(col.g, col.b));
  col += mix(col, vec3(lum), 0.45) * boost * 1.8;

  col -= fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 15.0 * uNoiseIntensity;
  vec3 result = clamp(col * uIntensity, 0.0, 1.0);

  float mask = smoothstep(uReveal, uReveal - 0.9, axis);
  float edge = uFade * 0.5;
  if (edge > 0.0) {
    mask *= smootherstep01(uv.x / edge) * smootherstep01((1.0 - uv.x) / edge);
    mask *= smootherstep01(uv.y / edge) * smootherstep01((1.0 - uv.y) / edge);
  }

  if (uLightMode > 0.5) {
    float energy = max(result.r, max(result.g, result.b));
    vec3 hue = result / max(energy, 0.001);
    float coverage = smoothstep(0.025, 0.95, energy);
    hue = pow(clamp(hue, 0.0, 1.0), vec3(1.25));
    vec3 tinted = mix(vec3(1.0), hue, coverage * 0.94 * mask);
    vec3 ink = vec3(1.0) - pow(result, vec3(1.6)) * 0.85 * mask;
    result = mix(tinted, ink, uNeutral);
  } else {
    result *= mask;
  }
  outColor = vec4(result, 1.0);
}`,ve={low:.35,medium:.5,high:.6},je=2.1,xe=1.4,pe=.25,W=(i,T,x)=>Math.min(x,Math.max(T,i)),Ye=i=>1-Math.pow(1-i,3),$e=i=>i*i*i*(i*(i*6-15)+10),ge=(i,T,x)=>{let m=i.createShader(T);return m?(i.shaderSource(m,x),i.compileShader(m),i.getShaderParameter(m,i.COMPILE_STATUS)?m:(i.deleteShader(m),null)):null},we=(i,T)=>{let x=ge(i,i.VERTEX_SHADER,Ge),m=ge(i,i.FRAGMENT_SHADER,T),c=i.createProgram();if(!x||!m||!c)return null;if(i.attachShader(c,x),i.attachShader(c,m),i.bindAttribLocation(c,0,"aPosition"),i.linkProgram(c),i.deleteShader(x),i.deleteShader(m),!i.getProgramParameter(c,i.LINK_STATUS))return i.deleteProgram(c),null;let U={},X=i.getProgramParameter(c,i.ACTIVE_UNIFORMS);for(let _=0;_<X;_++){let L=i.getActiveUniform(c,_);L&&(U[L.name.replace(/\[0\]$/,"")]=i.getUniformLocation(c,L.name))}return{program:c,uniforms:U}},Ke=({topColor:i="#5227FF",bottomColor:T="#FF9FFC",intensity:x=1,rotationSpeed:m=.3,flow:c=1,interactive:U=!0,clickPulse:X=!0,glowAmount:_=.002,bloom:L=.5,pillarWidth:Re=3,pillarHeight:Ee=.4,pillarRotation:ye=25,twist:Te=.4,detail:be=4,noiseIntensity:Me=.5,fade:Fe=0,intro:Ae=!0,mixBlendMode:Pe="screen",quality:Se="high",resolution:_e,lightMode:Le=!1,paused:Ce=!1,className:Q="",style:Ie})=>{let J=(0,v.useRef)(null),Z=(0,v.useRef)(null),O=(0,v.useRef)(null),C=(0,v.useRef)(null),[Ue,ke]=(0,v.useState)(0);return C.current={topColor:String(i),bottomColor:String(T),intensity:Math.max(0,x),rotationSpeed:m,flow:c,interactive:U,clickPulse:X,glowAmount:Math.max(0,_),bloom:Math.max(0,L),pillarWidth:Math.max(.05,Re),pillarHeight:Ee,pillarRotation:ye,twist:Te,detail:Math.round(W(be,1,6)),noiseIntensity:Math.max(0,Me),fade:W(Fe,0,1),intro:Ae,scale:W(_e??ve[Se]??ve.high,pe,2),lightMode:Le,paused:Ce},(0,v.useEffect)(()=>{let M=J.current,f=Z.current,e=f?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!M||!f||!e)return;let De=!!e.getExtension("EXT_color_buffer_float"),k=we(e,Ve),D=we(e,He);if(!k||!D)return;let ee=t=>{t.preventDefault()},te=()=>ke(t=>t+1);f.addEventListener("webglcontextlost",ee),f.addEventListener("webglcontextrestored",te);let oe=e.createBuffer(),G=e.createVertexArray();e.bindVertexArray(G),e.bindBuffer(e.ARRAY_BUFFER,oe),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let p=null,V=e.createFramebuffer(),h={width:0,height:0},Ne=(t,r)=>{if(h.width===t&&h.height===r)return;h.width=t,h.height=r,p&&e.deleteTexture(p),p=e.createTexture(),e.bindTexture(e.TEXTURE_2D,p);let n=Math.floor(Math.log2(Math.max(t,r)))+1;e.texStorage2D(e.TEXTURE_2D,n,De?e.RGBA16F:e.RGBA8,t,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,V),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,p,0)},F=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),H=new Map,N=t=>{if(H.has(t))return H.get(t);let r=[1,1,1];if(F){F.clearRect(0,0,1,1),F.fillStyle="#ffffff",F.fillStyle=t,F.fillRect(0,0,1,1);let[n,l,w]=F.getImageData(0,0,1,1).data;r=[n/255,l/255,w/255]}return H.set(t,r),r},I=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,a={width:1,height:1,ratio:1},A={x:0,y:0,inside:!1},g=[],j=new Float32Array(12),o={clock:0,intro:C.current.intro&&!I?0:1,touch:0,spin:0,lean:0,shift:0,governor:1,slow:0,quick:0},P=0,R=0,q=!0,qe=(t,r,n)=>{let l=a.width/a.height,w=(t/a.width*2-1)*l-o.shift,d=1-r/a.height*2;return Math.sin(n)*w+Math.cos(n)*d},Y=()=>{let t=C.current,r=Math.max(pe,t.scale*o.governor),n=Math.max(1,Math.round(a.width*r)),l=Math.max(1,Math.round(a.height*r));Ne(n,l);let w=$e(o.intro),d=Ye(o.intro),E=(t.pillarRotation+o.lean)*Math.PI/180,z=o.clock*.3+o.spin,y=t.pillarWidth*(.3+.7*w);e.bindVertexArray(G);let s=k.uniforms;e.bindFramebuffer(e.FRAMEBUFFER,V),e.viewport(0,0,h.width,h.height),e.useProgram(k.program),e.uniform1f(s.uTime,o.clock*t.flow),e.uniform2f(s.uResolution,a.width,a.height),e.uniform2f(s.uTarget,h.width,h.height),e.uniform2f(s.uRot,Math.cos(z),Math.sin(z)),e.uniform2f(s.uPillarRot,Math.cos(E),Math.sin(E)),e.uniform2f(s.uWave,Math.sin(t.twist),Math.cos(t.twist)),e.uniform1f(s.uShift,o.shift),e.uniform1f(s.uPillarWidth,y),e.uniform1f(s.uPillarHeight,t.pillarHeight),e.uniform1i(s.uDetail,t.detail),e.uniform3fv(s.uTopColor,N(t.topColor)),e.uniform3fv(s.uBottomColor,N(t.bottomColor)),e.uniform1f(s.uGlowAmount,t.glowAmount),e.uniform1f(s.uWidthNorm,y/3),e.drawArrays(e.TRIANGLES,0,3),e.bindTexture(e.TEXTURE_2D,p),t.bloom>0&&e.generateMipmap(e.TEXTURE_2D),j.fill(0),g.forEach((S,We)=>{j.set([S.axis+S.age*1.7,Math.exp(-S.age/(xe*.45)),0,0],We*4)});let u=D.uniforms;e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,f.width,f.height),e.useProgram(D.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,p),e.uniform1i(u.uField,0),e.uniform2f(u.uFieldSize,h.width,h.height),e.uniform2f(u.uView,f.width,f.height),e.uniform2f(u.uAspect,a.width/a.height,1),e.uniform2f(u.uPillarRot,Math.cos(E),Math.sin(E)),e.uniform1f(u.uShift,o.shift),e.uniform1f(u.uIntensity,t.intensity*(.15+.85*d)*(1+.12*o.touch)),e.uniform1f(u.uNoiseIntensity,t.noiseIntensity),e.uniform1f(u.uLightMode,t.lightMode?1:0);let me=S=>Math.max(...S)-Math.min(...S),Be=Math.max(me(N(t.topColor)),me(N(t.bottomColor)));e.uniform1f(u.uNeutral,1-W((Be-.08)/.12,0,1)),e.uniform1f(u.uBloom,t.bloom),e.uniform1f(u.uFade,t.fade);let he=a.width/a.height+1.2;e.uniform1f(u.uReveal,o.intro>=1?1e4:-he+d*(he*2+1.2)),e.uniform1f(u.uFlare,o.intro>=1?0:(1-d)*1.3*Math.min(1,o.intro*8)),e.uniform4fv(u.uPulses,j),e.drawArrays(e.TRIANGLES,0,3)},ze=t=>{t>1/40?(o.slow+=1,o.quick=0):t<1/55&&(o.quick+=1,o.slow=0),o.slow>20?(o.governor=Math.max(.5,o.governor*.85),o.slow=0):o.quick>180&&o.governor<1&&(o.governor=Math.min(1,o.governor*1.1),o.quick=0)},ie=t=>{if(P=0,!q||document.hidden)return;let r=C.current,n=R?Math.min(.05,(t-R)/1e3):1/60;R&&ze((t-R)/1e3),R=t;let l=!r.paused&&!I&&r.rotationSpeed!==0;l&&(o.clock+=n*.96*r.rotationSpeed),!r.intro||I?o.intro=1:o.intro<1&&(o.intro=Math.min(1,o.intro+n/je));let w=r.interactive&&A.inside&&!I,d=w?A.x/a.width-.5:0,E=1-Math.exp(-n*2.4);o.spin+=(d*1.4-o.spin)*E,o.lean+=(d*9-o.lean)*E,o.shift+=(d*.35*(a.width/a.height)-o.shift)*E,o.touch+=((w?1:0)-o.touch)*(1-Math.exp(-n*3));for(let y=g.length-1;y>=0;y--)g[y].age+=n,g[y].age>xe*2.2&&g.splice(y,1);Y();let z=o.intro<1||g.length>0||Math.abs(d*1.4-o.spin)>5e-4||Math.abs((w?1:0)-o.touch)>.002;l||z?P=requestAnimationFrame(ie):R=0},b=()=>{!P&&q&&!document.hidden&&(P=requestAnimationFrame(ie))},re=()=>{let t=Math.max(1,M.clientWidth),r=Math.max(1,M.clientHeight),n=Math.min(window.devicePixelRatio||1,2);a.width=t,a.height=r,a.ratio=n,f.width=Math.max(1,Math.round(t*n)),f.height=Math.max(1,Math.round(r*n)),Y(),b()},ne=t=>{let r=M.getBoundingClientRect(),n=t.clientX-r.left,l=t.clientY-r.top;return{x:n,y:l,inside:n>=0&&l>=0&&n<=r.width&&l<=r.height}},ae=t=>{let r=ne(t);A.x=r.x,A.y=r.y,A.inside=r.inside,b()},ue=t=>{let r=C.current;if(!r.clickPulse||I)return;let n=ne(t);if(!n.inside)return;let l=(r.pillarRotation+o.lean)*Math.PI/180;g.push({axis:qe(n.x,n.y,l),age:0}),g.length>3&&g.shift(),b()},le=()=>{A.inside=!1,b()},se=()=>{R=0,b()},ce=new ResizeObserver(re);ce.observe(M);let fe=new IntersectionObserver(t=>{q=t.some(r=>r.isIntersecting),q&&(R=0,b())});return fe.observe(M),window.addEventListener("pointermove",ae,{passive:!0}),window.addEventListener("pointerdown",ue,{passive:!0}),document.documentElement.addEventListener("pointerleave",le),document.addEventListener("visibilitychange",se),re(),O.current=()=>{P||Y(),b()},()=>{cancelAnimationFrame(P),O.current=null,f.removeEventListener("webglcontextlost",ee),f.removeEventListener("webglcontextrestored",te),ce.disconnect(),fe.disconnect(),window.removeEventListener("pointermove",ae),window.removeEventListener("pointerdown",ue),document.documentElement.removeEventListener("pointerleave",le),document.removeEventListener("visibilitychange",se),p&&e.deleteTexture(p),e.deleteFramebuffer(V),e.deleteProgram(k.program),e.deleteProgram(D.program),e.deleteBuffer(oe),e.deleteVertexArray(G),!f.isConnected&&!e.isContextLost()&&e.getExtension("WEBGL_lose_context")?.loseContext()}},[Ue]),(0,v.useEffect)(()=>{O.current?.()}),(0,K.jsx)("div",{ref:J,className:`light-pillar-container${Q?` ${Q}`:""}`,style:{mixBlendMode:Pe,...Ie},children:(0,K.jsx)("canvas",{ref:Z,className:"light-pillar-canvas","aria-hidden":"true"})})},Qe=Ke;export{Qe as default};
