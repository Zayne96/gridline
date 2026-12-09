import{a as St}from"../chunks/chunk-LFIZQRGP.js";import{c as Ie,i as pe,k as jt}from"../chunks/chunk-UWQYACJN.js";pe();pe();var _=Ie(jt(),1);var Oe=Ie(St(),1),At=12,_t=3,ge=At+_t,J=128,$t=`
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,Kt=`
layout(location = 0) in vec2 aSegment;
uniform mat3 uForward;
uniform vec2 uResolution;
uniform float uUnit;
uniform vec2 uCenter;
uniform vec4 uShape[SLOTS];
uniform vec4 uFrame[SLOTS];
uniform float uReach;
uniform float uSplit;
flat out int vSlot;
out vec2 vPlane;
void main() {
  vec4 shape = uShape[gl_InstanceID];
  vec2 origin = uCenter + uFrame[gl_InstanceID].xy;
  float angle = aSegment.x * 6.2831853;
  vec2 direction = vec2(cos(angle), sin(angle));
  vec3 inner = uForward * vec3(origin + direction * shape.x, 1.0);
  vec3 outer = uForward * vec3(origin + direction * (shape.x + 0.01), 1.0);
  float pixels = length(outer.xy / outer.z - inner.xy / inner.z) * 100.0 * uUnit;
  float band = uReach / max(pixels, 1e-3) + uSplit * shape.x;
  vec2 plane = origin + direction * max(shape.x + aSegment.y * band, 0.0);
  vec3 screen = uForward * vec3(plane, 1.0);
  gl_Position = vec4(screen.xy * (2.0 * uUnit / uResolution), 0.0, screen.z);
  vPlane = plane;
  vSlot = gl_InstanceID;
}`,Jt=`
uniform vec2 uResolution;
uniform vec2 uScale;
uniform float uUnit;
uniform mat3 uInverse;
uniform vec2 uCenter;
uniform int uCount;
uniform vec4 uShape[SLOTS];
uniform vec4 uFrame[SLOTS];
uniform vec4 uTint[SLOTS];
uniform vec4 uHover;
uniform vec2 uBounds;
uniform float uSplit;
uniform float uOpacity;

out vec4 fragColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float angleOf(vec2 v) {
  vec2 a = abs(v);
  float t = min(a.x, a.y) / max(max(a.x, a.y), 1e-6);
  float r = t * (0.5 + 0.1738 * (1.0 - t));
  return a.y > a.x ? 1.0 - r : r;
}

float nearness(vec2 plane) {
  vec2 offset = plane - uHover.xy;
  return uHover.z * exp(-dot(offset, offset) * uHover.w);
}

vec3 prismOf(vec3 tint) {
  return mix(tint, vec3(dot(tint, vec3(0.3333))), 0.65) * 0.85;
}

vec4 toneMap(vec3 light) {
  float peak = max(max(light.r, light.g), light.b);
  if (peak <= 0.0) return vec4(0.0);
  float level = 1.0 - exp(-peak);
  vec3 color = mix(light * (level / peak), vec3(level), smoothstep(1.4, 3.6, peak) * 0.4);
  return vec4(color, level);
}
`,Qt=`
uniform vec4 uHalo;
uniform vec3 uRange;

float haloOf(float d) {
  float fall = exp(-d * uHalo.y);
  float tight = fall * fall;
  tight *= tight;
  float window = clamp(1.0 - (d - uRange.x) * uRange.y, 0.0, 1.0);
  return (uHalo.z * tight + uHalo.w * fall) * window * window;
}

void main() {
  vec3 projected = uInverse * vec3((gl_FragCoord.xy * uScale - 0.5 * uResolution) / uUnit, 1.0);
  vec2 plane = projected.xy / projected.z;
  vec2 base = plane - uCenter;
  float reach = length(base);
  if (projected.z <= 0.0 || reach < uBounds.x || reach > uBounds.y) {
    fragColor = vec4(0.0);
    return;
  }
  float boost = 1.0 + 1.6 * nearness(plane);
  float limit = uRange.z + uSplit;
  vec3 light = vec3(0.0);
  float alpha = 0.0;

  for (int i = 0; i < SLOTS; i++) {
    if (i >= uCount) break;
    vec4 shape = uShape[i];
    vec4 frame = uFrame[i];
    vec2 w = base - frame.xy;
    float len = length(w);
    float d = abs(len - shape.x);
    if (d > limit) continue;
    float a = angleOf(vec2(dot(w, frame.zw), frame.z * w.y - frame.w * w.x));
    if (a > shape.w) continue;
    float energy = shape.y * max(exp(-shape.z * a * a * a) - 0.002, 0.0) * boost;
    vec3 tint = uTint[i].rgb;
#ifdef PRISM
    float offset = uSplit * shape.x;
    vec3 halo = vec3(haloOf(abs(len - shape.x - offset)), haloOf(d), haloOf(abs(len - shape.x + offset)));
#else
    vec3 halo = vec3(haloOf(d));
#endif
#ifdef LIGHT
    float layer = clamp(energy * dot(halo, vec3(0.3333)), 0.0, 1.0);
    light = tint * layer + light * (1.0 - layer);
    alpha = layer + alpha * (1.0 - layer);
#else
#ifdef PRISM
    tint = prismOf(tint);
#endif
    light += tint * energy * halo;
#endif
  }
#ifdef LIGHT
  fragColor = vec4(light, alpha);
#elif defined(PACKED)
  fragColor = vec4(1.0 - exp(-light), 1.0);
#else
  fragColor = vec4(light, 1.0);
#endif
}`,Zt=`
uniform sampler2D uGlow;
uniform float uGrain;
uniform float uTime;

void main() {
  vec4 glow = texture(uGlow, gl_FragCoord.xy / uResolution);
  float grain = 1.0;
  if (uGrain > 0.0) grain += uGrain * (hash(gl_FragCoord.xy + fract(uTime * 7.31) * 413.0) - 0.5) * 1.8;
  float dither = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
#ifdef LIGHT
  float alpha = clamp(glow.a * grain, 0.0, 1.0);
  if (alpha <= 0.0) {
    fragColor = vec4(0.0);
    return;
  }
  vec3 ink = glow.rgb * grain;
  alpha = clamp(alpha + dither, 0.0, 1.0);
  fragColor = vec4(min(ink, vec3(alpha)), alpha) * uOpacity;
#else
#ifdef PACKED
  vec3 light = -log(1.0 - min(glow.rgb, vec3(0.9995))) * grain;
#else
  vec3 light = glow.rgb * grain;
#endif
  vec4 color = toneMap(light);
  if (color.a <= 0.0) {
    fragColor = vec4(0.0);
    return;
  }
  float alpha = clamp(color.a + dither, 0.0, 1.0);
  fragColor = vec4(min(color.rgb, vec3(alpha)), alpha) * uOpacity;
#endif
}`,en=`
flat in int vSlot;
in vec2 vPlane;
uniform float uWidth;

float coverage(float pixels, float halfWidth) {
  return clamp(max(halfWidth, 0.5) - pixels + 0.5, 0.0, 1.0) * min(halfWidth * 2.0, 1.0);
}

void main() {
  vec4 shape = uShape[vSlot];
  vec4 frame = uFrame[vSlot];
  vec4 tint = uTint[vSlot];
  vec2 w = vPlane - uCenter - frame.xy;
  float len = length(w);
  float stretch = 1.0 / max(length(vec2(dFdx(len), dFdy(len))), 1e-6);
  float a = angleOf(vec2(dot(w, frame.zw), frame.z * w.y - frame.w * w.x));
  float near = nearness(vPlane);
  float energy = shape.y * max(exp(-shape.z * a * a * a) - 0.002, 0.0) * (1.0 + 1.6 * near) * step(a, shape.w);
  float halfWidth = uWidth * (1.0 + 0.45 * near) * max(1.0 - a, 0.5) * tint.w;
  float pixels = abs(len - shape.x) * stretch;
#ifdef PRISM
  float offset = uSplit * shape.x;
  vec3 core = vec3(
    coverage(abs(len - shape.x - offset) * stretch, halfWidth),
    coverage(pixels, halfWidth),
    coverage(abs(len - shape.x + offset) * stretch, halfWidth)
  );
#else
  vec3 core = vec3(coverage(pixels, halfWidth));
#endif
#ifdef LIGHT
  float hot = core.g * clamp(1.0 - pixels / max(halfWidth * 0.35, 0.3), 0.0, 1.0);
  float layer = energy * max(max(core.r, core.g), core.b);
  if (layer <= 0.0) discard;
#ifdef PRISM
  vec3 color = clamp(1.0 - (1.0 - tint.rgb) * core * 1.4, 0.0, 1.0);
#else
  vec3 color = tint.rgb;
#endif
  color = mix(color, vec3(1.0), hot * 0.7);
  fragColor = vec4(color * layer, layer) * uOpacity;
#else
#ifdef PRISM
  vec4 color = toneMap(prismOf(tint.rgb) * energy * core * 1.7);
#else
  vec4 color = toneMap(tint.rgb * energy * core * 1.7);
#endif
  if (color.a <= 0.0) discard;
  fragColor = color * uOpacity;
#endif
}`,Mt=(n,s)=>["#version 300 es","precision highp float;",`#define SLOTS ${ge}`,...s.map(i=>`#define ${i}`),n].join(`
`),tn={glow:Qt,compose:Zt,line:en},nn=["glow","compose","line"],on=["pulse","ripple","breathe"],H=3.45,yt=.5,Rt=2.6,ve=1.1,bt=.9,A=(n,s,i)=>Math.min(i,Math.max(s,n)),W=(n,s,i)=>{let r=A((i-n)/(s-n),0,1);return r*r*(3-2*r)},rn=n=>Math.min(W(0,.7,n),1-W(.5,3.25,n)),Tt=n=>n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4),Pe=n=>{let s=String(n||"").trim(),i=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);if(i){let l=i[1].length===3?i[1].replace(/./g,f=>f+f):i[1];return[0,2,4].map(f=>parseInt(l.slice(f,f+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s);if(r)return[r[1],r[2],r[3]].map(l=>A(parseFloat(l)/255,0,1));if(typeof document<"u"){let l=document.createElement("canvas").getContext("2d");if(l){l.fillStyle="#000000",l.fillStyle=s;let f=String(l.fillStyle);if(f!=="#000000"||/^(#0{3}|#0{6}|black)$/i.test(s))return Pe(f)}}return[.66,.33,.97]},Ft=(n,s,i)=>{let r=n.createShader(s);return r?(n.shaderSource(r,i),n.compileShader(r),r):null},an=(n,s,i)=>{let r=Ft(n,n.VERTEX_SHADER,s),l=Ft(n,n.FRAGMENT_SHADER,i),f=r&&l?n.createProgram():null;return!r||!l||!f?(r&&n.deleteShader(r),l&&n.deleteShader(l),null):(n.attachShader(f,r),n.attachShader(f,l),n.linkProgram(f),{program:f,vertex:r,fragment:l})},sn=(n,s)=>{let{program:i,vertex:r,fragment:l}=s,f=n.getProgramParameter(i,n.LINK_STATUS);if(!f&&!n.isContextLost()){let x=[r,l].filter(E=>!n.getShaderParameter(E,n.COMPILE_STATUS));x.length?x.forEach(E=>console.error(n.getShaderInfoLog(E))):console.error(n.getProgramInfoLog(i))}if(n.deleteShader(r),n.deleteShader(l),!f)return n.deleteProgram(i),null;let T={},F=n.getProgramParameter(i,n.ACTIVE_UNIFORMS);for(let x=0;x<F;x++){let E=n.getActiveUniform(i,x);E&&(T[E.name.replace(/\[0\]$/,"")]=n.getUniformLocation(i,E.name))}return{program:i,uniforms:T}},cn=n=>{let[s,i,r,l,f,T,F,x,E]=n,Q=f*E-T*x,Z=T*F-l*E,ee=l*x-f*F,xe=s*Q+i*Z+r*ee;return[Q,r*x-i*E,i*T-r*f,Z,s*E-r*F,r*l-s*T,ee,i*F-s*x,s*f-i*l].map(we=>we/xe)},ln=(n,s)=>{let i=n*Math.PI/180,r=s*Math.PI/180,l=Math.cos(i),f=Math.sin(i),T=Math.cos(r),F=Math.sin(r),x=[T,F*f,0,0,l,0,F*l/Rt,-f/Rt,1];return{forward:x,inverse:cn(x)}},fn=(n,s,i)=>{let r=n[6]*s+n[7]*i+n[8];return[(n[0]*s+n[1]*i+n[2])/r,(n[3]*s+n[4]*i+n[5])/r,r]},un=({color:n="#A855F7",colorTwo:s="#6366F1",ringCount:i=6,motion:r="pulse",speed:l=1,lineThickness:f=2,glow:T=1,baseRadius:F=.35,radiusStep:x=.1,expansion:E=.1,taper:Q=1.5,rotation:Z=0,spin:ee=0,tilt:xe=0,dispersion:we=0,grain:Lt=0,opacity:Ct=1,followMouse:It=!1,mouseInfluence:Pt=.2,hoverScale:Ot=1.2,hoverIntensity:Ut=1,parallax:Bt=.05,clickBurst:Dt=!0,intro:Gt=!0,theme:Nt="dark",maxDevicePixelRatio:kt=2,className:Ue="",style:Ht})=>{let Be=(0,_.useRef)(null),De=(0,_.useRef)(null),Ee=(0,_.useRef)(null),te=(0,_.useRef)(0),[Ge,zt]=(0,_.useState)(0),Se=Nt==="light",Ne=Pe(n),ke=Pe(s),He={color:Se?Ne:Ne.map(Tt),colorTwo:Se?ke:ke.map(Tt),ringCount:A(Math.round(i),1,At),motion:on.includes(r)?r:"pulse",speed:Math.max(0,l),lineThickness:Math.max(.25,f),glow:A(T,0,3),baseRadius:Math.max(.01,F),radiusStep:Math.max(0,x),expansion:E,taper:Math.max(.5,Q),rotation:Z*Math.PI/180,spin:ee,tilt:A(xe,-80,80),dispersion:A(we,0,1),grain:A(Lt,0,1),opacity:A(Ct,0,1),followMouse:It,mouseInfluence:Pt,hoverScale:Math.max(.5,Ot),hoverIntensity:Math.max(0,Ut),parallax:Bt,clickBurst:Dt,intro:Gt,light:Se,maxRatio:A(kt,.5,3)},I=(0,_.useRef)(He);return I.current=He,(0,_.useEffect)(()=>{Ee.current?.()}),(0,_.useEffect)(()=>{let q=Be.current,m=De.current;if(!q||!m)return;cancelAnimationFrame(te.current),te.current=0;let e=m.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"});if(!e)return;let ne=e.getExtension("KHR_parallel_shader_compile"),j=new Map,ze=t=>!ne||t.jobs.every(o=>!o||e.getProgramParameter(o.program,ne.COMPLETION_STATUS_KHR)),Xe=t=>{t.programs=t.jobs.map(o=>o&&sn(e,o)),t.jobs=[],t.pending=!1},Ve=t=>{let o=t.join(","),a=j.get(o);return a||(a={jobs:nn.map(u=>an(e,Mt(u==="line"?Kt:$t,t),Mt(`${Jt}${tn[u]}`,t))),programs:[],pending:!0},j.set(o,a),ne||Xe(a)),a};if(!ne&&Ve([]).programs.includes(null))return;let Y=window.matchMedia("(prefers-reduced-motion: reduce)").matches,We=e.createVertexArray(),Me=e.createVertexArray(),qe=e.createBuffer(),je=new Float32Array((J+1)*4);for(let t=0;t<=J;t++)je.set([t/J,-1,t/J,1],t*4);e.bindVertexArray(Me),e.bindBuffer(e.ARRAY_BUFFER,qe),e.bufferData(e.ARRAY_BUFFER,je,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null);let oe=e.createTexture(),ye=e.createFramebuffer(),G={width:0,height:0},Re=!!e.getExtension("EXT_color_buffer_float"),Ye=new Float32Array(ge*4),$e=new Float32Array(ge*4),Ke=new Float32Array(ge*4),N={width:1,height:1,ratio:1,unit:1},p={x:0,y:0,inside:!1,touch:!1},d={x:0,y:0,vx:0,vy:0,hover:0,hoverVelocity:0},L=[],P=I.current.intro&&I.current.speed>0&&!Y&&Ge===0,O=P?0:1.6,z=0,U=0,X=0,re=!0,ae=document.visibilityState!=="hidden",ie=!1,se=null,Je=I.current,be=t=>{let o=I.current,a=[];o.light&&a.push("LIGHT"),o.dispersion>0&&a.push("PRISM"),Re||a.push("PACKED");let c=Ve(a);return t&&c.pending&&ze(c)&&Xe(c),c.pending||(se=c,Je=o),c.pending},Qe=()=>{let t=I.current,o=q.getBoundingClientRect(),a=Math.min(window.devicePixelRatio||1,t.maxRatio),c=Math.max(1,Math.round(o.width*a)),u=Math.max(1,Math.round(o.height*a));(m.width!==c||m.height!==u)&&(m.width=c,m.height=u),Object.assign(N,{width:c,height:u,ratio:a,unit:Math.max(1,Math.min(c,u))});let y=Math.max(1,Math.ceil(c/2)),S=Math.max(1,Math.ceil(u/2));if(G.width===y&&G.height===S)return;Object.assign(G,{width:y,height:S});let R=b=>{e.bindTexture(e.TEXTURE_2D,oe),e.texImage2D(e.TEXTURE_2D,0,b?e.RGBA16F:e.RGBA8,y,S,0,e.RGBA,b?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,ye),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,oe,0);let w=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;return e.bindFramebuffer(e.FRAMEBUFFER,null),w};R(Re)||(Re=!1,R(!1))},Xt=(t,o,a)=>{let c=a>1?o/(a-1):0;if(t.motion==="ripple"){let R=a*t.radiusStep+t.expansion,b=H*Math.max(1,a)*.32,w=O/b+o/a,M=w-Math.floor(w),g=O-M*b>=-1e-4||!P?W(0,.12,M)*(1-W(.62,1,M)):0,k=M*Math.max(1,a-1);return{radius:t.baseRadius+M*R,life:g,virtual:k,mix:M,opening:1}}if(t.motion==="breathe"){let R=Math.sin(O/4*Math.PI*2-o*.55),b=P?W(o*.12,o*.12+.9,O):1;return{radius:t.baseRadius+o*t.radiusStep+t.expansion*.5*(1+R),life:(.78+.22*R)*b,virtual:o,mix:c,opening:1}}let u=O-o*yt,y=(u%H+H)%H,S=P&&u<0?0:rn(y);return{radius:t.baseRadius+o*t.radiusStep+(1-Math.pow(1-y/H,2))*t.expansion,life:S,virtual:o,mix:c,opening:P&&u<H?W(0,.9,u):1}},Ze=()=>{if(!se)return;let t=Je,o=t.ringCount,a=d.hover,c=Y?0:1,u=1+(t.hoverScale-1)*a*c,y=d.x*c,S=d.y*c,R=t.tilt-S*t.parallax*260,b=y*t.parallax*260,w=ln(R,b),M=t.followMouse?[y*t.mouseInfluence,S*t.mouseInfluence]:[0,0],Fe=t.spin*O*.6,g=0,k=1/0,le=0,Ae=0,ft=(v,h,C,D,ue,he,V,de)=>{if(h<=.002)return;let K=10*v*C*C*C;Ye.set([v,h,K,K>6.2?Math.cbrt(6.2/K):2],g*4),$e.set([ue,he,Math.cos(D),Math.sin(D)],g*4),Ke.set([t.color[0]+(t.colorTwo[0]-t.color[0])*V,t.color[1]+(t.colorTwo[1]-t.color[1])*V,t.color[2]+(t.colorTwo[2]-t.color[2])*V,de],g*4),k=Math.min(k,v),le=Math.max(le,v),Ae=Math.max(Ae,Math.hypot(ue,he)),g++};for(let v=0;v<o;v++){let h=Xt(t,v,o),C=h.radius*u,D=h.life;for(let V of L){let de=z-V.start,K=(V.radius+de*bt)*u,Et=Math.pow(Math.max(0,1-de/ve),1.5),me=(K-C)/.08;C+=.04*Math.exp(-me*me)*Et,D=Math.min(1.6,D+.9*Math.exp(-me*me*1.6)*Et)}let ue=Math.pow(t.taper,h.virtual)/Math.max(.08,h.opening),he=t.rotation+Fe*(v%2?-1:1)*(1+v*.15);ft(C,D,ue,he,v*t.parallax*y,v*t.parallax*S,h.mix,1)}for(let v of L){let h=z-v.start,C=Math.pow(Math.max(0,1-h/ve),1.5),D=(v.radius+h*bt)*u;ft(D,1.5*C,.85,t.rotation,0,0,A(h/ve,0,1),1.15)}if(e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,m.width,m.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),!g)return;let[ut,ht,dt]=se.programs;if(!ut||!ht||!dt)return;let mt=(t.light?.3:1)*(1-t.dispersion*.45),pt=.012+.033*t.glow,Vt=.5*Math.min(1,t.glow)*mt,Wt=.9*t.glow*mt,fe=pt*4.5+.008,vt=t.dispersion*.03,gt=fe+vt*le+Ae+.01,xt=t.lineThickness*N.ratio,qt=xt*(1+.45*t.hoverIntensity)*1.15+1.5,wt=fn(w.inverse,p.x,p.y),_e=v=>{let h=v.uniforms;return e.useProgram(v.program),e.uniform2f(h.uResolution,m.width,m.height),e.uniform1f(h.uUnit,N.unit),e.uniform2f(h.uCenter,M[0],M[1]),e.uniform1i(h.uCount,g),e.uniform4fv(h.uShape,Ye),e.uniform4fv(h.uFrame,$e),e.uniform4fv(h.uTint,Ke),e.uniform4f(h.uHover,wt[0]-M[0],wt[1]-M[1],a*t.hoverIntensity,1/.03),e.uniform1f(h.uSplit,vt),e.uniform1f(h.uOpacity,t.opacity),h};e.bindVertexArray(We),e.bindFramebuffer(e.FRAMEBUFFER,ye),e.viewport(0,0,G.width,G.height),e.clear(e.COLOR_BUFFER_BIT);let $=_e(ut);e.uniform2f($.uScale,m.width/G.width,m.height/G.height),e.uniformMatrix3fv($.uInverse,!0,w.inverse),e.uniform2f($.uBounds,Math.max(0,k-gt),le+gt),e.uniform4f($.uHalo,0,1/pt,Vt,Wt),e.uniform3f($.uRange,fe*.45,1/(fe*.55),fe),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,m.width,m.height);let Le=_e(ht);e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,oe),e.uniform1i(Le.uGlow,0),e.uniform1f(Le.uGrain,t.grain),e.uniform1f(Le.uTime,z),e.drawArrays(e.TRIANGLES,0,3);let Ce=_e(dt);e.uniformMatrix3fv(Ce.uForward,!0,w.forward),e.uniform1f(Ce.uReach,qt),e.uniform1f(Ce.uWidth,xt),e.enable(e.BLEND),t.light?e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA):e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_COLOR,e.ONE,e.ONE_MINUS_SRC_ALPHA),e.bindVertexArray(Me),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,(J+1)*2,g),e.disable(e.BLEND),e.bindVertexArray(null)},Te=t=>{if(U=0,ie)return;let o=be(!0);if(!se){X=Math.max(X,t),re&&ae&&(U=requestAnimationFrame(Te));return}let a=I.current,c=A((t-X)/1e3||0,0,.05);X=Math.max(X,t),z+=c,Y||(O+=c*a.speed);let u=p.inside?p.x/Math.max(1e-6,N.width/N.unit):0,y=p.inside?p.y/Math.max(1e-6,N.height/N.unit):0,S=70,R=2*Math.sqrt(S)*.9,b=Math.max(1,Math.ceil(c/(1/240))),w=c/b;for(let g=0;g<b;g++){d.vx+=(S*(u-d.x)-R*d.vx)*w,d.vy+=(S*(y-d.y)-R*d.vy)*w,d.x+=d.vx*w,d.y+=d.vy*w;let k=p.inside?1:0;d.hoverVelocity+=(40*(k-d.hover)-2*Math.sqrt(40)*d.hoverVelocity)*w,d.hover+=d.hoverVelocity*w}for(let g=L.length-1;g>=0;g--)z-L[g].start>ve&&L.splice(g,1);P&&O>(a.ringCount+2)*yt+H&&(P=!1),Ze();let M=Math.abs(d.vx)+Math.abs(d.vy)+Math.abs(d.hoverVelocity)>1e-4||Math.abs((p.inside?1:0)-d.hover)>.001;(a.speed>0&&!Y||M||L.length>0||P||o)&&re&&ae&&(U=requestAnimationFrame(Te))},B=()=>{U||ie||!re||!ae||(X=performance.now(),U=requestAnimationFrame(Te))},et=()=>{Qe(),be(!1),Ze(),B()};Ee.current=et;let tt=t=>{let o=q.getBoundingClientRect(),a=t.clientX>=o.left&&t.clientX<=o.right&&t.clientY>=o.top&&t.clientY<=o.bottom,c=Math.max(1,Math.min(o.width,o.height));return{x:(t.clientX-o.left-o.width/2)/c,y:(o.top+o.height/2-t.clientY)/c,inside:a}},nt=t=>{if(t.pointerType==="touch"&&!p.touch)return;let o=tt(t);p.x=o.x,p.y=o.y,p.inside=o.inside,B()},ot=t=>{let o=tt(t);if(!o.inside)return;p.x=o.x,p.y=o.y,p.inside=!0,p.touch=t.pointerType==="touch";let a=I.current;a.clickBurst&&!Y&&(L.push({start:z,radius:Math.max(.04,a.baseRadius*.45)}),L.length>_t&&L.shift()),B()},ce=t=>{t.pointerType==="touch"&&(p.touch=!1,p.inside=!1,B())},rt=()=>{p.inside=!1,B()};window.addEventListener("pointermove",nt,{passive:!0}),window.addEventListener("pointerdown",ot,{passive:!0}),window.addEventListener("pointerup",ce,{passive:!0}),window.addEventListener("pointercancel",ce,{passive:!0}),document.documentElement.addEventListener("pointerleave",rt);let at=t=>{t.preventDefault(),ie=!0,cancelAnimationFrame(U),U=0},it=()=>zt(t=>t+1);m.addEventListener("webglcontextlost",at),m.addEventListener("webglcontextrestored",it);let st=new ResizeObserver(et);st.observe(q);let ct=new IntersectionObserver(t=>{re=t.some(o=>o.isIntersecting),B()});ct.observe(q);let lt=()=>{ae=document.visibilityState!=="hidden",B()};return document.addEventListener("visibilitychange",lt),Qe(),be(!1),B(),()=>{if(cancelAnimationFrame(U),Ee.current=null,st.disconnect(),ct.disconnect(),window.removeEventListener("pointermove",nt),window.removeEventListener("pointerdown",ot),window.removeEventListener("pointerup",ce),window.removeEventListener("pointercancel",ce),document.documentElement.removeEventListener("pointerleave",rt),document.removeEventListener("visibilitychange",lt),m.removeEventListener("webglcontextlost",at),m.removeEventListener("webglcontextrestored",it),!e.isContextLost()){e.deleteVertexArray(We),e.deleteTexture(oe),e.deleteFramebuffer(ye),e.deleteVertexArray(Me),e.deleteBuffer(qe);let o=()=>{ie||e.isContextLost()||(j.forEach((a,c)=>{a.pending&&!ze(a)||(a.jobs.forEach(u=>{u&&(e.deleteShader(u.vertex),e.deleteShader(u.fragment),e.deleteProgram(u.program))}),a.programs.forEach(u=>u&&e.deleteProgram(u.program)),j.delete(c))}),j.size&&requestAnimationFrame(o))};o()}let t=()=>{te.current=0,!m.isConnected&&!e.isContextLost()&&e.getExtension("WEBGL_lose_context")?.loseContext()};m.isConnected?te.current=requestAnimationFrame(t):t()}},[Ge]),(0,Oe.jsx)("div",{ref:Be,className:`magic-rings${Ue?` ${Ue}`:""}`,style:Ht,children:(0,Oe.jsx)("canvas",{ref:De,className:"magic-rings__canvas","aria-hidden":"true"})})},hn=un;export{hn as default};
