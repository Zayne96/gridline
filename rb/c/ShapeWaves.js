import{a as wt,b as bt,d as ee,e as zt,f as ze,g as De,h as te,i as St}from"../chunks/chunk-YPGMRZVC.js";import{a as yt}from"../chunks/chunk-LFIZQRGP.js";import{c as Oe,i as be,k as Ct}from"../chunks/chunk-UWQYACJN.js";be();be();var f=Oe(Ct(),1);var $e=Oe(yt(),1),Bt={mixed:0,squares:1,circles:2,triangles:3},$t=2,Ht=1024,Wt=32,Nt=.1,Ce=1/60,Gt=.42,Ut=.94,Xt=.972,Vt=.01,Mt=.2,Be=.3,Et=.16,re=1+Be+Et+Mt,Yt=`
fn mod289v3(x: vec3f) -> vec3f { return x - floor(x * (1.0 / 289.0)) * 289.0; }
fn mod289v4(x: vec4f) -> vec4f { return x - floor(x * (1.0 / 289.0)) * 289.0; }
fn permute(x: vec4f) -> vec4f { return mod289v4(((x * 34.0) + 10.0) * x); }
fn taylorInvSqrt(r: vec4f) -> vec4f { return 1.79284291400159 - 0.85373472095314 * r; }
fn fadeCurve(t: vec3f) -> vec3f { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

fn cnoise(P: vec3f) -> f32 {
  var Pi0 = floor(P);
  var Pi1 = Pi0 + vec3f(1.0);
  Pi0 = mod289v3(Pi0);
  Pi1 = mod289v3(Pi1);
  let Pf0 = fract(P);
  let Pf1 = Pf0 - vec3f(1.0);
  let ix = vec4f(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  let iy = vec4f(Pi0.yy, Pi1.yy);
  let iz0 = Pi0.zzzz;
  let iz1 = Pi1.zzzz;

  let ixy = permute(permute(ix) + iy);
  let ixy0 = permute(ixy + iz0);
  let ixy1 = permute(ixy + iz1);

  var gx0 = ixy0 * (1.0 / 7.0);
  var gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
  gx0 = fract(gx0);
  let gz0 = vec4f(0.5) - abs(gx0) - abs(gy0);
  let sz0 = step(gz0, vec4f(0.0));
  gx0 -= sz0 * (step(vec4f(0.0), gx0) - 0.5);
  gy0 -= sz0 * (step(vec4f(0.0), gy0) - 0.5);

  var gx1 = ixy1 * (1.0 / 7.0);
  var gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
  gx1 = fract(gx1);
  let gz1 = vec4f(0.5) - abs(gx1) - abs(gy1);
  let sz1 = step(gz1, vec4f(0.0));
  gx1 -= sz1 * (step(vec4f(0.0), gx1) - 0.5);
  gy1 -= sz1 * (step(vec4f(0.0), gy1) - 0.5);

  var g000 = vec3f(gx0.x, gy0.x, gz0.x);
  var g100 = vec3f(gx0.y, gy0.y, gz0.y);
  var g010 = vec3f(gx0.z, gy0.z, gz0.z);
  var g110 = vec3f(gx0.w, gy0.w, gz0.w);
  var g001 = vec3f(gx1.x, gy1.x, gz1.x);
  var g101 = vec3f(gx1.y, gy1.y, gz1.y);
  var g011 = vec3f(gx1.z, gy1.z, gz1.z);
  var g111 = vec3f(gx1.w, gy1.w, gz1.w);

  let norm0 = taylorInvSqrt(vec4f(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= norm0.x;
  g010 *= norm0.y;
  g100 *= norm0.z;
  g110 *= norm0.w;
  let norm1 = taylorInvSqrt(vec4f(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= norm1.x;
  g011 *= norm1.y;
  g101 *= norm1.z;
  g111 *= norm1.w;

  let n000 = dot(g000, Pf0);
  let n100 = dot(g100, vec3f(Pf1.x, Pf0.yz));
  let n010 = dot(g010, vec3f(Pf0.x, Pf1.y, Pf0.z));
  let n110 = dot(g110, vec3f(Pf1.xy, Pf0.z));
  let n001 = dot(g001, vec3f(Pf0.xy, Pf1.z));
  let n101 = dot(g101, vec3f(Pf1.x, Pf0.y, Pf1.z));
  let n011 = dot(g011, vec3f(Pf0.x, Pf1.yz));
  let n111 = dot(g111, Pf1);

  let f = fadeCurve(Pf0);
  let nz = mix(vec4f(n000, n100, n010, n110), vec4f(n001, n101, n011, n111), f.z);
  let ny = mix(nz.xy, nz.zw, f.y);
  return 2.2 * mix(ny.x, ny.y, f.x);
}

fn fbm(p: vec3f) -> f32 {
  var total = 0.0;
  var amplitude = 1.0;
  var weight = 0.0;
  var frequency = 1.0;
  for (var i = 0; i < 2; i++) {
    total += amplitude * cnoise(p * frequency);
    weight += amplitude;
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  return total / weight;
}
`,jt=`
struct Params {
  resolution: vec4f,
  placement: vec4f,
  grid: vec4f,
  field: vec4f,
  motion: vec4f,
  color: vec4f,
  hover: vec4f,
  background: vec4f,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var maskTexture: texture_2d<f32>;
@group(0) @binding(2) var maskSampler: sampler;
@group(0) @binding(3) var<storage, read> charges: array<f32>;

const SEED = vec2f(12.9898, 78.233);
const GLOW_THRESHOLD = 0.6;
${Yt}

fn sdIsoscelesTriangle(point: vec2f, q: vec2f) -> f32 {
  let p = vec2f(abs(point.x), point.y);
  let a = p - q * clamp(dot(p, q) / dot(q, q), 0.0, 1.0);
  let b = p - q * vec2f(clamp(p.x / q.x, 0.0, 1.0), 1.0);
  let s = -sign(q.y);
  let d = min(vec2f(dot(a, a), s * (p.x * q.y - p.y * q.x)), vec2f(dot(b, b), s * (p.y - q.y)));
  return -sqrt(d.x) * sign(d.y);
}

fn shapeDistance(p: vec2f, shape: i32, c: f32) -> f32 {
  if (shape == 0) { return max(abs(p.x), abs(p.y)) - c; }
  if (shape == 1) { return length(p) - c; }
  return sdIsoscelesTriangle(vec2f(p.x, p.y + c), vec2f(c, 2.0 * c));
}

fn hash21(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let resolution = params.resolution.xy;
  let cellPx = params.grid.x;
  let dotSize = params.grid.y;
  let mode = i32(params.grid.z + 0.5);
  let cols = i32(params.grid.w + 0.5);
  let background = params.background.rgb;
  let toSurface = params.hover.w < 0.5;

  let pixel = uv * resolution;
  let origin = params.placement.xy;
  let rows = i32(params.placement.z + 0.5);
  let cell = floor((pixel - origin) / cellPx);
  if (cell.y < 0.0 || i32(cell.y) >= rows || cell.x < 0.0 || i32(cell.x) >= cols) {
    return vec4f(background, select(0.0, 1.0, toSurface));
  }
  let center = origin + (cell + 0.5) * cellPx;
  let local = (pixel - center) / (cellPx * 0.5);
  let cellUv = center / resolution;

  if (params.motion.z > 0.5 && textureSampleLevel(maskTexture, maskSampler, cellUv, 0.0).r > 0.5) {
    return vec4f(background, select(0.0, 1.0, toSurface));
  }

  var level = 1.0;
  let fade = params.motion.w;
  if (fade > 0.0) {
    let q = abs(uv * 2.0 - 1.0);
    let radius = pow(pow(q.x, 2.5) + pow(q.y, 2.5), 1.0 / 2.5) / pow(2.0, 1.0 / 2.5);
    level = 1.0 - smoothstep(max(0.0, 1.0 - fade * 2.2), 1.0, radius);
  }
  let noise = fbm(vec3f((center + params.motion.xy) / params.field.x + SEED, params.field.w));
  let tone = clamp((noise * 0.5 + 0.5 - params.field.y) * params.field.z + 0.5, 0.0, 1.0);
  let band = i32(min(tone, 0.999999) * 3.0);

  var charge = 0.0;
  let index = i32(cell.y) * cols + i32(cell.x);
  if (index >= 0 && index < i32(arrayLength(&charges))) { charge = charges[index]; }
  let stepped = (band + i32(clamp(charge, 0.0, 0.999) * 3.0)) % 3;

  var shape = 2 - stepped;
  var size = dotSize;
  if (mode != 0) {
    shape = mode - 1;
    size = dotSize * mix(0.45, 1.0, f32(stepped) / 2.0);
  }
  let introProgress = params.placement.w;
  var front = 0.0;
  if (introProgress < ${re.toFixed(2)}) {
    let radial = length((center - resolution * 0.5) / (resolution * 0.5)) * 0.70710678;
    let warp = cnoise(vec3f(cellUv * vec2f(3.2, 2.4) + SEED, 4.7)) * ${Be.toFixed(2)};
    let jitter = hash21(cell) * ${Et.toFixed(2)};
    let spread = radial + warp + jitter + ${Be.toFixed(2)};
    let band = ${Mt.toFixed(2)} * (0.6 + 0.8 * hash21(cell + vec2f(17.0, 9.0)));
    let t = clamp((introProgress - spread) / band, 0.0, 1.0);
    if (t <= 0.0) {
      return vec4f(background, select(0.0, 1.0, toSurface));
    }
    let back = t - 1.0;
    size = max(size * (1.0 + 2.70158 * back * back * back + 1.70158 * back * back), 0.02);
    front = 1.0 - smoothstep(0.0, 1.0, abs(introProgress - spread) / band);
  }
  let aa = 2.0 / cellPx;
  let coverage = smoothstep(aa, -aa, shapeDistance(local, shape, size));

  let tint = mix(params.color.rgb, params.hover.rgb, max(smoothstep(0.15, 0.85, charge), front * 0.35));

  let rgb = mix(background, tint, coverage * level);
  if (toSurface) { return vec4f(rgb, 1.0); }
  let luminance = dot(tint * level, vec3f(0.2126, 0.7152, 0.0722));
  let glow = max(0.0, (luminance - GLOW_THRESHOLD) / (1.0 - GLOW_THRESHOLD)) * coverage;
  return vec4f(rgb, glow);
}
`,Pt=`
struct Blur { direction: vec4f }
@group(0) @binding(0) var<uniform> blur: Blur;
@group(0) @binding(1) var sourceTexture: texture_2d<f32>;
@group(0) @binding(2) var sourceSampler: sampler;

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let sigma = blur.direction.z;
  let radius = i32(ceil(3.0 * sigma));
  var sum = vec3f(0.0);
  var weight = 0.0;
  for (var i = -radius; i <= radius; i++) {
    let offset = f32(i);
    let w = exp(-(offset * offset) / (2.0 * sigma * sigma));
    let sample = textureSampleLevel(sourceTexture, sourceSampler, uv + offset * blur.direction.xy, 0.0);
    sum += select(sample.rgb, sample.rgb * sample.a, blur.direction.w > 0.5) * w;
    weight += w;
  }
  return vec4f(sum / weight, 1.0);
}
`,Jt=`
struct Composite { strength: vec4f }
@group(0) @binding(0) var<uniform> composite: Composite;
@group(0) @binding(1) var sceneTexture: texture_2d<f32>;
@group(0) @binding(2) var glowTexture: texture_2d<f32>;
@group(0) @binding(3) var linearSampler: sampler;

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let scene = textureSampleLevel(sceneTexture, linearSampler, uv, 0.0).rgb;
  let glow = textureSampleLevel(glowTexture, linearSampler, uv, 0.0).rgb;
  return vec4f(scene + glow * composite.strength.x, 1.0);
}
`,Fe=(U,ne)=>{let ae=typeof U=="string"?U.trim():"",D=(/^#?([\da-f]{3}|[\da-f]{6})$/i.exec(ae)||/^#?([\da-f]{6})$/i.exec(ne))[1];return D.length===3&&(D=D.replace(/./g,A=>A+A)),[0,2,4].map(A=>parseInt(D.slice(A,A+2),16)/255)};function Tt({text:U="",fontFamily:ne='Geist, "Geist Sans", system-ui, sans-serif',fontWeight:ae=500,textSize:Se=.6,shapes:D="mixed",cellSize:A=10,dotSize:He=.75,color:We="#929292",hoverColor:Ne="#ffffff",backgroundColor:Pe="#000000",speed:Ge=1,scale:Ue=1,contrast:Xe=1,brightness:Ve=.4,flow:Ye=0,direction:je=0,fade:Je=.25,interactive:Ze=!0,splashRadius:Qe=40,splashStrength:Ke=.4,glow:et=.35,intro:tt=!0,introDuration:rt=1.6,introKey:Me=0,paused:nt=!1,onError:at,className:_t=""}){let st=(0,f.useRef)(null),ot=(0,f.useRef)(null),[Rt,it]=(0,f.useState)(!1),d=(0,f.useRef)(null),se=(0,f.useRef)(()=>{}),oe=(0,f.useRef)(()=>{}),ct=(0,f.useRef)(at);d.current={text:String(U??""),fontFamily:ne,fontWeight:ae,textSize:Se,shapes:D,cellSize:Math.max(2,A),dotSize:He,color:We,hoverColor:Ne,backgroundColor:Pe,speed:Ge,scale:Math.max(.05,Ue),contrast:Xe,brightness:Ve,flow:Ye,direction:je,fade:Je,interactive:Ze,splashRadius:Qe,splashStrength:Ke,glow:et,intro:tt,introDuration:Math.max(.1,rt),introKey:Me,paused:nt},ct.current=at;let kt=[D,A,He,We,Ne,Pe,Ge,Ue,Xe,Ve,Ye,je,Je,Ze,Qe,Ke,et,tt,rt,nt].join("|"),At=[U,ne,ae,Se].join("|"),Ee=(0,f.useRef)(()=>{});return(0,f.useEffect)(()=>{se.current()},[kt]),(0,f.useEffect)(()=>{oe.current()},[At]),(0,f.useEffect)(()=>{Me&&Ee.current()},[Me]),(0,f.useEffect)(()=>{let ie=st.current,ce=ot.current;if(!ie||!ce)return;let v=!1,M=!1,r,X,L,E=0,le=0,lt=0,V=[0,0],I=1,fe=!0,ft=!1,u=1,x=1,T=10,C=[0,0],z=new Float32Array(1),p=new Float32Array(1),F=new Float32Array(1),ue=0,ut=0,Y=re,ge=!1,B=!1,$=null,Te,me,de,q=()=>{},_={x:0,y:0,at:0,inside:!1},j=window.matchMedia("(prefers-reduced-motion: reduce)"),pe=document.createElement("canvas"),S=pe.getContext("2d"),ve=()=>q(),_e=()=>{$=null},Lt=(a,P,i)=>{let g=d.current,h=Math.max(.5,g.splashRadius*I/T*.5),R=Math.ceil(h*2.5),y=(a*I-C[0])/T-.5,w=(P*I-C[1])/T-.5,J=Math.max(0,Math.floor(w-R)),N=Math.min(x-1,Math.ceil(w+R)),G=Math.max(0,Math.floor(y-R)),xe=Math.min(u-1,Math.ceil(y+R));for(let H=J;H<=N;H++){let Z=H-w;for(let W=G;W<=xe;W++){let Q=W-y,he=i*Math.exp(-(Q*Q+Z*Z)/(2*h*h)),K=H*u+W;p[K]=Math.min(1.2,p[K]+he)}}B=!0},gt=a=>{if(!d.current.interactive)return;$||($=ie.getBoundingClientRect());let P=performance.now(),i=a.clientX-$.left,g=a.clientY-$.top,h=i>=0&&g>=0&&i<=$.width&&g<=$.height;if(h){let R=_.inside?Math.max(8,P-_.at):16,w=(_.inside?Math.hypot(i-_.x,g-_.y):0)/R*1e3;Lt(i,g,Math.min(1,.22+w*6e-4)*d.current.splashStrength),q()}_.x=i,_.y=g,_.at=P,_.inside=h},Re=a=>{if(v||M)return;M=!0,E&&cancelAnimationFrame(E),E=0,me?.disconnect(),de?.disconnect(),Te?.(),se.current=()=>{},oe.current=()=>{};let P=r;r=void 0,P?.dispose(),it(!1),ct.current?.(a instanceof Error?a:new Error(String(a)))},mt=()=>(I=Math.min(window.devicePixelRatio||1,$t),[Math.max(1,Math.round(ce.clientWidth*I)),Math.max(1,Math.round(ce.clientHeight*I))]);return(async()=>{try{if(r=await St({powerPreference:"low-power"}),v)return r.dispose();Te=r.onError(Re);let a=mt(),P=navigator.gpu.getPreferredCanvasFormat(),i=wt(r,ce,{dpr:I,size:a,autoResize:!1,format:P}),g=te(r,{resolution:[a[0],a[1],1/a[0],1/a[1]],placement:[0,0,1,0],grid:[10,.75,0,1],field:[320,.5,2.8,0],motion:[0,0,0,.25],color:[.573,.573,.573,1],hover:[1,1,1,0],background:[0,0,0,1]}),h=bt(r,{minFilter:"linear",magFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),R=(e,t)=>r.device.createTexture({size:[e,t],format:"rgba8unorm",usage:["texture_binding","copy_dst","render_attachment"],label:"shape-waves-mask"});X=R(1,1),L=De(r,4,"read"),L.write(z);let y=ee(r,jt,{label:"shape-waves-scene",set:{params:g,maskTexture:X,maskSampler:h,charges:L}}),w=ze(r,{size:a,format:"rgba8unorm",label:"shape-waves-scene"}),J=e=>[Math.max(1,Math.ceil(e[0]/2)),Math.max(1,Math.ceil(e[1]/2))],N=ze(r,{size:J(a),format:"rgba8unorm",label:"shape-waves-glow-a"}),G=ze(r,{size:J(a),format:"rgba8unorm",label:"shape-waves-glow-b"}),xe=te(r,{direction:[0,0,4,1]}),H=te(r,{direction:[0,0,4,0]}),Z=ee(r,Pt,{label:"shape-waves-glow-x",set:{blur:xe,sourceTexture:w,sourceSampler:h}}),W=ee(r,Pt,{label:"shape-waves-glow-y",set:{blur:H,sourceTexture:N,sourceSampler:h}}),Q=te(r,{strength:[2,0,0,0]}),he=ee(r,Jt,{label:"shape-waves-composite",set:{composite:Q,sceneTexture:w,glowTexture:G,linearSampler:h}});if(await Promise.all([y.compile({colors:[P]}),y.compile(w),Z.compile(N),W.compile(G),he.compile({colors:[P]})]),v)return;let K=()=>d.current.glow>0,dt=!1,It=()=>{let e=d.current,[t,o]=i.size,c=Math.max(1,Math.round(t/(e.cellSize*I)));T=t/c;let n=Math.max(1,Math.floor(o/T));if(C=[0,(o-n*T)/2],c===u&&n===x&&z.length===u*x)return;u=c,x=n,z=new Float32Array(u*x),p=new Float32Array(u*x),F=new Float32Array(u*x),B=!1;let b=De(r,z.byteLength,"read");b.write(z),y.set({charges:b}),L.destroy(),L=b},qt=()=>{let e=u-1,t=x-1,o=0;for(let n=0;n<x;n++){let b=(n===0?n:n-1)*u,s=(n===t?n:n+1)*u,m=n*u;for(let l=0;l<u;l++){let k=m+l,ye=m+(l===0?l:l-1),we=m+(l===e?l:l+1),O=p[k],Le=p[ye]+p[we]+p[b+l]+p[s+l]-4*O,Ie=(O-F[k])*Ut,ht=(O+Ie+Gt*Le)*Xt;F[k]=ht;let qe=Math.min(1,Math.max(0,ht));z[k]=qe,qe>o&&(o=qe)}}let c=p;return p=F,F=c,o},Ot=e=>{if(!B)return!1;ue=Math.min(ue+e,Ce*4);let t=1;for(;ue>=Ce;)ue-=Ce,t=qt();return t<Vt&&(p.fill(0),F.fill(0),z.fill(0),B=!1),L.write(z),B},Dt=()=>{let e=d.current;return fe&&!document.hidden&&!e.paused&&e.speed>0&&!j.matches},pt=e=>{if(E=0,v||M)return;let t=d.current,o=le?Math.min(.1,(e-le)/1e3):0;le=e;let c=Dt();if(c){lt+=o*Nt*t.speed;let s=t.direction*Math.PI/180,m=t.flow*T*o;V=[V[0]+Math.cos(s)*m,V[1]+Math.sin(s)*m]}let n=fe&&!document.hidden&&Ot(o);ge&&(ge=!1,ut=e,Y=0);let b=Y<re;b&&(Y=Math.min(re,(e-ut)/1e3/t.introDuration*re)),g.set({placement:[C[0],C[1],x,Y]}),g.set({field:[Wt*T*t.scale,.5-(t.brightness-.5)*.4,2.8*t.contrast,lt]}),g.set({motion:[V[0],V[1],t.text.trim()?1:0,t.fade]});try{zt(r,s=>{if(!K()){s.pass(i,y);return}s.pass(w,y),s.pass(N,Z),s.pass(G,W),s.pass(i,he)})}catch(s){Re(s);return}ft||(ft=!0,it(!0)),c||n||b?E=requestAnimationFrame(pt):le=0};q=()=>{v||M||E||(E=requestAnimationFrame(pt))};let ke=()=>{let e=d.current,t=e.text.trim(),[o,c]=i.size,n=t.length>0,b=n?Math.min(1,Ht/Math.max(o,c)):0,s=n?Math.max(1,Math.round(o*b)):1,m=n?Math.max(1,Math.round(c*b)):1;if(pe.width=s,pe.height=m,S.fillStyle="#000",S.fillRect(0,0,s,m),n){let k=Math.max(1,e.textSize*m);S.font=`${e.fontWeight} ${k}px ${e.fontFamily}`;let ye=S.measureText(t).width,we=s*.9;ye>we&&(k=Math.max(1,k*we/ye),S.font=`${e.fontWeight} ${k}px ${e.fontFamily}`),S.textAlign="center",S.textBaseline="alphabetic";let O=S.measureText(t),Le=(s+O.actualBoundingBoxLeft-O.actualBoundingBoxRight)/2,Ie=(m+O.actualBoundingBoxAscent-O.actualBoundingBoxDescent)/2;S.fillStyle="#fff",S.fillText(t,Le,Ie)}let l=R(s,m);r.gpu.queue.copyExternalImageToTexture({source:pe},{texture:l.gpu},[s,m]),y.set({maskTexture:l}),X.destroy(),X=l},Ae=()=>{if(v||M)return;let e=d.current;It(),g.set({placement:[C[0],C[1],x,Y],grid:[T,Math.min(1,Math.max(.1,e.dotSize)),Bt[e.shapes]??0,u],color:[...Fe(e.color,"#929292"),1],hover:[...Fe(e.hoverColor,"#ffffff"),K()?1:0],background:[...Fe(e.backgroundColor,"#000000"),1]}),Q.set({strength:[2*e.glow,0,0,0]}),e.intro!==dt&&(dt=e.intro,e.intro&&!j.matches&&(ge=!0)),!e.interactive&&B&&(p.fill(0),F.fill(0),z.fill(0),B=!1,L.write(z)),q()},vt=()=>{if(v||M)return;ke(),Ae();let e=d.current;!e.text.trim()||!document.fonts?.load||document.fonts.load(`${e.fontWeight} 32px ${e.fontFamily}`).then(()=>{v||M||(ke(),q())}).catch(()=>{})},xt=()=>{if(v||M)return;_e();let e=mt();(e[0]!==i.size[0]||e[1]!==i.size[1])&&i.resize(e);let[t,o]=i.size;w.resize([t,o]);let c=J([t,o]);N.resize(c),G.resize(c),xe.set({direction:[1/c[0],0,4,1]}),H.set({direction:[0,1/c[1],4,0]}),g.set({resolution:[t,o,1/t,1/o]}),ke(),Ae()};se.current=Ae,oe.current=vt,Ee.current=()=>{v||M||!d.current.intro||j.matches||(ge=!0,q())},me=new ResizeObserver(xt),me.observe(ie),de=new IntersectionObserver(e=>{fe=e.some(t=>t.isIntersecting),fe&&q()},{threshold:0}),de.observe(ie),document.addEventListener("visibilitychange",ve),j.addEventListener("change",ve),window.addEventListener("pointermove",gt,{passive:!0}),window.addEventListener("scroll",_e,{capture:!0,passive:!0}),xt(),vt()}catch(a){Re(a)}})(),()=>{v=!0,q=()=>{},se.current=()=>{},oe.current=()=>{},Ee.current=()=>{},document.removeEventListener("visibilitychange",ve),j.removeEventListener("change",ve),window.removeEventListener("pointermove",gt),window.removeEventListener("scroll",_e,{capture:!0}),me?.disconnect(),de?.disconnect(),Te?.(),E&&cancelAnimationFrame(E),X?.destroy(),L?.destroy(),r?.dispose()}},[]),(0,$e.jsx)("div",{ref:st,className:`shape-waves ${_t}`,"data-ready":Rt,style:{backgroundColor:Pe},"aria-hidden":"true",children:(0,$e.jsx)("canvas",{ref:ot,className:"shape-waves__canvas"})})}export{Tt as default};
