import{a as qe}from"../chunks/chunk-LFIZQRGP.js";import{c as de,i as Z,k as gt}from"../chunks/chunk-UWQYACJN.js";Z();Z();var _=de(gt(),1);var he=de(qe(),1),A=10,Rt=1.8,Mt={square:0,circle:1,triangle:2,diamond:3,cross:4,ring:5},Et={none:0,grow:1,reveal:2},pe=(a,i)=>(Math.floor(a)/2+Math.floor(i)*Math.floor(i)*.75)%1,wt=(a,i)=>(pe(a/4,i/4)*.25+pe(a/2,i/2))*.25+pe(a,i),Tt=Array.from({length:64},(a,i)=>wt(i%8,Math.floor(i/8)).toFixed(6)).join(", "),bt=-6,St=10,At=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,He=`
const float RANGE_MIN = ${bt.toFixed(1)};
const float RANGE_MAX = ${St.toFixed(1)};

vec2 pack16(float value) {
  float x = floor(clamp((value - RANGE_MIN) / (RANGE_MAX - RANGE_MIN), 0.0, 1.0) * 65535.0 + 0.5);
  float hi = floor(x / 256.0);
  return vec2(hi, x - hi * 256.0) / 255.0;
}

float unpack16(vec2 c) {
  float x = floor(c.x * 255.0 + 0.5) * 256.0 + floor(c.y * 255.0 + 0.5);
  return RANGE_MIN + x / 65535.0 * (RANGE_MAX - RANGE_MIN);
}
`,Ft=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform float uTime;
uniform float uPixelSize;
uniform float uScale;
uniform float uDensity;
uniform int uEnableRipples;
uniform float uRippleSpeed;
uniform float uRippleThickness;
uniform float uRippleIntensity;
uniform vec2 uClickPos[${A}];
uniform float uClickAge[${A}];
uniform ivec2 uOrigin;
uniform vec2 uDrift;
uniform int uHover;
uniform vec2 uMouse;
uniform float uMouseRadius;
uniform float uMousePresence;
uniform float uIntro;
uniform sampler2D uPrev;
uniform float uDecay;
uniform float uFresh;

out vec4 outCell;
${He}
float hash11(float n) { return fract(sin(n) * 43758.5453); }

float vnoise(vec3 p) {
  vec3 ip = floor(p);
  vec3 fp = fract(p);
  float n000 = hash11(dot(ip + vec3(0.0, 0.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n100 = hash11(dot(ip + vec3(1.0, 0.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n010 = hash11(dot(ip + vec3(0.0, 1.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n110 = hash11(dot(ip + vec3(1.0, 1.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n001 = hash11(dot(ip + vec3(0.0, 0.0, 1.0), vec3(1.0, 57.0, 113.0)));
  float n101 = hash11(dot(ip + vec3(1.0, 0.0, 1.0), vec3(1.0, 57.0, 113.0)));
  float n011 = hash11(dot(ip + vec3(0.0, 1.0, 1.0), vec3(1.0, 57.0, 113.0)));
  float n111 = hash11(dot(ip + vec3(1.0, 1.0, 1.0), vec3(1.0, 57.0, 113.0)));
  vec3 w = fp * fp * fp * (fp * (fp * 6.0 - 15.0) + 10.0);
  float x00 = mix(n000, n100, w.x);
  float x10 = mix(n010, n110, w.x);
  float x01 = mix(n001, n101, w.x);
  float x11 = mix(n011, n111, w.x);
  float y0 = mix(x00, x10, w.y);
  float y1 = mix(x01, x11, w.y);
  return mix(y0, y1, w.z) * 2.0 - 1.0;
}

float fbm2(vec2 uv, float t) {
  vec3 p = vec3(uv * uScale, t);
  float amp = 1.0;
  float freq = 1.0;
  float sum = 1.0;
  for (int i = 0; i < 5; ++i) {
    sum += amp * vnoise(p * freq);
    freq *= 1.25;
    amp *= 1.0;
  }
  return sum * 0.5 + 0.5;
}

void main() {
  ivec2 texel = ivec2(gl_FragCoord.xy);
  float aspectRatio = uResolution.x / uResolution.y;
  float cellPixelSize = 8.0 * uPixelSize;
  vec2 cellId = vec2(texel + uOrigin);
  vec2 cellCoord = cellId * cellPixelSize;
  vec2 uv = cellCoord / uResolution * vec2(aspectRatio, 1.0);

  float base = fbm2(uv + uDrift, uTime * 0.05);
  base = base * 0.5 - 0.65;
  float feed = base + (uDensity - 0.5) * 0.3;
  if (uEnableRipples == 1) {
    for (int i = 0; i < ${A}; ++i) {
      vec2 pos = uClickPos[i];
      if (pos.x < 0.0) continue;
      vec2 cuv = (((pos - uResolution * 0.5 - cellPixelSize * 0.5) / uResolution)) * vec2(aspectRatio, 1.0);
      float t = max(uClickAge[i], 0.0);
      float r = distance(uv, cuv);
      float waveR = uRippleSpeed * t;
      float ring = exp(-pow((r - waveR) / uRippleThickness, 2.0));
      float atten = exp(-1.0 * t) * exp(-10.0 * r);
      feed = max(feed, ring * atten * uRippleIntensity);
    }
  }

  if (uIntro < 1.0) {
    vec2 center = (-cellPixelSize * 0.5 / uResolution) * vec2(aspectRatio, 1.0);
    float reach = length(vec2(aspectRatio, 1.0)) * 0.5 + 0.2;
    float eased = 1.0 - pow(1.0 - uIntro, 2.4);
    float front = eased * reach;
    float r = distance(uv, center);
    float shown = smoothstep(front + 0.04, front - 0.06, r);
    float ring = exp(-pow((r - front) / 0.07, 2.0)) * (1.0 - uIntro);
    feed = mix(-1.0, feed, shown);
    feed = max(feed, ring * 1.4);
  }

  float brush = 0.0;
  if (uHover > 0) {
    vec2 d = (cellCoord + cellPixelSize * 0.5 + uResolution * 0.5 - uMouse) / max(uMouseRadius, 1.0);
    brush = exp(-dot(d, d)) * uMousePresence;
  }
  vec4 prev = texelFetch(uPrev, texel, 0) * (1.0 - uFresh);
  float trail = max(brush, max(prev.a * uDecay - 1.0 / 255.0, 0.0));
  if (uHover == 2) feed += trail * 0.9;

  outCell = vec4(pack16(feed), clamp((feed + 0.5) * 0.5, 0.0, 1.0), trail);
}`,Ct=`#version 300 es
precision highp float;
precision highp int;

uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec2 uResolution;
uniform float uTime;
uniform float uClock;
uniform float uPixelSize;
uniform float uPixelJitter;
uniform float uEdgeFade;
uniform int uShapeType;
uniform sampler2D uCells;
uniform ivec2 uOrigin;
uniform ivec2 uCellCount;
uniform float uSoftness;
uniform float uSmoothing;
uniform float uGlow;
uniform float uTwinkle;
uniform float uLightMode;
uniform float uTransparent;
uniform float uNoise;
uniform int uHover;
uniform mat3 uPlane;
uniform float uTilted;

out vec4 fragColor;
${He}
const float BAYER[64] = float[64](${Tt});

vec2 gDx;
vec2 gDy;

float aaFrom(vec2 grad) {
  return abs(dot(grad, gDx)) + abs(dot(grad, gDy));
}

float maskSquare(vec2 p, float cov, float soft) {
  if (soft <= 0.0) return cov;
  float side = 0.5 * sqrt(clamp(cov, 0.0, 1.0));
  vec2 c = p - 0.5;
  vec2 q = abs(c) - side;
  float d = max(q.x, q.y);
  vec2 grad = q.x > q.y ? vec2(sign(c.x), 0.0) : vec2(0.0, sign(c.y));
  float aa = max(aaFrom(grad), 1e-4);
  return 1.0 - smoothstep(-aa * 0.5, aa * 0.5, d);
}

float maskCircle(vec2 p, float cov) {
  float r = sqrt(cov) * 0.25;
  vec2 c = p - 0.5;
  float len = length(c);
  float d = len - r;
  float aa = 0.5 * aaFrom(c / max(len, 1e-5));
  return cov * (1.0 - smoothstep(-aa, aa, d * 2.0));
}

float maskTriangle(vec2 p, vec2 id, float cov) {
  bool flip = mod(id.x + id.y, 2.0) > 0.5;
  if (flip) p.x = 1.0 - p.x;
  float r = sqrt(cov);
  float d = p.y - r * (1.0 - p.x);
  float aa = max(aaFrom(vec2(flip ? -r : r, 1.0)), 1e-4);
  return cov * clamp(0.5 - d / aa, 0.0, 1.0);
}

float maskDiamond(vec2 p, float cov) {
  float r = sqrt(cov) * 0.564;
  return step(abs(p.x - 0.49) + abs(p.y - 0.49), r);
}

float maskCross(vec2 p, float cov) {
  float s = sqrt(clamp(cov, 0.0, 1.0));
  vec2 c = p - 0.5;
  vec2 q = abs(c);
  float arm = 0.42 * s;
  float bar = 0.13 * s + 0.02;
  float a1 = max(q.x - arm, q.y - bar);
  float a2 = max(q.x - bar, q.y - arm);
  float d = min(a1, a2);
  bool horizontal = a1 < a2 ? q.x - arm > q.y - bar : q.x - bar > q.y - arm;
  vec2 grad = horizontal ? vec2(sign(c.x), 0.0) : vec2(0.0, sign(c.y));
  float aa = max(aaFrom(grad), 1e-4);
  return 1.0 - smoothstep(-aa * 0.5, aa * 0.5, d);
}

float maskRing(vec2 p, float cov) {
  float s = sqrt(clamp(cov, 0.0, 1.0));
  vec2 c = p - 0.5;
  float len = length(c);
  float d = abs(len - 0.3 * s) - 0.09 * s;
  vec2 grad = sign(len - 0.3 * s) * c / max(len, 1e-5);
  float aa = max(aaFrom(grad), 1e-4);
  return 1.0 - smoothstep(-aa * 0.5, aa * 0.5, d);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float pixelSize = uPixelSize;
  vec2 screen = gl_FragCoord.xy;
  vec4 empty = uTransparent < 0.5 ? vec4(vec3(uLightMode > 0.5 ? 1.0 : 0.0), 1.0) : vec4(0.0);

  float lod = 0.0;
  float depthFade = 1.0;
  if (uTilted > 0.5) {
    vec3 plane = uPlane * vec3(screen.x, uResolution.y - screen.y, 1.0);
    screen = vec2(plane.x, uResolution.y * plane.z - plane.y) / max(plane.z, 1e-4);
    float footprint = length(fwidth(screen));
    lod = smoothstep(0.3, 0.85, footprint / pixelSize);
    depthFade = (1.0 - smoothstep(0.45, 1.0, footprint / (8.0 * pixelSize))) * step(0.0, plane.z);
  }

  vec2 fragCoord = screen - uResolution * 0.5;
  gDx = dFdx(fragCoord) / pixelSize;
  gDy = dFdy(fragCoord) / pixelSize;
  if (depthFade <= 0.0) {
    fragColor = empty;
    return;
  }

  float cellPixelSize = 8.0 * pixelSize;
  vec2 cellId = floor(fragCoord / cellPixelSize);
  ivec2 texel = clamp(ivec2(cellId) - uOrigin, ivec2(0), uCellCount - 1);
  vec2 smoothAt = (fragCoord / cellPixelSize - vec2(uOrigin)) / vec2(uCellCount);
  vec4 blended = texture(uCells, smoothAt);
  float smoothFeed = blended.b * 2.0 - 0.5;
  float feed = smoothFeed;
  float trail = uHover == 1 ? blended.a : 0.0;
  if (uSmoothing < 1.0) {
    vec4 cell = texelFetch(uCells, texel, 0);
    feed = mix(unpack16(cell.rg), smoothFeed, uSmoothing);
    if (uHover == 1) trail = mix(cell.a, blended.a, uSmoothing);
  }

  if (feed < -0.12 * uSoftness && smoothFeed < 0.2 && (lod <= 0.0 || smoothFeed <= 0.0)) {
    fragColor = empty;
    return;
  }

  vec2 pixelId = floor(fragCoord / pixelSize);
  vec2 pixelUV = fragCoord / pixelSize - pixelId;
  ivec2 cellBits = ivec2(mod(pixelId, 8.0));
  float bayer = BAYER[cellBits.y * 8 + cellBits.x] - 0.5;
  float margin = feed + bayer - 0.5;
  float bw = uSoftness > 0.0 ? smoothstep(-0.12 * uSoftness, 0.12 * uSoftness, margin) : step(0.0, margin);

  float h = uPixelJitter > 0.0 || uTwinkle > 0.0 ? fract(sin(dot(pixelId, vec2(127.1, 311.7))) * 43758.5453) : 0.5;
  float jitterScale = 1.0 + (h - 0.5) * uPixelJitter;
  float heat = max(trail, clamp((feed - 1.0) * 2.5, 0.0, 1.0) * min(uGlow * 2.0, 1.0));
  float coverage = bw * jitterScale * (1.0 + heat * 0.35);
  float M;
  float area;
  if (uShapeType == 1) {
    M = maskCircle(pixelUV, coverage);
    area = 0.196;
  } else if (uShapeType == 2) {
    M = maskTriangle(pixelUV, pixelId, coverage);
    area = 0.5;
  } else if (uShapeType == 3) {
    M = maskDiamond(pixelUV, coverage);
    area = 0.62;
  } else if (uShapeType == 4) {
    M = maskCross(pixelUV, coverage);
    area = 0.41;
  } else if (uShapeType == 5) {
    M = maskRing(pixelUV, coverage);
    area = 0.41;
  } else {
    M = maskSquare(pixelUV, coverage, uSoftness);
    area = 1.0;
  }
  if (lod > 0.0) {
    float average = clamp(smoothFeed, 0.0, 1.0) * area * (1.0 + heat * 0.35);
    M = mix(M, average, lod);
  }

  if (uTwinkle > 0.0) {
    float rate = 1.5 + 3.0 * fract(h * 7.31);
    float wave = 0.5 + 0.5 * sin(uClock * rate + h * 37.0);
    M *= 1.0 - uTwinkle * 0.55 * wave * wave;
  }

  float density = clamp(smoothFeed, 0.0, 1.0);
  float glow = 0.0;
  if (uGlow > 0.0) {
    float bloom = smoothstep(0.2, 1.0, density);
    glow = bloom * bloom * uGlow * (uLightMode > 0.5 ? 0.12 : 0.22) * depthFade;
  }

  float fade = depthFade;
  if (uEdgeFade > 0.0) {
    vec2 norm = gl_FragCoord.xy / uResolution;
    vec2 edgeA = clamp(norm / uEdgeFade, 0.0, 1.0);
    vec2 edgeB = clamp((1.0 - norm) / uEdgeFade, 0.0, 1.0);
    vec2 sa = edgeA * edgeA * edgeA * (edgeA * (edgeA * 6.0 - 15.0) + 10.0);
    vec2 sb = edgeB * edgeB * edgeB * (edgeB * (edgeB * 6.0 - 15.0) + 10.0);
    fade *= sa.x * sa.y * sb.x * sb.y;
  }
  M = clamp(M, 0.0, 1.0) * fade;
  glow *= fade;

  float hot = clamp(heat, 0.0, 1.0);
  float tone = smoothstep(0.3, 1.0, density) * 0.85;
  vec3 color = mix(uColor, uAccent, max(tone, hot));
  vec3 lit = uLightMode > 0.5 ? color * (1.0 - 0.35 * hot) : mix(color, vec3(1.0), 0.45 * hot);
  if (uNoise > 0.0) {
    float n = hash(floor(gl_FragCoord.xy) + floor(uTime * 60.0));
    lit = clamp(lit + (n - 0.5) * uNoise, 0.0, 1.0);
  }

  vec3 haze = uLightMode > 0.5 ? mix(color, vec3(1.0), 0.35) : color;
  float alpha = M + glow * (1.0 - M);
  vec3 premul = lit * M + haze * glow * (1.0 - M);
  if (uTransparent < 0.5) {
    vec3 paper = vec3(uLightMode > 0.5 ? 1.0 : 0.0);
    fragColor = vec4(premul + paper * (1.0 - alpha), 1.0);
    return;
  }
  fragColor = vec4(premul, alpha);
}`,k=(a,i,l)=>Math.min(l,Math.max(i,a)),Ge=(a,i,l)=>{let n=a.createShader(i);return n?(a.shaderSource(n,l),a.compileShader(n),a.getShaderParameter(n,a.COMPILE_STATUS)?n:(a.deleteShader(n),null)):null},Oe=(a,i)=>{let l=Ge(a,a.VERTEX_SHADER,At),n=Ge(a,a.FRAGMENT_SHADER,i),c=a.createProgram();if(!l||!n||!c)return null;if(a.attachShader(c,l),a.attachShader(c,n),a.linkProgram(c),a.deleteShader(l),a.deleteShader(n),!a.getProgramParameter(c,a.LINK_STATUS))return a.deleteProgram(c),null;let y={},T=a.getProgramParameter(c,a.ACTIVE_UNIFORMS);for(let R=0;R<T;R++){let E=a.getActiveUniform(c,R);if(!E)continue;let b=E.name.replace(/\[0\]$/,"");y[b]=a.getUniformLocation(c,b)}return{program:c,uniforms:y}},ee=new Map,$e=a=>{let i=String(a),l=ee.get(i);if(l)return l;let n=Pt(a);return ee.size>64&&ee.clear(),ee.set(i,n),n},Pt=a=>{let i=String(a||"#ffffff").replace("#","").trim();(i.length===3||i.length===4)&&(i=i.slice(0,3).split("").map(n=>n+n).join(""));let l=parseInt(i.slice(0,6),16);return Number.isNaN(l)?[1,1,1]:[(l>>16&255)/255,(l>>8&255)/255,(l&255)/255]},kt=()=>{if(typeof window<"u"&&window.crypto?.getRandomValues){let a=new Uint32Array(1);return window.crypto.getRandomValues(a),a[0]/4294967295}return Math.random()},_t=a=>{let[i,l,n,c,y,T,R,E,b]=a,N=y*b-T*E,$=-(c*b-T*R),V=c*E-y*R,S=i*N+l*$+n*V||1;return[N/S,-(l*b-n*E)/S,(l*T-n*y)/S,$/S,(i*b-n*R)/S,-(i*T-n*c)/S,V/S,-(i*E-l*R)/S,(i*y-l*c)/S]},Ve=(a,i)=>{let l=new Array(9);for(let n=0;n<3;n++)for(let c=0;c<3;c++)l[n*3+c]=a[n*3]*i[c]+a[n*3+1]*i[3+c]+a[n*3+2]*i[6+c];return l},It=(a,i,l,n)=>{let c=a*Math.PI/180,y=i*Math.PI/180,T=Math.max(l,n)*1.25,R=l/2,E=n/2,b=[Math.cos(y),0,0,Math.sin(c)*Math.sin(y),Math.cos(c),0,Math.sin(y)*Math.cos(c)/T,-Math.sin(c)/T,1],N=Ve(Ve([1,0,R,0,1,E,0,0,1],b),[1,0,-R,0,1,-E,0,0,1]);return _t(N)},Dt=({variant:a="square",pixelSize:i=3,color:l="#B497CF",accentColor:n,className:c,style:y,patternScale:T=2,patternDensity:R=1,pixelSizeJitter:E=0,enableRipples:b=!0,rippleIntensityScale:N=1,rippleThickness:$=.1,rippleSpeed:V=.3,autoPauseOffscreen:S=!0,speed:Ye=.5,transparent:Ke=!0,edgeFade:Je=.5,noiseAmount:We=0,softness:je=.6,smoothing:Qe=1,glow:Ze=.4,twinkle:et=.25,drift:tt=.2,driftAngle:ot=30,hoverEffect:at="reveal",hoverRadius:it=140,autoRipple:rt=0,tiltX:nt=0,tiltY:lt=0,intro:ct=!0,variation:ft,lightMode:st=!1,dpr:ut})=>{let ve=(0,_.useRef)(null),xe=(0,_.useRef)(null),te=(0,_.useRef)(null),ge={variant:Mt[a]??0,pixelSize:Math.max(.5,i),color:l,accentColor:n||l,patternScale:T,patternDensity:R,pixelSizeJitter:E,enableRipples:b,rippleIntensityScale:N,rippleThickness:Math.max(.001,$),rippleSpeed:V,autoPauseOffscreen:S,speed:Ye,transparent:Ke,edgeFade:k(Je,0,1),noiseAmount:We,softness:k(je,0,1),smoothing:k(Qe,0,1),glow:k(Ze,0,2),twinkle:k(et,0,1),drift:tt,driftAngle:ot,hoverEffect:Et[at]??0,hoverRadius:Math.max(10,it),autoRipple:Math.max(0,rt),tiltX:k(nt,-70,70),tiltY:k(lt,-70,70),intro:ct,variation:ft,lightMode:st,dpr:ut},P=(0,_.useRef)(ge);return P.current=ge,(0,_.useEffect)(()=>{let z=ve.current,m=xe.current,e=m?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!z||!m||!e)return;let H=Oe(e,Ft),Y=Oe(e,Ct);if(!H||!Y)return;let p=H.uniforms,d=Y.uniforms,oe=e.createVertexArray(),mt=t=>{let o=e.createTexture();return e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,1,1,0,e.RGBA,e.UNSIGNED_BYTE,null),o},X=[0,1].map(()=>{let t=mt(e.LINEAR),o=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),{texture:t,framebuffer:o}});e.bindFramebuffer(e.FRAMEBUFFER,null);let I=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,f={width:1,height:1,ratio:1,plane:null,tiltKey:""},g={x:0,y:0,w:1,h:1,key:""},F={x:0,y:0,inside:!1},w={x:0,y:0,ready:!1},U=new Float32Array(A*2).fill(-1),ye=new Float32Array(A),ae=new Float32Array(A),B=0,q=0,ie=!0,Re=P.current.variation,dt=typeof Re=="number"?Re*37:kt()*1e3,Me=0,K=0,J=0,Ee=0,we=0,L=P.current.intro&&!I?0:1,re=1.2,G=0,W=0,j=!0,Q=0,Te=t=>dt+Me*t.speed,be=t=>{let r=8*(t.pixelSize*f.ratio),s=m.width,u=m.height,x=-s/2,v=s/2,C=-u/2,M=u/2;if(f.plane){let ue=[[0,0],[s,0],[0,u],[s,u],[s/2,0],[s/2,u],[0,u/2],[s,u/2]];x=1/0,v=-1/0,C=1/0,M=-1/0;for(let[vt,xt]of ue){let[me,Be]=ne(vt,xt);me<-1e5||(x=Math.min(x,me-s/2),v=Math.max(v,me-s/2),C=Math.min(C,Be-u/2),M=Math.max(M,Be-u/2))}Number.isFinite(x)||(x=-s/2,v=s/2,C=-u/2,M=u/2)}let h=r,le=Math.floor((x-h)/r),pt=Math.floor((v+h)/r),ce=Math.floor((C-h)/r),ht=Math.floor((M+h)/r),fe=Math.max(1,Math.min(2048,pt-le+1)),se=Math.max(1,Math.min(2048,ht-ce+1)),Xe=`${le}:${ce}:${fe}:${se}`;if(Xe!==g.key){g.key=Xe,g.x=le,g.y=ce,g.w=fe,g.h=se;for(let ue of X)e.bindTexture(e.TEXTURE_2D,ue.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,fe,se,0,e.RGBA,e.UNSIGNED_BYTE,null);ie=!0}},O=new Float32Array(A*2),Se=(t,o)=>{for(let v=0;v<A;v++){if(U[v*2]<0){O[v*2]=-1,O[v*2+1]=-1;continue}let[C,M]=ne(U[v*2],U[v*2+1]);O[v*2]=Math.max(C,0),O[v*2+1]=M}let[r,s]=ne(w.x,w.y),u=X[q],x=X[1-q];e.bindFramebuffer(e.FRAMEBUFFER,x.framebuffer),e.viewport(0,0,g.w,g.h),e.disable(e.BLEND),e.useProgram(H.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,u.texture),e.uniform1i(p.uPrev,0),e.uniform2f(p.uResolution,m.width,m.height),e.uniform1f(p.uTime,Te(t)),e.uniform1f(p.uPixelSize,t.pixelSize*f.ratio),e.uniform1f(p.uScale,t.patternScale),e.uniform1f(p.uDensity,t.patternDensity),e.uniform1i(p.uEnableRipples,t.enableRipples?1:0),e.uniform1f(p.uRippleSpeed,t.rippleSpeed),e.uniform1f(p.uRippleThickness,t.rippleThickness),e.uniform1f(p.uRippleIntensity,t.rippleIntensityScale),e.uniform2fv(p.uClickPos,O),e.uniform1fv(p.uClickAge,ae),e.uniform2i(p.uOrigin,g.x,g.y),e.uniform2f(p.uDrift,Ee,we),e.uniform1i(p.uHover,t.hoverEffect),e.uniform2f(p.uMouse,r,s),e.uniform1f(p.uMouseRadius,t.hoverRadius*f.ratio),e.uniform1f(p.uMousePresence,J),e.uniform1f(p.uIntro,L),e.uniform1f(p.uDecay,o),e.uniform1f(p.uFresh,ie?1:0),e.bindVertexArray(oe),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),q=1-q,ie=!1},Ae=()=>{let t=P.current;if(e.viewport(0,0,m.width,m.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(Y.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,X[q].texture),e.uniform1i(d.uCells,0),e.uniform3fv(d.uColor,$e(t.color)),e.uniform3fv(d.uAccent,$e(t.accentColor)),e.uniform2f(d.uResolution,m.width,m.height),e.uniform1f(d.uTime,Te(t)),e.uniform1f(d.uClock,K),e.uniform1f(d.uPixelSize,t.pixelSize*f.ratio),e.uniform1f(d.uPixelJitter,t.pixelSizeJitter),e.uniform1f(d.uEdgeFade,t.edgeFade),e.uniform1i(d.uShapeType,t.variant),e.uniform2i(d.uOrigin,g.x,g.y),e.uniform2i(d.uCellCount,g.w,g.h),e.uniform1f(d.uSoftness,t.softness),e.uniform1f(d.uSmoothing,t.smoothing),e.uniform1f(d.uGlow,t.glow),e.uniform1f(d.uTwinkle,I?0:t.twinkle),e.uniform1f(d.uLightMode,t.lightMode?1:0),e.uniform1f(d.uTransparent,t.transparent?1:0),e.uniform1f(d.uNoise,t.noiseAmount),e.uniform1i(d.uHover,t.hoverEffect),e.uniform1f(d.uTilted,f.plane?1:0),f.plane){let o=f.plane;e.uniformMatrix3fv(d.uPlane,!1,[o[0],o[3],o[6],o[1],o[4],o[7],o[2],o[5],o[8]])}e.bindVertexArray(oe),e.drawArrays(e.TRIANGLES,0,3),e.bindVertexArray(null)},ne=(t,o)=>{let r=f.plane;if(!r)return[t,o];let s=m.height,u=s-o,x=r[6]*t+r[7]*u+r[8];return x<=1e-4?[-1e6,-1e6]:[(r[0]*t+r[1]*u+r[2])/x,s-(r[3]*t+r[4]*u+r[5])/x]},Fe=t=>{f.plane=t.tiltX||t.tiltY?It(t.tiltX,t.tiltY,m.width,m.height):null,f.tiltKey=`${t.tiltX}:${t.tiltY}:${m.width}:${m.height}`},Ce=()=>{let t=P.current;f.width=Math.max(1,z.clientWidth),f.height=Math.max(1,z.clientHeight),f.ratio=Math.min(t.dpr||window.devicePixelRatio||1,2),m.width=Math.max(1,Math.round(f.width*f.ratio)),m.height=Math.max(1,Math.round(f.height*f.ratio)),w.ready||(w.ready=!0,w.x=m.width/2,w.y=m.height/2),Fe(t),be(t),Se(t,0),Ae(),D()},Pe=t=>{G=0;let o=P.current;if(!j&&o.autoPauseOffscreen||document.hidden)return;let r=W?k((t-W)/1e3,0,1/20):0;if(W=t,I||(Me+=r),K+=r,!I&&o.drift){let h=o.driftAngle*Math.PI/180;Ee+=Math.cos(h)*o.drift*r*.05,we+=Math.sin(h)*o.drift*r*.05}!I&&o.enableRipples&&o.autoRipple>0&&L>=1&&(re-=r,re<=0&&(re=o.autoRipple*(.7+Math.random()*.6),Ie((.15+Math.random()*.7)*f.width,(.15+Math.random()*.7)*f.height)));for(let h=0;h<A;h++)ae[h]=(K-ye[h])*.5;let s=F.x*f.ratio,u=(f.height-F.y)*f.ratio,x=1-Math.exp(-r/.08);F.inside&&(w.x+=(s-w.x)*x,w.y+=(u-w.y)*x),J+=((F.inside?1:0)-J)*(1-Math.exp(-r/.25)),`${o.tiltX}:${o.tiltY}:${m.width}:${m.height}`!==f.tiltKey&&Fe(o),be(o);let C=o.hoverEffect?Math.exp(-r/.45):0;Se(o,C),Ae(),L<1&&(L=Math.min(1,L+r/Rt));let M=!I&&(o.speed!==0||o.drift!==0||o.twinkle>0||o.autoRipple>0&&o.enableRipples);M=M||L<1||J>.001;for(let h=0;h<A;h++)M=M||U[h*2]>=0&&ae[h]<8;Q=M?0:Q+r,Q<1.5&&(G=requestAnimationFrame(Pe))};function D(){Q=0,!G&&(j||!P.current.autoPauseOffscreen)&&!document.hidden&&(W=0,G=requestAnimationFrame(Pe))}let ke=t=>{let o=z.getBoundingClientRect(),r=t.clientX-o.left,s=t.clientY-o.top;return{x:r,y:s,inside:r>=0&&s>=0&&r<=o.width&&s<=o.height}},_e=t=>{let{x:o,y:r,inside:s}=ke(t),u=F.inside;F.inside=s,s&&(F.x=o,F.y=r,u||(w.x=o*f.ratio,w.y=(f.height-r)*f.ratio)),(s||u)&&D()};function Ie(t,o){U[B*2]=t*f.ratio,U[B*2+1]=(f.height-o)*f.ratio,ye[B]=K,B=(B+1)%A,D()}let De=t=>{let o=P.current,{x:r,y:s,inside:u}=ke(t);!u||I||!o.enableRipples||Ie(r,s)},Ne=()=>{F.inside=!1,D()},ze=()=>D(),Ue=new ResizeObserver(Ce);Ue.observe(z);let Le=new IntersectionObserver(t=>{j=t.some(o=>o.isIntersecting),j&&D()});return Le.observe(z),window.addEventListener("pointermove",_e,{passive:!0}),window.addEventListener("pointerdown",De,{passive:!0}),document.documentElement.addEventListener("pointerleave",Ne),document.addEventListener("visibilitychange",ze),Ce(),te.current=D,()=>{cancelAnimationFrame(G),te.current=null,Ue.disconnect(),Le.disconnect(),window.removeEventListener("pointermove",_e),window.removeEventListener("pointerdown",De),document.documentElement.removeEventListener("pointerleave",Ne),document.removeEventListener("visibilitychange",ze);for(let t of X)e.deleteTexture(t.texture),e.deleteFramebuffer(t.framebuffer);e.deleteVertexArray(oe),e.deleteProgram(H.program),e.deleteProgram(Y.program),m.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,_.useEffect)(()=>{te.current?.()}),(0,he.jsx)("div",{ref:ve,className:`pixel-blast-container${c?` ${c}`:""}`,style:y,"aria-label":"PixelBlast interactive background",children:(0,he.jsx)("canvas",{ref:xe,className:"pixel-blast-canvas","aria-hidden":"true"})})},Nt=Dt;export{Nt as default};
