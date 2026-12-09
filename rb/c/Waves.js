import{a as Be}from"../chunks/chunk-LFIZQRGP.js";import{c as Ee,i as ce,k as vt}from"../chunks/chunk-UWQYACJN.js";ce();ce();var C=Ee(vt(),1);var Se=Ee(Be(),1),xt={solid:0,dashed:1},_=12,gt=4,wt=2.2,je=640,Te=64,yt=Te*Math.sqrt(Math.PI/2)/je,He=16e5,Et=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 uView;
uniform float uRatio;
uniform vec2 uAxis;
uniform float uSpacing;
uniform float uStep;
uniform vec2 uStart;
uniform float uAmplitude;
uniform vec2 uFrequency;
uniform vec2 uDrift;
uniform float uTwist;
uniform uint uSeed;
uniform sampler2D uField;
uniform ivec2 uFieldSize;
uniform float uCell;
uniform float uLimit;
uniform float uReach;
uniform float uReveal;
uniform float uBand;
out float vAcross;
out float vAlong;
out float vEnergy;
out float vShow;
out float vPhase;

const vec2 GRADIENTS[12] = vec2[12](
  vec2(1.0, 1.0), vec2(-1.0, 1.0), vec2(1.0, -1.0), vec2(-1.0, -1.0),
  vec2(1.0, 0.0), vec2(-1.0, 0.0), vec2(1.0, 0.0), vec2(-1.0, 0.0),
  vec2(0.0, 1.0), vec2(0.0, -1.0), vec2(0.0, 1.0), vec2(0.0, -1.0)
);

vec2 gradient(vec2 cell) {
  uvec2 q = uvec2(ivec2(cell) + 65536) + uvec2(uSeed * 7919u, uSeed * 104729u);
  q = 1103515245u * ((q >> 1u) ^ q.yx);
  uint n = 1103515245u * (q.x ^ (q.y >> 3u));
  return GRADIENTS[(n >> 16u) % 12u];
}

float ease(float t) {
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float perlin(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  float n00 = dot(gradient(i), f);
  float n10 = dot(gradient(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float n01 = dot(gradient(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float n11 = dot(gradient(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  vec2 u = vec2(ease(f.x), ease(f.y));
  return mix(mix(n00, n10, u.x), mix(n01, n11, u.x), u.y);
}

vec2 node(ivec2 cell) {
  return texelFetch(uField, clamp(cell, ivec2(0), uFieldSize - 1), 0).xy;
}

void weights(float f, out vec4 w, out vec4 d) {
  float g = 1.0 - f;
  float f2 = f * f;
  float f3 = f2 * f;
  w = vec4(g * g * g, 3.0 * f3 - 6.0 * f2 + 4.0, -3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0, f3) / 6.0;
  d = vec4(-g * g, 3.0 * f2 - 4.0 * f, -3.0 * f2 + 2.0 * f + 1.0, f2) * 0.5;
}

vec2 field(vec2 point, out mat2 slope) {
  vec2 t = point / uCell;
  vec2 base = floor(t);
  vec2 f = t - base;
  vec4 wx;
  vec4 dx;
  vec4 wy;
  vec4 dy;
  weights(f.x, wx, dx);
  weights(f.y, wy, dy);
  ivec2 origin = ivec2(base) - 1;
  vec2 value = vec2(0.0);
  vec2 alongX = vec2(0.0);
  vec2 alongY = vec2(0.0);
  for (int j = 0; j < 4; j++) {
    vec2 row = vec2(0.0);
    vec2 rowSlope = vec2(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 tap = node(origin + ivec2(i, j));
      row += tap * wx[i];
      rowSlope += tap * dx[i];
    }
    value += row * wy[j];
    alongX += rowSlope * wy[j];
    alongY += row * dy[j];
  }
  float size = length(value);
  float scale = size > 0.0001 ? uLimit * tanh(size / uLimit) / size : 1.0;
  slope = mat2(alongX, alongY) * (scale / uCell);
  return value * scale;
}

vec2 wave(vec2 rest) {
  float turn = perlin(rest * uFrequency + uDrift) * 12.0 * uTwist;
  vec2 local = rest + vec2(cos(turn), sin(turn) * 0.5) * uAmplitude;
  return uView * 0.5 + vec2(local.x * uAxis.x - local.y * uAxis.y, local.x * uAxis.y + local.y * uAxis.x);
}

void main() {
  int index = gl_VertexID >> 1;
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float u = uStart.x + float(gl_InstanceID) * uSpacing;
  float v = uStart.y + float(index) * uStep;
  vec2 flowing = wave(vec2(u, v));
  vec2 bend = wave(vec2(u, v + uStep)) - wave(vec2(u, v - uStep));
  mat2 slope;
  vec2 shift = field(flowing, slope);
  vec2 point = flowing + shift;
  float energy = length(shift);
  vec2 tangent = bend + slope * bend;
  float span = max(length(tangent), 0.0001);
  vec2 normal = vec2(-tangent.y, tangent.x) / span;
  vec2 corner = point + normal * side * uReach / uRatio;
  vAcross = side * uReach;
  vAlong = v;
  vEnergy = energy;
  vShow = clamp((uReveal - abs(u)) / uBand, 0.0, 1.0);
  uint line = uint(gl_InstanceID) * 747796405u + uSeed * 2891336453u + 1u;
  line = ((line >> ((line >> 28u) + 4u)) ^ line) * 277803737u;
  vPhase = float((line >> 22u) ^ line) / 4294967295.0;
  vec2 clip = corner / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`,Mt=`#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uRatio;
uniform float uHalf;
uniform float uThin;
uniform int uStyle;
uniform float uPeriod;
uniform float uFlow;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uBase;
uniform float uHeat;
uniform float uFade;
uniform float uOpacity;
in float vAcross;
in float vAlong;
in float vEnergy;
in float vShow;
in float vPhase;
out vec4 outColor;

float smootherstep(float edge, float x) {
  float t = clamp(x / max(edge, 0.0001), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  float coverage = clamp(uHalf + 0.5 - abs(vAcross), 0.0, 1.0) * uThin;
  if (uStyle == 1) {
    float phase = (vAlong + uFlow) / uPeriod + vPhase;
    float blur = max(fwidth(phase), 0.0001);
    coverage *= clamp((0.25 - abs(fract(phase) - 0.5)) / blur + 0.5, 0.0, 1.0);
  }
  float heat = smoothstep(0.0, uHeat, vEnergy);
  vec2 uv = gl_FragCoord.xy / (uView * uRatio);
  float edge = uFade * 0.5;
  float mask = smootherstep(edge, uv.x) * smootherstep(edge, 1.0 - uv.x) * smootherstep(edge, uv.y) * smootherstep(edge, 1.0 - uv.y);
  float alpha = coverage * mix(uBase, 1.0, heat) * mask * vShow * uOpacity;
  outColor = vec4(mix(uColor, uAccent, heat) * alpha, alpha);
}`,T=(a,f,S)=>Math.min(S,Math.max(f,a)),Me=a=>{let f=T(a,0,1);return f*f*f*(f*(f*6-15)+10)},We=(a,f,S)=>{let u=a.createShader(f);return u?(a.shaderSource(u,S),a.compileShader(u),a.getShaderParameter(u,a.COMPILE_STATUS)?u:(a.deleteShader(u),null)):null},Tt=a=>{let f=We(a,a.VERTEX_SHADER,Et),S=We(a,a.FRAGMENT_SHADER,Mt),u=a.createProgram();if(!f||!S||!u)return null;if(a.attachShader(u,f),a.attachShader(u,S),a.linkProgram(u),a.deleteShader(f),a.deleteShader(S),!a.getProgramParameter(u,a.LINK_STATUS))return a.deleteProgram(u),null;let ee={},le=a.getProgramParameter(u,a.ACTIVE_UNIFORMS);for(let H=0;H<le;H++){let W=a.getActiveUniform(u,H);W&&(ee[W.name]=a.getUniformLocation(u,W.name))}return{program:u,uniforms:ee}},St=({lineColor:a="#ffffff",accentColor:f,backgroundColor:S="transparent",lineStyle:u="solid",spacing:ee=10,lineWidth:le=1,rotation:H=0,amplitude:W=32,scale:Ye=1,twist:Ke=1,speed:$e=1,variation:Je=0,mouseInteraction:Qe=!0,mouseRadius:Ze=175,mouseStrength:et=1,bounce:tt=.5,returnDuration:ot=1.4,clickRipple:nt=!0,intro:it=!0,fade:at=0,opacity:rt=1,lightMode:st=!1,paused:ct=!1,dpr:lt,className:Re="",style:ut})=>{let be=(0,C.useRef)(null),Ae=(0,C.useRef)(null),ue=(0,C.useRef)(null),_e={lineColor:String(a),accentColor:f?String(f):"",lineStyle:xt[u]??0,spacing:Math.max(2,ee),lineWidth:Math.max(.25,le),rotation:H,amplitude:Math.max(0,W),scale:Math.max(.05,Ye),twist:Math.max(0,Ke),speed:$e,variation:Math.max(0,Math.round(Je)),mouseInteraction:Qe,mouseRadius:Math.max(20,Ze),mouseStrength:Math.max(0,et),bounce:T(tt,0,1),returnDuration:Math.max(.2,ot),clickRipple:nt,intro:it,fade:T(at,0,1),opacity:T(rt,0,1),lightMode:st,paused:ct,dpr:lt},y=(0,C.useRef)(_e);return y.current=_e,(0,C.useEffect)(()=>{let q=be.current,P=Ae.current,e=P?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!q||!P||!e)return;let te=Tt(e);if(!te)return;let r=te.uniforms,Pe=e.createVertexArray(),j=e.createTexture();e.bindTexture(e.TEXTURE_2D,j),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let G=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),L=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,fe=new Map,Le=t=>{if(fe.has(t))return fe.get(t);let i=[1,1,1];if(G){G.clearRect(0,0,1,1),G.fillStyle="#ffffff",G.fillStyle=t,G.fillRect(0,0,1,1);let[s,l,c]=G.getImageData(0,0,1,1).data;i=[s/255,l/255,c/255]}return fe.set(t,i),i},ft=t=>{let i=t.map(c=>Math.pow(c,2.2)),s=.2126*i[0]+.7152*i[1]+.0722*i[2],l=Math.min(1,.045/Math.max(s,1e-4));return i.map(c=>Math.pow(c*l,1/2.2))},v={width:1,height:1,ratio:1},o={cols:0,rows:0,shift:new Float32Array(0),speed:new Float32Array(0),top:0,bottom:-1,left:0,right:-1},n={x:0,y:0,sx:0,sy:0,vx:0,vy:0,inside:!1},U=[],E={flow:0,intro:y.current.intro&&!L?0:1},k=0,X=0,oe=!0,mt=t=>Math.max(12,t.mouseRadius*.5),ht=()=>{o.cols=Math.ceil(v.width/_)+2,o.rows=Math.ceil(v.height/_)+2,o.shift=new Float32Array(o.cols*o.rows*2),o.speed=new Float32Array(o.cols*o.rows*2),o.top=0,o.bottom=-1,o.left=0,o.right=-1,e.bindTexture(e.TEXTURE_2D,j),e.texImage2D(e.TEXTURE_2D,0,e.RG32F,o.cols,o.rows,0,e.RG,e.FLOAT,o.shift)},Ie=(t,i,s,l)=>{let c=T(Math.floor(t/_),0,o.cols-1),h=T(Math.ceil(s/_),0,o.cols-1),R=T(Math.floor(i/_),0,o.rows-1),x=T(Math.ceil(l/_),0,o.rows-1),d=o.bottom<o.top;o.top=d?R:Math.min(o.top,R),o.bottom=d?x:Math.max(o.bottom,x),o.left=d?c:Math.min(o.left,c),o.right=d?h:Math.max(o.right,h)},dt=t=>{let i=y.current,s=1-Math.exp(-t/.045),l=n.sx+(n.x-n.sx)*s,c=n.sy+(n.y-n.sy)*s,h=1-Math.exp(-t/.06);n.vx+=((l-n.sx)/t-n.vx)*h,n.vy+=((c-n.sy)/t-n.vy)*h,n.sx=l,n.sy=c;let R=1-.85*i.bounce,x=4/(R*i.returnDuration),d=i.mouseRadius,b=Math.hypot(n.vx,n.vy),I=i.mouseInteraction&&n.inside&&!L?26e3*Math.tanh(b/1400)*i.mouseStrength:0;I>1&&Ie(n.sx-d,n.sy-d,n.sx+d,n.sy+d);let F=[];for(let m=U.length-1;m>=0;m--){let g=U[m];g.age+=t;let D=g.age*je,B=1-D/g.range;if(B<=0){U.splice(m,1);continue}let p=D+Te*3;Ie(g.x-p,g.y-p,g.x+p,g.y+p),F.push({x:g.x,y:g.y,front:D,power:150*x*B*Math.sqrt(B)/yt})}if(o.bottom<o.top)return!1;let Y=x*x,K=2*R*x,ae=Math.min(16,Math.max(1,Math.ceil(t/Math.min(1/120,.6/x)))),O=t/ae,he=b>.001?n.vx/b:0,de=b>.001?n.vy/b:0,{cols:w,shift:A,speed:V,left:z,right:ve}=o,pe=0;for(let m=o.top;m<=o.bottom;m++){let g=m*_;for(let D=z;D<=ve;D++){let B=D*_,p=(m*w+D)*2,ge=0,we=0;if(I>1){let M=Math.hypot(B-n.sx,g-n.sy);if(M<d){let Q=Me(1-M/d)*I;ge+=he*Q,we+=de*Q}}for(let M of F){let Q=B-M.x,ke=g-M.y,Z=Math.hypot(Q,ke),ye=(Z-M.front)/Te;if(Z>.001&&Math.abs(ye)<3){let ze=M.power*Math.exp(-ye*ye*2)*Me(Z/56);ge+=Q/Z*ze,we+=ke/Z*ze}}let re=A[p],se=A[p+1],$=V[p],J=V[p+1];for(let M=0;M<ae;M++)$+=(ge-Y*re-K*$)*O,J+=(we-Y*se-K*J)*O,re+=$*O,se+=J*O;A[p]=re,A[p+1]=se,V[p]=$,V[p+1]=J,pe=Math.max(pe,Math.abs(re)+Math.abs(se)+(Math.abs($)+Math.abs(J))*.05)}}let xe=o.top,Ge=o.bottom-o.top+1;if(pe<.02&&I<=1&&!F.length){for(let m=o.top;m<=o.bottom;m++)A.fill(0,(m*w+z)*2,(m*w+ve+1)*2),V.fill(0,(m*w+z)*2,(m*w+ve+1)*2);o.top=0,o.bottom=-1}return e.bindTexture(e.TEXTURE_2D,j),e.texSubImage2D(e.TEXTURE_2D,0,0,xe,w,Ge,e.RG,e.FLOAT,A.subarray(xe*w*2,(xe+Ge)*w*2)),o.bottom>=o.top},ne=()=>{let t=y.current,i=t.rotation*Math.PI/180,s=Math.cos(i),l=Math.sin(i),c=mt(t),h=t.amplitude*1.1+c+t.spacing*2+8,R=(v.width*Math.abs(s)+v.height*Math.abs(l))/2+h,x=(v.width*Math.abs(l)+v.height*Math.abs(s))/2+h,d=Math.ceil(R/t.spacing),b=d*2+1,I=gt,F=Math.ceil(x*2/I)+1;b*F*2>He&&(F=Math.max(16,Math.floor(He/(b*2))),I=x*2/(F-1));let Y=t.lineWidth*v.ratio,K=Math.max(.5,Y/2),ae=K+1,O=E.intro,he=t.intro&&!L?(1-Math.pow(1-T(O/.7,0,1),3))*R*1.3:1e6,de=t.intro&&!L?Me((O-.1)/.9):1,w=Le(t.lineColor),A=t.lightMode?ft(w):w,V=t.accentColor?Le(t.accentColor):A,z=E.flow+t.variation*37.1;e.viewport(0,0,P.width,P.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(te.program),e.bindVertexArray(Pe),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,j),e.uniform1i(r.uField,0),e.uniform2f(r.uView,v.width,v.height),e.uniform1f(r.uRatio,v.ratio),e.uniform2f(r.uAxis,s,l),e.uniform1f(r.uSpacing,t.spacing),e.uniform1f(r.uStep,I),e.uniform2f(r.uStart,-d*t.spacing,-x),e.uniform1f(r.uAmplitude,t.amplitude*de),e.uniform2f(r.uFrequency,.002/t.scale,.0015/t.scale),e.uniform2f(r.uDrift,z*.025,z*.0075),e.uniform1f(r.uTwist,t.twist),e.uniform1ui(r.uSeed,t.variation),e.uniform2i(r.uFieldSize,o.cols,o.rows),e.uniform1f(r.uCell,_),e.uniform1f(r.uLimit,c),e.uniform1f(r.uReach,ae),e.uniform1f(r.uReveal,he),e.uniform1f(r.uBand,Math.max(1,R*.3)),e.uniform1f(r.uHalf,K),e.uniform1f(r.uThin,Math.min(1,Y)),e.uniform1i(r.uStyle,t.lineStyle),e.uniform1f(r.uPeriod,t.spacing*2.6),e.uniform1f(r.uFlow,E.flow*16%(t.spacing*2.6)),e.uniform3fv(r.uColor,A),e.uniform3fv(r.uAccent,V),e.uniform1f(r.uBase,.62),e.uniform1f(r.uHeat,c*.55),e.uniform1f(r.uFade,t.fade),e.uniform1f(r.uOpacity,t.opacity),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,F*2,b)},Fe=t=>{if(k=0,!oe||document.hidden)return;let i=y.current,s=X?T((t-X)/1e3,5e-4,.05):1/60;if(X=t,i.paused){E.intro=1,ne(),X=0;return}L||(E.flow+=s*i.speed),!i.intro||L?E.intro=1:E.intro<1&&(E.intro=Math.min(1,E.intro+s/wt));let l=dt(s);ne();let c=n.inside&&i.mouseInteraction&&Math.hypot(n.vx,n.vy)>1;!L||l||c||U.length||E.intro<1?k=requestAnimationFrame(Fe):X=0},N=()=>{!k&&oe&&!document.hidden&&(k=requestAnimationFrame(Fe))},me=()=>{let t=y.current,i=Math.max(1,q.clientWidth),s=Math.max(1,q.clientHeight),l=Math.min(t.dpr||window.devicePixelRatio||1,2);v.width=i,v.height=s,P.width=Math.max(1,Math.round(i*l)),P.height=Math.max(1,Math.round(s*l)),v.ratio=P.width/i,ht(),ne(),N()},De=(t,i)=>{let s=q.getBoundingClientRect(),l=t.clientX-s.left,c=t.clientY-s.top,h=l>=0&&c>=0&&l<=s.width&&c<=s.height;return(i||h&&!n.inside)&&(n.sx=l,n.sy=c,n.vx=0,n.vy=0),n.inside=h,n.x=l,n.y=c,{x:l,y:c,rect:s,inside:h}},Ce=t=>{De(t,!1),y.current.paused||N()},Ue=t=>{let i=y.current,{x:s,y:l,rect:c,inside:h}=De(t,t.pointerType!=="mouse");h&&i.clickRipple&&!i.paused&&!L&&(U.push({x:s,y:l,age:0,range:Math.max(360,Math.hypot(c.width,c.height)*.55)}),U.length>6&&U.shift()),N()},ie=t=>{t.pointerType!=="mouse"&&(n.inside=!1)},Xe=()=>{n.inside=!1,N()},Ne=()=>{X=0,N()},Oe=new ResizeObserver(me);Oe.observe(q);let Ve=new IntersectionObserver(t=>{oe=t.some(i=>i.isIntersecting),oe&&(X=0,N())});Ve.observe(q),window.addEventListener("pointermove",Ce,{passive:!0}),window.addEventListener("pointerdown",Ue,{passive:!0}),window.addEventListener("pointerup",ie,{passive:!0}),window.addEventListener("pointercancel",ie,{passive:!0}),document.documentElement.addEventListener("pointerleave",Xe),document.addEventListener("visibilitychange",Ne),me();let qe=y.current.dpr;return ue.current=()=>{let t=y.current;if(t.dpr!==qe){qe=t.dpr,me();return}k||ne(),N()},()=>{cancelAnimationFrame(k),ue.current=null,Oe.disconnect(),Ve.disconnect(),window.removeEventListener("pointermove",Ce),window.removeEventListener("pointerdown",Ue),window.removeEventListener("pointerup",ie),window.removeEventListener("pointercancel",ie),document.documentElement.removeEventListener("pointerleave",Xe),document.removeEventListener("visibilitychange",Ne),e.deleteProgram(te.program),e.deleteVertexArray(Pe),e.deleteTexture(j),P.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,C.useEffect)(()=>{ue.current?.()}),(0,Se.jsx)("div",{ref:be,className:`waves${Re?` ${Re}`:""}`,style:{backgroundColor:S,...ut},children:(0,Se.jsx)("canvas",{ref:Ae,className:"waves__canvas","aria-hidden":"true"})})},Rt=St;export{Rt as default};
