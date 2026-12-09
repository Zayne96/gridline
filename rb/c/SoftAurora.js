import{a as ue}from"../chunks/chunk-LFIZQRGP.js";import{c as X,i as q,k as He}from"../chunks/chunk-UWQYACJN.js";q();q();var m=X(He(),1);var Y=X(ue(),1),I=4,Te=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,qe=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uFlow;
uniform float uHue;
uniform float uScale;
uniform float uBrightness;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uNoiseFreq;
uniform float uNoiseAmp;
uniform float uBandHeight;
uniform float uBandSpread;
uniform float uOctaveDecay;
uniform float uLayerOffset;
uniform vec2 uShift;
uniform vec4 uCursor;
uniform vec4 uPulses[${I}];
uniform float uSpectrum;
uniform float uTilt;
uniform vec3 uIntro;
uniform float uLightMode;
uniform float uOpacity;
out vec4 fragColor;

#define TAU 6.28318

vec3 gradientHash(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 234.6)),
    dot(p, vec3(269.5, 183.3, 198.3)),
    dot(p, vec3(169.5, 283.3, 156.9))
  );
  vec3 h = fract(sin(p) * 43758.5453123);
  float phi = acos(2.0 * h.x - 1.0);
  float theta = TAU * h.y;
  return vec3(cos(theta) * sin(phi), sin(theta) * cos(phi), cos(phi));
}

float quinticSmooth(float t) {
  float t2 = t * t;
  float t3 = t * t2;
  return 6.0 * t3 * t2 - 15.0 * t2 * t2 + 10.0 * t3;
}

vec3 cosineGradient(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
  return a + b * cos(TAU * (c * t + d));
}

float perlin3D(float amplitude, float frequency, float px, float py, float pz) {
  float x = px * frequency;
  float y = py * frequency;

  float fx = floor(x);
  float fy = floor(y);
  float fz = floor(pz);
  float cx = ceil(x);
  float cy = ceil(y);
  float cz = ceil(pz);

  vec3 g000 = gradientHash(vec3(fx, fy, fz));
  vec3 g100 = gradientHash(vec3(cx, fy, fz));
  vec3 g010 = gradientHash(vec3(fx, cy, fz));
  vec3 g110 = gradientHash(vec3(cx, cy, fz));
  vec3 g001 = gradientHash(vec3(fx, fy, cz));
  vec3 g101 = gradientHash(vec3(cx, fy, cz));
  vec3 g011 = gradientHash(vec3(fx, cy, cz));
  vec3 g111 = gradientHash(vec3(cx, cy, cz));

  float d000 = dot(g000, vec3(x - fx, y - fy, pz - fz));
  float d100 = dot(g100, vec3(x - cx, y - fy, pz - fz));
  float d010 = dot(g010, vec3(x - fx, y - cy, pz - fz));
  float d110 = dot(g110, vec3(x - cx, y - cy, pz - fz));
  float d001 = dot(g001, vec3(x - fx, y - fy, pz - cz));
  float d101 = dot(g101, vec3(x - cx, y - fy, pz - cz));
  float d011 = dot(g011, vec3(x - fx, y - cy, pz - cz));
  float d111 = dot(g111, vec3(x - cx, y - cy, pz - cz));

  float sx = quinticSmooth(x - fx);
  float sy = quinticSmooth(y - fy);
  float sz = quinticSmooth(pz - fz);

  float lx00 = mix(d000, d100, sx);
  float lx10 = mix(d010, d110, sx);
  float lx01 = mix(d001, d101, sx);
  float lx11 = mix(d011, d111, sx);

  float ly0 = mix(lx00, lx10, sy);
  float ly1 = mix(lx01, lx11, sy);

  return amplitude * mix(ly0, ly1, sz);
}

float auroraGlow(float t, vec2 uv, float bend) {
  float noiseVal = 0.0;
  float freq = uNoiseFreq;
  float amp = uNoiseAmp;
  vec2 samplePos = uv * uScale;

  for (float i = 0.0; i < 3.0; i += 1.0) {
    noiseVal += perlin3D(amp, freq, samplePos.x, samplePos.y, t);
    amp *= uOctaveDecay;
    freq *= 2.0;
  }

  float yBand = uv.y * 10.0 - (uBandHeight + bend) * 10.0;
  return 0.3 * max(exp(uBandSpread * (1.0 - 1.1 * uIntro.y * abs(noiseVal * uIntro.z + yBand))), 0.0);
}

vec2 turn(vec2 p, vec2 center) {
  float c = cos(uTilt);
  float s = sin(uTilt);
  vec2 d = p - center;
  return center + vec2(c * d.x - s * d.y, s * d.x + c * d.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 center = vec2(0.5 * uResolution.x / uResolution.y, 0.5);
  vec2 screen = turn(gl_FragCoord.xy / uResolution.y, center);
  vec2 cursor = turn(uCursor.xy, center);
  vec2 field = screen + uShift;
  float t = 0.4 * uFlow;

  float reach = exp(-pow((screen.x - cursor.x) / 0.32, 2.0)) * uCursor.z;
  float gap = cursor.y + uShift.y - uBandHeight;
  float near = exp(-gap * gap / 0.16);
  float bend = reach * gap * near * 0.55;

  float pulse = 0.0;
  for (int i = 0; i < ${I}; i++) {
    vec4 wave = uPulses[i];
    if (wave.z <= 0.0) continue;
    float x = (abs(screen.x - turn(wave.xy, center).x) - wave.w * 0.55) / (0.1 + wave.w * 0.06);
    pulse += wave.z * exp(-x * x);
  }
  float boost = (1.0 + reach * near * 0.25 + pulse * 0.65) * uIntro.x;

  float glow1 = auroraGlow(t, field, bend) * boost;
  float glow2 = auroraGlow(t + uLayerOffset, field, bend) * boost;
  vec3 gradient1 = mix(vec3(1.0), cosineGradient(uv.x + uHue * 0.2, vec3(0.5), vec3(0.5), vec3(1.0), vec3(0.3, 0.20, 0.20)), uSpectrum);
  vec3 gradient2 = mix(vec3(1.0), cosineGradient(uv.x + uHue * 0.1, vec3(0.5), vec3(0.5), vec3(2.0, 1.0, 0.0), vec3(0.5, 0.20, 0.25)), uSpectrum);

  vec3 col = 0.99 * glow1 * gradient1 * uColor1;
  col += 0.99 * glow2 * gradient2 * uColor2;
  col *= uBrightness;

  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  if (uLightMode > 0.5) {
    float energy = max(col.r, max(col.g, col.b));
    vec3 hue = clamp(col / max(energy, 1e-4), 0.0, 1.0);
    vec3 average = (glow1 * uColor1 + glow2 * uColor2) / max(glow1 + glow2, 1e-4);
    float top = max(average.r, max(average.g, average.b));
    float spread = top - min(average.r, min(average.g, average.b));
    float core = smoothstep(0.55, 1.6, energy);
    float depth = 1.25 + 0.45 * core;
    vec3 tint = mix(average * 0.82, pow(average / max(top, 1e-4), vec3(depth + 0.6)), smoothstep(0.04, 0.2, spread));
    float vivid = smoothstep(0.12, 0.55, 1.0 - min(hue.r, min(hue.g, hue.b))) * smoothstep(0.04, 0.2, spread);
    vec3 ink = mix(tint, pow(hue, vec3(depth)), vivid) * mix(0.93, 0.8, core);
    float density = 0.88 * (1.0 - exp(-1.9 * pow(energy, 1.7)));
    density = clamp(density * uOpacity + grain, 0.0, 1.0);
    fragColor = vec4(ink * density, density);
  } else {
    float alpha = clamp(length(col), 0.0, 1.0);
    vec3 color = clamp(col, 0.0, 1.0);
    fragColor = vec4(clamp(color * alpha + grain, 0.0, alpha) * uOpacity, alpha * uOpacity);
  }
}`,w=(t,a,c)=>Math.min(c,Math.max(a,t)),de=t=>{let a=String(t||"").trim(),c=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(c){let g=c[1].length===3?c[1].replace(/./g,v=>v+v):c[1];return[0,2,4].map(v=>parseInt(g.slice(v,v+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(a);return r?[r[1],r[2],r[3]].map(g=>w(parseFloat(g)/255,0,1)):null},me=(t,a,c)=>{let r=t.createShader(a);return r?(t.shaderSource(r,c),t.compileShader(r),t.getShaderParameter(r,t.COMPILE_STATUS)?r:(console.error(t.getShaderInfoLog(r)),t.deleteShader(r),null)):null},Ie=t=>{let a=me(t,t.VERTEX_SHADER,Te),c=me(t,t.FRAGMENT_SHADER,qe),r=a&&c?t.createProgram():null;if(!a||!c||!r)return a&&t.deleteShader(a),c&&t.deleteShader(c),null;if(t.attachShader(r,a),t.attachShader(r,c),t.linkProgram(r),t.deleteShader(a),t.deleteShader(c),!t.getProgramParameter(r,t.LINK_STATUS))return console.error(t.getProgramInfoLog(r)),t.deleteProgram(r),null;let g={},v=t.getProgramParameter(r,t.ACTIVE_UNIFORMS);for(let E=0;E<v;E++){let L=t.getActiveUniform(r,E);L&&(g[L.name.replace(/\[0\]$/,"")]=t.getUniformLocation(r,L.name))}return{program:r,uniforms:g}},$=t=>{let a=w(t,0,1);return a*a*a*(a*(a*6-15)+10)},_e=({speed:t=.6,scale:a=1.5,brightness:c=1,color1:r="#f7f7f7",color2:g="#e100ff",noiseFrequency:v=2.5,noiseAmplitude:E=1,bandHeight:L=.5,bandSpread:ve=1,octaveDecay:pe=.1,layerOffset:he=0,colorSpeed:xe=1,spectrum:ge=1,tilt:ye=0,enableMouseInteraction:we=!0,mouseInfluence:be=.25,clickPulse:Se=!0,intro:ze=!0,lightMode:Me=!1,opacity:Ee=1,className:K="",style:Le})=>{let W=(0,m.useRef)(null),J=(0,m.useRef)(null),_=(0,m.useRef)(null),[Q,Ae]=(0,m.useState)(0),Z={speed:Math.max(0,t),scale:Math.max(.01,a),brightness:Math.max(0,c),color1:de(r)||[.969,.969,.969],color2:de(g)||[.882,0,1],noiseFrequency:Math.max(.01,v),noiseAmplitude:Math.max(0,E),bandHeight:L,bandSpread:Math.max(0,ve),octaveDecay:Math.max(0,pe),layerOffset:he,colorSpeed:xe,spectrum:w(ge,0,1),tilt:w(ye,-90,90)*Math.PI/180,mouse:we,influence:Math.max(0,be),clickPulse:Se,intro:ze,light:Me,opacity:w(Ee,0,1)},A=(0,m.useRef)(Z);return A.current=Z,(0,m.useEffect)(()=>{_.current?.()}),(0,m.useEffect)(()=>{let C=W.current,s=J.current;if(!C||!s)return;let o=s.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),F=o?Ie(o):null;if(!o||!F)return;let B=window.matchMedia("(prefers-reduced-motion: reduce)").matches,j=o.createVertexArray(),b={width:1,height:1},p={x:.5,y:.5,inside:!1},l={x:.5,y:.5,presence:0},h=[],S=new Float32Array(I*4),ee=0,te=0,z=A.current.intro&&!B&&Q===0?0:1,y=0,H=0,D=!0,N=document.visibilityState!=="hidden",V=!1,U=!1,Ce=()=>{let n=A.current,e=C.getBoundingClientRect(),f=Math.max(1,e.width),P=Math.max(1,e.height),d=w(.35+.04*n.noiseFrequency*n.scale,.5,1),R=Math.max(1,Math.round(f*d)),M=Math.max(1,Math.round(P*d));(s.width!==R||s.height!==M)&&(s.width=R,s.height=M),b.width=f,b.height=P},G=()=>{U=!0,x()},oe=n=>{if(y=0,U&&(U=!1,Ce()),V)return;let e=A.current,f=w((n-H)/1e3||0,0,.05);H=Math.max(H,n);let P=B?.35:1;ee+=f*e.speed*P,te+=f*e.speed*e.colorSpeed*P,z<1&&(z=Math.min(1,z+f/2));let d=e.mouse&&p.inside,R=1-Math.exp(-f/.325);l.x+=((d?p.x:.5)-l.x)*R,l.y+=((d?p.y:.5)-l.y)*R,l.presence+=((d?1:0)-l.presence)*(1-Math.exp(-f/(d?.45:.8)));for(let u=h.length-1;u>=0;u--)h[u].age+=f,h[u].age>=2.6&&h.splice(u,1);S.fill(0),h.forEach((u,T)=>{S[T*4]=u.x,S[T*4+1]=u.y,S[T*4+2]=$(u.age/.18)*(1-$((u.age-.18)/2.42)),S[T*4+3]=u.age});let M=1-Math.pow(1-z,3),Pe=b.width/b.height,Re=Math.min(1,e.influence*4)*l.presence;o.viewport(0,0,s.width,s.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.useProgram(F.program),o.bindVertexArray(j);let i=F.uniforms;o.uniform2f(i.uResolution,s.width,s.height),o.uniform1f(i.uFlow,ee),o.uniform1f(i.uHue,te),o.uniform1f(i.uScale,e.scale),o.uniform1f(i.uBrightness,e.brightness),o.uniform3f(i.uColor1,e.color1[0],e.color1[1],e.color1[2]),o.uniform3f(i.uColor2,e.color2[0],e.color2[1],e.color2[2]),o.uniform1f(i.uNoiseFreq,e.noiseFrequency),o.uniform1f(i.uNoiseAmp,e.noiseAmplitude),o.uniform1f(i.uBandHeight,e.bandHeight),o.uniform1f(i.uBandSpread,e.bandSpread),o.uniform1f(i.uOctaveDecay,e.octaveDecay),o.uniform1f(i.uLayerOffset,e.layerOffset),o.uniform2f(i.uShift,(l.x-.5)*e.influence*(e.mouse?1:0),(l.y-.5)*e.influence*(e.mouse?1:0)),o.uniform4f(i.uCursor,l.x*Pe,l.y,Re,0),o.uniform4fv(i.uPulses,S),o.uniform1f(i.uSpectrum,e.spectrum),o.uniform1f(i.uTilt,e.tilt),o.uniform3f(i.uIntro,$(z/.7),1+3*(1-M)*(1-M),.25+.75*M),o.uniform1f(i.uLightMode,e.light?1:0),o.uniform1f(i.uOpacity,e.opacity),o.drawArrays(o.TRIANGLES,0,3);let Fe=Math.abs(l.x-(d?p.x:.5))>1e-4||Math.abs(l.y-(d?p.y:.5))>1e-4||Math.abs((d?1:0)-l.presence)>.001||h.length>0;(e.speed>0||z<1||Fe)&&D&&N&&(y=requestAnimationFrame(oe))},x=()=>{y||V||!D||!N||(H=performance.now(),y=requestAnimationFrame(oe))};_.current=()=>{G(),x()};let re=n=>{let e=C.getBoundingClientRect();return{x:(n.clientX-e.left)/Math.max(1,e.width),y:1-(n.clientY-e.top)/Math.max(1,e.height),inside:n.clientX>=e.left&&n.clientX<=e.right&&n.clientY>=e.top&&n.clientY<=e.bottom}},ne=n=>{let e=re(n);p.x=e.x,p.y=e.y,p.inside=e.inside,x()},ae=n=>{let e=A.current,f=re(n);!f.inside||!e.clickPulse||B||(h.push({x:f.x*(b.width/b.height),y:f.y,age:0}),h.length>I&&h.shift(),x())},k=()=>{p.inside=!1,x()},O=n=>{n.pointerType!=="mouse"&&k()};window.addEventListener("pointermove",ne,{passive:!0}),window.addEventListener("pointerdown",ae,{passive:!0}),window.addEventListener("pointerup",O,{passive:!0}),window.addEventListener("pointercancel",O,{passive:!0}),document.documentElement.addEventListener("pointerleave",k);let ie=n=>{n.preventDefault(),V=!0,cancelAnimationFrame(y),y=0},ce=()=>Ae(n=>n+1);s.addEventListener("webglcontextlost",ie),s.addEventListener("webglcontextrestored",ce);let se=new ResizeObserver(()=>{G(),x()});se.observe(C);let le=new IntersectionObserver(n=>{D=n.some(e=>e.isIntersecting),x()});le.observe(C);let fe=()=>{N=document.visibilityState!=="hidden",x()};return document.addEventListener("visibilitychange",fe),G(),x(),()=>{cancelAnimationFrame(y),_.current=null,se.disconnect(),le.disconnect(),window.removeEventListener("pointermove",ne),window.removeEventListener("pointerdown",ae),window.removeEventListener("pointerup",O),window.removeEventListener("pointercancel",O),document.documentElement.removeEventListener("pointerleave",k),document.removeEventListener("visibilitychange",fe),s.removeEventListener("webglcontextlost",ie),s.removeEventListener("webglcontextrestored",ce),o.isContextLost()||(o.deleteVertexArray(j),o.deleteProgram(F.program))}},[Q]),(0,Y.jsx)("div",{ref:W,className:`soft-aurora${K?` ${K}`:""}`,style:Le,children:(0,Y.jsx)("canvas",{ref:J,className:"soft-aurora__canvas","aria-hidden":"true"})})},Be=_e;export{Be as default};
