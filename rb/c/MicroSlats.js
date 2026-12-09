import{a as Y,b as Ne,c as j,d as Oe,e as Q,f as We}from"../chunks/chunk-NA4ZJ32F.js";import{a as He}from"../chunks/chunk-LFIZQRGP.js";import{c as me,i as X,k as Mt}from"../chunks/chunk-UWQYACJN.js";X();X();var T=me(Mt(),1);var Ye=me(He(),1),qe={swell:{scale:1.5,speed:.6,direction:250,chop:.55,stretch:0,glint:.7,contrast:1.25,perspective:.55,fog:.55},tide:{scale:1.3,speed:.5,direction:262,chop:.2,stretch:.12,glint:.45,contrast:1.1,perspective:.5,fog:.4},storm:{scale:.55,speed:1.6,direction:236,chop:1,stretch:.3,glint:1.3,contrast:1.8,perspective:.8,fog:.35},signal:{scale:.85,speed:1.2,direction:180,chop:.6,stretch:.85,glint:.25,contrast:1.2,perspective:0,fog:0}},J=96,kt=16,pe=6900,$e=3,Lt=45e5,c=(G,F,y)=>Math.min(Math.max(G,F),y),ge=(G,F)=>{try{let y=document.createElement("canvas").getContext("2d");if(!y)return F;y.fillStyle="#000000",y.fillStyle=G;let V=y.fillStyle;if(V.startsWith("#")){let I=parseInt(V.slice(1),16);return[(I>>16&255)/255,(I>>8&255)/255,(I&255)/255,1]}let w=V.match(/[\d.]+/g);return!w||w.length<3?F:[Number(w[0])/255,Number(w[1])/255,Number(w[2])/255,w[3]?Number(w[3]):1]}catch{return F}},Xe=`#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`,zt=`#version 300 es
in vec2 position;
uniform vec2 uTexel;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = position * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(position, 0.0, 1.0);
}
`,P=`#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
`,Gt=`${P}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
void main() {
  vec2 offset = vUv - uPoint;
  offset.x *= uAspect;
  float falloff = exp(-dot(offset, offset) / uRadius);
  fragColor = vec4(texture(uTarget, vUv).xyz + uValue * falloff, 1.0);
}
`,It=`${P}
uniform sampler2D uVelocity;
void main() {
  float left = texture(uVelocity, vL).y;
  float right = texture(uVelocity, vR).y;
  float top = texture(uVelocity, vT).x;
  float bottom = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (right - left - top + bottom), 0.0, 0.0, 1.0);
}
`,Ut=`${P}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uSwirl;
uniform float uDt;
void main() {
  float left = texture(uCurl, vL).x;
  float right = texture(uCurl, vR).x;
  float top = texture(uCurl, vT).x;
  float bottom = texture(uCurl, vB).x;
  float middle = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(top) - abs(bottom), abs(right) - abs(left));
  force = force / (length(force) + 0.0001) * uSwirl * middle;
  force.y = -force.y;
  vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
  fragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
}
`,_t=`${P}
uniform sampler2D uVelocity;
void main() {
  vec2 middle = texture(uVelocity, vUv).xy;
  float left = vL.x < 0.0 ? -middle.x : texture(uVelocity, vL).x;
  float right = vR.x > 1.0 ? -middle.x : texture(uVelocity, vR).x;
  float top = vT.y > 1.0 ? -middle.y : texture(uVelocity, vT).y;
  float bottom = vB.y < 0.0 ? -middle.y : texture(uVelocity, vB).y;
  fragColor = vec4(0.5 * (right - left + top - bottom), 0.0, 0.0, 1.0);
}
`,At=`${P}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  fragColor = vec4((left + right + top + bottom - divergence) * 0.25, 0.0, 0.0, 1.0);
}
`,Bt=`${P}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(right - left, top - bottom);
  fragColor = vec4(velocity, 0.0, 1.0);
}
`,Ht=`${P}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uFade;
void main() {
  vec2 from = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  fragColor = texture(uSource, from) / (1.0 + uFade * uDt);
}
`,Nt=`${P}
uniform sampler2D uSource;
uniform float uValue;
void main() {
  fragColor = texture(uSource, vUv) * uValue;
}
`,Ot=`#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec4 uGrid;
uniform vec2 uOrigin;
uniform vec2 uSlat;
uniform float uTime;
uniform float uScale;
uniform float uDirection;
uniform float uChop;
uniform float uStretch;
uniform float uGlint;
uniform float uContrast;
uniform float uPerspective;
uniform float uFog;
uniform float uIntro;
uniform sampler2D tVelocity;
uniform sampler2D tInk;
uniform vec2 uFluidTexel;
uniform float uFluid;
uniform float uInk;
uniform float uLean;
out vec4 fragColor;

const float TURN[4] = float[4](0.0, -0.95, 0.78, 1.62);
const float LENGTH[4] = float[4](2.6, 1.7, 1.12, 0.76);
const float HEIGHT[4] = float[4](1.0, 0.75, 0.5, 0.3);
const float SHIFT[4] = float[4](0.0, 2.3, 4.1, 1.1);

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  float row = uGrid.y - 1.0 - cell.y;
  vec2 center = uOrigin + vec2(cell.x, row) * uGrid.zw + uSlat * 0.5;
  float v = clamp(center.y / uSize.y, 0.0, 1.0);

  vec2 flow = vec2(0.0);
  float ink = 0.0;
  if (uFluid > 0.5) {
    vec2 fluidUv = clamp(vec2(center.x / uSize.x, 1.0 - center.y / uSize.y), 0.0, 1.0);
    flow = texture(tVelocity, fluidUv).xy * uFluidTexel * uSize;
    ink = texture(tInk, fluidUv).x;
  }

  float horizon = mix(8.0, 0.5, uPerspective);
  float depth = (1.0 + horizon) / (v + horizon);
  vec2 world = vec2((center.x - uSize.x * 0.5) / uSize.y * depth, (depth - 1.0) * horizon * 2.2);
  world -= flow * 0.00018 * depth;
  world /= max(uScale, 0.05);

  float meander = 0.55 * sin(dot(world, vec2(0.23, 0.41)) * 0.9 + uTime * 0.13)
    + 0.3 * sin(dot(world, vec2(-0.37, 0.19)) * 1.4 - uTime * 0.09);

  float steep = uChop * 0.45;
  float height = 0.0;
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    float angle = uDirection + TURN[i];
    vec2 heading = vec2(cos(angle), sin(angle));
    float k = 6.2831853 / LENGTH[i];
    float omega = sqrt(9.81 * k) * 0.35;
    float theta = k * dot(world, heading) - omega * uTime + SHIFT[i] + meander * (0.6 + 0.3 * float(i));
    height += HEIGHT[i] * (cos(theta) + steep * cos(2.0 * theta));
    total += HEIGHT[i] * (1.0 + steep);
  }
  float level = clamp(0.5 + 0.5 * height / (total * 0.85), 0.0, 1.0);
  float crest = smoothstep(0.6, 1.0, level);
  float glint = crest * crest * uGlint;

  float haze = mix(1.0, 1.0 - uFog, pow(1.0 - v, 1.4));
  float light = (pow(level, uContrast) + glint * 0.8) * haze;
  float glow = 1.0 - exp(-max(ink, 0.0) * uInk * 1.6);
  light = 1.0 - (1.0 - clamp(light, 0.0, 1.0)) * (1.0 - glow);

  float front = uIntro * 1.35;
  float reveal = 1.0 - smoothstep(front - 0.35, front, v);
  float sweep = exp(-pow((v - front + 0.22) / 0.07, 2.0)) * (1.0 - uIntro);
  light = (light + sweep * 0.8) * reveal;
  light = max(light, 0.045 * reveal);
  float span = mix(1.0 - uStretch, 1.0, level) + glow * 0.3;
  span = clamp(span, 0.08, 1.0) * mix(0.1, 1.0, reveal);
  float tint = clamp(max(glint * 1.4, glow * 0.9) + sweep, 0.0, 1.0);
  float lean = clamp(flow.x / 1400.0, -1.0, 1.0) * uLean * reveal;

  fragColor = vec4(clamp(light, 0.0, 1.0), span, tint, 0.5 + 0.5 * lean);
}
`,Wt=`#version 300 es
precision highp float;
uniform sampler2D tField;
uniform vec2 uSize;
uniform float uDpr;
uniform vec4 uGrid;
uniform vec2 uOrigin;
uniform vec2 uSlat;
uniform float uRound;
uniform float uTilt;
uniform vec3 uColor;
uniform vec3 uGlintColor;
uniform vec4 uBackground;
out vec4 fragColor;

float pill(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 local = p - uOrigin;
  vec2 cell = floor(local / uGrid.zw);
  vec4 background = vec4(uBackground.rgb * uBackground.a, uBackground.a);
  vec4 slat = vec4(0.0);
  int reach = uTilt > 0.0 ? 1 : 0;
  for (int dx = -1; dx <= 1; dx++) {
    if (abs(dx) > reach) continue;
    vec2 neighbour = cell + vec2(float(dx), 0.0);
    if (neighbour.x < 0.0 || neighbour.y < 0.0 || neighbour.x >= uGrid.x || neighbour.y >= uGrid.y) continue;
    vec4 field = texelFetch(tField, ivec2(int(neighbour.x), int(uGrid.y - 1.0 - neighbour.y)), 0);
    vec2 offset = local - neighbour * uGrid.zw - uSlat * 0.5;
    float angle = (field.a - 0.5) * 2.0 * uTilt;
    float c = cos(angle);
    float s = sin(angle);
    vec2 turned = vec2(c * offset.x + s * offset.y, c * offset.y - s * offset.x);
    vec2 halfSize = vec2(uSlat.x * 0.5, uSlat.y * 0.5 * field.g);
    float radius = uRound * min(halfSize.x, halfSize.y);
    float alpha = clamp(0.5 - pill(turned, halfSize, radius) * uDpr, 0.0, 1.0) * field.r;
    if (alpha > slat.a) slat = vec4(mix(uColor, uGlintColor, field.b) * alpha, alpha);
  }
  fragColor = slat + background * (1.0 - slat.a);
}
`,qt=({preset:G="swell",color:F="#A855F7",glintColor:y="#ffffff",backgroundColor:V="#000000",slatWidth:w=10,slatHeight:I=25,gap:je=3,roundness:Qe=.75,scale:Je,speed:Ze,direction:Ke,chop:et,stretch:tt,glint:ot,contrast:rt,perspective:it,fog:lt,interactive:ut=!0,cursorStrength:at=1,cursorSize:nt=40,swirl:st=0,trail:ct=1.4,lean:vt=0,intro:ft=!0,introDuration:dt=1.5,paused:mt=!1,className:pt="",style:gt})=>{let he=(0,T.useRef)(null),U=(0,T.useRef)(null),Z=(0,T.useRef)(null),ht=qe[G]||qe.swell,S=(d,p)=>d??ht[p],xt=(0,T.useMemo)(()=>({color:ge(F,[.66,.33,.97,1]),glintColor:ge(y,[1,1,1,1]),backgroundColor:ge(V,[0,0,0,1])}),[F,y,V]);return(0,T.useEffect)(()=>{U.current={...xt,slatWidth:w,slatHeight:I,gap:je,roundness:Qe,scale:S(Je,"scale"),speed:S(Ze,"speed"),direction:S(Ke,"direction"),chop:S(et,"chop"),stretch:S(tt,"stretch"),glint:S(ot,"glint"),contrast:S(rt,"contrast"),perspective:S(it,"perspective"),fog:S(lt,"fog"),interactive:ut,cursorStrength:at,cursorSize:nt,swirl:st,trail:ct,lean:vt,intro:ft,introDuration:dt,paused:mt},Z.current?.()}),(0,T.useEffect)(()=>{let d=he.current;if(!d)return;let p=new Ne({alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1}),r=p.gl;if(!p.isWebgl2){r.getExtension("WEBGL_lose_context")?.loseContext();return}r.clearColor(0,0,0,0);let b=r.canvas;b.style.display="block",b.style.width="100%",b.style.height="100%",b.setAttribute("aria-hidden","true"),d.appendChild(b);let K=new We(r),s=new Oe(r),yt=!!(r.getExtension("EXT_color_buffer_float")||r.getExtension("EXT_color_buffer_half_float")),D=e=>{r.deleteFramebuffer(e.buffer),r.deleteTexture(e.texture.texture)},C=new Q(r,{width:1,height:1,depth:!1,minFilter:r.NEAREST,magFilter:r.NEAREST}),n={uSize:{value:[1,1]},uGrid:{value:[1,1,1,1]},uOrigin:{value:[0,0]},uSlat:{value:[1,1]},uTime:{value:0},uScale:{value:1},uDirection:{value:0},uChop:{value:.5},uStretch:{value:.3},uGlint:{value:1},uContrast:{value:1},uPerspective:{value:.7},uFog:{value:.5},uIntro:{value:0},tVelocity:{value:s},tInk:{value:s},uFluidTexel:{value:[1,1]},uFluid:{value:0},uInk:{value:1},uLean:{value:.5}},wt=new j(r,{geometry:K,program:new Y(r,{vertex:Xe,fragment:Ot,uniforms:n,depthTest:!1,depthWrite:!1})}),f={tField:{value:C.texture},uSize:{value:[1,1]},uDpr:{value:1},uGrid:{value:[1,1,1,1]},uOrigin:{value:[0,0]},uSlat:{value:[1,1]},uRound:{value:1},uTilt:{value:0},uColor:{value:[1,1,1]},uGlintColor:{value:[1,1,1]},uBackground:{value:[0,0,0,1]}},St=new j(r,{geometry:K,program:new Y(r,{vertex:Xe,fragment:Wt,uniforms:f,depthTest:!1,depthWrite:!1})}),ee={value:[1,1]},E=(e,t)=>new j(r,{geometry:K,program:new Y(r,{vertex:zt,fragment:e,uniforms:{uTexel:ee,...t},depthTest:!1,depthWrite:!1})}),xe=E(Gt,{uTarget:{value:s},uAspect:{value:1},uPoint:{value:[0,0]},uValue:{value:[0,0,0]},uRadius:{value:.01}}),ye=E(It,{uVelocity:{value:s}}),we=E(Ut,{uVelocity:{value:s},uCurl:{value:s},uSwirl:{value:20},uDt:{value:.016}}),Se=E(_t,{uVelocity:{value:s}}),te=E(At,{uPressure:{value:s},uDivergence:{value:s}}),oe=E(Bt,{uPressure:{value:s},uVelocity:{value:s}}),re=E(Ht,{uVelocity:{value:s},uSource:{value:s},uDt:{value:.016},uFade:{value:1}}),M=E(Nt,{uSource:{value:s},uValue:{value:0}}),_=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,g=1,m=1,A=0,ie=performance.now(),Te=0,N=0,O=!0,le=!0,i=null,Fe=0,W=!1,be=0,R=[],h={x:0,y:0,tracked:!1},x=(e,t)=>p.render({scene:e,target:t,clear:!1}),q=(e,t)=>new Q(r,{width:e,height:t,depth:!1,type:r.HALF_FLOAT,format:r.RGBA,internalFormat:r.RGBA16F,minFilter:r.LINEAR,magFilter:r.LINEAR}),ue=(e,t)=>({read:q(e,t),write:q(e,t),swap(){let o=this.read;this.read=this.write,this.write=o}}),Ce=()=>{i&&([i.velocity,i.ink,i.pressure].forEach(e=>{D(e.read),D(e.write)}),D(i.divergence),D(i.curl),i=null)},Tt=()=>{if(!yt)return;let e=g/m,t=Math.max(8,Math.round(e>=1?J*e:J)),o=Math.max(8,Math.round(e>=1?J:J/e));i&&i.width===t&&i.height===o||(Ce(),i={width:t,height:o,velocity:ue(t,o),ink:ue(t,o),pressure:ue(t,o),divergence:q(t,o),curl:q(t,o)},ee.value=[1/t,1/o])},ae=!1,Ft=()=>{g=Math.max(1,d.clientWidth),m=Math.max(1,d.clientHeight),p.dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt(Lt/(g*m))),p.setSize(g,m),Tt()},Ee=()=>{ae=!0,H()},bt=e=>{let t=c(e.slatWidth,1,64),o=c(e.slatHeight,2,240),u=c(e.gap,0,64),l=t+u,a=o+u,v=Math.min(2048,Math.ceil((g+u)/l)+1),k=Math.min(2048,Math.ceil((m+u)/a)+1),L=(g-(v*l-u))/2,se=(m-(k*a-u))/2;(C.width!==v||C.height!==k)&&(D(C),C=new Q(r,{width:v,height:k,depth:!1,minFilter:r.NEAREST,magFilter:r.NEAREST}),f.tField.value=C.texture);let z=Math.min(.42,Math.asin(c((l*1.5-t*.5)/(o*.5),0,1)));return{slatW:t,slatH:o,tilt:z,grid:[v,k,l,a],origin:[L,se]}},B=(e,t,o,u)=>{let l=xe.program.uniforms;l.uTarget.value=e.read.texture,l.uAspect.value=g/m,l.uPoint.value=t,l.uValue.value=o,l.uRadius.value=u,x(xe,e.write),e.swap()},Ct=(e,t,o)=>{if(o.swirl>0){ye.program.uniforms.uVelocity.value=e.velocity.read.texture,x(ye,e.curl);let a=we.program.uniforms;a.uVelocity.value=e.velocity.read.texture,a.uCurl.value=e.curl.texture,a.uSwirl.value=c(o.swirl,0,2)*40,a.uDt.value=t,x(we,e.velocity.write),e.velocity.swap()}Se.program.uniforms.uVelocity.value=e.velocity.read.texture,x(Se,e.divergence),M.program.uniforms.uSource.value=e.pressure.read.texture,M.program.uniforms.uValue.value=.8,x(M,e.pressure.write),e.pressure.swap(),te.program.uniforms.uDivergence.value=e.divergence.texture;for(let a=0;a<kt;a++)te.program.uniforms.uPressure.value=e.pressure.read.texture,x(te,e.pressure.write),e.pressure.swap();oe.program.uniforms.uPressure.value=e.pressure.read.texture,oe.program.uniforms.uVelocity.value=e.velocity.read.texture,x(oe,e.velocity.write),e.velocity.swap();let u=1/c(o.trail,.1,10),l=re.program.uniforms;l.uDt.value=t,l.uVelocity.value=e.velocity.read.texture,l.uSource.value=e.velocity.read.texture,l.uFade.value=u*1.4,x(re,e.velocity.write),e.velocity.swap(),l.uVelocity.value=e.velocity.read.texture,l.uSource.value=e.ink.read.texture,l.uFade.value=u,x(re,e.ink.write),e.ink.swap()},Et=e=>{M.program.uniforms.uValue.value=0,[e.velocity,e.ink,e.pressure].forEach(t=>{M.program.uniforms.uSource.value=t.read.texture,x(M,t.write),t.swap()})},Pe=e=>{if(A=0,ae&&(ae=!1,Ft()),!le)return;let t=U.current,o=Math.min(.05,Math.max(0,(e-ie)/1e3));if(ie=e,!t)return;!t.paused&&!_&&(Te+=o*t.speed),N=t.intro&&!_?N+o/Math.max(.2,t.introDuration):1;let u=Math.min(N,1),l=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;if(i&&R.length){let L=Math.pow(c(t.cursorSize,4,600)/m,2)*.35,se=g/m;for(let[z,$,Pt,Vt,Ie]of R){if(Ie===null){B(i.velocity,[z,$],[Pt*pe,Vt*pe,0],L),B(i.ink,[z,$],[.13,0,0],L);continue}let ce=L*.55,Ue=Math.sqrt(ce*.5)*1.9,_e=pe*.08;for(let ve=0;ve<$e;ve++){let Ae=Ie+ve/$e*Math.PI*2,fe=Math.cos(Ae),de=Math.sin(Ae),Be=[z+fe*Ue/se,$+de*Ue],Dt=[(fe-de)*Math.SQRT1_2*_e,(de+fe)*Math.SQRT1_2*_e,0];B(i.velocity,Be,Dt,ce),B(i.ink,Be,[.75,0,0],ce)}B(i.ink,[z,$],[.45,0,0],L)}R.length=0,W=!0}let a=i!==null&&e<Fe;i&&(a?Ct(i,Math.min(Math.max(o,1/240),1/30),t):W&&(Et(i),W=!1));let v=bt(t);n.uSize.value=[g,m],n.uGrid.value=v.grid,n.uOrigin.value=v.origin,n.uSlat.value=[v.slatW,v.slatH],n.uTime.value=Te,n.uScale.value=t.scale,n.uDirection.value=t.direction*Math.PI/180,n.uChop.value=c(t.chop,0,1.5),n.uStretch.value=c(t.stretch,0,.95),n.uGlint.value=Math.max(0,t.glint),n.uContrast.value=c(t.contrast,.2,4),n.uPerspective.value=c(t.perspective,0,1),n.uFog.value=c(t.fog,0,1),n.uIntro.value=l,n.uFluid.value=a?1:0,n.tVelocity.value=i?i.velocity.read.texture:s,n.tInk.value=i?i.ink.read.texture:s,n.uFluidTexel.value=ee.value,n.uInk.value=c(t.cursorStrength,0,3),n.uLean.value=c(t.lean,0,1),p.render({scene:wt,target:C}),f.uSize.value=[g,m],f.uDpr.value=p.dpr,f.uGrid.value=v.grid,f.uOrigin.value=v.origin,f.uSlat.value=[v.slatW,v.slatH],f.uRound.value=c(t.roundness,0,1),f.uTilt.value=a&&t.lean>0?v.tilt:0,f.uColor.value=t.color.slice(0,3),f.uGlintColor.value=t.glintColor.slice(0,3),f.uBackground.value=t.backgroundColor,p.render({scene:St});let k=!t.paused&&!_&&t.speed!==0||N<1;O&&(k||a||W)&&(A=requestAnimationFrame(Pe))},H=()=>{A||!O||!le||(ie=performance.now(),A=requestAnimationFrame(Pe))},Ve=e=>{let t=d.getBoundingClientRect(),o=e.clientX-t.left,u=e.clientY-t.top,l=Math.max(1,t.width),a=Math.max(1,t.height);return{x:o,y:u,u:o/l,v:1-u/a,h:a,inside:o>=0&&u>=0&&o<=l&&u<=a}},De=(e,t,o,u,l)=>{R.length>32&&R.shift(),R.push([e,t,o,u,l]);let a=U.current;Fe=performance.now()+Math.max(1.5,(a?a.trail:1.4)*5)*1e3,H()},Me=e=>{let t=U.current,o=Ve(e);if(!i||!t||!t.interactive||_||!o.inside){h.tracked=!1;return}h.tracked&&(o.x!==h.x||o.y!==h.y)&&De(o.u,o.v,(o.x-h.x)/o.h,(h.y-o.y)/o.h,null),h.x=o.x,h.y=o.y,h.tracked=!0},Re=e=>{let t=U.current,o=Ve(e);!i||!t||!t.interactive||_||!o.inside||(be+=2.39996,De(o.u,o.v,0,0,be))},ne=()=>{h.tracked=!1},ke=e=>{e.relatedTarget||ne()},Le=()=>{document.hidden||H()};window.addEventListener("pointermove",Me,{passive:!0}),window.addEventListener("pointerdown",Re,{passive:!0}),window.addEventListener("pointerout",ke,{passive:!0}),window.addEventListener("blur",ne),document.addEventListener("visibilitychange",Le);let ze=new ResizeObserver(Ee);ze.observe(d);let Ge=new IntersectionObserver(([e])=>{O=e.isIntersecting,H()});return Ge.observe(d),Z.current=H,Ee(),()=>{le=!1,O=!1,cancelAnimationFrame(A),ze.disconnect(),Ge.disconnect(),window.removeEventListener("pointermove",Me),window.removeEventListener("pointerdown",Re),window.removeEventListener("pointerout",ke),window.removeEventListener("blur",ne),document.removeEventListener("visibilitychange",Le),Z.current=null,Ce(),D(C),r.getExtension("WEBGL_lose_context")?.loseContext(),b.parentNode&&b.parentNode.removeChild(b)}},[]),(0,Ye.jsx)("div",{ref:he,className:`micro-slats ${pt}`.trim(),style:gt})},$t=qt;export{$t as default};
