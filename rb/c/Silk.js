import{a as ve}from"../chunks/chunk-LFIZQRGP.js";import{c as K,i as B,k as Ge}from"../chunks/chunk-UWQYACJN.js";B();B();var w=K(Ge(),1);var J=K(ve(),1),ke=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ee=`
uniform vec2 uView;
uniform float uScale;
uniform float uRotation;
uniform float uTime;
uniform float uWave;
uniform float uRipple;
uniform float uFold;
uniform vec2 uShift;
uniform vec4 uPointer;
uniform vec2 uDrag;
uniform vec4 uWaves[4];

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 rot = mat2(c, -s, s, c);
  return rot * uv;
}

vec2 bend(vec2 uv) {
  vec2 aspect = vec2(uView.x / uView.y, 1.0);
  vec2 offset = (uv - uPointer.xy) * aspect;
  float touch = uPointer.z * exp(-dot(offset, offset) / (uPointer.w * uPointer.w));
  uv -= uDrag * touch;
  for (int i = 0; i < 4; i++) {
    vec4 wave = uWaves[i];
    if (wave.w <= 0.0) continue;
    vec2 q = (uv - wave.xy) * aspect;
    float dist = length(q);
    float front = dist - wave.z;
    float ring = exp(-front * front * 60.0) * wave.w;
    uv += q / max(dist, 0.0001) / aspect * ring * 0.034 * sin(front * 34.0);
  }
  return uv;
}

float silk(vec2 vUv) {
  vec2 uv = rotateUvs(vUv * uScale, uRotation);
  vec2 tex = uv * uScale + uShift;
  float tOffset = uTime;
  tex.y += 0.03 * uWave * sin(8.0 * tex.x - tOffset);
  return 0.6 + 0.4 * uFold * sin(5.0 * (tex.x + tex.y + cos(3.0 * tex.x + 5.0 * tex.y) + 0.02 * tOffset) + uRipple * sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));
}
`,Ye=`#version 300 es
precision highp float;
${Ee}
out vec4 outColor;

void main() {
  vec2 vUv = gl_FragCoord.xy / uView;
  float pattern = silk(bend(vUv));
  float n = clamp((pattern - 0.2) / 0.8, 0.0, 1.0);
  outColor = vec4(pow(n, 6.0), 0.0, 0.0, 1.0);
}`,Oe=`#version 300 es
precision highp float;
${Ee}
uniform sampler2D uBloom;
uniform vec3 uColor;
uniform vec3 uSheenColor;
uniform float uNoiseIntensity;
uniform float uDepth;
uniform float uSheen;
uniform float uGlow;
uniform float uLightMode;
uniform vec3 uLight;
uniform vec2 uStep;
uniform float uPresence;
uniform float uFade;
out vec4 outColor;

float smootherstep01(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 softClip(vec3 c) {
  vec3 over = max(c - 0.75, 0.0);
  return min(c, 0.75) + 0.25 * (1.0 - exp(-over * 4.0));
}

void main() {
  vec2 vUv = gl_FragCoord.xy / uView;
  vec2 coord = bend(vUv);
  float pattern = silk(coord);
  float rnd = noise(gl_FragCoord.xy);
  float n = clamp((pattern - 0.2) / 0.8, 0.0, 1.0);

  float gx = silk(coord + vec2(uStep.x, 0.0)) - pattern;
  float gy = silk(coord + vec2(0.0, uStep.y)) - pattern;
  vec3 normal = normalize(vec3(-gx * 26.0, -gy * 26.0, 1.0));
  vec3 toLight = normalize(vec3(uLight.xy, 0.85));
  float relief = 1.0 + (dot(normal, toLight) - toLight.z) * 1.8 * uDepth;
  vec3 halfway = normalize(toLight + vec3(0.0, 0.0, 1.0));
  float gloss = pow(max(dot(normal, halfway), 0.0), 48.0) * smoothstep(0.25, 0.85, n);
  float crest = pow(n, 5.0);
  float shine = (gloss * 0.85 + crest * 0.4) * uSheen * (1.0 + uLight.z * 0.6);

  float bloom = 0.0;
  if (uGlow > 0.0) {
    bloom += textureLod(uBloom, vUv, 1.0).r * 0.35;
    bloom += textureLod(uBloom, vUv, 2.0).r * 0.3;
    bloom += textureLod(uBloom, vUv, 3.0).r * 0.2;
    bloom += textureLod(uBloom, vUv, 4.0).r * 0.15;
  }

  vec3 result;
  if (uLightMode > 0.5) {
    float fold = smoothstep(0.28, 0.9, pattern);
    float specular = smoothstep(0.72, 0.98, pattern);
    vec3 shadowColor = uColor * (0.72 - 0.12 * uDepth);
    vec3 bodyColor = min(uColor * 1.18, vec3(1.0));
    vec3 lightBase = mix(shadowColor, bodyColor, fold) * mix(1.0, relief, 0.6);
    lightBase = mix(lightBase, vec3(1.0), clamp(specular * 0.92 + shine * 0.22 + bloom * uGlow * 0.2, 0.0, 1.0));
    float fineNoise = noise(gl_FragCoord.xy * 0.63 + vec2(17.0, 41.0));
    float grainSignal = (rnd + fineNoise - 1.0);
    float grainStrength = clamp(uNoiseIntensity * 0.038, 0.0, 0.16);
    result = clamp(lightBase + grainSignal * grainStrength, 0.0, 1.0);
  } else {
    float grain = rnd / 15.0 * uNoiseIntensity;
    float floorValue = mix(0.2, 0.03, uDepth);
    float curve = uDepth > 0.0 ? pow(n, 1.0 + 1.4 * uDepth) : n;
    float shade = uDepth > 0.0 ? floorValue + (1.0 - floorValue) * curve : pattern;
    vec3 tone = mix(uColor, pow(uColor, vec3(1.45)), (1.0 - n) * uDepth);
    vec3 lit = tone * shade * relief - vec3(grain);
    vec3 tint = mix(uColor, uSheenColor, 0.8);
    vec3 extra = tint * (shine + bloom * uGlow * 0.55);
    float blend = clamp((uSheen + uGlow) * 4.0, 0.0, 1.0);
    result = mix(clamp(lit, 0.0, 1.0), clamp(softClip(lit + extra), 0.0, 1.0), blend);
  }

  float edge = uFade * 0.5;
  float mask = 1.0;
  if (edge > 0.0) {
    mask = smootherstep01(vUv.x / edge) * smootherstep01((1.0 - vUv.x) / edge);
    mask *= smootherstep01(vUv.y / edge) * smootherstep01((1.0 - vUv.y) / edge);
  }
  float alpha = uPresence * mask;
  outColor = vec4(result * alpha, alpha);
}`,Ve=2.2,We=1.6,ge=1.6,S=[-.55,.7],pe=Math.hypot(S[0],S[1]),G=(r,m,d)=>Math.min(d,Math.max(m,r)),ze=r=>r*r*r*(r*(r*6-15)+10),He=r=>{let m=Number(r)||0;if(!m)return[0,0];let d=u=>{let s=Math.sin(m*12.9898+u*78.233)*43758.5453;return s-Math.floor(s)-.5};return[d(1)*6,d(2)*6]},xe=(r,m,d)=>{let u=r.createShader(m);return u?(r.shaderSource(u,d),r.compileShader(u),r.getShaderParameter(u,r.COMPILE_STATUS)?u:(r.deleteShader(u),null)):null},we=(r,m)=>{let d=xe(r,r.VERTEX_SHADER,ke),u=xe(r,r.FRAGMENT_SHADER,m),s=r.createProgram();if(!d||!u||!s)return null;if(r.attachShader(s,d),r.attachShader(s,u),r.bindAttribLocation(s,0,"aPosition"),r.linkProgram(s),r.deleteShader(d),r.deleteShader(u),!r.getProgramParameter(s,r.LINK_STATUS))return r.deleteProgram(s),null;let P={},N=r.getProgramParameter(s,r.ACTIVE_UNIFORMS);for(let A=0;A<N;A++){let L=r.getActiveUniform(s,A);L&&(P[L.name.replace(/\[0\]$/,"")]=r.getUniformLocation(s,L.name))}return{program:s,uniforms:P}},qe=({speed:r=5,scale:m=1,color:d="#7B7481",sheenColor:u="#ffffff",noiseIntensity:s=1.5,rotation:P=0,sheen:N=.5,depth:A=.5,glow:L=.3,ripple:Te=1,wave:Re=1,variation:ye=0,mouseInteraction:Me=!0,interactionStrength:be=1,clickRipple:Se=!0,intro:Ae=!0,fade:Le=0,lightMode:Fe=!1,paused:_e=!1,dpr:Pe,className:Q="",style:Ue})=>{let Z=(0,w.useRef)(null),j=(0,w.useRef)(null),k=(0,w.useRef)(null),g=(0,w.useRef)(null);return g.current={speed:r,scale:m,color:String(d),sheenColor:String(u),noiseIntensity:Math.max(0,s),rotation:P,sheen:Math.max(0,N),depth:G(A,0,1),glow:Math.max(0,L),ripple:Math.max(0,Te),wave:Math.max(0,Re),variation:ye,mouseInteraction:Me,interactionStrength:Math.max(0,be),clickRipple:Se,intro:Ae,fade:G(Le,0,1),lightMode:Fe,paused:_e,dpr:Pe},(0,w.useEffect)(()=>{let T=Z.current,f=j.current,e=f?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!T||!f||!e)return;let U=we(e,Ye),C=we(e,Oe);if(!U||!C)return;let ee=e.createBuffer(),Y=e.createVertexArray();e.bindVertexArray(Y),e.bindBuffer(e.ARRAY_BUFFER,ee),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let F=e.createTexture(),O=e.createFramebuffer(),p={width:0,height:0},Ce=(t,n)=>{p.width===t&&p.height===n||(p.width=t,p.height=n,e.bindTexture(e.TEXTURE_2D,F),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,n,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,O),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,F,0))},R=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),V=new Map,te=t=>{if(V.has(t))return V.get(t);let n=[1,1,1];if(R){R.clearRect(0,0,1,1),R.fillStyle="#ffffff",R.fillStyle=t,R.fillRect(0,0,1,1);let[a,i,c]=R.getImageData(0,0,1,1).data;n=[a/255,i/255,c/255]}return V.set(t,n),n},_=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,l={width:1,height:1,ratio:1},h={x:0,y:0,inside:!1},v=[],W=new Float32Array(16),o={flow:0,intro:g.current.intro&&!_?0:1,touch:0,x:0,y:0,dragX:0,dragY:0,lightX:S[0],lightY:S[1]},y=0,M=0,D=!0,oe=(t,n,a,i,c)=>{let[b,q]=He(i.variation);e.uniform2f(t.uView,n,a),e.uniform1f(t.uScale,i.scale),e.uniform1f(t.uRotation,i.rotation),e.uniform1f(t.uTime,o.flow-We*(1-c)),e.uniform1f(t.uWave,i.wave),e.uniform1f(t.uRipple,i.ripple),e.uniform1f(t.uFold,.25+.75*c),e.uniform2f(t.uShift,b,q),e.uniform4f(t.uPointer,o.x/l.width,1-o.y/l.height,o.touch*i.interactionStrength,.32),e.uniform2f(t.uDrag,o.dragX,o.dragY),e.uniform4fv(t.uWaves,W)},z=()=>{let t=g.current,n=ze(o.intro),a=1-Math.pow(1-o.intro,3);e.bindVertexArray(Y),W.fill(0),v.slice(-4).forEach((c,b)=>{W.set([c.x,c.y,c.age*.6,Math.exp(-c.age/(ge*.45))],b*4)}),t.glow>0&&(Ce(Math.max(1,Math.round(f.width/4)),Math.max(1,Math.round(f.height/4))),e.bindFramebuffer(e.FRAMEBUFFER,O),e.viewport(0,0,p.width,p.height),e.useProgram(U.program),oe(U.uniforms,p.width,p.height,t,n),e.drawArrays(e.TRIANGLES,0,3),e.bindTexture(e.TEXTURE_2D,F),e.generateMipmap(e.TEXTURE_2D));let i=C.uniforms;e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,f.width,f.height),e.useProgram(C.program),oe(i,f.width,f.height,t,n),e.uniform3fv(i.uColor,te(t.color)),e.uniform3fv(i.uSheenColor,te(t.sheenColor)),e.uniform1f(i.uNoiseIntensity,t.noiseIntensity),e.uniform1f(i.uDepth,t.depth),e.uniform1f(i.uSheen,t.sheen),e.uniform1f(i.uGlow,t.glow),e.uniform1f(i.uLightMode,t.lightMode?1:0),e.uniform3f(i.uLight,o.lightX,o.lightY,o.touch*t.interactionStrength),e.uniform2f(i.uStep,l.ratio/f.width,l.ratio/f.height),e.uniform1f(i.uPresence,a),e.uniform1f(i.uFade,t.fade),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,F),e.uniform1i(i.uBloom,0),e.drawArrays(e.TRIANGLES,0,3)},re=t=>{if(y=0,!D||document.hidden)return;let n=g.current,a=M?Math.min(.05,(t-M)/1e3):1/60;M=t;let i=!n.paused&&!_&&n.speed!==0;i&&(o.flow+=a*.1*n.speed),!n.intro||_?o.intro=1:o.intro<1&&(o.intro=Math.min(1,o.intro+a/Ve));let c=n.mouseInteraction&&h.inside&&!_;c&&o.touch<.01&&(o.x=h.x,o.y=h.y);let b=1-Math.exp(-a*10),q=o.x,De=o.y;o.x+=(h.x-o.x)*b,o.y+=(h.y-o.y)*b;let Ie=(o.x-q)/Math.max(a,.001)/l.height,Xe=(o.y-De)/Math.max(a,.001)/l.height,he=1-Math.exp(-a*4);o.dragX+=(G(Ie*.03,-.06,.06)-o.dragX)*he,o.dragY+=(G(-Xe*.03,-.06,.06)-o.dragY)*he,o.touch+=((c?1:0)-o.touch)*(1-Math.exp(-a*(c?3.5:1.4)));let I=S[0],X=S[1];if(c){let x=(h.x/l.width-.5)*(l.width/l.height),me=.5-h.y/l.height,$=Math.hypot(x,me);$>.04?(I=x/$*pe,X=me/$*pe):(I=o.lightX,X=o.lightY)}let de=1-Math.exp(-a*3);o.lightX+=(I-o.lightX)*de,o.lightY+=(X-o.lightY)*de;for(let x=v.length-1;x>=0;x--)v[x].age+=a,v[x].age>ge*2.5&&v.splice(x,1);z();let Be=o.intro<1||v.length>0||Math.abs((c?1:0)-o.touch)>.002||Math.abs(o.dragX)+Math.abs(o.dragY)>2e-4||Math.abs(h.x-o.x)+Math.abs(h.y-o.y)>.3||Math.abs(I-o.lightX)+Math.abs(X-o.lightY)>.001;i||Be?y=requestAnimationFrame(re):M=0},E=()=>{!y&&D&&!document.hidden&&(y=requestAnimationFrame(re))},H=()=>{let t=g.current,n=Math.max(1,T.clientWidth),a=Math.max(1,T.clientHeight),i=Math.min(t.dpr||window.devicePixelRatio||1,2);l.width=n,l.height=a,l.ratio=i,f.width=Math.max(1,Math.round(n*i)),f.height=Math.max(1,Math.round(a*i)),z(),E()},ne=t=>{let n=T.getBoundingClientRect(),a=t.clientX-n.left,i=t.clientY-n.top;return{x:a,y:i,inside:a>=0&&i>=0&&a<=n.width&&i<=n.height}},ie=t=>{let n=ne(t);h.x=n.x,h.y=n.y,h.inside=n.inside,E()},ae=t=>{if(!g.current.clickRipple||_)return;let a=ne(t);a.inside&&(v.push({x:a.x/l.width,y:1-a.y/l.height,age:0}),v.length>4&&v.shift(),E())},se=()=>{h.inside=!1,E()},le=()=>{M=0,E()},ce=new ResizeObserver(H);ce.observe(T);let ue=new IntersectionObserver(t=>{D=t.some(n=>n.isIntersecting),D&&(M=0,E())});ue.observe(T),window.addEventListener("pointermove",ie,{passive:!0}),window.addEventListener("pointerdown",ae,{passive:!0}),document.documentElement.addEventListener("pointerleave",se),document.addEventListener("visibilitychange",le),H();let fe=g.current.dpr;return k.current=()=>{let t=g.current;if(t.dpr!==fe){fe=t.dpr,H();return}y||z(),E()},()=>{cancelAnimationFrame(y),k.current=null,ce.disconnect(),ue.disconnect(),window.removeEventListener("pointermove",ie),window.removeEventListener("pointerdown",ae),document.documentElement.removeEventListener("pointerleave",se),document.removeEventListener("visibilitychange",le),e.deleteTexture(F),e.deleteFramebuffer(O),e.deleteProgram(U.program),e.deleteProgram(C.program),e.deleteBuffer(ee),e.deleteVertexArray(Y),f.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,w.useEffect)(()=>{k.current?.()}),(0,J.jsx)("div",{ref:Z,className:`silk-container${Q?` ${Q}`:""}`,style:Ue,children:(0,J.jsx)("canvas",{ref:j,className:"silk-canvas","aria-hidden":"true"})})},$e=qe;export{$e as default};
