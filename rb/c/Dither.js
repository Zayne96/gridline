import{a as Ee}from"../chunks/chunk-LFIZQRGP.js";import{c as Q,i as W,k as Ne}from"../chunks/chunk-UWQYACJN.js";W();W();var E=Q(Ne(),1);var ee=Q(Ee(),1),ke={bayer:0,bayer4:1,bayer2:2,halftone:3,lines:4,crosshatch:5,noise:6,none:7},ze={erase:0,reveal:1,ripple:2},L=16,B=4,j=8,We=1.8,Te=1.6,Oe=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ve=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uCell;
uniform float uTime;
uniform float uWaveSpeed;
uniform float uWaveFrequency;
uniform float uWaveAmplitude;
uniform float uScale;
uniform float uContrast;
uniform float uBrightness;
uniform int uEffect;
uniform float uRadius;
uniform float uStrength;
uniform vec3 uTrail[${L}];
uniform int uTrailCount;
uniform vec4 uRipples[${B}];
uniform int uRippleCount;
uniform float uIntro;
uniform float uReach;
out vec4 outColor;

vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float cnoise(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = mod289(Pi);
  vec4 ix = Pi.xzxz;
  vec4 iy = Pi.yyww;
  vec4 fx = Pf.xzxz;
  vec4 fy = Pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x);
  vec2 g10 = vec2(gx.y, gy.y);
  vec2 g01 = vec2(gx.z, gy.z);
  vec2 g11 = vec2(gx.w, gy.w);
  vec4 norm = taylorInvSqrt(vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11)));
  g00 *= norm.x;
  g01 *= norm.y;
  g10 *= norm.z;
  g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x));
  float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z));
  float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fadeXY = fade(Pf.xy);
  vec2 nx = mix(vec2(n00, n01), vec2(n10, n11), fadeXY.x);
  return 2.3 * mix(nx.x, nx.y, fadeXY.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amp * abs(cnoise(p));
    p *= uWaveFrequency;
    amp *= uWaveAmplitude;
  }
  return value;
}

float pattern(vec2 p) {
  vec2 p2 = p - uTime * uWaveSpeed;
  return fbm(p + fbm(p2));
}

void main() {
  vec2 corner = (gl_FragCoord.xy - 0.5) * uCell;
  vec2 uv = corner / uResolution - 0.5;
  uv.x *= uResolution.x / uResolution.y;

  float touch = 0.0;
  for (int i = 0; i < ${L}; i++) {
    if (i >= uTrailCount) break;
    vec3 point = uTrail[i];
    float reach = uRadius * mix(0.55, 1.0, point.z);
    touch = max(touch, point.z * (1.0 - smoothstep(0.0, reach, length(uv - point.xy))));
  }

  vec2 warp = vec2(0.0);
  float ring = 0.0;
  for (int i = 0; i < ${B}; i++) {
    if (i >= uRippleCount) break;
    vec4 ripple = uRipples[i];
    vec2 delta = uv - ripple.xy;
    float dist = length(delta);
    float life = clamp(ripple.z / ${Te.toFixed(2)}, 0.0, 1.0);
    float wave = exp(-pow((dist - ripple.z * 0.9) / 0.07, 2.0)) * (1.0 - life) * (1.0 - life) * ripple.w;
    warp += (dist > 0.0001 ? delta / dist : vec2(0.0)) * wave * 0.035;
    ring += wave;
  }

  if (uEffect == 2 && touch > 0.0) {
    vec3 head = uTrail[0];
    vec2 delta = uv - head.xy;
    float dist = length(delta);
    warp += (dist > 0.0001 ? delta / dist : vec2(0.0)) * sin(dist / max(uRadius, 0.001) * 16.0 - uTime * 7.0) * 0.04 * touch * uStrength;
  }

  float f = pattern((uv + warp) / uScale);
  if (uEffect == 0) f -= 0.5 * touch * uStrength;
  if (uEffect == 1) f += 0.5 * touch * uStrength;
  f += ring * 0.55;
  f = (f - 0.5) * uContrast + 0.5 + uBrightness;
  float show = clamp((uIntro * uReach - length(uv)) / 0.45, 0.0, 1.0);
  float v = clamp(f, 0.0, 1.0) * show * show * (3.0 - 2.0 * show);
  outColor = vec4(floor(v * 255.0) / 255.0, fract(v * 255.0), 0.0, 1.0);
}`,Ge=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uField;
uniform ivec2 uFieldSize;
uniform float uCellDevice;
uniform int uMode;
uniform float uColorNum;
uniform vec3 uWave;
uniform vec3 uBackground;
uniform vec3 uPalette[${j}];
uniform int uPaletteCount;
uniform float uTransparent;
out vec4 outColor;

const float bayer8[64] = float[64](
  0.0 / 64.0, 48.0 / 64.0, 12.0 / 64.0, 60.0 / 64.0, 3.0 / 64.0, 51.0 / 64.0, 15.0 / 64.0, 63.0 / 64.0,
  32.0 / 64.0, 16.0 / 64.0, 44.0 / 64.0, 28.0 / 64.0, 35.0 / 64.0, 19.0 / 64.0, 47.0 / 64.0, 31.0 / 64.0,
  8.0 / 64.0, 56.0 / 64.0, 4.0 / 64.0, 52.0 / 64.0, 11.0 / 64.0, 59.0 / 64.0, 7.0 / 64.0, 55.0 / 64.0,
  40.0 / 64.0, 24.0 / 64.0, 36.0 / 64.0, 20.0 / 64.0, 43.0 / 64.0, 27.0 / 64.0, 39.0 / 64.0, 23.0 / 64.0,
  2.0 / 64.0, 50.0 / 64.0, 14.0 / 64.0, 62.0 / 64.0, 1.0 / 64.0, 49.0 / 64.0, 13.0 / 64.0, 61.0 / 64.0,
  34.0 / 64.0, 18.0 / 64.0, 46.0 / 64.0, 30.0 / 64.0, 33.0 / 64.0, 17.0 / 64.0, 45.0 / 64.0, 29.0 / 64.0,
  10.0 / 64.0, 58.0 / 64.0, 6.0 / 64.0, 54.0 / 64.0, 9.0 / 64.0, 57.0 / 64.0, 5.0 / 64.0, 53.0 / 64.0,
  42.0 / 64.0, 26.0 / 64.0, 38.0 / 64.0, 22.0 / 64.0, 41.0 / 64.0, 25.0 / 64.0, 37.0 / 64.0, 21.0 / 64.0
);

const float bayer4[16] = float[16](
  0.0 / 16.0, 8.0 / 16.0, 2.0 / 16.0, 10.0 / 16.0,
  12.0 / 16.0, 4.0 / 16.0, 14.0 / 16.0, 6.0 / 16.0,
  3.0 / 16.0, 11.0 / 16.0, 1.0 / 16.0, 9.0 / 16.0,
  15.0 / 16.0, 7.0 / 16.0, 13.0 / 16.0, 5.0 / 16.0
);

const float bayer2[4] = float[4](0.0 / 4.0, 2.0 / 4.0, 3.0 / 4.0, 1.0 / 4.0);

float threshold(vec2 cell) {
  if (uMode == 1) {
    ivec2 c = ivec2(mod(cell, 4.0));
    return bayer4[c.y * 4 + c.x];
  }
  if (uMode == 2) {
    ivec2 c = ivec2(mod(cell, 2.0));
    return bayer2[c.y * 2 + c.x];
  }
  if (uMode == 3) {
    vec2 r = vec2(cell.x + cell.y, cell.x - cell.y) * 0.70710678 / 4.0;
    return clamp(length(fract(r) - 0.5) * 1.41421356, 0.0, 0.999);
  }
  if (uMode == 4) {
    return abs(fract(cell.y / 4.0) - 0.5) * 2.0 * 0.999;
  }
  if (uMode == 5) {
    float a = abs(fract((cell.x + cell.y) / 6.0) - 0.5) * 2.0;
    float b = abs(fract((cell.x - cell.y) / 6.0) - 0.5) * 2.0;
    return min(a, b) * 0.999;
  }
  if (uMode == 6) {
    return fract(52.9829189 * fract(dot(cell, vec2(0.06711056, 0.00583715))));
  }
  if (uMode == 7) {
    return 0.25;
  }
  ivec2 c = ivec2(mod(cell, 8.0));
  return bayer8[c.y * 8 + c.x];
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCellDevice);
  vec4 sampleValue = texelFetch(uField, clamp(ivec2(cell), ivec2(0), uFieldSize - 1), 0);
  float f = sampleValue.r + sampleValue.g / 255.0;
  float t = threshold(cell) - 0.25;

  if (uPaletteCount > 1) {
    float n = float(uPaletteCount);
    float v = f + t / (n - 1.0);
    v = clamp(v - mix(0.2, 0.0, smoothstep(0.45, 0.8, v)), 0.0, 1.0);
    int index = int(floor(v * (n - 1.0) + 0.5));
    outColor = vec4(toSrgb(uPalette[index]), 1.0);
    return;
  }

  float levels = max(uColorNum, 1.01) - 1.0;
  if (uTransparent > 0.5) {
    float v = f + t / levels;
    v = clamp(v - mix(0.2, 0.0, smoothstep(0.45, 0.8, v)), 0.0, 1.0);
    float a = floor(v * levels + 0.5) / levels;
    outColor = vec4(toSrgb(uWave) * a, a);
    return;
  }

  float base = dot(uBackground, vec3(0.2126, 0.7152, 0.0722));
  vec3 offset = (uWave - vec3(base)) * f + t / levels;
  float luminance = dot(uBackground + offset, vec3(0.2126, 0.7152, 0.0722));
  offset -= mix(0.2, 0.0, smoothstep(0.45, 0.8, luminance));
  bool rising = dot(uWave, vec3(0.2126, 0.7152, 0.0722)) >= base;
  float lower = rising ? 0.0 : -max(uBackground.r, max(uBackground.g, uBackground.b));
  float upper = rising ? 1.0 - min(uBackground.r, min(uBackground.g, uBackground.b)) : 0.0;
  offset = floor(clamp(offset, lower, upper) * levels + 0.5) / levels;
  outColor = vec4(toSrgb(uBackground + offset), 1.0);
}`,Z=(r,w,x)=>Math.min(x,Math.max(w,r)),we=(r,w,x)=>{let v=r.createShader(w);return v?(r.shaderSource(v,x),r.compileShader(v),r.getShaderParameter(v,r.COMPILE_STATUS)?v:(r.deleteShader(v),null)):null},Re=(r,w)=>{let x=we(r,r.VERTEX_SHADER,Oe),v=we(r,r.FRAGMENT_SHADER,w),f=r.createProgram();if(!x||!v||!f)return null;if(r.attachShader(f,x),r.attachShader(f,v),r.bindAttribLocation(f,0,"aPosition"),r.linkProgram(f),r.deleteShader(x),r.deleteShader(v),!r.getProgramParameter(f,r.LINK_STATUS))return r.deleteProgram(f),null;let U={},O=r.getProgramParameter(f,r.ACTIVE_UNIFORMS);for(let P=0;P<O;P++){let C=r.getActiveUniform(f,P);C&&(U[C.name.replace("[0]","")]=r.getUniformLocation(f,C.name))}return{program:f,uniforms:U}},qe=r=>r<=.04045?r/12.92:Math.pow((r+.055)/1.055,2.4),$e=({waveSpeed:r=.05,waveFrequency:w=3,waveAmplitude:x=.3,waveColor:v=[.5,.5,.5],backgroundColor:f=[0,0,0],colorNum:U=4,pixelSize:O=2,disableAnimation:P=!1,enableMouseInteraction:C=!0,mouseRadius:be=1,ditherMode:Ae="bayer",palette:te,scale:Me=1,contrast:Se=1,brightness:Fe=0,mouseEffect:Pe="erase",mouseStrength:Ce=1,trail:_e=.5,clickRipple:De=!0,intro:Le=!0,dpr:Be,className:re="",style:Ue})=>{let oe=(0,E.useRef)(null),ne=(0,E.useRef)(null),V=(0,E.useRef)(null),ie={waveSpeed:r,waveFrequency:w,waveAmplitude:x,waveColor:v,backgroundColor:f,colorNum:Math.max(2,U),pixelSize:Math.max(1,O),disableAnimation:P,enableMouseInteraction:C,mouseRadius:Math.max(.001,be),mode:ke[Ae]??0,palette:Array.isArray(te)?te.filter(Boolean).slice(0,j):[],scale:Math.max(.05,Me),contrast:Se,brightness:Fe,effect:ze[Pe]??0,mouseStrength:Math.max(0,Ce),trail:Z(_e,0,1),clickRipple:De,intro:Le,dpr:Be},g=(0,E.useRef)(ie);return g.current=ie,(0,E.useEffect)(()=>{let T=oe.current,h=ne.current,e=h?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!T||!h||!e)return;let I=Re(e,Ve),N=Re(e,Ge);if(!I||!N)return;let ae=e.createBuffer(),G=e.createVertexArray();e.bindVertexArray(G),e.bindBuffer(e.ARRAY_BUFFER,ae),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let _=e.createTexture();e.bindTexture(e.TEXTURE_2D,_),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let q=e.createFramebuffer(),b=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),R=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,$=new Map,Y=t=>{if(Array.isArray(t))return[0,1,2].map(u=>Z(Number(t[u])||0,0,1));let a=String(t);if($.has(a))return $.get(a);let c=[0,0,0];if(b){b.clearRect(0,0,1,1),b.fillStyle="#000000",b.fillStyle=a,b.fillRect(0,0,1,1);let[u,z,o]=b.getImageData(0,0,1,1).data;c=[u,z,o].map(s=>qe(s/255))}return $.set(a,c),c},n={width:1,height:1,ratio:1,cell:1,cellCss:1,cols:1,rows:1},l={x:0,y:0,inside:!1,set:!1},d=[],p=[],ce=new Float32Array(L*3),le=new Float32Array(B*4),ue=new Float32Array(j*3),i={time:0,hx:0,hy:0,presence:0,reveal:g.current.intro&&!R?0:1},A=0,M=0,X=!0,se=()=>{let t=g.current;n.cell=Math.max(1,Math.round(t.pixelSize*n.ratio)),n.cellCss=n.cell/n.ratio,n.cols=Math.max(1,Math.ceil(h.width/n.cell)),n.rows=Math.max(1,Math.ceil(h.height/n.cell)),e.bindTexture(e.TEXTURE_2D,_),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n.cols,n.rows,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,q),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,_,0),e.bindFramebuffer(e.FRAMEBUFFER,null)},H=(t,a)=>{let c=n.width/n.height;return[(t/n.width-.5)*c,-(a/n.height-.5)]},K=()=>{let t=g.current;Math.max(1,Math.round(t.pixelSize*n.ratio))!==n.cell&&se();let c=0;for(let m=0;m<d.length&&c<L;m++){let y=d[m];y.weight<=.01||(ce.set([y.x,y.y,y.weight],c*3),c++)}let u=0;for(let m=p.length-1;m>=0&&u<B;m--)le.set([p[m].x,p[m].y,p[m].age,1],u*4),u++;let z=t.intro&&!R?i.reveal*i.reveal*(3-2*i.reveal):1;e.bindVertexArray(G),e.bindFramebuffer(e.FRAMEBUFFER,q),e.viewport(0,0,n.cols,n.rows),e.useProgram(I.program);let o=I.uniforms;e.uniform2f(o.uResolution,h.width/n.ratio,h.height/n.ratio),e.uniform1f(o.uCell,n.cellCss),e.uniform1f(o.uTime,i.time),e.uniform1f(o.uWaveSpeed,t.waveSpeed),e.uniform1f(o.uWaveFrequency,t.waveFrequency),e.uniform1f(o.uWaveAmplitude,t.waveAmplitude),e.uniform1f(o.uScale,t.scale),e.uniform1f(o.uContrast,t.contrast),e.uniform1f(o.uBrightness,t.brightness),e.uniform1i(o.uEffect,t.effect),e.uniform1f(o.uRadius,t.mouseRadius),e.uniform1f(o.uStrength,t.mouseStrength),e.uniform3fv(o.uTrail,ce),e.uniform1i(o.uTrailCount,c),e.uniform4fv(o.uRipples,le),e.uniform1i(o.uRippleCount,u),e.uniform1f(o.uIntro,z),e.uniform1f(o.uReach,.5*Math.hypot(n.width/n.height,1)+.45),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,h.width,h.height),e.useProgram(N.program);let s=N.uniforms;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,_),e.uniform1i(s.uField,0),e.uniform2i(s.uFieldSize,n.cols,n.rows),e.uniform1f(s.uCellDevice,n.cell),e.uniform1i(s.uMode,t.mode),e.uniform1f(s.uColorNum,t.colorNum),e.uniform3fv(s.uWave,Y(t.waveColor));let D=t.backgroundColor==="transparent";e.uniform3fv(s.uBackground,D?[0,0,0]:Y(t.backgroundColor)),e.uniform1f(s.uTransparent,D?1:0),t.palette.forEach((m,y)=>ue.set(Y(m),y*3)),e.uniform3fv(s.uPalette,ue),e.uniform1i(s.uPaletteCount,t.palette.length),e.drawArrays(e.TRIANGLES,0,3)},fe=t=>{if(A=0,!X||document.hidden)return;let a=g.current,c=M?Z((t-M)/1e3,5e-4,.05):1/60;M=t,!a.disableAnimation&&!R&&(i.time+=c);let u=a.enableMouseInteraction&&l.inside&&!R;if(i.presence+=((u?1:0)-i.presence)*(1-Math.exp(-c/(u?.12:.35))),l.set){let[o,s]=H(l.x,l.y),D=1-Math.exp(-c/.06),m=Math.hypot(o-i.hx,s-i.hy);i.hx+=(o-i.hx)*D,i.hy+=(s-i.hy)*D;let y=Math.exp(-c/(.08+a.trail*.7));d.forEach(Ie=>{Ie.weight*=y});let F=d[0];for(!F||Math.hypot(F.x-i.hx,F.y-i.hy)>.012||m>.012?d.unshift({x:i.hx,y:i.hy,weight:i.presence}):(F.x=i.hx,F.y=i.hy,F.weight=i.presence),a.trail<=.001&&(d.length=Math.min(d.length,1));d.length>L||d.length>1&&d[d.length-1].weight<.01;)d.pop()}for(let o=p.length-1;o>=0;o--)p[o].age+=c,p[o].age>=Te&&p.splice(o,1);!a.intro||R?i.reveal=1:i.reveal<1&&(i.reveal=Math.min(1,i.reveal+c/We)),K(),(!a.disableAnimation||i.reveal<1||p.length>0||i.presence>.002||d.some(o=>o.weight>.01))&&!R?A=requestAnimationFrame(fe):M=0},S=()=>{!A&&X&&!document.hidden&&(A=requestAnimationFrame(fe))},J=()=>{let t=g.current,a=Math.max(1,T.clientWidth),c=Math.max(1,T.clientHeight),u=Math.min(t.dpr||window.devicePixelRatio||1,2);n.width=a,n.height=c,h.width=Math.max(1,Math.round(a*u)),h.height=Math.max(1,Math.round(c*u)),n.ratio=h.width/a,se(),K(),S()},de=t=>{let a=T.getBoundingClientRect();if(l.x=t.clientX-a.left,l.y=t.clientY-a.top,l.inside=l.x>=0&&l.y>=0&&l.x<=a.width&&l.y<=a.height,l.inside&&!l.set){let[c,u]=H(l.x,l.y);i.hx=c,i.hy=u,l.set=!0}},me=t=>{de(t),S()},ve=t=>{let a=g.current;if(de(t),!l.inside||!a.clickRipple||R)return;let[c,u]=H(l.x,l.y);p.push({x:c,y:u,age:0}),p.length>B&&p.shift(),S()},k=t=>{t.pointerType!=="mouse"&&(l.inside=!1)},he=()=>{l.inside=!1},pe=()=>{M=0,S()},xe=new ResizeObserver(J);xe.observe(T);let ge=new IntersectionObserver(t=>{X=t.some(a=>a.isIntersecting),X&&(M=0,S())});ge.observe(T),window.addEventListener("pointermove",me,{passive:!0}),window.addEventListener("pointerdown",ve,{passive:!0}),window.addEventListener("pointerup",k,{passive:!0}),window.addEventListener("pointercancel",k,{passive:!0}),document.documentElement.addEventListener("pointerleave",he),document.addEventListener("visibilitychange",pe),J();let ye=g.current.dpr;return V.current=()=>{let t=g.current;if(t.dpr!==ye){ye=t.dpr,J();return}A||K(),S()},()=>{cancelAnimationFrame(A),V.current=null,xe.disconnect(),ge.disconnect(),window.removeEventListener("pointermove",me),window.removeEventListener("pointerdown",ve),window.removeEventListener("pointerup",k),window.removeEventListener("pointercancel",k),document.documentElement.removeEventListener("pointerleave",he),document.removeEventListener("visibilitychange",pe),e.deleteProgram(I.program),e.deleteProgram(N.program),e.deleteBuffer(ae),e.deleteVertexArray(G),e.deleteTexture(_),e.deleteFramebuffer(q),h.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,E.useEffect)(()=>{V.current?.()}),(0,ee.jsx)("div",{ref:oe,className:`dither-container${re?` ${re}`:""}`,style:Ue,children:(0,ee.jsx)("canvas",{ref:ne,className:"dither-canvas","aria-hidden":"true"})})},Ye=$e;export{Ye as default};
