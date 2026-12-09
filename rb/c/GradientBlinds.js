import{a as he}from"../chunks/chunk-LFIZQRGP.js";import{c as H,i as N,k as We}from"../chunks/chunk-UWQYACJN.js";N();N();var x=H(We(),1);var X=H(he(),1),P=8,K=4,Be=1.8,U=1.6,ze=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,He=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uAngle;
uniform float uNoise;
uniform float uBlindCount;
uniform float uSpotlightRadius;
uniform float uSpotlightSoftness;
uniform float uSpotlightOpacity;
uniform float uMirror;
uniform float uDistort;
uniform float uShineFlip;
uniform vec3 uColors[8];
uniform int uColorCount;
uniform float uLightMode;
uniform float uShine;
uniform float uRelief;
uniform float uGlow;
uniform float uSway;
uniform float uSwayTime;
uniform float uHover;
uniform vec4 uWaves[4];
uniform float uIntro;
uniform float uGrainTime;
uniform vec3 uLightColor;
uniform float uPerspective;
uniform float uGradientShift;

out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec2 rotate2D(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c) * p;
}

vec2 blindSpace(vec2 uv0) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = uv0 * 2.0 - 1.0;
  p.x *= aspect;
  vec2 pr = rotate2D(p, uAngle);
  pr.x /= aspect;
  vec2 uv = pr * 0.5 + 0.5;
  if (abs(uPerspective) > 0.001) {
    float k = uPerspective * 2.2;
    uv.x = (exp(k * uv.x) - 1.0) / (exp(k) - 1.0);
  }
  if (uDistort > 0.0) {
    float a = uv.y * 6.0;
    float b = uv.x * 6.0;
    float w = 0.01 * uDistort;
    uv.x += sin(a) * w;
    uv.y += cos(b) * w;
  }
  return uv;
}

vec3 gradientColor(float t) {
  float tt = clamp(t, 0.0, 1.0);
  int count = max(uColorCount, 2);
  float scaled = tt * float(count - 1);
  int seg = min(int(floor(scaled)), count - 2);
  float f = scaled - float(seg);
  if (tt >= 1.0) return uColors[count - 1];
  return mix(uColors[seg], uColors[seg + 1], f);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv0 = frag / uResolution;
  vec2 uvMod = blindSpace(uv0);

  float count = max(uBlindCount, 1.0);
  float stripePhase = uvMod.x * count;
  float pixel = max(fwidth(stripePhase), 1e-5);

  float t = uvMod.x;
  if (uGradientShift != 0.0) {
    t = 1.0 - abs(1.0 - fract((t + uGradientShift) * 0.5) * 2.0);
  }
  if (uMirror > 0.5) {
    t = 1.0 - abs(1.0 - 2.0 * fract(t));
  }
  vec3 base = gradientColor(t);

  vec2 offset = uMouse / uResolution;
  float d = length(uv0 - offset);
  float r = max(uSpotlightRadius, 1e-4);
  float spot = (1.0 - 2.0 * pow(d / r, uSpotlightSoftness)) * uSpotlightOpacity;

  float slat = floor(stripePhase);
  float s = stripePhase - slat;
  float stripeAA = clamp(count * 1.25 / min(uResolution.x, uResolution.y), 0.001, 0.12);
  float edgeBlend = 1.0 - smoothstep(0.0, stripeAA, min(s, 1.0 - s));
  float across = mix(s, 0.5, edgeBlend);
  float ramp = uShineFlip > 0.5 ? 1.0 - across : across;

  float unit = min(uResolution.x, uResolution.y);
  float reach = max(uSpotlightRadius, 0.05) * unit;
  vec2 toLight = uMouse - frag;
  float nearLight = exp(-dot(toLight, toLight) / (reach * reach));

  float tilt = 0.0;
  float pulse = 0.0;
  if (uSway > 0.0) {
    tilt += uSway * 0.5 * sin(uSwayTime * 0.9 + slat * 0.55) * (0.6 + 0.4 * sin(uSwayTime * 0.37 + slat * 0.21));
  }
  tilt += uHover * nearLight * 0.7;
  float aspect = uResolution.x / uResolution.y;
  for (int i = 0; i < 4; i++) {
    vec4 wave = uWaves[i];
    if (wave.w <= 0.0) continue;
    float age = uTime - wave.z;
    if (age < 0.0 || age > ${U.toFixed(2)}) continue;
    float life = age / ${U.toFixed(2)};
    vec2 origin = blindSpace(wave.xy / uResolution);
    float slats = abs(slat + 0.5 - origin.x * count);
    float front = age * max(count, 4.0) * 0.95;
    float k = (slats - front) / (0.8 + life * 1.2);
    float along = (uvMod.y - origin.y) / max(0.42 + life * 0.5, 0.01);
    float fade = (1.0 - life) * (1.0 - life);
    float ring = exp(-k * k) * exp(-along * along) * fade * smoothstep(0.0, 0.2, age);
    tilt += ring * 0.9;
    pulse += ring;
  }
  if (uIntro < 1.0) {
    float settle = smoothstep(0.0, 1.0, clamp(uIntro * 1.5 - uv0.x * 0.5, 0.0, 1.0));
    tilt -= (1.0 - settle) * 1.2;
  }

  float edge = ramp;
  float calm = 1.0 - 0.6 * clamp(spot, 0.0, 1.0);
  ramp = pow(clamp(ramp, 0.0, 1.0), exp(tilt * 0.9));
  ramp *= 1.0 - 0.3 * min(pulse, 1.0) * calm;
  float crease = uRelief * 0.38 * smoothstep(0.62, 1.0, ramp);
  float sheen = uShine * exp(-pow((edge - 0.035) / 0.07, 2.0)) * (0.3 + 0.7 * nearLight) * (1.0 - edgeBlend);

  vec3 lit = spot > 0.0 ? uLightColor * spot : vec3(spot);
  lit += uLightColor * min(pulse, 1.0) * 0.35 * calm;
  vec3 revealSignal = lit + base - vec3(ramp + crease);

  vec3 col;
  if (uLightMode > 0.5) {
    vec3 luma = vec3(0.2126, 0.7152, 0.0722);
    float peak = max(base.r, max(base.g, base.b));
    float low = min(base.r, min(base.g, base.b));
    float chroma = (peak - low) / max(peak, 0.0001);
    vec3 hue = base / max(peak, 0.0001);
    hue = clamp(mix(vec3(dot(hue, luma)), hue, 1.3), 0.0, 1.0);
    hue *= mix(1.0, 0.82, smoothstep(0.55, 0.9, dot(hue, luma)));
    vec3 tint = mix(base, hue, smoothstep(0.06, 0.28, chroma));
    vec3 revealed = clamp(revealSignal, 0.0, 1.0);
    float coverage = max(revealed.r, max(revealed.g, revealed.b));
    float stroke = 1.0 - smoothstep(pixel, pixel * 2.2, edge);
    col = mix(vec3(1.0), tint, 0.72 * smoothstep(0.0, 1.0, coverage));
    col = mix(col, tint * 0.85, stroke * clamp(coverage * 1.5, 0.0, 1.0) * 0.7);
    col = mix(col, vec3(1.0), clamp(sheen, 0.0, 1.0) * 0.5);
    float grain = max(0.5 * (hash(frag + uGrainTime) + hash(frag.yx + uGrainTime * 1.7)) - 0.5, 0.0);
    col = clamp(col - vec3(grain * uNoise * 0.12 * coverage), 0.0, 1.0);
  } else {
    vec3 haze = base * uGlow * 0.4 * smoothstep(0.0, 1.0, spot) * (0.4 + 0.6 * ramp);
    col = revealSignal + haze + mix(base, uLightColor, 0.45) * sheen * 0.7;
    vec3 over = max(col - 0.8, 0.0);
    col = min(col, vec3(0.8)) + 0.2 * (1.0 - exp(-over / 0.2));
    float luma = dot(clamp(col, 0.0, 1.0), vec3(0.2126, 0.7152, 0.0722));
    float grain = 0.5 * (hash(frag + uGrainTime) + hash(frag.yx + uGrainTime * 1.7)) - 0.5;
    col += grain * uNoise * (0.45 + 0.55 * smoothstep(0.0, 0.5, luma));
  }

  float presence = smoothstep(0.0, 0.65, uIntro);
  col = uLightMode > 0.5 ? mix(vec3(1.0), col, presence) : col * presence;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,g=(i,s,f)=>Math.min(f,Math.max(s,i)),de=(i,s,f)=>{let r=i.createShader(s);return r?(i.shaderSource(r,f),i.compileShader(r),i.getShaderParameter(r,i.COMPILE_STATUS)?r:(i.deleteShader(r),null)):null},Ke=i=>{let s=de(i,i.VERTEX_SHADER,ze),f=de(i,i.FRAGMENT_SHADER,He),r=i.createProgram();if(!s||!f||!r)return null;if(i.attachShader(r,s),i.attachShader(r,f),i.linkProgram(r),i.deleteShader(s),i.deleteShader(f),!i.getProgramParameter(r,i.LINK_STATUS))return i.deleteProgram(r),null;let m={},V=i.getProgramParameter(r,i.ACTIVE_UNIFORMS);for(let C=0;C<V;C++){let F=i.getActiveUniform(r,C);if(!F)continue;let I=F.name.replace(/\[0\]$/,"");m[I]=i.getUniformLocation(r,I)}return{program:r,uniforms:m}},ve=i=>{let s=String(i||"").replace("#","").padEnd(6,"0"),f=parseInt(s.slice(0,2),16)/255,r=parseInt(s.slice(2,4),16)/255,m=parseInt(s.slice(4,6),16)/255;return[f||0,r||0,m||0]},pe=i=>{let s=(i&&i.length?i:["#FF9FFC","#5227FF"]).slice(0,P);for(s.length===1&&s.push(s[0]);s.length<P;)s.push(s[s.length-1]);let f=new Float32Array(P*3);for(let m=0;m<P;m++)f.set(ve(s[m]),m*3);let r=Math.max(2,Math.min(P,i?.length??2));return{flat:f,count:r}},Ue=({className:i="",style:s,dpr:f,paused:r=!1,gradientColors:m,angle:V=0,noise:C=.3,blindCount:F=16,blindMinWidth:I=60,mouseDampening:ge=.15,mirrorGradient:xe=!1,spotlightRadius:ye=.5,spotlightSoftness:we=1,spotlightOpacity:Se=1,distortAmount:be=0,shineDirection:Me="left",lightColor:Ce="#ffffff",perspective:Re=0,gradientSpeed:Ae=0,shine:Le=.4,relief:Ee=.5,glow:Te=.4,sway:Pe=.35,speed:Fe=1,hoverTilt:Ie=.6,clickEffect:ke="ripple",idle:Ge="drift",intro:De=!0,mixBlendMode:$="lighten",lightMode:Y=!1})=>{let j=(0,x.useRef)(null),J=(0,x.useRef)(null),W=(0,x.useRef)(null),_e=(m&&m.length?m:["#FF9FFC","#5227FF"]).join(","),Q={paused:r,colorKey:_e,gradientColors:m,angle:V,noise:g(C,0,2),blindCount:Math.max(1,F||1),blindMinWidth:I,mouseDampening:Math.max(0,ge),mirrorGradient:xe,spotlightRadius:ye,spotlightSoftness:we,spotlightOpacity:Se,distortAmount:be,shineDirection:Me,lightColor:Ce,perspective:g(Re,-1,1),gradientSpeed:Ae,shine:g(Le,0,2),relief:g(Ee,0,1),glow:g(Te,0,2),sway:g(Pe,0,1),speed:g(Fe,0,4),hoverTilt:g(Ie,0,1.5),clickEffect:ke,idle:Ge,intro:De,lightMode:Y,dpr:f},y=(0,x.useRef)(Q);return y.current=Q,(0,x.useEffect)(()=>{let S=j.current,p=J.current,t=p?.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1});if(!S||!p||!t)return;let k=Ke(t);if(!k)return;let n=k.uniforms,Z=t.createVertexArray(),b=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,l={width:1,height:1,ratio:1,count:1},d={x:0,y:0,inside:!1},o={x:0,y:0,vx:0,vy:0,tx:0,ty:0,ready:!1},v=new Float32Array(K*4),q=0,G=0,R=0,M=0,B=0,ee=0,A=y.current.intro&&!b?0:1,te="",z=pe(y.current.gradientColors),L=0,E=0,D=!0,Oe=e=>{if(e.blindMinWidth&&e.blindMinWidth>0){let a=Math.max(1,Math.floor(l.width/e.blindMinWidth));return Math.max(1,e.blindCount?Math.min(e.blindCount,a):a)}return Math.max(1,e.blindCount)},oe=()=>{let e=y.current;te!==e.colorKey&&(z=pe(e.gradientColors),te=e.colorKey),t.viewport(0,0,p.width,p.height),t.useProgram(k.program),t.bindVertexArray(Z),t.uniform2f(n.uResolution,p.width,p.height),t.uniform1f(n.uTime,R),t.uniform2f(n.uMouse,o.x*l.ratio,(l.height-o.y)*l.ratio),t.uniform1f(n.uAngle,e.angle*Math.PI/180),t.uniform1f(n.uNoise,e.noise),t.uniform1f(n.uBlindCount,Oe(e)),t.uniform1f(n.uSpotlightRadius,e.spotlightRadius),t.uniform1f(n.uSpotlightSoftness,e.spotlightSoftness),t.uniform1f(n.uSpotlightOpacity,e.spotlightOpacity),t.uniform1f(n.uMirror,e.mirrorGradient?1:0),t.uniform1f(n.uDistort,e.distortAmount),t.uniform1f(n.uShineFlip,e.shineDirection==="right"?1:0),t.uniform3fv(n.uColors,z.flat),t.uniform1i(n.uColorCount,z.count),t.uniform1f(n.uLightMode,e.lightMode?1:0),t.uniform1f(n.uShine,e.shine),t.uniform1f(n.uRelief,e.relief),t.uniform1f(n.uGlow,e.glow),t.uniform1f(n.uSway,b?0:e.sway),t.uniform1f(n.uSwayTime,M),t.uniform1f(n.uHover,G*e.hoverTilt),t.uniform4fv(n.uWaves,v),t.uniform1f(n.uIntro,A),t.uniform1f(n.uGrainTime,ee),t.uniform3fv(n.uLightColor,ve(e.lightColor||"#ffffff")),t.uniform1f(n.uPerspective,e.perspective),t.uniform1f(n.uGradientShift,B),t.drawArrays(t.TRIANGLES,0,3),t.bindVertexArray(null)},Ne=e=>{d.inside?(o.tx=d.x,o.ty=d.y):e.idle==="center"?(o.tx=l.width/2,o.ty=l.height/2):e.idle==="drift"&&!b&&(o.tx=l.width*(.5+.22*Math.sin(M*.23)+.05*Math.sin(M*.61+1.3)),o.ty=l.height*(.5+.16*Math.sin(M*.31+.7)+.04*Math.sin(M*.83)))},Ve=(e,a)=>{let u=e.mouseDampening;if(u<=0){o.x=o.tx,o.y=o.ty,o.vx=0,o.vy=0;return}let h=2.4/u,T=h*h,c=2*h,_=Math.max(1,Math.ceil(a/.008)),O=a/_;for(let me=0;me<_;me++)o.vx+=(T*(o.tx-o.x)-c*o.vx)*O,o.vy+=(T*(o.ty-o.y)-c*o.vy)*O,o.x+=o.vx*O,o.y+=o.vy*O},ie=()=>{let e=y.current;l.width=Math.max(1,S.clientWidth),l.height=Math.max(1,S.clientHeight),l.ratio=Math.min(e.dpr||window.devicePixelRatio||1,2),p.width=Math.max(1,Math.round(l.width*l.ratio)),p.height=Math.max(1,Math.round(l.height*l.ratio)),o.ready||(o.ready=!0,o.x=o.tx=l.width/2,o.y=o.ty=l.height/2),oe(),w()},ne=e=>{if(L=0,!D||document.hidden)return;let a=y.current,u=E?g((e-E)/1e3,.001,1/20):1/60;if(E=e,a.paused)return;R+=u,b||(M+=u*a.speed,B=(B+u*a.gradientSpeed*.06)%2),ee=Math.floor(R*24)*17.13,A<1&&(A=Math.min(1,A+u/Be)),G+=((d.inside?1:0)-G)*(1-Math.exp(-u/.35)),Ne(a),Ve(a,u);for(let c=0;c<K;c++)v[c*4+3]>0&&R-v[c*4+2]>U&&(v[c*4+3]=0);oe(),(Math.abs(o.tx-o.x)>.05||Math.abs(o.ty-o.y)>.05||Math.abs(o.vx)+Math.abs(o.vy)>.05||Math.abs((d.inside?1:0)-G)>.002||A<1||v.some((c,_)=>_%4===3&&c>0)||!b&&(a.noise>0||a.gradientSpeed!==0||a.sway>0&&a.speed>0||a.idle==="drift"&&!d.inside))&&(L=requestAnimationFrame(ne))};function w(){!L&&D&&!document.hidden&&(E=0,L=requestAnimationFrame(ne))}let ae=e=>{let a=S.getBoundingClientRect(),u=e.clientX-a.left,h=e.clientY-a.top;return{x:u,y:h,inside:u>=0&&h>=0&&u<=a.width&&h<=a.height}},re=e=>{let{x:a,y:u,inside:h}=ae(e);d.x=a,d.y=u,d.inside=h,h&&w()},se=e=>{let a=y.current,{x:u,y:h,inside:T}=ae(e);if(!T||b||a.clickEffect!=="ripple")return;let c=q*4;v[c]=u*l.ratio,v[c+1]=(l.height-h)*l.ratio,v[c+2]=R,v[c+3]=1,q=(q+1)%K,w()},le=()=>{d.inside=!1,w()},ue=()=>{E=0,w()},ce=new ResizeObserver(ie);ce.observe(S);let fe=new IntersectionObserver(e=>{D=e.some(a=>a.isIntersecting),D&&w()});return fe.observe(S),window.addEventListener("pointermove",re,{passive:!0}),window.addEventListener("pointerdown",se,{passive:!0}),document.documentElement.addEventListener("pointerleave",le),document.addEventListener("visibilitychange",ue),ie(),W.current=w,()=>{cancelAnimationFrame(L),W.current=null,ce.disconnect(),fe.disconnect(),window.removeEventListener("pointermove",re),window.removeEventListener("pointerdown",se),document.documentElement.removeEventListener("pointerleave",le),document.removeEventListener("visibilitychange",ue),t.deleteVertexArray(Z),t.deleteProgram(k.program),p.isConnected||t.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,x.useEffect)(()=>{W.current?.()}),(0,X.jsx)("div",{ref:j,className:`gradient-blinds-container${i?` ${i}`:""}`,style:{...!Y&&$?{mixBlendMode:$}:null,...s},children:(0,X.jsx)("canvas",{ref:J,className:"gradient-blinds-canvas","aria-hidden":"true"})})},Xe=Ue;export{Xe as default};
