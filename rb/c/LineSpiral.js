import{a as Ge}from"../chunks/chunk-LFIZQRGP.js";import{c as xe,i as ae,k as St}from"../chunks/chunk-UWQYACJN.js";ae();ae();var b=xe(St(),1);var we=xe(Ge(),1),ve=8,ue=3,qe=4,Ne=2400,yt=4,$=2.4,He=2.2,Ve=["#f2f5ff","#7fb2ff","#2f6bff"],bt=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Et=`#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uLook;
uniform float uFocal;
uniform float uTravel;
uniform float uSpin;
uniform float uTwist;
uniform float uLines;
uniform float uLayers;
uniform float uWidth;
uniform float uWarp;
uniform float uWave;
uniform float uReach;
uniform float uBlur;
uniform float uSpread;
uniform float uHue;
uniform float uStreaks;
uniform float uStreakPhase;
uniform float uSeed;
uniform vec3 uColors[${ve}];
uniform float uColorCount;
uniform vec4 uPulses[${ue}];
uniform vec4 uCursor;
uniform vec2 uDrag;
uniform float uIntro;
uniform float uIntroHead;
out vec4 outColor;

const float TAU = 6.28318530718;

vec3 tint(float t) {
  float x = fract(t) * uColorCount;
  float i = floor(x);
  float f = x - i;
  f = f * f * (3.0 - 2.0 * f);
  int a = int(i);
  int b = int(mod(i + 1.0, uColorCount));
  return mix(uColors[a], uColors[b], f);
}

float hash(float n) {
  return fract(sin(n * 12.9898 + uSeed * 78.233) * 43758.5453);
}

vec3 strand(float k, float d, float layer, float depth, float halfWidth, float edge, float lz) {
  float id = mod(k, uLines) + layer * 13.0;
  float h1 = hash(id);
  float h2 = hash(id + 41.0);
  halfWidth *= 0.7 + 0.6 * hash(id + 7.0);
  float w = max(halfWidth, edge * 0.5);
  float t = clamp((w + edge - d) / (2.0 * edge), 0.0, 1.0);
  float body = t * t * (3.0 - 2.0 * t) * min(1.0, halfWidth / w);
  if (body <= 0.0) return vec3(0.0);
  body *= 1.0 - 0.35 * smoothstep(0.0, w + edge, d);
  float world = depth + uTravel;
  float band = pow(0.5 + 0.5 * sin(world * 1.1 + h1 * TAU + uStreakPhase), 6.0);
  float streak = mix(1.0, 0.3 + 2.6 * band, uStreaks);
  float strength = 0.35 + 0.65 * h2;
  float front = uIntro - h1 * 0.4;
  float reveal = smoothstep(front - 0.3, front, lz);
  float head = exp(-pow((lz - front) / 0.12, 2.0)) * uIntroHead;
  vec3 tone = tint(world * 0.06 * uSpread + uHue + h1 * 0.12);
  return tone * body * (strength * streak * reveal + head * 2.5);
}

float pulses(float lz) {
  float lift = 0.0;
  for (int k = 0; k < ${ue}; k++) {
    vec4 pulse = uPulses[k];
    if (pulse.w <= 0.0) continue;
    float band = lz - pulse.x;
    lift += pulse.y * exp(-band * band / 0.05);
  }
  return lift;
}

void main() {
  float px = 1.0 / uRes.y;
  vec2 screen = (gl_FragCoord.xy - 0.5 * uRes) * px;
  vec2 toCursor = screen - uCursor.xy;
  float spot = dot(toCursor, toCursor);
  float near = exp(-spot / 0.04);
  vec2 uv = screen - toCursor * uCursor.w * near - uDrag * exp(-spot / 0.08) - uLook;
  float r = max(length(uv), 1e-3);
  float angle = atan(uv.y, uv.x);
  float lr = log(r);
  float wave = uWarp * (0.55 * sin(lr * 1.9 + uWave) + 0.3 * sin(lr * 3.7 - uWave * 1.37 + 2.1));
  float slope = uWarp * (1.045 * cos(lr * 1.9 + uWave) + 1.11 * cos(lr * 3.7 - uWave * 1.37 + 2.1));
  float cursor = 1.0 + uCursor.z * near;
  vec3 light = vec3(0.0);
  for (int i = 0; i < ${qe}; i++) {
    float layer = float(i);
    if (layer >= uLayers) break;
    float share = layer / max(uLayers - 1.0, 1.0);
    float radius = pow(1.8, layer);
    float depth = radius * uFocal / r;
    float far = 1.0 - smoothstep(uReach * 0.12, uReach, depth);
    if (far <= 0.0) continue;
    float lz = log(depth);
    float twist = uTwist * mix(1.0, 1.3, share);
    float bend = slope - twist;
    float gap = r * TAU / (uLines * sqrt(1.0 + bend * bend)) / px;
    float dense = smoothstep(2.5, 7.0, gap);
    float spin = uSpin * mix(1.0, 0.5, share) + hash(layer + 91.0) * TAU;
    float phase = (angle - twist * lz - spin - wave) * uLines / TAU;
    float nearest = floor(phase + 0.5);
    float offset = phase - nearest;
    float halfWidth = uWidth * r / radius / px;
    float soft = uBlur * 0.016 * max(log(1.6 / depth), 0.0) / px;
    float edge = sqrt(soft * soft + 0.36);
    float lift = pulses(lz);
    float weight = far * dense * mix(1.0, 0.55, share) * cursor;
    vec3 lit = strand(nearest, abs(offset) * gap, layer, depth, halfWidth, edge, lz);
    lit += strand(nearest + sign(offset), (1.0 - abs(offset)) * gap, layer, depth, halfWidth, edge, lz);
    light += (lit * (1.0 + lift) + vec3(dot(lit, vec3(0.3333))) * lift * 0.8) * weight;
  }
  outColor = vec4(light, 1.0);
}`,Tt=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uExposure;
out vec4 outColor;
vec3 pick(vec2 at) {
  vec3 c = texture(uSource, at).rgb * uExposure;
  float peak = max(max(c.r, c.g), c.b);
  return c * smoothstep(0.3, 1.4, peak);
}
void main() {
  vec2 uv = gl_FragCoord.xy * 2.0 * uTexel;
  vec3 c = pick(uv + vec2(-0.5, -0.5) * uTexel);
  c += pick(uv + vec2(0.5, -0.5) * uTexel);
  c += pick(uv + vec2(-0.5, 0.5) * uTexel);
  c += pick(uv + vec2(0.5, 0.5) * uTexel);
  outColor = vec4(c * 0.25, 1.0);
}`,Rt=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy * 2.0 * uTexel;
  vec3 c = texture(uSource, uv + vec2(-0.5, -0.5) * uTexel).rgb;
  c += texture(uSource, uv + vec2(0.5, -0.5) * uTexel).rgb;
  c += texture(uSource, uv + vec2(-0.5, 0.5) * uTexel).rgb;
  c += texture(uSource, uv + vec2(0.5, 0.5) * uTexel).rgb;
  outColor = vec4(c * 0.25, 1.0);
}`,Mt=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uStep;
uniform vec2 uSize;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec3 c = texture(uSource, uv).rgb * 0.2270270;
  c += texture(uSource, uv + uStep * 1.3846154).rgb * 0.3162162;
  c += texture(uSource, uv - uStep * 1.3846154).rgb * 0.3162162;
  c += texture(uSource, uv + uStep * 3.2307692).rgb * 0.0702703;
  c += texture(uSource, uv - uStep * 3.2307692).rgb * 0.0702703;
  outColor = vec4(c, 1.0);
}`,Ct=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform sampler2D uBase;
uniform vec2 uSize;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  outColor = vec4(texture(uBase, uv).rgb + texture(uSource, uv).rgb, 1.0);
}`,kt=`#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2 uRes;
uniform float uExposure;
uniform float uGlow;
uniform float uGrain;
uniform float uFade;
uniform float uFrame;
uniform float uLightMode;
uniform float uOpacity;
out vec4 outColor;

float h31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float feather(float x, float w) {
  if (w <= 0.0) return 1.0;
  float t = clamp(min(x, 1.0 - x) / w, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 c = texture(uScene, uv).rgb * uExposure + texture(uBloom, uv).rgb * uGlow;
  vec3 col = 1.0 - exp(-c);
  col *= feather(uv.x, uFade * 0.34) * feather(uv.y, uFade * 0.44);
  float top = max(max(col.r, col.g), col.b);
  float noise = h31(vec3(floor(gl_FragCoord.xy), uFrame)) - 0.5;
  if (uLightMode > 0.5) {
    vec3 hue = col / max(top, 1e-3);
    float lum = dot(hue, vec3(0.2126, 0.7152, 0.0722));
    vec3 ink = clamp(hue * (0.42 / max(lum, 0.22)), 0.0, 1.0);
    ink = mix(ink, vec3(0.11, 0.12, 0.16), clamp(1.0 - (top - min(min(col.r, col.g), col.b)) * 3.0, 0.0, 1.0) * 0.85);
    float alpha = clamp(top * 1.4 - 0.05, 0.0, 1.0) * 0.95;
    alpha = clamp(alpha + noise * uGrain * alpha, 0.0, 1.0);
    outColor = vec4(ink * alpha, alpha) * uOpacity;
    return;
  }
  col = clamp(col + noise * uGrain * (0.25 + col), 0.0, 1.0);
  outColor = vec4(col, max(max(col.r, col.g), col.b)) * uOpacity;
}`,Se={scene:{source:Et,uniforms:["uRes","uLook","uFocal","uTravel","uSpin","uTwist","uLines","uLayers","uWidth","uWarp","uWave","uReach","uBlur","uSpread","uHue","uStreaks","uStreakPhase","uSeed","uColors","uColorCount","uPulses","uCursor","uDrag","uIntro","uIntroHead"]},down:{source:Tt,uniforms:["uSource","uTexel","uExposure"]},shrink:{source:Rt,uniforms:["uSource","uTexel"]},blur:{source:Mt,uniforms:["uSource","uStep","uSize"]},up:{source:Ct,uniforms:["uSource","uBase","uSize"]},composite:{source:kt,uniforms:["uScene","uBloom","uRes","uExposure","uGlow","uGrain","uFade","uFrame","uLightMode","uOpacity"]}},q=Object.keys(Se),v=(s,y,g)=>Math.min(g,Math.max(y,s)),p=(s,y)=>{let g=Number(s);return Number.isFinite(g)?g:y},$e=(s,y,g)=>{let d=s.createShader(y);return d?(s.shaderSource(d,g),s.compileShader(d),d):null},Lt=(s,y)=>{let g=$e(s,s.VERTEX_SHADER,bt),d=$e(s,s.FRAGMENT_SHADER,y),E=g&&d?s.createProgram():null;return!g||!d||!E?(g&&s.deleteShader(g),d&&s.deleteShader(d),null):(s.attachShader(E,g),s.attachShader(E,d),s.linkProgram(E),{program:E,vertex:g,fragment:d})},Ft=(s,y,g)=>{let{program:d,vertex:E,fragment:K}=y,j=s.getProgramParameter(d,s.LINK_STATUS);if(!j&&!s.isContextLost()){let k=[E,K].filter(X=>!s.getShaderParameter(X,s.COMPILE_STATUS));k.length?k.forEach(X=>console.error(s.getShaderInfoLog(X))):console.error(s.getProgramInfoLog(d))}if(s.deleteShader(E),s.deleteShader(K),!j)return s.deleteProgram(d),null;let Y={};for(let k of g)Y[k]=s.getUniformLocation(d,k);return{program:d,uniforms:Y}},_t=({colors:s=Ve,colorSpread:y=1,colorSpeed:g=.15,lines:d=5,layers:E=3,twist:K=1,direction:j="clockwise",speed:Y=1,spin:k=.2,thickness:X=1,warp:Ke=.5,streaks:je=.6,depth:Ye=1,blur:Je=.35,glow:Qe=.6,brightness:Ze=1,grain:et=0,fade:tt=0,variation:ot=0,opacity:rt=1,intro:nt=!0,mouseInteraction:at=!0,mouseStrength:ut=1,clickBurst:st=!0,lightMode:it=!1,paused:lt=!1,dpr:ct,className:ye="",...ft})=>{let be=(0,b.useRef)(null),Ee=(0,b.useRef)(null),se=(0,b.useRef)(null),J=(0,b.useRef)(0),[mt,ht]=(0,b.useState)(0),Te={colors:(Array.isArray(s)&&s.length?s:Ve).slice(0,ve).map(String),colorSpread:v(p(y,1),0,6),colorSpeed:p(g,.15),lines:Math.round(v(p(d,5),1,24)),layers:Math.round(v(p(E,3),1,qe)),twist:v(p(K,1),-3,3),turn:j==="counterclockwise"?1:-1,speed:p(Y,1),spin:p(k,.2),thickness:v(p(X,1),.1,6),warp:v(p(Ke,.5),0,2),streaks:v(p(je,.6),0,1),depth:v(p(Ye,1),.2,3),blur:v(p(Je,.35),0,2),glow:v(p(Qe,.6),0,3),brightness:Math.max(0,p(Ze,1)),grain:v(p(et,0),0,1),fade:v(p(tt,0),0,1),variation:p(ot,0),opacity:v(p(rt,1),0,1),intro:nt,mouseInteraction:at,mouseStrength:v(p(ut,1),0,3),clickBurst:st,lightMode:it,paused:lt,dpr:ct},L=(0,b.useRef)(Te);return L.current=Te,(0,b.useEffect)(()=>{se.current?.()}),(0,b.useEffect)(()=>{let U=be.current,x=Ee.current;if(!U||!x)return;cancelAnimationFrame(J.current),J.current=0;let e=x.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"});if(!e)return;let Q=e.getExtension("KHR_parallel_shader_compile"),Re=!!e.getExtension("EXT_color_buffer_float"),F={},ie={},O=!1;for(let o of q){let r=Lt(e,Se[o].source);r?F[o]=r:O=!0}let Me=()=>{for(let o of q){let r=F[o];if(!r)continue;delete F[o];let n=Ft(e,r,Se[o].uniforms);n?ie[o]=n:O=!0}return!O};Q||Me();let Ce=e.createVertexArray(),le=document.createElement("canvas");le.width=1,le.height=1;let B=le.getContext("2d",{willReadFrequently:!0}),Z=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,ce=new Float32Array(ve*3),G=new Float32Array(ue*4),t={travel:2,spin:0,hue:0,wave:0,streak:0,clock:0,frame:0,intro:L.current.intro&&!Z&&!L.current.paused?0:$+2,width:1,height:1,paletteKey:"",colorCount:1,targets:null,pointer:{x:0,y:0,inside:!1,placed:!1},look:{x:0,y:0,vx:0,vy:0},cursor:{x:0,y:0,glow:0,energy:0},trail:{x:0,y:0},drag:{x:0,y:0},surge:0,pulses:[]},T=0,W=0,ee=!0,fe=!0,te=!1,dt=o=>{if(!B||!o)return[1,1,1];let r=/^[0-9a-f]{3,8}$/i.test(o)?`#${o}`:o;B.clearRect(0,0,1,1),B.fillStyle="#000000",B.fillStyle=r,B.fillRect(0,0,1,1);let[n,u,f]=B.getImageData(0,0,1,1).data;return[n/255,u/255,f/255]},pt=o=>{let r=o.colors.join("|");r!==t.paletteKey&&(t.paletteKey=r,ce.fill(0),o.colors.forEach((n,u)=>ce.set(dt(n),u*3)),t.colorCount=o.colors.length)},me=(o,r)=>{let n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,Re?e.RGBA16F:e.RGBA8,o,r,0,e.RGBA,Re?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let u=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,u),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,null),{texture:n,framebuffer:u,width:o,height:r}},he=o=>{e.deleteTexture(o.texture),e.deleteFramebuffer(o.framebuffer)},ke=()=>{t.targets&&(he(t.targets.scene),t.targets.levels.forEach(o=>{he(o.a),he(o.b)}),t.targets=null)},gt=()=>{let o=x.width,r=x.height,n=`${o}x${r}`;if(t.targets&&t.targets.key===n)return;ke();let u=[],f=o,i=r;for(let a=0;a<yt;a++)f=Math.max(1,Math.round(f/2)),i=Math.max(1,Math.round(i/2)),u.push({a:me(f,i),b:me(f,i)});t.targets={key:n,scene:me(o,r),levels:u}},z=(o,r,n,u)=>{e.bindFramebuffer(e.FRAMEBUFFER,r?r.framebuffer:null),e.viewport(0,0,n,u),e.useProgram(o.program),e.drawArrays(e.TRIANGLES,0,3)},_=(o,r)=>{e.activeTexture(e.TEXTURE0+o),e.bindTexture(e.TEXTURE_2D,r)},de=()=>{let{scene:o,down:r,shrink:n,blur:u,up:f,composite:i}=ie;if(!o||!r||!n||!u||!f||!i||O||te)return;let a=L.current;if(pt(a),gt(),!t.targets)return;let m=t.targets,P=x.width,D=x.height;e.disable(e.BLEND),e.bindVertexArray(Ce);let I=12*a.depth,M=Math.abs(Math.round(a.variation)),l=o.uniforms;e.useProgram(o.program),e.uniform2f(l.uRes,P,D),e.uniform2f(l.uLook,t.look.x,t.look.y),e.uniform1f(l.uFocal,.9),e.uniform1f(l.uTravel,t.travel+M%37*1.7),e.uniform1f(l.uSpin,(t.spin+M%17*.37)*a.turn),e.uniform1f(l.uTwist,a.twist*2.6*a.turn),e.uniform1f(l.uLines,a.lines),e.uniform1f(l.uLayers,a.layers),e.uniform1f(l.uWidth,.0075*a.thickness),e.uniform1f(l.uWarp,a.warp*.4),e.uniform1f(l.uWave,t.wave+M%23*.61),e.uniform1f(l.uReach,I),e.uniform1f(l.uBlur,a.blur*(a.lightMode?.3:1)),e.uniform1f(l.uSpread,a.colorSpread),e.uniform1f(l.uHue,t.hue+M%11*.09),e.uniform1f(l.uStreaks,a.streaks),e.uniform1f(l.uStreakPhase,t.streak+M%13*.83),e.uniform1f(l.uSeed,M%29*.173),e.uniform3fv(l.uColors,ce),e.uniform1f(l.uColorCount,t.colorCount),G.fill(0),t.pulses.forEach((c,h)=>{let w=t.clock-c.start,V=1-w/He;G[h*4]=Math.log(I)-w*1.9,G[h*4+1]=6*V*V,G[h*4+3]=1}),e.uniform4fv(l.uPulses,G);let oe=t.cursor.glow*Math.min(.3,.12*a.mouseStrength),re=t.cursor.glow*a.mouseStrength*(.25+.45*t.cursor.energy);e.uniform4f(l.uCursor,t.cursor.x,t.cursor.y,re,oe),e.uniform2f(l.uDrag,t.drag.x,t.drag.y);let N=v(t.intro/$,0,1),H=1-Math.pow(1-N,3),ne=N>=1;e.uniform1f(l.uIntro,ne?-20:Math.log(I)+.4-H*(Math.log(I)+1.6)),e.uniform1f(l.uIntroHead,ne?0:1-H),z(o,m.scene,P,D);let C=2.6*a.brightness,R=m.scene;m.levels.forEach((c,h)=>{let w=h===0?r:n;e.useProgram(w.program),_(0,R.texture),e.uniform1i(w.uniforms.uSource,0),e.uniform2f(w.uniforms.uTexel,1/R.width,1/R.height),h===0&&e.uniform1f(w.uniforms.uExposure,C),z(w,c.a,c.a.width,c.a.height),e.useProgram(u.program),e.uniform1i(u.uniforms.uSource,0),e.uniform2f(u.uniforms.uSize,c.a.width,c.a.height),_(0,c.a.texture),e.uniform2f(u.uniforms.uStep,1/c.a.width,0),z(u,c.b,c.a.width,c.a.height),_(0,c.b.texture),e.uniform2f(u.uniforms.uStep,0,1/c.a.height),z(u,c.a,c.a.width,c.a.height),R=c.a});for(let c=m.levels.length-2;c>=0;c--){let h=m.levels[c];e.useProgram(f.program),_(0,m.levels[c+1].a.texture),_(1,h.a.texture),e.uniform1i(f.uniforms.uSource,0),e.uniform1i(f.uniforms.uBase,1),e.uniform2f(f.uniforms.uSize,h.b.width,h.b.height),z(f,h.b,h.b.width,h.b.height);let w=h.a;h.a=h.b,h.b=w}let S=i.uniforms;e.useProgram(i.program),_(0,m.scene.texture),_(1,m.levels[0].a.texture),e.uniform1i(S.uScene,0),e.uniform1i(S.uBloom,1),e.uniform2f(S.uRes,P,D),e.uniform1f(S.uExposure,C),e.uniform1f(S.uGlow,a.glow*(a.lightMode?.06:.6)),e.uniform1f(S.uGrain,a.grain),e.uniform1f(S.uFade,a.fade),e.uniform1f(S.uFrame,t.frame%977),e.uniform1f(S.uLightMode,a.lightMode?1:0),e.uniform1f(S.uOpacity,a.opacity),z(i,null,P,D),e.bindVertexArray(null)},Le=()=>{let o=L.current,r=Math.max(1,U.clientWidth),n=Math.max(1,U.clientHeight),u=Math.min(o.dpr||window.devicePixelRatio||1,2),f=Math.max(r,n)*u,i=f>Ne?u*Ne/f:u,a=Math.max(1,Math.round(r*i)),m=Math.max(1,Math.round(n*i));(x.width!==a||x.height!==m)&&(x.width=a,x.height=m),t.width=r,t.height=n,de()},pe=()=>q.filter(o=>F[o]),Fe=()=>q.some(o=>{let r=F[o];return!!(r&&Q&&!e.getProgramParameter(r.program,Q.COMPLETION_STATUS_KHR))}),xt=()=>O?!1:pe().length?!Q||Fe()?!1:Me():!0,ge=o=>{if(T=0,!fe||!ee||document.hidden||te)return;if(!xt()){!O&&pe().length&&(T=requestAnimationFrame(ge));return}let r=L.current,n=W?Math.min(.05,(o-W)/1e3):0;W=o;let u=!r.paused&&!Z,{pointer:f,look:i,cursor:a,trail:m,drag:P}=t;if(u){t.clock+=n,t.frame+=1,t.intro+=n,t.surge*=Math.exp(-n/.5);let C=v(t.intro/$,0,1),R=r.speed*(.4+.6*C*C)*(1+t.surge*3);t.travel+=n*R*1.6,t.spin+=n*r.spin*(1+t.surge*2),t.hue+=n*r.colorSpeed*.1,t.wave+=n*(.45+Math.abs(r.speed)*.2),t.streak+=n*(.8+t.surge*2),t.pulses=t.pulses.filter(S=>t.clock-S.start<He)}else t.intro<$&&(t.intro=$+2);let D=r.mouseInteraction&&f.inside&&!Z,I=t.width/t.height,M=(f.x/t.width-.5)*I,l=.5-f.y/t.height,oe=u?.025:0,re=Math.sin(t.clock*.21)*oe*I,N=Math.sin(t.clock*.17+1.3)*oe,H=D?1:0;if(n>0){if(i.vx+=(24*(re-i.x)-9*i.vx)*n,i.vy+=(24*(N-i.y)-9*i.vy)*n,i.x+=i.vx*n,i.y+=i.vy*n,D){let V=1-Math.exp(-n/.06),ze=(M-a.x)*V,Xe=(l-a.y)*V;a.x+=ze,a.y+=Xe;let vt=Math.hypot(ze,Xe)/n;a.energy+=(Math.min(1,vt*.8)-a.energy)*(1-Math.exp(-n/.25))}else a.energy*=Math.exp(-n/.4);let C=1-Math.exp(-n/.22);m.x+=(a.x-m.x)*C,m.y+=(a.y-m.y)*C;let R=.032*Math.min(r.mouseStrength,2)*a.glow,S=(a.x-m.x)*.7,c=(a.y-m.y)*.7,h=Math.hypot(S,c),w=h>R?R/h:1;P.x=S*w,P.y=c*w,a.glow+=(H-a.glow)*(1-Math.exp(-n/.3))}de();let ne=Math.hypot(i.vx,i.vy)>5e-4||Math.hypot(re-i.x,N-i.y)>5e-4||Math.hypot(a.x-m.x,a.y-m.y)>5e-4||a.energy>.002||Math.abs(H-a.glow)>.002;u||ne?T=requestAnimationFrame(ge):W=0},A=()=>{!T&&fe&&ee&&!document.hidden&&!te&&(T=requestAnimationFrame(ge))},_e=o=>{let r=U.getBoundingClientRect(),n=o.clientX-r.left,u=o.clientY-r.top;return{x:n,y:u,inside:n>=0&&u>=0&&n<=r.width&&u<=r.height}},Ae=o=>{let r=_e(o),{pointer:n}=t;r.inside&&!n.placed&&(t.cursor.x=(r.x/Math.max(t.width,1)-.5)*(t.width/Math.max(t.height,1)),t.cursor.y=.5-r.y/Math.max(t.height,1),t.cursor.glow<.05&&(t.trail.x=t.cursor.x,t.trail.y=t.cursor.y)),n.x=r.x,n.y=r.y,n.inside=r.inside,n.placed=r.inside,A()},Pe=o=>{let r=L.current;if(!(!r.mouseInteraction||!r.clickBurst||o.button!==0||Z||r.paused||o.target instanceof Element&&o.target.closest('a, button, input, textarea, select, label, [role="button"]')||!_e(o).inside)){for(t.surge=Math.min(1.5,t.surge+1),t.pulses.push({start:t.clock});t.pulses.length>ue;)t.pulses.shift();A()}},De=()=>{t.pointer.inside=!1,t.pointer.placed=!1,A()},Ie=()=>{W=0,A()},Ue=o=>{o.preventDefault(),te=!0,cancelAnimationFrame(T),T=0},Oe=()=>ht(o=>o+1),Be=new ResizeObserver(Le);Be.observe(U);let We=new IntersectionObserver(o=>{ee=o.some(r=>r.isIntersecting),ee&&(W=0,A())});return We.observe(U),window.addEventListener("pointermove",Ae,{passive:!0}),window.addEventListener("pointerdown",Pe),document.documentElement.addEventListener("pointerleave",De),document.addEventListener("visibilitychange",Ie),x.addEventListener("webglcontextlost",Ue),x.addEventListener("webglcontextrestored",Oe),Le(),A(),se.current=()=>{T||de(),A()},()=>{if(fe=!1,cancelAnimationFrame(T),se.current=null,Be.disconnect(),We.disconnect(),window.removeEventListener("pointermove",Ae),window.removeEventListener("pointerdown",Pe),document.documentElement.removeEventListener("pointerleave",De),document.removeEventListener("visibilitychange",Ie),x.removeEventListener("webglcontextlost",Ue),x.removeEventListener("webglcontextrestored",Oe),!e.isContextLost()){e.deleteVertexArray(Ce),ke(),q.forEach(n=>{let u=ie[n];u&&e.deleteProgram(u.program)});let r=()=>{let n=pe();if(!(!n.length||e.isContextLost())){if(Fe()){requestAnimationFrame(r);return}n.forEach(u=>{let f=F[u];f&&(e.deleteShader(f.vertex),e.deleteShader(f.fragment),e.deleteProgram(f.program),delete F[u])})}};r()}let o=()=>{J.current=0,!x.isConnected&&!e.isContextLost()&&e.getExtension("WEBGL_lose_context")?.loseContext()};x.isConnected?J.current=requestAnimationFrame(o):o()}},[mt]),(0,we.jsx)("div",{ref:be,className:`line-spiral-container${ye?` ${ye}`:""}`,...ft,children:(0,we.jsx)("canvas",{ref:Ee,className:"line-spiral-canvas","aria-hidden":"true"})})},At=_t;export{At as default};
