import{A as Pe,B as Ht,C as Ft,D as It,F as Pt,a as ht,b as pt,c as gt,d as Se,e as Tt,f as y,g as Ae,h as Et,i as wt,k as He,l as ue,m as C,n as xt,o as yt,p as Ct,q as le,r as Rt,s as Y,t as Fe,u as Mt,v as Ie,w as M,x as bt,y as St,z as At}from"../chunks/chunk-ICRY6DPV.js";import{a as mt}from"../chunks/chunk-LFIZQRGP.js";import{c as be,i as ie,k as so}from"../chunks/chunk-UWQYACJN.js";ie();ie();var D=be(so(),1);var Ot=be(mt(),1),j=400,V=160,$=80,K=1500,Q=8,Lt=["straight","gentle","winding","hills","racing","deep"],Wt={dark:{background:"transparent",road:"#08080a",lines:"#25252d",tail:["#d856bf","#6750a2","#c247ac"],head:["#03b3c3","#0e5ea5","#324555"],poles:["#03b3c3"],dust:"#ffffff"},light:{background:"transparent",road:"#efeff2",lines:"#d0d0d7",tail:["#d856bf","#6750a2","#c247ac"],head:["#03b3c3","#0e5ea5","#324555"],poles:["#03b3c3"],dust:"#18181b"}},fe=`
  uniform float uTime;
  uniform float uCurvature;
  uniform vec4 uCurveA;
  uniform float uCurveB;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uPixel;
  #define PI 3.14159265358979
  float nsin(float v) { return sin(v) * 0.5 + 0.5; }
  vec3 gentle(float p) {
    return vec3(
      cos(p * PI * 5.0 + uTime) * 25.0 - cos(0.02 * PI * 5.0 + uTime) * 25.0,
      sin(p * PI * 2.0 + PI * 0.5 + uTime) * 15.0 - sin(0.02 * PI * 2.0 + PI * 0.5 + uTime) * 15.0,
      0.0
    );
  }
  float windX(float p) { return cos(PI * p * 4.0 + uTime) * 25.0 + pow(cos(PI * p * 8.0 + uTime * 2.0), 2.0) * 5.0; }
  float windY(float p) { return -nsin(PI * p * 8.0 + uTime) * 10.0 - pow(nsin(PI * p + uTime / 8.0), 5.0) * 10.0; }
  vec3 winding(float p) { return vec3(windX(p) - windX(0.0125), windY(p) - windY(0.0125), 0.0); }
  vec3 hills(float p) {
    return vec3(
      cos(p * PI * 3.0 + uTime) * 30.0 - cos(0.02 * PI * 3.0 + uTime) * 30.0,
      nsin(p * PI * 6.0 + uTime) * 30.0 - nsin(0.02 * PI * 6.0 + uTime) * 30.0,
      nsin(p * PI * 10.0 + uTime) * 20.0 - nsin(0.02 * PI * 10.0 + uTime) * 20.0
    );
  }
  vec3 racing(float p) {
    return vec3(
      sin(p * PI * 2.0 + uTime) * 35.0 - sin(0.0125 * PI * 2.0 + uTime) * 35.0,
      sin(p * PI * 3.0 + uTime) * 10.0 - sin(0.0125 * PI * 3.0 + uTime) * 10.0,
      0.0
    );
  }
  float deepX(float p) { return sin(p * PI * 4.0 + uTime) * 10.0; }
  float deepY(float p) { return pow(abs(p * 10.0), 2.0) + sin(p * PI * 8.0 + uTime) * 20.0; }
  vec3 deep(float p) { return vec3(deepX(p) - deepX(0.02), deepY(p) - deepY(0.02), 0.0); }
  vec3 bend(float p) {
    vec3 d = gentle(p) * uCurveA.x + winding(p) * uCurveA.y + hills(p) * uCurveA.z + racing(p) * uCurveA.w + deep(p) * uCurveB;
    return d * uCurvature;
  }
`,vo=`
  ${fe}
  attribute vec4 aSeedA;
  attribute vec4 aSeedB;
  attribute float aPair;
  attribute float aTone;
  uniform float uTravel;
  uniform float uRoadX;
  uniform float uRoadWidth;
  uniform float uLanes;
  uniform float uDirection;
  uniform vec2 uSpeedRange;
  uniform float uTrail;
  uniform float uStretch;
  uniform float uSize;
  uniform float uRadiusScale;
  uniform float uMirror;
  uniform vec3 uColors[${Q}];
  uniform float uColorCount;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vColor;
  varying float vFog;
  varying float vAbove;
  varying float vThin;
  void main() {
    float laneWidth = uRoadWidth / uLanes;
    float lane = min(floor(aSeedA.x * uLanes), uLanes - 1.0);
    float laneX = (lane + 0.5) * laneWidth - uRoadWidth * 0.5 + (aSeedA.y - 0.5) * 0.5 * laneWidth;
    float carWidth = mix(0.3, 0.5, aSeedA.z) * laneWidth;
    float radius = mix(0.05, 0.14, aSeedA.w) * uSize;
    float len = mix(0.03, 0.2, aSeedB.x) * uTravel * uTrail * (1.0 + uStretch);
    float speed = mix(uSpeedRange.x, uSpeedRange.y, aSeedB.y) * uDirection;
    vec3 center = vec3(
      uRoadX + laneX + aPair * carWidth,
      aSeedB.w * 0.8 + radius * 1.3,
      position.z * len + len - mod(uTime * speed + aSeedB.z * uTravel, uTravel)
    );
    vAbove = center.y;
    center.y = mix(center.y, -center.y * 1.8, uMirror);
    center += bend(abs(center.z / uTravel));
    float depth = max(0.1, -(modelViewMatrix * vec4(center, 1.0)).z);
    float wanted = radius * uRadiusScale;
    float shown = max(wanted, depth * uPixel * 0.75);
    vThin = wanted / shown;
    vec3 p = center + vec3(position.x * shown, position.y * shown * mix(1.0, 2.2, uMirror), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vec3 n = normal;
    n.y *= 1.0 - 2.0 * uMirror;
    vNormal = normalize(normalMatrix * n);
    vView = -mv.xyz;
    vUv = uv;
    vColor = uColors[int(min(floor(aTone * uColorCount), uColorCount - 1.0))];
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);
  }
`,fo=`
  uniform vec2 uFade;
  uniform float uIntensity;
  uniform float uSharp;
  uniform float uCore;
  uniform float uMirror;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vColor;
  varying float vFog;
  varying float vAbove;
  varying float vThin;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    float alpha = pow(facing, uSharp) * smoothstep(uFade.x, uFade.y, vUv.x) * uIntensity * vThin * (1.0 - vFog);
    alpha *= mix(1.0, exp(-vAbove * 0.9), uMirror);
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), pow(facing, 12.0) * uCore), min(alpha, 1.0));
  }
`,mo=`
  ${fe}
  attribute vec4 aSeed;
  attribute float aIndex;
  attribute float aSide;
  uniform float uTravel;
  uniform float uCount;
  uniform float uEdge;
  uniform float uHeight;
  uniform float uRadiusScale;
  uniform float uMirror;
  uniform vec3 uColors[${Q}];
  uniform float uColorCount;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vColor;
  varying float vFog;
  varying float vAbove;
  varying float vHeight;
  varying float vThin;
  void main() {
    vHeight = position.y + 0.5;
    float width = mix(0.08, 0.22, aSeed.y);
    float height = mix(1.3, 1.9, aSeed.z) * uHeight;
    float spacing = uTravel / max(uCount, 1.0);
    vec3 center = vec3(
      aSide * uEdge,
      vHeight * height,
      -uTravel + mod(uTime * 120.0 + (aIndex + aSeed.x * 0.6) * spacing, uTravel)
    );
    vAbove = center.y;
    center.y = mix(center.y, -center.y * 1.6, uMirror);
    center += bend(abs(center.z / uTravel));
    float depth = max(0.1, -(modelViewMatrix * vec4(center, 1.0)).z);
    float wanted = width * uRadiusScale;
    float shown = max(wanted, depth * uPixel * 0.75);
    vThin = wanted / shown;
    vec3 p = center + vec3(position.x * shown, 0.0, position.z * shown);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vNormal = normalize(normalMatrix * normal);
    vView = -mv.xyz;
    vColor = uColors[int(min(floor(aSeed.w * uColorCount), uColorCount - 1.0))];
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);
  }
`,ho=`
  uniform float uIntensity;
  uniform float uSharp;
  uniform float uCore;
  uniform float uMirror;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vColor;
  varying float vFog;
  varying float vAbove;
  varying float vHeight;
  varying float vThin;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    float ends = smoothstep(0.0, 0.08, vHeight) * smoothstep(1.0, 0.9, vHeight);
    float alpha = pow(facing, uSharp) * ends * uIntensity * vThin * (1.0 - vFog);
    alpha *= mix(1.0, exp(-vAbove * 0.6), uMirror);
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), pow(facing, 12.0) * uCore), min(alpha, 1.0));
  }
`,po=`
  ${fe}
  attribute vec4 aSeed;
  attribute float aEnd;
  uniform float uTravel;
  uniform float uStretch;
  uniform float uSpread;
  varying float vAlpha;
  void main() {
    float x = (aSeed.x - 0.5) * uSpread;
    float y = mix(1.0, 42.0, aSeed.y * aSeed.y);
    float speed = mix(140.0, 260.0, aSeed.w);
    float z = -uTravel + mod(uTime * speed + aSeed.z * uTravel, uTravel);
    float len = (0.6 + uStretch * 7.0) * mix(0.6, 1.4, aSeed.w);
    vec3 p = vec3(x, y, z + aEnd * len);
    p += bend(abs(p.z / uTravel));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vAlpha = aEnd * (1.0 - smoothstep(uFogNear, uFogFar, -mv.z));
  }
`,go=`
  uniform vec3 uColor;
  uniform float uIntensity;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(uColor, vAlpha * uIntensity);
  }
`,To=`
  ${fe}
  uniform float uTravel;
  uniform float uWidth;
  varying vec2 vRoad;
  varying float vFog;
  void main() {
    vec3 p = position;
    p.x *= uWidth;
    vRoad = vec2(p.x, p.z);
    p += bend(abs(p.z / uTravel));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);
  }
`,Eo=`
  uniform float uTime;
  uniform vec3 uRoadColor;
  uniform vec3 uLineColor;
  uniform vec3 uBackground;
  uniform float uRoadWidth;
  uniform float uMedian;
  uniform float uLanes;
  uniform float uTransparent;
  uniform float uOpacity;
  varying vec2 vRoad;
  varying float vFog;
  float stripe(float d, float w) {
    float aa = fwidth(d) * 1.2;
    return 1.0 - smoothstep(w - aa, w + aa, d);
  }
  void main() {
    float rx = abs(vRoad.x) - uMedian * 0.5;
    vec3 color = rx < 0.0 ? mix(uRoadColor, uLineColor, 0.12) : uRoadColor;
    if (rx >= 0.0) {
      float laneWidth = uRoadWidth / uLanes;
      float shoulder = max(stripe(abs(rx - 0.3), 0.07), stripe(abs(rx - (uRoadWidth - 0.3)), 0.07));
      float nearest = floor(rx / laneWidth + 0.5);
      float inner = step(0.5, nearest) * step(nearest, uLanes - 0.5);
      float dash = step(0.5, fract((vRoad.y - uTime * 120.0) / 14.0));
      float marks = max(shoulder, stripe(abs(rx - nearest * laneWidth), 0.06) * inner * dash);
      color = mix(color, uLineColor, marks);
    }
    float alpha = mix(1.0, 1.0 - vFog, uTransparent) * uOpacity;
    gl_FragColor = vec4(mix(color, uBackground, vFog * (1.0 - uTransparent)), alpha);
  }
`,wo=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,xo=`
  uniform sampler2D uTexture;
  uniform vec2 uTexel;
  varying vec2 vUv;
  vec4 tap(vec2 offset) {
    return min(texture2D(uTexture, vUv + uTexel * offset), vec4(1.0));
  }
  void main() {
    vec4 sum = tap(vec2(0.0)) * 4.0 + tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
    gl_FragColor = sum * 0.125;
  }
`,Bt=`
  uniform sampler2D uTexture;
  uniform vec2 uTexel;
  varying vec2 vUv;
  vec4 tent() {
    vec4 sum = texture2D(uTexture, vUv + uTexel * vec2(-1.0, 0.0));
    sum += texture2D(uTexture, vUv + uTexel * vec2(1.0, 0.0));
    sum += texture2D(uTexture, vUv + uTexel * vec2(0.0, -1.0));
    sum += texture2D(uTexture, vUv + uTexel * vec2(0.0, 1.0));
    sum += texture2D(uTexture, vUv + uTexel * vec2(-0.5, -0.5)) * 2.0;
    sum += texture2D(uTexture, vUv + uTexel * vec2(0.5, -0.5)) * 2.0;
    sum += texture2D(uTexture, vUv + uTexel * vec2(-0.5, 0.5)) * 2.0;
    sum += texture2D(uTexture, vUv + uTexel * vec2(0.5, 0.5)) * 2.0;
    return sum / 12.0;
  }
`,yo=`
  ${Bt}
  void main() {
    gl_FragColor = tent();
  }
`,Co=`
  ${Bt}
  uniform float uStrength;
  uniform float uCeiling;
  uniform float uLight;
  void main() {
    vec4 color = tent() * uStrength;
    float peak = max(uLight > 0.5 ? color.a : max(color.r, max(color.g, color.b)), 0.0001);
    color *= uCeiling * (1.0 - exp(-peak / uCeiling)) / peak;
    gl_FragColor = uLight > 0.5 ? color : vec4(color.rgb, 0.0);
  }
`,X=null,q=n=>{if(X=X??document.createElement("canvas").getContext("2d"),!X)return[1,1,1];X.fillStyle="#000000",X.fillStyle=n;let o=String(X.fillStyle);if(o.startsWith("#")){let d=parseInt(o.slice(1,7),16);return[(d>>16&255)/255,(d>>8&255)/255,(d&255)/255]}let l=o.match(/[\d.]+/g)?.map(Number)??[0,0,0];return[l[0]/255,l[1]/255,l[2]/255]},Le=(n,o,l)=>{let d=l.length?l:["#ffffff"];for(let v=0;v<Q;v++)n.value[v].fromArray(q(d[v%d.length]));o.value=Math.min(d.length,Q)},zt=n=>{let o=new It;return o.setIndex(n.index),Object.entries(n.attributes).forEach(([l,d])=>o.setAttribute(l,d)),o},_=n=>Math.sin(n)*.5+.5,se=(n,o)=>Math.cos(Math.PI*n*4+o)*25+Math.cos(Math.PI*n*8+o*2)**2*5,ce=(n,o)=>-_(Math.PI*n*8+o)*10-_(Math.PI*n+o/8)**5*10,de=(n,o)=>Math.sin(n*Math.PI*4+o)*10,ve=(n,o)=>Math.abs(n*10)**2+Math.sin(n*Math.PI*8+o)*20,Ro=(n,o)=>{let{PI:l,cos:d,sin:v}=Math;return[[d(n*l*5+o)*25-d(.02*l*5+o)*25,v(n*l*2+l*.5+o)*15-v(.02*l*2+l*.5+o)*15,0],[se(n,o)-se(.0125,o),ce(n,o)-ce(.0125,o),0],[d(n*l*3+o)*30-d(.02*l*3+o)*30,_(n*l*6+o)*30-_(.02*l*6+o)*30,_(n*l*10+o)*20-_(.02*l*10+o)*20],[v(n*l*2+o)*35-v(.0125*l*2+o)*35,v(n*l*3+o)*10-v(.0125*l*3+o)*10,0],[de(n,o)-de(.02,o),ve(n,o)-ve(.02,o),0]]},Mo=(n,o)=>{let[d,,v,Z]=Ro(.025,n);return[[d[0]*o*2,d[1]*o*.4,-3],[(se(.025,n)-se(.025+.007,n))*o*-2,(ce(.025,n)-ce(.025+.007,n))*o*-5,-10],[v[0]*o*2,v[1]*o*2,v[2]*o*2-5],[Z[0]*o,Z[1]*o,-5],[(de(.025,n)-de(.025+.01,n))*o*-2,(ve(.025,n)-ve(.025+.01,n))*o*-4,-10]]},bo=({curve:n="winding",curvature:o=1,speed:l=1,boost:d=3,fov:v=90,boostFov:Z=130,lanes:Vt=3,roadWidth:Xt=10,medianWidth:_t=2,density:Dt=40,trailLength:kt=1,lightSize:Ut=1,poles:Nt=20,poleHeight:Gt=1,dust:Yt=100,glow:jt=.6,reflections:$t=.5,steer:Kt=.35,tailColors:We,headColors:ze,poleColors:Be,roadColor:qt,roadOpacity:Qt=.1,lineColor:Zt,background:Jt,theme:Oe="dark",interactive:eo=!0,boosting:to=!1,onBoostStart:Ve,onBoostEnd:Xe,className:_e="",style:oo})=>{let De=(0,D.useRef)(null),b=Wt[Oe]??Wt.dark,ke={light:Oe==="light",curve:Lt.includes(n)?n:"winding",curvature:Math.max(0,o),speed:Math.max(0,l),boost:Math.max(1,d),fov:Math.min(170,Math.max(20,v)),boostFov:Math.min(170,Math.max(20,Z)),lanes:Math.max(1,Math.round(Vt)),roadWidth:Math.max(1,Xt),medianWidth:Math.max(0,_t),density:Math.min(V,Math.max(0,Math.round(Dt))),trailLength:Math.max(.05,kt),lightSize:Math.max(.1,Ut),poles:Math.min($,Math.max(0,Math.round(Nt))),poleHeight:Math.max(.1,Gt),dust:Math.min(K,Math.max(0,Math.round(Yt))),glow:Math.max(0,jt),reflections:Math.max(0,$t),steer:Math.max(0,Kt),tailColors:We?.length?We:b.tail,headColors:ze?.length?ze:b.head,poleColors:Be?.length?Be:b.poles,roadColor:qt??b.road,roadOpacity:Math.min(1,Math.max(0,Qt)),lineColor:Zt??b.lines,background:Jt??b.background,dustColor:b.dust,interactive:eo,boosting:to},L=(0,D.useRef)(ke);L.current=ke;let me=(0,D.useRef)({onBoostStart:Ve,onBoostEnd:Xe});return me.current={onBoostStart:Ve,onBoostEnd:Xe},(0,D.useEffect)(()=>{let m=De.current;if(!m)return;let Ue=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,s=new Pt({antialias:!0,alpha:!0,powerPreference:"high-performance"});s.outputColorSpace=He,s.autoClear=!1,s.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),m.appendChild(s.domElement);let W=new Ie,p=new Mt(L.current.fov,1,.1,1e4);p.position.set(0,8,-5);let g={uTime:{value:0},uCurvature:{value:1},uCurveA:{value:new xt},uCurveB:{value:0},uFogNear:{value:j*.22},uFogFar:{value:j*.95},uTravel:{value:j},uStretch:{value:0},uPixel:{value:.001}},T=[],J=[],ee=(t,e,r,c={})=>{let h=new Fe({vertexShader:t,fragmentShader:e,uniforms:{...g,...r},transparent:!0,depthWrite:!1,...c});return T.push(h),h},Ne=()=>({value:Array.from({length:Q},()=>new C(1,1,1))}),te=new Pe(1,j,1,220);te.rotateX(-Math.PI/2),te.translate(0,0,-j/2),T.push(te);let E={uWidth:{value:1},uRoadColor:{value:new C},uLineColor:{value:new C},uBackground:{value:new C},uRoadWidth:{value:10},uMedian:{value:2},uLanes:{value:3},uTransparent:{value:0},uOpacity:{value:1}},oe=ee(To,Eo,E,{transparent:!0,depthWrite:!0}),ae=new Y(te,oe);ae.frustumCulled=!1,ae.renderOrder=0,ae.layers.enable(1),W.add(ae);let Ge=new Ht(new At(new C(0,0,0),new C(0,0,-1)),24,1,7,!1);T.push(Ge);let Ye=(t,e,r)=>{let c=zt(Ge),h=new Float32Array(V*2*4),f=new Float32Array(V*2*4),I=new Float32Array(V*2),U=new Float32Array(V*2);for(let R=0;R<V;R++){let O=[Math.random(),Math.random(),Math.random(),Math.random()],P=[Math.random(),Math.random(),Math.random(),Math.random()*Math.random()],G=Math.random();for(let i=0;i<2;i++){let u=R*2+i;h.set(O,u*4),f.set(P,u*4),I[u]=i?.5:-.5,U[u]=G}}c.setAttribute("aSeedA",new M(h,4)),c.setAttribute("aSeedB",new M(f,4)),c.setAttribute("aPair",new M(I,1)),c.setAttribute("aTone",new M(U,1)),c.instanceCount=0,T.push(c);let N={uRoadX:{value:0},uRoadWidth:{value:10},uLanes:{value:3},uDirection:{value:t},uSpeedRange:{value:new ue(...r)},uTrail:{value:1},uSize:{value:1},uColors:Ne(),uColorCount:{value:1},uFade:{value:new ue(...e)}},re=(R,O,P,G)=>{let i=ee(vo,fo,{...N,uRadiusScale:{value:R},uSharp:{value:O},uMirror:{value:P},uIntensity:{value:1},uCore:{value:0}},{depthTest:!P});J.push(i);let u=new Y(c,i);return u.frustumCulled=!1,u.renderOrder=G,P||u.layers.enable(1),W.add(u),i};return{geometry:c,uniforms:N,reflection:re(2.1,1.2,1,1),core:re(1,.85,0,3)}},he=Ye(1,[0,.6],[60,80]),pe=Ye(-1,[1,.4],[120,160]),je=new St(1,1,1,8,1,!0);T.push(je);let S=zt(je),$e=new Float32Array($*2*4),Ke=new Float32Array($*2),qe=new Float32Array($*2);for(let t=0;t<$;t++)for(let e=0;e<2;e++){let r=t*2+e;$e.set([Math.random(),Math.random(),Math.random(),Math.random()],r*4),Ke[r]=t+(e?.5:0),qe[r]=e?1:-1}S.setAttribute("aSeed",new M($e,4)),S.setAttribute("aIndex",new M(Ke,1)),S.setAttribute("aSide",new M(qe,1)),S.instanceCount=0,T.push(S);let z={uCount:{value:20},uEdge:{value:11},uHeight:{value:1},uColors:Ne(),uColorCount:{value:1}},Qe=(t,e,r,c)=>{let h=ee(mo,ho,{...z,uRadiusScale:{value:t},uSharp:{value:e},uMirror:{value:r},uIntensity:{value:1},uCore:{value:0}},{depthTest:!r});J.push(h);let f=new Y(S,h);return f.frustumCulled=!1,f.renderOrder=c,r||f.layers.enable(1),W.add(f),h},ge={reflection:Qe(2.4,1.2,1,1),core:Qe(1,.8,0,3)},A=new Rt,Te=new Float32Array(K*2*4),Ze=new Float32Array(K*2);for(let t=0;t<K;t++){let e=[Math.random(),Math.random(),Math.random(),Math.random()];Te.set(e,t*8),Te.set(e,t*8+4),Ze[t*2+1]=1}A.setAttribute("position",new le(new Float32Array(K*2*3),3)),A.setAttribute("aSeed",new le(Te,4)),A.setAttribute("aEnd",new le(Ze,1)),A.setDrawRange(0,0),T.push(A);let ne={uSpread:{value:140},uColor:{value:new C(1,1,1)},uIntensity:{value:.5}},Je=ee(po,go,ne);J.push(Je);let Ee=new bt(A,Je);Ee.frustumCulled=!1,Ee.renderOrder=4,W.add(Ee);let ao=s.extensions.has("EXT_color_buffer_float")||s.extensions.has("EXT_color_buffer_half_float"),w=Array.from({length:5},(t,e)=>{let r=new yt(1,1,{type:ao?wt:Et,depthBuffer:e===0});return T.push(r),r}),et=new Ie,no=new Ft(-1,1,1,-1,0,1),tt=new Pe(2,2);T.push(tt);let we=new Y(tt);we.frustumCulled=!1,et.add(we);let xe=(t,e)=>{let r=new Fe({vertexShader:wo,fragmentShader:t,uniforms:{uTexture:{value:null},uTexel:{value:new ue},uStrength:{value:1},uCeiling:{value:1},uLight:{value:0}},depthTest:!1,depthWrite:!1,...e});return T.push(r),r},ro=xe(xo,{blending:ht}),io=xe(yo,{blending:Se,blendSrc:y,blendDst:y,blendSrcAlpha:y,blendDstAlpha:y}),H=xe(Co,{blending:Se,blendSrc:y}),ye=(t,e,r)=>{we.material=t,t.uniforms.uTexture.value=e.texture,t.uniforms.uTexel.value.set(1/e.width,1/e.height),s.setRenderTarget(r),s.render(et,no)},ot=new Ct,at=0,a={boost:0,held:!1,boosted:!1,fov:L.current.fov,fovVelocity:0,steerX:0,steerY:0,pointerX:0,pointerY:0,weights:[0,0,0,0,0],visible:!0},x={tail:"",head:"",poles:"",surface:"",light:null},F=new C,k=0,Ce=performance.now(),Re=!0,uo=t=>{let e=t.tailColors.join();e!==x.tail&&(x.tail=e,Le(he.uniforms.uColors,he.uniforms.uColorCount,t.tailColors));let r=t.headColors.join();r!==x.head&&(x.head=r,Le(pe.uniforms.uColors,pe.uniforms.uColorCount,t.headColors));let c=t.poleColors.join();c!==x.poles&&(x.poles=c,Le(z.uColors,z.uColorCount,t.poleColors));let h=[t.roadColor,t.lineColor,t.background,t.dustColor].join();if(h!==x.surface){x.surface=h,E.uRoadColor.value.fromArray(q(t.roadColor)),E.uLineColor.value.fromArray(q(t.lineColor)),ne.uColor.value.fromArray(q(t.dustColor));let f=t.background==="transparent",I=f?[0,0,0]:q(t.background);E.uBackground.value.fromArray(I),E.uTransparent.value=f?1:0,ot.setRGB(...I,He),at=f?0:1}x.light!==t.light&&(x.light=t.light,J.forEach(f=>{f.blending=t.light?pt:gt,f.needsUpdate=!0}),H.blendDst=t.light?Ae:y,H.blendSrcAlpha=t.light?y:Tt,H.blendDstAlpha=t.light?Ae:y,H.uniforms.uLight.value=t.light?1:0)},Me=!1,lo=()=>{let t=Math.max(1,m.clientWidth),e=Math.max(1,m.clientHeight);s.setSize(t,e,!1),w.forEach((r,c)=>r.setSize(Math.max(1,Math.round(t/2**(c+1))),Math.max(1,Math.round(e/2**(c+1))))),p.aspect=t/e,p.updateProjectionMatrix()},nt=()=>{Me=!0,it()},rt=t=>{if(k=0,Me&&(Me=!1,lo()),!Re)return;let e=L.current,r=Math.min(.05,Math.max(.001,(t-Ce)/1e3));Ce=t,uo(e);let c=a.held&&e.interactive||e.boosting?1:0;a.boost+=(c-a.boost)*(1-Math.exp(-r/(c>a.boost?.28:.85)));let h=e.speed*(Ue?.3:1)*(1+(e.boost-1)*a.boost);g.uTime.value+=r*h,g.uStretch.value=a.boost*1.1,g.uCurvature.value=e.curvature;let f=Lt.indexOf(e.curve)-1,I=1-Math.exp(-r/.6);a.weights=a.weights.map((i,u)=>i+((u===f?1:0)-i)*I),g.uCurveA.value.set(a.weights[0],a.weights[1],a.weights[2],a.weights[3]),g.uCurveB.value=a.weights[4];let U=e.roadWidth/2+e.medianWidth/2,N=.45+.55*e.roadOpacity;[he,pe].forEach((i,u)=>{i.geometry.instanceCount=e.density*2,i.uniforms.uRoadX.value=u?U:-U,i.uniforms.uRoadWidth.value=e.roadWidth,i.uniforms.uLanes.value=e.lanes,i.uniforms.uTrail.value=e.trailLength,i.uniforms.uSize.value=e.lightSize,i.core.uniforms.uIntensity.value=e.light?.95:1+.35*a.boost,i.core.uniforms.uCore.value=e.light?0:.75,i.reflection.uniforms.uIntensity.value=e.reflections*(e.light?.22:.42)*N}),S.instanceCount=e.poles*2,z.uCount.value=Math.max(1,e.poles),z.uEdge.value=e.roadWidth+e.medianWidth/2+.8,z.uHeight.value=e.poleHeight,ge.core.uniforms.uIntensity.value=e.light?.9:1,ge.core.uniforms.uCore.value=e.light?0:.6,ge.reflection.uniforms.uIntensity.value=e.reflections*(e.light?.2:.38)*N,A.setDrawRange(0,e.dust*2),ne.uIntensity.value=(e.light?.35:.45)*(1+a.boost),ne.uSpread.value=(e.roadWidth*2+e.medianWidth)*5,E.uWidth.value=e.roadWidth*2+e.medianWidth+3,E.uRoadWidth.value=e.roadWidth,E.uMedian.value=e.medianWidth,E.uLanes.value=e.lanes,E.uOpacity.value=e.roadOpacity,oe.depthWrite=e.roadOpacity>.5;let re=Ue?e.fov:e.fov+(e.boostFov-e.fov)*a.boost;a.fovVelocity+=((re-a.fov)*90-a.fovVelocity*13)*r,a.fov+=a.fovVelocity*r,p.fov=a.fov,g.uPixel.value=2*Math.tan(a.fov*Math.PI/360)/Math.max(1,s.domElement.height);let R=1-Math.exp(-r/.35),O=e.interactive?e.steer:0;a.steerX+=(a.pointerX*O-a.steerX)*R,a.steerY+=(a.pointerY*O-a.steerY)*R,p.position.set(a.steerX*e.roadWidth*.45,8-a.steerY*2.5,-5);let P=Mo(g.uTime.value,e.curvature),G=1-a.weights.reduce((i,u)=>i+u,0);if(F.set(0,0,-10*G),P.forEach((i,u)=>{F.x+=i[0]*a.weights[u],F.y+=i[1]*a.weights[u],F.z+=i[2]*a.weights[u]}),F.x+=a.steerX*2.5,F.add(p.position),p.lookAt(F),p.updateProjectionMatrix(),s.setRenderTarget(null),s.setClearColor(ot,at),s.clear(),s.render(W,p),e.glow>0){let i=g.uPixel.value;g.uPixel.value=i*(s.domElement.height/w[0].height),p.layers.set(1),oe.colorWrite=!1,s.setRenderTarget(w[0]),s.setClearColor(0,0),s.clear(),s.render(W,p),oe.colorWrite=!0,p.layers.set(0),g.uPixel.value=i;for(let u=1;u<w.length;u++)ye(ro,w[u-1],w[u]);for(let u=w.length-1;u>1;u--)ye(io,w[u],w[u-1]);H.uniforms.uStrength.value=e.glow*(e.light?.5:1.4),H.uniforms.uCeiling.value=e.glow*(e.light?.3:.5),ye(H,w[1],null)}a.visible&&(k=requestAnimationFrame(rt))},it=()=>{k||!Re||!a.visible||(Ce=performance.now(),k=requestAnimationFrame(rt))},ut=t=>{a.held!==t&&(a.held=t,L.current.interactive&&(t?me.current.onBoostStart?.():me.current.onBoostEnd?.()))},lt=t=>{t.button!==0&&t.pointerType==="mouse"||ut(!0)},B=()=>ut(!1),st=t=>{let e=m.getBoundingClientRect();a.pointerX=(t.clientX-e.left)/e.width*2-1,a.pointerY=(t.clientY-e.top)/e.height*2-1},ct=()=>{a.pointerX=0,a.pointerY=0},dt=t=>{L.current.interactive&&t.preventDefault()},vt=new ResizeObserver(nt);vt.observe(m);let ft=new IntersectionObserver(t=>{a.visible=t.some(e=>e.isIntersecting),a.visible&&it()});return ft.observe(m),m.addEventListener("pointerdown",lt),m.addEventListener("pointermove",st),m.addEventListener("pointerleave",ct),m.addEventListener("contextmenu",dt),window.addEventListener("pointerup",B),window.addEventListener("pointercancel",B),window.addEventListener("blur",B),nt(),()=>{Re=!1,cancelAnimationFrame(k),vt.disconnect(),ft.disconnect(),m.removeEventListener("pointerdown",lt),m.removeEventListener("pointermove",st),m.removeEventListener("pointerleave",ct),m.removeEventListener("contextmenu",dt),window.removeEventListener("pointerup",B),window.removeEventListener("pointercancel",B),window.removeEventListener("blur",B),T.forEach(t=>t.dispose()),s.dispose(),s.domElement.remove()}},[]),(0,Ot.jsx)("div",{ref:De,className:`hyperspeed${_e?` ${_e}`:""}`,style:oo})},So=bo;export{So as default};
