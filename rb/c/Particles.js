import{a as ot}from"../chunks/chunk-LFIZQRGP.js";import{c as Ce,i as me,k as zt}from"../chunks/chunk-UWQYACJN.js";me();me();var O=Ce(zt(),1);var Le=Ce(ot(),1),Vt={circle:0,square:1,ring:2,sparkle:3},Ut={parallax:0,repel:1,attract:2},Yt={none:0,up:1,down:2,forward:3},Nt=2e4,at=900,nt=9e3,te=4,ve=10,pe=1/Math.tan(7.5*Math.PI/180),ct=.1,Y=100,$t=1.8,Pe=1.5,ft=520,lt=46,Ht=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 aPosition;
layout(location = 2) in vec4 aRandom;
layout(location = 3) in vec3 aColor;
uniform mat3 uRotation;
uniform vec3 uOffset;
uniform float uSpread;
uniform float uTime;
uniform float uCamera;
uniform float uAspect;
uniform vec2 uView;
uniform float uRatio;
uniform float uSize;
uniform float uRandomness;
uniform float uBlur;
uniform float uFocus;
uniform float uGlow;
uniform float uTwinkle;
uniform int uShape;
uniform int uDrift;
uniform float uTravel;
uniform vec4 uPointer;
uniform int uEffect;
uniform float uStrength;
uniform vec4 uBursts[${te}];
uniform int uBurstCount;
uniform float uReveal;
out vec2 vLocal;
out float vRadius;
out float vBlur;
out float vAlpha;
out float vHalo;
out float vSeed;
out vec3 vColor;

vec3 bob(vec4 r, float t) {
  return vec3(
    sin(t * r.z + 6.28 * r.w) * mix(0.1, 1.5, r.x),
    sin(t * r.y + 6.28 * r.x) * mix(0.1, 1.5, r.w),
    sin(t * r.w + 6.28 * r.y) * mix(0.1, 1.5, r.z)
  );
}

void main() {
  vec3 pos = aPosition * uSpread;
  pos.z *= ${ve.toFixed(1)};
  vec3 wobble = bob(aRandom, uTime);
  vec3 world = uRotation * pos + uOffset + wobble;
  float edge = 1.0;
  if (uDrift == 1 || uDrift == 2) {
    float span = uSpread * 2.0 + 3.0;
    float k = mod(aRandom.w * span + uOffset.y + wobble.y + (uDrift == 1 ? uTravel : -uTravel), span);
    world.y = k - span * 0.5;
    edge = smoothstep(0.0, span * 0.12, k) * smoothstep(span, span * 0.88, k);
  } else if (uDrift == 3) {
    float span = uSpread * ${ve.toFixed(1)} * 2.0 + 3.0;
    float k = mod(aRandom.y * span + uOffset.z + wobble.z + uTravel, span);
    world.z = k - span * 0.5;
    edge = smoothstep(0.0, span * 0.1, k);
  }
  vec3 view = world - vec3(0.0, 0.0, uCamera);
  float dist = length(view);
  float ahead = -view.z;
  if (ahead < ${ct.toFixed(2)} || ahead > ${Y.toFixed(1)}) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  edge *= smoothstep(1.0, 4.0, ahead);
  vec2 ndc = vec2(view.x * ${pe.toFixed(6)} / uAspect, view.y * ${pe.toFixed(6)}) / ahead;
  vec2 screen = (ndc * 0.5 + 0.5) * uView;

  vec2 shift = vec2(0.0);
  float flash = 0.0;
  if (uEffect != 0 && uPointer.z > 0.001) {
    vec2 delta = screen - uPointer.xy;
    float reach = length(delta);
    float falloff = exp(-dot(delta, delta) / (uPointer.w * uPointer.w));
    vec2 away = reach > 0.001 ? delta / reach : vec2(0.0);
    shift += (uEffect == 1 ? away * uPointer.w * 0.5 : -delta * 0.6) * falloff * uStrength * uPointer.z;
  }
  for (int i = 0; i < ${te}; i++) {
    if (i >= uBurstCount) break;
    vec4 burst = uBursts[i];
    vec2 delta = screen - burst.xy;
    float reach = length(delta);
    float wave = exp(-pow((reach - burst.z * ${ft.toFixed(1)}) / ${lt.toFixed(1)}, 2.0));
    vec2 away = reach > 0.001 ? delta / reach : vec2(0.0);
    float fade = (1.0 - burst.z) * (1.0 - burst.z) * burst.w;
    shift += away * wave * fade * 56.0 * smoothstep(0.0, 30.0, reach);
    flash += wave * fade;
  }
  screen += shift;

  float diameter = (uRandomness <= 0.0 ? uSize : uSize * (1.0 + uRandomness * (aRandom.x - 0.5)) / dist) * (1.0 + min(flash, 1.0) * 0.6);
  float device = diameter * uRatio;
  float radius = max(diameter, 1.0 / uRatio) * 0.5;
  float coverage = min(1.0, device * device);
  float blur = uBlur * max(uFocus - dist, 0.0) / max(dist, 1.0);
  float halo = uGlow > 0.0 ? radius * 2.5 + 2.0 : 0.0;
  float extent = radius * (uShape == 3 ? 1.6 : 1.0) + blur + halo + 1.5;

  float twinkle = 1.0 - uTwinkle * 0.6 * (0.5 + 0.5 * sin(uTime * (6.0 + aRandom.y * 14.0) + aRandom.w * 40.0));
  float far = smoothstep(${Y.toFixed(1)}, ${(Y*.9).toFixed(1)}, ahead);
  float focus = radius / (radius + blur);
  float reveal = clamp(uReveal * 1.6 - aRandom.z * 0.6, 0.0, 1.0);

  vLocal = aCorner * extent;
  vRadius = radius;
  vBlur = blur;
  vHalo = halo;
  vSeed = aRandom.y;
  vAlpha = min(1.0, coverage * twinkle * (1.0 + flash * 1.4)) * far * edge * max(focus, 0.35) * reveal * reveal;
  vColor = aColor;
  gl_Position = vec4((screen + aCorner * extent) / uView * 2.0 - 1.0, 0.0, 1.0);
}`,Xt=`#version 300 es
precision highp float;
precision highp int;
uniform int uShape;
uniform float uGlow;
uniform float uRatio;
uniform float uTime;
uniform float uSoft;
uniform float uShimmer;
uniform float uOpacity;
in vec2 vLocal;
in float vRadius;
in float vBlur;
in float vAlpha;
in float vHalo;
in float vSeed;
in vec3 vColor;
out vec4 outColor;

float ray(vec2 q, float aa) {
  float width = 0.14 * max(0.0, 1.0 - q.x);
  return (1.0 - smoothstep(width - aa, width + aa, q.y)) * step(q.x, 1.0);
}

void main() {
  float soft = vBlur + 0.7 / uRatio + vRadius * uSoft;
  float d = length(vLocal);
  float shape;
  if (uShape == 1) {
    float box = max(abs(vLocal.x), abs(vLocal.y));
    shape = 1.0 - smoothstep(vRadius * 0.86 - soft, vRadius * 0.86 + soft, box);
  } else if (uShape == 2) {
    float edge = max(vRadius * 0.22, 0.6 / uRatio);
    shape = 1.0 - smoothstep(edge - soft, edge + soft, abs(d - vRadius * 0.8));
  } else if (uShape == 3) {
    float reach = vRadius * 1.6;
    vec2 q = abs(vLocal) / max(reach, 0.0001);
    float aa = soft / max(reach, 0.0001);
    shape = max(max(ray(q, aa), ray(q.yx, aa)), 1.0 - smoothstep(vRadius * 0.32 - soft, vRadius * 0.32 + soft, d));
  } else {
    shape = 1.0 - smoothstep(vRadius - soft, vRadius + soft, d);
  }
  float halo = vHalo > 0.0 ? exp(-d / (vHalo * 0.35)) * uGlow * 0.4 : 0.0;
  float alpha = clamp(shape + halo * (1.0 - shape), 0.0, 1.0) * vAlpha * uOpacity * (1.0 - uSoft);
  if (alpha < 0.002) discard;
  vec2 uv = vLocal / max(vRadius * 2.0, 0.0001) + 0.5;
  vec3 color = clamp(vColor + uShimmer * 0.2 * sin(uv.yxx + uTime + vSeed * 6.28), 0.0, 1.0);
  outColor = vec4(color * alpha, alpha);
}`,qt=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aEnds;
layout(location = 2) in vec4 aTint;
uniform vec2 uView;
uniform float uRatio;
uniform float uWidth;
out float vAcross;
out float vHalf;
out vec4 vTint;

void main() {
  vec2 a = aEnds.xy;
  vec2 b = aEnds.zw;
  vec2 along = b - a;
  float span = max(length(along), 0.0001);
  vec2 normal = vec2(-along.y, along.x) / span;
  float reach = uWidth * 0.5 + 1.0 / uRatio;
  vec2 point = mix(a, b, aCorner.x * 0.5 + 0.5) + normal * aCorner.y * reach;
  vAcross = aCorner.y * reach;
  vHalf = uWidth * 0.5;
  vTint = aTint;
  gl_Position = vec4(point / uView * 2.0 - 1.0, 0.0, 1.0);
}`,Wt=`#version 300 es
precision highp float;
uniform float uRatio;
uniform float uOpacity;
in float vAcross;
in float vHalf;
in vec4 vTint;
out vec4 outColor;

void main() {
  float edge = 0.6 / uRatio;
  float cover = 1.0 - smoothstep(vHalf - edge, vHalf + edge, abs(vAcross));
  float alpha = cover * vTint.a * uOpacity;
  outColor = vec4(vTint.rgb * alpha, alpha);
}`,S=(i,g,w)=>Math.min(w,Math.max(g,i)),rt=(i,g,w)=>{let F=i.createShader(g);return F?(i.shaderSource(F,w),i.compileShader(F),i.getShaderParameter(F,i.COMPILE_STATUS)?F:(i.deleteShader(F),null)):null},it=(i,g,w)=>{let F=rt(i,i.VERTEX_SHADER,g),j=rt(i,i.FRAGMENT_SHADER,w),T=i.createProgram();if(!F||!j||!T)return null;if(i.attachShader(T,F),i.attachShader(T,j),i.linkProgram(T),i.deleteShader(F),i.deleteShader(j),!i.getProgramParameter(T,i.LINK_STATUS))return i.deleteProgram(T),null;let oe={},xe=i.getProgramParameter(T,i.ACTIVE_UNIFORMS);for(let K=0;K<xe;K++){let Z=i.getActiveUniform(T,K);Z&&(oe[Z.name.replace("[0]","")]=i.getUniformLocation(T,Z.name))}return{program:T,uniforms:oe}},Gt=i=>{let g=i>>>0;return()=>{g=g+1831565813>>>0;let w=g;return w=Math.imul(w^w>>>15,w|1),w^=w+Math.imul(w^w>>>7,w|61),((w^w>>>14)>>>0)/4294967296}},jt=i=>1-Math.pow(1-S(i,0,1),3),st=(i,g)=>(i%g+g)%g,Kt=({particleCount:i=200,particleSpread:g=10,speed:w=.1,particleColors:F=["#ffffff"],moveParticlesOnHover:j=!0,particleHoverFactor:T=1,alphaParticles:oe=!1,particleBaseSize:xe=100,sizeRandomness:K=1,cameraDistance:Z=20,disableRotation:ut=!1,pixelRatio:dt,shape:ht="circle",glow:mt=.5,twinkle:vt=.3,depthOfField:pt=0,connections:xt=!1,connectionDistance:wt=110,hoverEffect:yt="parallax",hoverRadius:Rt=140,clickBurst:At=!0,drift:bt="none",driftSpeed:gt=1,variation:Ft=0,intro:Mt=!0,opacity:Et=1,lightMode:St=!1,paused:Tt=!1,className:ke="",style:Bt})=>{let De=(0,O.useRef)(null),Oe=(0,O.useRef)(null),we=(0,O.useRef)(null),ze=(Array.isArray(F)?F:[F]).filter(Boolean).map(String),Ie={count:S(Math.round(i),1,Nt),spread:Math.max(.1,g),speed:w,colors:ze.length?ze:["#ffffff"],mouse:j,hoverFactor:Math.max(0,T),soft:oe,size:Math.max(0,xe),randomness:Math.max(0,K),camera:Math.max(1,Z),rotate:!ut,dpr:dt,shape:Vt[ht]??0,glow:Math.max(0,mt),twinkle:S(vt,0,1),depthOfField:Math.max(0,pt),connections:xt,connectionDistance:Math.max(10,wt),hoverEffect:Ut[yt]??0,hoverRadius:Math.max(20,Rt),clickBurst:At,drift:Yt[bt]??0,driftSpeed:gt,variation:Math.max(0,Math.round(Ft)),intro:Mt,opacity:S(Et,0,1),lightMode:St,paused:Tt},k=(0,O.useRef)(Ie);return k.current=Ie,(0,O.useEffect)(()=>{let N=De.current,D=Oe.current,e=D?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!N||!D||!e)return;let ae=it(e,Ht,Xt),z=it(e,qt,Wt);if(!ae||!z)return;let ne=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,ne),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let ye=e.createBuffer(),Re=e.createBuffer(),Ae=e.createBuffer(),be=e.createVertexArray();e.bindVertexArray(be),e.bindBuffer(e.ARRAY_BUFFER,ne),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let ge=(t,o,n)=>{e.bindBuffer(e.ARRAY_BUFFER,t),e.enableVertexAttribArray(o),e.vertexAttribPointer(o,n,e.FLOAT,!1,0,0),e.vertexAttribDivisor(o,1)};ge(ye,1,3),ge(Re,2,4),ge(Ae,3,3);let Fe=e.createBuffer(),P=new Float32Array(nt*8),Me=e.createVertexArray();e.bindVertexArray(Me),e.bindBuffer(e.ARRAY_BUFFER,ne),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,Fe),e.bufferData(e.ARRAY_BUFFER,P.byteLength,e.DYNAMIC_DRAW),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,32,0),e.vertexAttribDivisor(1,1),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,32,16),e.vertexAttribDivisor(2,1),e.bindVertexArray(null);let $=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),J=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,Ee=new Map,Ve=t=>{if(Ee.has(t))return Ee.get(t);let o=[1,1,1];if($){$.clearRect(0,0,1,1),$.fillStyle="#ffffff",$.fillStyle=t,$.fillRect(0,0,1,1);let[n,r,f]=$.getImageData(0,0,1,1).data;o=[n/255,r/255,f/255]}return Ee.set(t,o),o},_t=t=>{let o=t.map(f=>Math.pow(f,2.2)),n=.2126*o[0]+.7152*o[1]+.0722*o[2],r=Math.min(1,.06/Math.max(n,1e-4));return o.map(f=>Math.pow(f*r,1/2.2))},y={width:1,height:1,ratio:1},s={x:0,y:0,sx:0,sy:0,nx:0,ny:0,inside:!1,active:0},u={clock:0,spin:0,travel:0,offsetX:0,offsetY:0,reveal:k.current.intro&&!J?0:1},B=[],Ue=new Float32Array(te*4),x={key:"",count:0,positions:new Float32Array(0),randoms:new Float32Array(0),colors:new Float32Array(0)},d={x:new Float32Array(0),y:new Float32Array(0),ahead:new Float32Array(0),alpha:new Float32Array(0)},H=0,X=0,re=!0,Ct=t=>{let o=`${t.count}|${t.variation}|${t.colors.join(",")}|${t.lightMode?1:0}`;if(o===x.key)return;x.key=o;let n=Gt(t.variation*7919+1),r=t.count,f=new Float32Array(r*3),a=new Float32Array(r*4),h=new Float32Array(r*3),l=t.colors.map(m=>t.lightMode?_t(Ve(m)):Ve(m));for(let m=0;m<r;m++){let v,M,p,R;do v=n()*2-1,M=n()*2-1,p=n()*2-1,R=v*v+M*M+p*p;while(R>1||R===0);let _=Math.cbrt(n());f.set([v*_,M*_,p*_],m*3),a.set([n(),n(),n(),n()],m*4),h.set(l[Math.floor(n()*l.length)],m*3)}x.count=r,x.positions=f,x.randoms=a,x.colors=h;let c=Math.min(r,at);d.x=new Float32Array(c),d.y=new Float32Array(c),d.ahead=new Float32Array(c),d.alpha=new Float32Array(c),e.bindBuffer(e.ARRAY_BUFFER,ye),e.bufferData(e.ARRAY_BUFFER,f,e.STATIC_DRAW),e.bindBuffer(e.ARRAY_BUFFER,Re),e.bufferData(e.ARRAY_BUFFER,a,e.STATIC_DRAW),e.bindBuffer(e.ARRAY_BUFFER,Ae),e.bufferData(e.ARRAY_BUFFER,h,e.STATIC_DRAW)},Pt=t=>{let o=u.clock*1e3,n=t.rotate?Math.sin(o*2e-4)*.1:0,r=t.rotate?Math.cos(o*5e-4)*.15:0,f=t.rotate?u.spin:0,[a,h,l,c,m,v]=[Math.sin(n),Math.cos(n),Math.sin(r),Math.cos(r),Math.sin(f),Math.cos(f)];return[c*v+l*a*m,h*m,-l*v+c*a*m,-c*m+l*a*v,h*v,l*m+c*a*v,l*h,-a,c*h]},Ye=()=>[u.offsetX,u.offsetY,-(1-jt(u.reveal))*70],Lt=(t,o)=>{let n=Math.min(x.count,at),[r,f,a]=Ye(),h=y.width/y.height,l=u.clock,c=t.hoverRadius,m=t.hoverEffect!==0?s.active:0,v=t.spread*2+3,M=t.spread*ve*2+3;for(let p=0;p<n;p++){let R=x.positions[p*3]*t.spread,_=x.positions[p*3+1]*t.spread,E=x.positions[p*3+2]*t.spread*ve,Q=x.randoms[p*4],W=x.randoms[p*4+1],G=x.randoms[p*4+2],I=x.randoms[p*4+3],ce=Math.sin(l*G+6.28*I)*(.1+1.4*Q),C=Math.sin(l*W+6.28*Q)*(.1+1.4*I),Ze=Math.sin(l*I+6.28*W)*(.1+1.4*G),Dt=o[0]*R+o[3]*_+o[6]*E+r+ce,Je=o[1]*R+o[4]*_+o[7]*E+f+C,Qe=o[2]*R+o[5]*_+o[8]*E+a+Ze,fe=1;if(t.drift===1||t.drift===2){let b=st(I*v+f+C+(t.drift===1?u.travel:-u.travel),v);Je=b-v/2;let A=S(b/(v*.12),0,1),L=S((v-b)/(v*.12),0,1);fe=A*A*(3-2*A)*L*L*(3-2*L)}else if(t.drift===3){let b=st(W*M+a+Ze+u.travel,M);Qe=b-M/2;let A=S(b/(M*.1),0,1);fe=A*A*(3-2*A)}let V=t.camera-Qe;if(V<ct||V>Y){d.alpha[p]=0;continue}let Te=S((V-1)/3,0,1);fe*=Te*Te*(3-2*Te);let le=Dt*pe/h/V*.5*y.width+y.width/2,ue=Je*pe/V*.5*y.height+y.height/2,de=0,he=0;if(m>.001){let b=le-s.sx,A=ue-s.sy,L=Math.hypot(b,A),U=Math.exp(-(b*b+A*A)/(c*c))*t.hoverFactor*m;t.hoverEffect===1&&L>.001?(de+=b/L*c*.5*U,he+=A/L*c*.5*U):t.hoverEffect===2&&(de-=b*.6*U,he-=A*.6*U)}for(let b of B){let A=b.age/Pe,L=le-b.x,U=ue-b.y,ee=Math.hypot(L,U);if(ee<.001)continue;let Ot=Math.exp(-Math.pow((ee-A*ft)/lt,2)),_e=S(ee/30,0,1),tt=Ot*(1-A)*(1-A)*56*_e*_e*(3-2*_e);de+=L/ee*tt,he+=U/ee*tt}le+=de,ue+=he;let Be=S((Y-V)/(Y-Y*.9),0,1),et=S(u.reveal*1.6-G*.6,0,1);d.x[p]=le,d.y[p]=ue,d.ahead[p]=V,d.alpha[p]=Be*Be*(3-2*Be)*fe*et*et}return n},kt=(t,o)=>{let n=Lt(t,o),r=t.connectionDistance,f=Math.max(1,Math.ceil(y.width/r)+2),a=new Map;for(let c=0;c<n;c++){if(d.alpha[c]<.02)continue;let m=(Math.floor(d.y[c]/r)+1)*f+Math.floor(d.x[c]/r)+1,v=a.get(m);v?v.push(c):a.set(m,[c])}let h=0,l=r*r;for(let[c,m]of a)for(let v of[0,1,f-1,f,f+1]){let M=v===0?m:a.get(c+v);if(M)for(let p=0;p<m.length;p++){let R=m[p];for(let _=v===0?p+1:0;_<M.length;_++){let E=M[_],Q=d.x[R]-d.x[E],W=d.y[R]-d.y[E],G=Q*Q+W*W;if(G>l)continue;let I=S(1-Math.abs(d.ahead[R]-d.ahead[E])/18,0,1);if(I<=0)continue;if(h>=nt)return h;let ce=1-Math.sqrt(G)/r,C=h*8;P[C]=d.x[R],P[C+1]=d.y[R],P[C+2]=d.x[E],P[C+3]=d.y[E],P[C+4]=(x.colors[R*3]+x.colors[E*3])/2,P[C+5]=(x.colors[R*3+1]+x.colors[E*3+1])/2,P[C+6]=(x.colors[R*3+2]+x.colors[E*3+2])/2,P[C+7]=ce*ce*I*.7*Math.min(d.alpha[R],d.alpha[E]),h++}}}return h},ie=()=>{let t=k.current;Ct(t);let o=Pt(t),[n,r,f]=Ye();if(e.viewport(0,0,D.width,D.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),t.connections){let l=kt(t,o);l&&(e.useProgram(z.program),e.bindVertexArray(Me),e.bindBuffer(e.ARRAY_BUFFER,Fe),e.bufferSubData(e.ARRAY_BUFFER,0,P.subarray(0,l*8)),e.uniform2f(z.uniforms.uView,y.width,y.height),e.uniform1f(z.uniforms.uRatio,y.ratio),e.uniform1f(z.uniforms.uWidth,1),e.uniform1f(z.uniforms.uOpacity,t.opacity),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,l))}let a=ae.uniforms,h=0;for(let l=B.length-1;l>=0&&h<te;l--)Ue.set([B[l].x,B[l].y,B[l].age/Pe,1],h*4),h++;e.useProgram(ae.program),e.bindVertexArray(be),e.uniformMatrix3fv(a.uRotation,!1,o),e.uniform3f(a.uOffset,n,r,f),e.uniform1f(a.uSpread,t.spread),e.uniform1f(a.uTime,u.clock),e.uniform1f(a.uCamera,t.camera),e.uniform1f(a.uAspect,y.width/y.height),e.uniform2f(a.uView,y.width,y.height),e.uniform1f(a.uRatio,y.ratio),e.uniform1f(a.uSize,t.size),e.uniform1f(a.uRandomness,t.randomness),e.uniform1f(a.uBlur,t.depthOfField*14),e.uniform1f(a.uFocus,t.camera+14),e.uniform1f(a.uGlow,t.lightMode?t.glow*.3:t.glow),e.uniform1f(a.uTwinkle,t.twinkle),e.uniform1i(a.uShape,t.shape),e.uniform1i(a.uDrift,t.drift),e.uniform1f(a.uTravel,u.travel),e.uniform4f(a.uPointer,s.sx,s.sy,s.active,t.hoverRadius),e.uniform1i(a.uEffect,t.hoverEffect),e.uniform1f(a.uStrength,t.hoverFactor),e.uniform4fv(a.uBursts,Ue),e.uniform1i(a.uBurstCount,h),e.uniform1f(a.uReveal,u.reveal),e.uniform1f(a.uSoft,t.soft?.2:0),e.uniform1f(a.uShimmer,t.lightMode?0:1),e.uniform1f(a.uOpacity,t.opacity),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,x.count),e.bindVertexArray(null)},Ne=t=>{if(H=0,!re||document.hidden)return;let o=k.current,n=X?S((t-X)/1e3,5e-4,.05):1/60;if(X=t,o.paused){u.reveal=1,ie(),X=0;return}let r=J?0:1,f=n*o.speed*r;u.clock+=f,o.rotate&&(u.spin+=f*.6),u.travel+=n*o.driftSpeed*r*(o.drift===3?6:.9);let a=o.mouse&&s.inside&&!J,h=1-Math.exp(-n/.35),l=a&&o.hoverEffect===0?o.hoverFactor:0;u.offsetX+=(-s.nx*l-u.offsetX)*h,u.offsetY+=(-s.ny*l-u.offsetY)*h,s.sx+=(s.x-s.sx)*(1-Math.exp(-n/.06)),s.sy+=(s.y-s.sy)*(1-Math.exp(-n/.06)),s.active+=((a?1:0)-s.active)*(1-Math.exp(-n/.2));for(let c=B.length-1;c>=0;c--)B[c].age+=n,B[c].age>=Pe&&B.splice(c,1);!o.intro||J?u.reveal=1:u.reveal<1&&(u.reveal=Math.min(1,u.reveal+n/$t)),ie(),H=requestAnimationFrame(Ne)},q=()=>{!H&&re&&!document.hidden&&(H=requestAnimationFrame(Ne))},Se=()=>{let t=k.current,o=Math.max(1,N.clientWidth),n=Math.max(1,N.clientHeight),r=Math.min(t.dpr||window.devicePixelRatio||1,2);y.width=o,y.height=n,D.width=Math.max(1,Math.round(o*r)),D.height=Math.max(1,Math.round(n*r)),y.ratio=D.width/o,ie(),q()},$e=t=>{let o=N.getBoundingClientRect(),n=t.clientX-o.left,r=t.clientY-o.top,f=s.inside;s.inside=n>=0&&r>=0&&n<=o.width&&r<=o.height,s.x=n,s.y=o.height-r,s.nx=n/Math.max(1,o.width)*2-1,s.ny=-(r/Math.max(1,o.height)*2-1),s.inside&&!f&&(s.sx=s.x,s.sy=s.y)},He=t=>{$e(t),k.current.paused||q()},Xe=t=>{let o=k.current;$e(t),!(!s.inside||!o.clickBurst||o.paused||J)&&(B.push({x:s.x,y:s.y,age:0}),B.length>te&&B.shift(),q())},se=t=>{t.pointerType!=="mouse"&&(s.inside=!1)},qe=()=>{s.inside=!1},We=()=>{X=0,q()},Ge=new ResizeObserver(Se);Ge.observe(N);let je=new IntersectionObserver(t=>{re=t.some(o=>o.isIntersecting),re&&(X=0,q())});je.observe(N),window.addEventListener("pointermove",He,{passive:!0}),window.addEventListener("pointerdown",Xe,{passive:!0}),window.addEventListener("pointerup",se,{passive:!0}),window.addEventListener("pointercancel",se,{passive:!0}),document.documentElement.addEventListener("pointerleave",qe),document.addEventListener("visibilitychange",We),Se();let Ke=k.current.dpr;return we.current=()=>{let t=k.current;if(t.dpr!==Ke){Ke=t.dpr,Se();return}H||ie(),q()},()=>{cancelAnimationFrame(H),we.current=null,Ge.disconnect(),je.disconnect(),window.removeEventListener("pointermove",He),window.removeEventListener("pointerdown",Xe),window.removeEventListener("pointerup",se),window.removeEventListener("pointercancel",se),document.documentElement.removeEventListener("pointerleave",qe),document.removeEventListener("visibilitychange",We),e.deleteProgram(ae.program),e.deleteProgram(z.program),[ne,ye,Re,Ae,Fe].forEach(t=>e.deleteBuffer(t)),e.deleteVertexArray(be),e.deleteVertexArray(Me),D.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,O.useEffect)(()=>{we.current?.()}),(0,Le.jsx)("div",{ref:De,className:`particles-container${ke?` ${ke}`:""}`,style:Bt,children:(0,Le.jsx)("canvas",{ref:Oe,className:"particles-canvas","aria-hidden":"true"})})},Zt=Kt;export{Zt as default};
