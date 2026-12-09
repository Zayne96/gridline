import{a as se}from"../chunks/chunk-LFIZQRGP.js";import{c as z,i as q,k as Ve}from"../chunks/chunk-UWQYACJN.js";q();q();var v=z(Ve(),1);var ge=z(se(),1),Ye="web-threads-container",We="web-threads-canvas",S=24,A=6,P=3,he=1.6,pe=.05,ue=1.25,He=Math.PI*2,Ke=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,je=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uPhase;
uniform float uClock;
uniform int uCount;
uniform float uFrequency;
uniform float uSpread;
uniform float uTaper;
uniform float uPosition;
uniform float uPinch;
uniform float uNodes;
uniform vec2 uAngle;
uniform float uGlow;
uniform float uFalloff;
uniform float uThickness;
uniform float uBrightness;
uniform float uOpacity;
uniform float uMirror;
uniform float uShimmer;
uniform float uDepth;
uniform float uPulses;
uniform float uFade;
uniform float uGrain;
uniform vec3 uColors[${A}];
uniform int uColorCount;
uniform vec3 uCore;
uniform vec3 uBackground;
uniform float uOpaque;
uniform float uLight;
uniform vec4 uIntro;
uniform float uFocus[${S}];
uniform vec2 uFocusState;
uniform vec4 uSurges[${P}];
out vec4 outColor;

const float PI = 3.14159265;
const float TAU = 6.28318530;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float easeInOut(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
}

vec3 palette(float t) {
  if (uColorCount <= 1) return uColors[0];
  float scaled = clamp(t, 0.0, 1.0) * float(uColorCount - 1);
  int index = int(min(floor(scaled), float(uColorCount - 2)));
  return mix(uColors[index], uColors[index + 1], scaled - float(index));
}

vec2 envelope(float x) {
  float dx = x - uPinch;
  if (uNodes <= 1.0) return vec2(uSpread * abs(dx), uSpread * sign(dx));
  float k = PI * uNodes;
  float c = cos(k * (dx + 0.5));
  return vec2(uSpread * 0.5 * abs(c), -uSpread * 0.5 * k * sin(k * (dx + 0.5)) * sign(c));
}

vec2 space(vec2 p, float aspect) {
  vec2 q = (p - 0.5) * vec2(aspect, 1.0);
  q = vec2(q.x * uAngle.x + q.y * uAngle.y, -q.x * uAngle.y + q.y * uAngle.x);
  return vec2(q.x / aspect + 0.5, q.y + 0.5);
}

float hubAt(float x) {
  if (uNodes <= 1.0) return uPinch;
  float spacing = 1.0 / uNodes;
  return uPinch - 0.5 + (floor((x - uPinch + 0.5) / spacing) + 0.5) * spacing;
}

vec3 thread(float x, float i, float n) {
  float lane = uNodes <= 1.0 ? x - uPinch : (x - uPinch + 0.5) * uNodes - 0.5;
  float side = uMirror > 0.5 ? (mod(floor(lane), 2.0) < 0.5 ? -1.0 : 1.0) : 1.0;
  vec2 env = envelope(x);
  float amp = 1.0 + i * uTaper;
  float shimmer = uShimmer > 0.5 ? sin(uClock * 1.7 + i * 1.3) * 0.35 : 0.0;
  float angle = x * uFrequency + (uPhase + i * TAU / max(n, 1.0)) * side + shimmer;
  float wave = sin(angle);
  float y = uPosition - env.x * amp * wave;
  float slope = -(env.y * amp * wave + env.x * amp * cos(angle) * uFrequency);
  return vec3(y, slope, angle);
}

void main() {
  vec2 p = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 s = space(p, aspect);
  float x = s.x;
  float y = s.y;
  float n = float(uCount);
  float pixel = 1.0 / uResolution.y;
  float hub = hubAt(x);
  float presence = uFocusState.x;
  float settle = uFocusState.y;

  vec3 color = vec3(0.0);
  float energy = 0.0;
  float ink = 0.0;
  vec3 inkColor = vec3(0.0);

  for (int idx = 0; idx < ${S}; idx++) {
    if (idx >= uCount) break;
    float i = float(idx);
    float ci = n > 1.0 ? i / (n - 1.0) : 0.0;

    float head = 2.0;
    float bead = 0.0;
    float born = 1.0;
    if (uIntro.w > 0.5) {
      float progress = clamp((uIntro.x - i * uIntro.y) / uIntro.z, 0.0, 1.0);
      head = mix(-0.06, 1.06, easeInOut(progress));
      bead = sin(PI * progress);
      born = progress > 0.0 ? smoothstep(-0.05, 0.03, head) : 0.0;
    }
    if (born <= 0.0) continue;

    bool tip = x > head;
    vec3 lead = bead > 0.0 || tip ? thread(head, i, n) : vec3(0.0);
    vec3 t = tip ? lead : thread(x, i, n);

    float focus = uFocus[idx];
    float spot = tip ? head : x;
    float twist = uDepth * smoothstep(0.0, 0.07, abs(spot - hubAt(spot)));
    float depth = 0.5 + 0.5 * cos(t.z);
    float front = mix(1.0, 0.3 + 0.7 * depth, twist);
    float width = uThickness * mix(1.0, 0.55 + 0.7 * depth, twist) * (1.0 + 0.3 * focus * presence);

    float d;
    if (tip) {
      float back = head - 0.02;
      vec2 a = vec2(back * aspect, thread(back, i, n).x);
      vec2 b = vec2(head * aspect, lead.x);
      vec2 pa = vec2(x * aspect, y) - a;
      vec2 ba = b - a;
      d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0));
    } else {
      float bend = t.y * smoothstep(0.0, 0.04, abs(x - hub));
      d = abs(y - t.x) / sqrt(1.0 + bend * bend / (aspect * aspect));
    }
    float g = uGlow / pow(max(d / width, pixel * 0.35), uFalloff) * front * born;
    float onLine = exp(-d / (width * 0.012));

    if (bead > 0.0) {
      vec2 near = vec2((x - head) * aspect, y - lead.x);
      g *= 1.0 + bead * 1.6 * exp(-dot(near, near) / 0.0025);
    }

    float light = 0.0;
    for (int k = 0; k < ${P}; k++) {
      vec4 surge = uSurges[k];
      if (surge.w <= 0.0) continue;
      float progress = clamp((surge.y - i * ${pe.toFixed(3)}) / ${he.toFixed(2)}, 0.0, 1.0);
      if (progress <= 0.0 || progress >= 1.0) continue;
      float lead = mix(surge.x, surge.z > 0.0 ? 1.12 : -0.12, easeInOut(progress));
      float along = (x - lead) * surge.z * aspect;
      float trail = along < 0.0 ? exp(along / 0.24) : exp(-along * along / 0.0009);
      light += trail * sin(PI * progress);
    }
    g *= 1.0 + light * (0.12 + 2.8 * onLine);

    if (uPulses > 0.0) {
      float travel = abs(x - hub);
      float pulse = pow(0.5 + 0.5 * sin(travel * 16.0 + uClock * 2.2 + i * 1.9), 24.0);
      g *= 1.0 + uPulses * 5.0 * pulse * onLine;
    }

    float sheen = pow(0.5 + 0.5 * sin(abs(x - hub) * 11.0 + uClock * 1.4), 10.0);
    float lift = focus * presence;
    g *= (1.0 - settle * (1.0 - focus)) * (1.0 + lift * (0.9 + 1.4 * sheen * onLine));

    vec3 tint = mix(palette(ci), uCore, 0.3 * lift);
    color += g * tint;
    energy += g;
    float stroke = smoothstep(0.45, 1.3, g);
    inkColor += tint * stroke;
    ink += stroke;
  }

  float fade = 1.0;
  if (uFade > 0.0) {
    float edge = min(x, 1.0 - x);
    float f = clamp(edge / max(uFade * 0.5, 0.001), 0.0, 1.0);
    fade = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  }
  float core = smoothstep(0.5, 2.2, energy);
  color = mix(color, uCore * energy, core * 0.5);
  color *= uBrightness * fade;
  float alpha = clamp(energy * fade, 0.0, 1.0) * uOpacity;
  float grain = (hash(gl_FragCoord.xy + fract(uClock) * 97.0) - 0.5) * uGrain;

  if (uLight < 0.5) {
    vec3 rgb = max(color * alpha * (1.0 + grain * 2.0), 0.0);
    if (uOpaque > 0.5) {
      outColor = vec4(min(uBackground * (1.0 - alpha) + rgb, 1.0), 1.0);
    } else {
      outColor = vec4(rgb, alpha);
    }
  } else {
    ink *= fade;
    vec3 hue = ink > 0.0001 ? inkColor / ink : palette(0.5);
    float body = clamp(ink, 0.0, 1.0);
    float haze = clamp(1.0 - exp(-energy * fade * 0.3), 0.0, 1.0) * 0.12;
    float focal = smoothstep(2.0, 9.0, energy * fade) * 0.25;
    float cover = clamp((body * 0.9 + (haze + focal) * (1.0 - body)) * (1.0 + grain * 2.0), 0.0, 0.95) * uOpacity;
    vec3 stroke = hue;
    if (uOpaque > 0.5) {
      outColor = vec4(mix(uBackground, stroke, cover), 1.0);
    } else {
      outColor = vec4(stroke * cover, cover);
    }
  }
}`,C=(r,i,u)=>Math.min(u,Math.max(i,r)),Je=(r,i)=>(r%i+i)%i,F=null,X=(r,i)=>{if(r==="transparent")return null;if(typeof document>"u"||(F||(F=document.createElement("canvas").getContext("2d")),!F))return i;F.fillStyle="#000000",F.fillStyle=r;let u=F.fillStyle;if(u.startsWith("#")){let d=parseInt(u.slice(1),16);return[(d>>16&255)/255,(d>>8&255)/255,(d&255)/255]}let s=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(u);return s?s[4]!==void 0&&Number(s[4])===0?null:[Number(s[1])/255,Number(s[2])/255,Number(s[3])/255]:i},ce=r=>Math.min(.12,.9/Math.max(r-1,1)),le=(r,i,u)=>{let s=(r[0]-.5)*i,d=.5-r[1],y=Math.cos(u),w=Math.sin(u);return[(s*y+d*w)/i+.5,-s*w+d*y+.5]},Qe=(r,i,u,s,d)=>{let y=r.nodes<=1?i-r.pinch:(i-r.pinch+.5)*r.nodes-.5,w=r.mirror&&Je(Math.floor(y),2)<.5?-1:1,R=i-r.pinch,T=r.nodes<=1?r.spread*Math.abs(R):r.spread*.5*Math.abs(Math.cos(Math.PI*r.nodes*(R+.5))),I=r.shimmer?Math.sin(d*1.7+u*1.3)*.35:0,O=i*r.frequency+(s+u*He/Math.max(r.count,1))*w+I;return r.position-T*(1+u*r.taper)*Math.sin(O)},fe=(r,i,u)=>{let s=r.createShader(i);return s?(r.shaderSource(s,u),r.compileShader(s),r.getShaderParameter(s,r.COMPILE_STATUS)?s:(r.deleteShader(s),null)):null},de=()=>typeof window<"u"&&(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1);function me({colors:r=["#5227FF","#FF9FFC"],coreColor:i="#FFFFFF",backgroundColor:u="transparent",lightMode:s=!1,threadCount:d=6,speed:y=.2,frequency:w=5,spread:R=.18,taper:T=1,position:I=.5,pinch:O=.5,nodes:xe=1,angle:ve=0,glow:be=.02,falloff:ye=.6,thickness:we=1.1,brightness:Ce=.6,opacity:Fe=1,depth:Me=0,pulses:ke=0,mirror:Ae=!0,shimmer:Se=!1,fade:Pe=0,grain:L=.05,intro:Re=!0,mouseInteraction:Ee=!0,mouseStrength:qe=.5,pulseOnClick:Te=!0,paused:Ie=!1,dpr:Oe=2,className:Le="",style:Ne}){let V=(0,v.useRef)(null),$=r.join("|"),Y=(0,v.useMemo)(()=>$.split("|").slice(0,A).map(g=>X(g,[1,1,1])??[1,1,1]),[$]),Be=(0,v.useMemo)(()=>X(i,[1,1,1])??[1,1,1],[i]),_e=(0,v.useMemo)(()=>X(u,null),[u]),W={palette:Y.length?Y:[[1,1,1]],core:Be,paper:_e,lightMode:s,count:C(Math.round(d),1,S),speed:y,frequency:w,spread:R,taper:T,position:I,pinch:O,nodes:C(Math.round(xe),1,6),angle:ve*Math.PI/180,glow:Math.max(0,be),falloff:Math.max(.05,ye),thickness:Math.max(.05,we),brightness:Math.max(0,Ce),opacity:C(Fe,0,1),depth:C(Me,0,1),pulses:Math.max(0,ke),mirror:Ae,shimmer:Se,fade:C(Pe,0,1),grain:typeof L=="number"?Math.max(0,L):L?.05:0,intro:Re,mouseInteraction:Ee,mouseStrength:C(qe,0,1),pulseOnClick:Te,paused:Ie,dpr:Math.max(.5,Oe)},M=(0,v.useRef)(W);return M.current=W,(0,v.useEffect)(()=>{let g=V.current;if(!g)return;let x=document.createElement("canvas");x.className=We,g.appendChild(x);let e=x.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance"});if(!e){x.remove();return}let N=fe(e,e.VERTEX_SHADER,Ke),B=fe(e,e.FRAGMENT_SHADER,je),h=e.createProgram();if(!N||!B||!h){x.remove();return}if(e.attachShader(h,N),e.attachShader(h,B),e.bindAttribLocation(h,0,"aPosition"),e.linkProgram(h),e.deleteShader(N),e.deleteShader(B),!e.getProgramParameter(h,e.LINK_STATUS)){e.deleteProgram(h),x.remove();return}let Ge=["uResolution","uPhase","uClock","uCount","uFrequency","uSpread","uTaper","uPosition","uPinch","uNodes","uAngle","uGlow","uFalloff","uThickness","uBrightness","uOpacity","uMirror","uShimmer","uDepth","uPulses","uFade","uGrain","uColors","uColorCount","uCore","uBackground","uOpaque","uLight","uIntro","uFocus","uFocusState","uSurges"],a={};Ge.forEach(n=>{a[n]=e.getUniformLocation(h,n)});let H=e.createVertexArray();e.bindVertexArray(H);let K=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,K),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.useProgram(h);let _=new Float32Array(A*3),G=new Float32Array(P*4),E=new Float32Array(S),t={width:1,height:1,phase:0,clock:0,last:0,raf:0,visible:!1,introAt:-1,pointer:[.5,.5],inside:!1,presence:0,settle:0,target:-1,surges:[],quiet:0,seen:null},j=()=>{let n=M.current,o=Math.min(window.devicePixelRatio||1,n.dpr),c=Math.max(1,Math.round(g.clientWidth*o)),l=Math.max(1,Math.round(g.clientHeight*o));c===t.width&&l===t.height||(t.quiet=0,t.width=c,t.height=l,x.width=c,x.height=l)},J=n=>(n.count-1)*ce(n.count)+ue,De=(n,o,c)=>{let l=n.mouseInteraction&&t.inside;if(l){let m=t.width/Math.max(t.height,1),[D,ze]=le(t.pointer,m,n.angle),ae=-1,ie=1/0;for(let k=0;k<n.count;k++){let U=Math.abs(Qe(n,D,k,t.phase,c?0:t.clock)-ze),Xe=k===t.target?.11:.085;U<Xe&&U<ie&&(ae=k,ie=U)}t.target=ae}else t.target=-1;let p=1-Math.exp(-o/.22),f=0;for(let m=0;m<S;m++){let D=m===t.target?1:0;E[m]+=(D-E[m])*p,f=Math.max(f,E[m])}t.presence+=((l?1:0)-t.presence)*(1-Math.exp(-o/.3));let b=n.mouseStrength*.65*f*t.presence;return t.settle+=(b-t.settle)*(1-Math.exp(-o/.3)),f>.002||t.presence>.002||t.settle>.002},Ue=n=>{let o=M.current,c=t.introAt<0?0:t.clock-t.introAt,l=o.intro&&!n&&c<J(o);e.viewport(0,0,t.width,t.height),e.uniform2f(a.uResolution,t.width,t.height),e.uniform1f(a.uPhase,t.phase),e.uniform1f(a.uClock,n?0:t.clock),e.uniform1i(a.uCount,o.count),e.uniform1f(a.uFrequency,o.frequency),e.uniform1f(a.uSpread,o.spread),e.uniform1f(a.uTaper,o.taper),e.uniform1f(a.uPosition,o.position),e.uniform1f(a.uPinch,o.pinch),e.uniform1f(a.uNodes,o.nodes),e.uniform2f(a.uAngle,Math.cos(o.angle),Math.sin(o.angle)),e.uniform1f(a.uGlow,o.glow*Math.sqrt(6/Math.max(o.count,6))),e.uniform1f(a.uFalloff,o.falloff),e.uniform1f(a.uThickness,o.thickness),e.uniform1f(a.uBrightness,o.brightness),e.uniform1f(a.uOpacity,o.opacity),e.uniform1f(a.uMirror,o.mirror?1:0),e.uniform1f(a.uShimmer,o.shimmer&&!n?1:0),e.uniform1f(a.uDepth,o.depth),e.uniform1f(a.uPulses,o.pulses),e.uniform1f(a.uFade,o.fade),e.uniform1f(a.uGrain,o.grain),_.fill(0),o.palette.slice(0,A).forEach((f,b)=>_.set(f,b*3)),e.uniform3fv(a.uColors,_),e.uniform1i(a.uColorCount,Math.min(o.palette.length,A)),e.uniform3f(a.uCore,o.core[0],o.core[1],o.core[2]);let p=o.paper??[0,0,0];e.uniform3f(a.uBackground,p[0],p[1],p[2]),e.uniform1f(a.uOpaque,o.paper?1:0),e.uniform1f(a.uLight,o.lightMode?1:0),e.uniform4f(a.uIntro,c,ce(o.count),ue,l?1:0),e.uniform1fv(a.uFocus,E),e.uniform2f(a.uFocusState,t.presence*(.4+.6*o.mouseStrength),t.settle),G.fill(0),t.surges.slice(-P).forEach((f,b)=>{G.set([f.x,t.clock-f.at,f.direction,1],b*4)}),e.uniform4fv(a.uSurges,G),e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)},Q=n=>{if(t.raf=requestAnimationFrame(Q),!t.visible||document.hidden){t.last=n;return}let o=M.current,c=t.last?Math.min((n-t.last)/1e3,.1):1/60;t.last=n;let l=de();t.clock+=c,t.introAt<0&&(t.introAt=t.clock),!o.paused&&!l&&(t.phase+=c*o.speed);let p=De(o,c,l);t.surges=t.surges.filter(m=>t.clock-m.at<he+(o.count-1)*pe);let f=o.paused||l,b=t.surges.length>0||o.intro&&!l&&t.clock-t.introAt<J(o)||p;t.seen!==o||b||!f?t.quiet=0:t.quiet+=1,t.seen=o,!(t.quiet>3)&&(j(),Ue(l))},Z=n=>{let o=g.getBoundingClientRect();return{x:(n.clientX-o.left)/Math.max(o.width,1),y:(n.clientY-o.top)/Math.max(o.height,1),inside:n.clientX>=o.left&&n.clientX<=o.right&&n.clientY>=o.top&&n.clientY<=o.bottom}},ee=n=>{let o=Z(n);t.inside=o.inside,o.inside&&(t.pointer=[o.x,o.y])},te=()=>{t.inside=!1},oe=n=>{let o=M.current;if(!o.pulseOnClick||n.button!==0||de()||n.target instanceof Element&&n.target.closest('a, button, input, textarea, select, label, [role="button"]'))return;let c=Z(n);if(!c.inside)return;let l=t.width/Math.max(t.height,1),[p]=le([c.x,c.y],l,o.angle),f=p<=o.pinch?1:-1;t.surges.push({x:p,direction:f,at:t.clock}),t.surges.length>P&&t.surges.shift()},ne=new IntersectionObserver(n=>{t.visible=n.some(o=>o.isIntersecting)});ne.observe(g);let re=new ResizeObserver(()=>{t.quiet=0});return re.observe(g),j(),window.addEventListener("pointermove",ee,{passive:!0}),window.addEventListener("pointerdown",oe),document.documentElement.addEventListener("pointerleave",te),t.raf=requestAnimationFrame(Q),()=>{cancelAnimationFrame(t.raf),ne.disconnect(),re.disconnect(),window.removeEventListener("pointermove",ee),window.removeEventListener("pointerdown",oe),document.documentElement.removeEventListener("pointerleave",te),e.deleteProgram(h),e.deleteBuffer(K),e.deleteVertexArray(H),e.getExtension("WEBGL_lose_context")?.loseContext(),x.remove()}},[]),(0,ge.jsx)("div",{ref:V,className:[Ye,Le].filter(Boolean).join(" "),style:Ne})}export{me as default};
