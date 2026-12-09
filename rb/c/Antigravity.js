import{a as ht}from"../chunks/chunk-LFIZQRGP.js";import{c as Ue,i as ye,k as It}from"../chunks/chunk-UWQYACJN.js";ye();ye();var B=Ue(It(),1);var De=Ue(ht(),1),Ot=24e5,Ce=31.5,j=256,mt=["#5227FF","#FF9FFC","#B497CF"],pt={capsule:0,sphere:1,box:2,tetrahedron:3},vt={conic:0,radial:1,random:2},Xt=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aParticle;
layout(location = 2) in vec4 aSeed;
uniform vec2 uSize;
uniform float uPixel;
uniform vec2 uCursor;
uniform float uRing;
uniform float uBand;
uniform float uParticle;
uniform float uAmbient;
uniform float uTime;
uniform float uPulse;
uniform float uVariance;
uniform float uDepth;
uniform float uShape;
uniform float uColorMode;
uniform float uStops;
uniform float uHue;
uniform float uReveal;
uniform float uStreak;
uniform float uCharge;
out vec2 vLocal;
out vec2 vBounds;
out float vU;
out float vAlpha;
out float vSoft;

void main() {
  vec2 rel = aParticle.xy - uCursor;
  float dist = length(rel);
  vec2 radial = dist > 1e-3 ? rel / dist : vec2(1.0, 0.0);
  vec2 dir = radial;
  float speed = length(aParticle.zw);
  float streak = clamp(speed / uStreak, 0.0, 2.5);
  if (speed > 1e-3) {
    vec2 heading = aParticle.zw / speed * sign(dot(aParticle.zw, radial) + 1e-4);
    dir = normalize(mix(radial, heading, smoothstep(0.0, 1.0, streak)));
  }
  float ring = exp(-pow((dist - uRing) / uBand, 2.0));
  float z = aSeed.x;
  float depth = 1.0 + z * 0.32 * uDepth;
  float pulse = 1.0 + sin(uTime * uPulse + aSeed.y) * 0.22 * uVariance;
  float grow = uAmbient + (1.0 - uAmbient) * ring;
  float size = uParticle * depth * pulse * (0.85 + 0.3 * aSeed.w) * (1.0 + uCharge * 0.25 * ring);
  vec2 bounds;
  if (uShape < 0.5) {
    float width = size * 0.17 * mix(0.55, 1.0, ring);
    bounds = vec2(max(width, size * 0.5 * grow) * (1.0 + streak * 1.2), width);
  } else if (uShape < 1.5) {
    bounds = vec2(size * 0.22 * mix(0.45, 1.0, grow));
  } else {
    bounds = vec2(size * 0.26 * mix(0.45, 1.0, grow));
  }
  float soft = 1.0 + max(-z, 0.0) * 1.6 * uDepth;
  vec2 local = aCorner * (bounds + soft * 1.5 / uPixel);
  vec2 world = aParticle.xy + dir * local.x + vec2(-dir.y, dir.x) * local.y;
  gl_Position = vec4(world.x / uSize.x * 2.0 - 1.0, 1.0 - world.y / uSize.y * 2.0, 0.0, 1.0);
  vLocal = local * uPixel;
  vBounds = bounds * uPixel;
  vSoft = soft;
  if (uColorMode < 0.5) {
    vU = atan(radial.y, radial.x) / 6.28318530718 + uHue + (aSeed.z - 0.5) * 0.06;
  } else if (uColorMode < 1.5) {
    vU = clamp(dist / (uRing * 2.4), 0.0, 1.0) + (aSeed.z - 0.5) * 0.06;
  } else {
    vU = floor(aSeed.z * uStops) / max(uStops - 1.0, 1.0);
  }
  float fog = 1.0 - max(-z, 0.0) * 0.35 * uDepth;
  vAlpha = mix(uAmbient, 1.0, ring) * fog * uReveal;
}`,Yt=`#version 300 es
precision highp float;
uniform sampler2D uPalette;
uniform float uShape;
uniform float uColorMode;
uniform float uOpacity;
in vec2 vLocal;
in vec2 vBounds;
in float vU;
in float vAlpha;
in float vSoft;
out vec4 fragColor;

void main() {
  vec2 p = vLocal;
  float d;
  if (uShape < 0.5) {
    float r = vBounds.y;
    d = length(vec2(max(abs(p.x) - max(vBounds.x - r, 0.0), 0.0), p.y)) - r;
  } else if (uShape < 1.5) {
    d = length(p) - vBounds.x;
  } else if (uShape < 2.5) {
    float r = vBounds.x * 0.28;
    vec2 q = abs(p) - (vBounds - r);
    d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  } else {
    float r = vBounds.x * 1.15;
    vec2 q = vec2(r * 0.5774 - p.x, abs(p.y));
    d = max(dot(q, vec2(0.5, 0.8660254)) - r * 0.5, -q.x - r * 0.5) * 1.2;
  }
  float alpha = clamp(0.5 - d / vSoft, 0.0, 1.0) * vAlpha * uOpacity;
  if (alpha < 0.002) discard;
  vec3 color = texture(uPalette, vec2(uColorMode < 0.5 ? fract(vU) : vU, uColorMode < 0.5 ? 0.25 : 0.75)).rgb;
  fragColor = vec4(color * alpha, alpha);
}`,P=(n,r,a)=>Math.min(a,Math.max(r,n)),Nt=n=>{let r=String(n||"").trim(),a=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let y=a[1].length===3?a[1].replace(/./g,h=>h+h):a[1];return[0,2,4].map(h=>parseInt(y.slice(h,h+2),16)/255)}let c=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(r);return c?[c[1],c[2],c[3]].map(y=>P(parseFloat(y)/255,0,1)):null},kt=n=>n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4),qt=n=>n<=.0031308?n*12.92:1.055*Math.pow(Math.max(n,0),1/2.4)-.055,xt=n=>{let[r,a,c]=n.map(kt),y=Math.cbrt(.4122214708*r+.5363325363*a+.0514459929*c),h=Math.cbrt(.2119034982*r+.6806995451*a+.1073969566*c),w=Math.cbrt(.0883024619*r+.2817188376*a+.6299787005*c);return[.2104542553*y+.793617785*h-.0040720468*w,1.9779984951*y-2.428592205*h+.4505937099*w,.0259040371*y+.7827717662*h-.808675766*w]},Vt=([n,r,a])=>{let c=Math.pow(n+.3963377774*r+.2158037573*a,3),y=Math.pow(n-.1055613458*r-.0638541728*a,3),h=Math.pow(n-.0894841775*r-1.291485548*a,3);return[4.0767416621*c-3.3077115913*y+.2309699292*h,-1.2684380046*c+2.6097574011*y-.3413193965*h,-.0041960863*c-.7034186147*y+1.707614701*h].map(w=>P(qt(w),0,1))},Ht=(n,r)=>{let a=[];n.forEach(h=>{let w=Nt(h);if(!w)return;let p=xt(w),E=Math.atan2(p[2],p[1])*180/Math.PI,T=P(1-Math.abs(E-85)/40,0,1),L=.62+.14*T*T*(3-2*T);if(r&&p[0]>L){let _=1+(p[0]-L)*1.6;a.push([L,p[1]*_,p[2]*_])}else a.push(p)}),a.length||a.push(xt(r?[.1,.1,.12]:[1,1,1]));let c=new Uint8Array(j*2*4);return[[...a,a[0]],a.length>1?a:[a[0],a[0]]].forEach((h,w)=>{for(let p=0;p<j;p++){let E=p/(j-(w===0?0:1))*(h.length-1),T=Math.min(Math.floor(E),h.length-2),L=E-T,_=L*L*(3-2*L),F=h[T],z=h[T+1],Ae=Math.hypot(F[1],F[2])*(1-_)+Math.hypot(z[1],z[2])*_,oe=F[1]+(z[1]-F[1])*_,re=F[2]+(z[2]-F[2])*_,ae=Math.hypot(oe,re),ie=ae>1e-4?Ae/ae:0,ge=Vt([F[0]+(z[0]-F[0])*_,oe*ie,re*ie]);for(let Y=0;Y<3;Y++)c[(w*j+p)*4+Y]=Math.round(ge[Y]*255);c[(w*j+p)*4+3]=255}}),c},Gt=n=>()=>{n|=0,n=n+1831565813|0;let r=Math.imul(n^n>>>15,1|n);return r=r+Math.imul(r^r>>>7,61|r)^r,((r^r>>>14)>>>0)/4294967296},yt=(n,r,a)=>{let c=n.createShader(r);return c?(n.shaderSource(c,a),n.compileShader(c),c):null},Kt=n=>{let r=yt(n,n.VERTEX_SHADER,Xt),a=yt(n,n.FRAGMENT_SHADER,Yt),c=r&&a?n.createProgram():null;return!r||!a||!c?(r&&n.deleteShader(r),a&&n.deleteShader(a),null):(n.attachShader(c,r),n.attachShader(c,a),n.linkProgram(c),{program:c,vertex:r,fragment:a})},At=(n,{program:r,vertex:a,fragment:c})=>{let y=n.getProgramParameter(r,n.LINK_STATUS);if(!y){let p=!0;for(let E of[a,c])n.getShaderParameter(E,n.COMPILE_STATUS)||(console.error(n.getShaderInfoLog(E)),p=!1);p&&console.error(n.getProgramInfoLog(r))}if(n.deleteShader(a),n.deleteShader(c),!y)return n.deleteProgram(r),null;let h={},w=n.getProgramParameter(r,n.ACTIVE_UNIFORMS);for(let p=0;p<w;p++){let E=n.getActiveUniform(r,p);E&&(h[E.name]=n.getUniformLocation(r,E.name))}return{program:r,uniforms:h}},gt=(n,r,a)=>{if(r&&n.getProgramParameter(a.program,r.COMPLETION_STATUS_KHR)===!1){requestAnimationFrame(()=>gt(n,r,a));return}n.deleteShader(a.vertex),n.deleteShader(a.fragment),n.deleteProgram(a.program)},Wt=({count:n=1500,magnetRadius:r=9,ringRadius:a=7,waveSpeed:c=.4,waveAmplitude:y=1,waveCount:h=3,particleSize:w=.9,lerpSpeed:p=.05,color:E,colors:T=mt,colorMode:L="conic",colorSpeed:_=.05,autoAnimate:F=!0,particleVariance:z=1,rotationSpeed:Ae=0,depthFactor:oe=1,pulseSpeed:re=3,particleShape:ae="capsule",fieldStrength:ie=10,ambient:ge=.25,interactive:Y=!0,clickBurst:wt=!0,intro:Mt=!0,lightMode:Ie=!1,opacity:Et=1,maxDevicePixelRatio:Rt=2,className:ze="",style:bt})=>{let Oe=(0,B.useRef)(null),Xe=(0,B.useRef)(null),we=(0,B.useRef)(null),[Ye,St]=(0,B.useState)(0),Ne=E?[E]:Array.isArray(T)&&T.length?T:mt,ke={count:P(Math.round(n),1,2e4),magnet:Math.max(0,r),ring:Math.max(0,a),waveSpeed:c,waveAmplitude:Math.max(0,y),waveCount:Math.max(0,Math.round(h)),size:Math.max(0,w),follow:P(p,.001,1),palette:Ne,paletteKey:`${Ne.join(",")}|${Ie}`,colorMode:vt[L]??vt.conic,colorSpeed:_,autoAnimate:F,variance:Math.max(0,z),rotation:Ae,depth:Math.max(0,oe),pulse:re,shape:pt[ae]??pt.capsule,tightness:Math.max(0,ie),ambient:P(ge,0,1),interactive:Y,clickBurst:wt,intro:Mt,light:Ie,opacity:P(Et,0,1),maxRatio:P(Rt,.5,3)},N=(0,B.useRef)(ke);return N.current=ke,(0,B.useEffect)(()=>{we.current?.()}),(0,B.useEffect)(()=>{let J=Oe.current,b=Xe.current;if(!J||!b)return;let e=b.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),Q=e?e.getExtension("KHR_parallel_shader_compile"):null,k=e?Kt(e):null,q=e&&k&&!Q?At(e,k):null;if(!e||!k||!Q&&!q)return;let ee=window.matchMedia("(prefers-reduced-motion: reduce)").matches,Me=e.createVertexArray();e.bindVertexArray(Me);let qe=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,qe),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let se=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,se),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,0,0),e.vertexAttribDivisor(1,1);let Ee=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,Ee),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,0,0),e.vertexAttribDivisor(2,1);let ce=e.createTexture();e.bindTexture(e.TEXTURE_2D,ce),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let M={width:1,height:1,ratio:1},f={x:0,y:0,vx:0,vy:0,tx:0,ty:0,ready:!1},v={x:0,y:0,inside:!1,down:!1,moved:-1/0},S=null,Ve="",O=0,He=0,C=0,V=N.current.intro&&!ee&&Ye===0?0:1/0,D=0,H=0,le=!0,ue=document.visibilityState!=="hidden",G=!1,Tt=t=>{t.paletteKey!==Ve&&(Ve=t.paletteKey,e.bindTexture(e.TEXTURE_2D,ce),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,j,2,0,e.RGBA,e.UNSIGNED_BYTE,Ht(t.palette,t.light)))},Pt=(t,o,s,m)=>{let x=Gt(1337),A=.06,l=o*(1+A*2),W=s*(1+A*2),U=Math.max(1,Math.ceil(Math.sqrt(t*l/W))),X=Math.max(1,Math.ceil(t/U)),g=Array.from({length:U*X},(i,R)=>R);for(let i=g.length-1;i>0;i--){let R=Math.floor(x()*(i+1));[g[i],g[R]]=[g[R],g[i]]}let I=Array.from({length:t},()=>x()*2-1).sort((i,R)=>i-R),d={total:t,width:o,height:s,homeX:new Float32Array(t),homeY:new Float32Array(t),band:new Float32Array(t),phase:new Float32Array(t),agility:new Float32Array(t),delay:new Float32Array(t),orbit:new Float32Array(t),x:new Float32Array(t),y:new Float32Array(t),vx:new Float32Array(t),vy:new Float32Array(t),particles:new Float32Array(t*4),seeds:new Float32Array(t*4)};for(let i=0;i<t;i++){let R=g[i],te=-o*A+(R%U+.5+(x()-.5)*.85)/U*l,ne=-s*A+(Math.floor(R/U)+.5+(x()-.5)*.85)/X*W;d.homeX[i]=te,d.homeY[i]=ne,d.band[i]=x()*2-1,d.phase[i]=x()*Math.PI*2,d.agility[i]=.75+x()*.5,d.delay[i]=x(),m&&i<m.total?(d.x[i]=m.x[i]/m.width*o,d.y[i]=m.y[i]/m.height*s,d.vx[i]=m.vx[i],d.vy[i]=m.vy[i],d.orbit[i]=m.orbit[i]):(d.x[i]=te,d.y[i]=V===0?ne+s*(.45+d.delay[i]*.4):ne),d.seeds[i*4]=I[i],d.seeds[i*4+1]=d.phase[i],d.seeds[i*4+2]=x(),d.seeds[i*4+3]=x()}return e.bindBuffer(e.ARRAY_BUFFER,Ee),e.bufferData(e.ARRAY_BUFFER,d.seeds,e.STATIC_DRAW),e.bindBuffer(e.ARRAY_BUFFER,se),e.bufferData(e.ARRAY_BUFFER,d.particles.byteLength,e.DYNAMIC_DRAW),d},Re=!1,_t=()=>{let t=N.current,o=J.getBoundingClientRect(),s=Math.max(1,o.width),m=Math.max(1,o.height),x=Math.min(window.devicePixelRatio||1,t.maxRatio,Math.sqrt(Ot/(s*m))),A=Math.max(1,Math.round(s*x)),l=Math.max(1,Math.round(m*x));(b.width!==A||b.height!==l)&&(b.width=A,b.height=l),M.width=s,M.height=m,M.ratio=A/s,f.ready||(f.x=f.tx=s/2,f.y=f.ty=m/2,f.ready=!0),(!S||S.total!==t.count||Math.abs(S.width-s)>.5||Math.abs(S.height-m)>.5)&&(S=Pt(t.count,s,m,S))},be=()=>{Re=!0,K()},Ft=(t,o)=>{if(!S)return;let s=M.height/Ce,m=t.ring*s*(1-.38*C),x=Math.max(t.magnet*s,1),A=5/(t.tightness+.1)*s,l=t.waveAmplitude*s*.5,W=2.2+t.follow*80,U=(t.rotation+C*3)*(ee?.3:1),X=M.width/2,g=M.height/2,I=x*.18,{homeX:d,homeY:i,band:R,phase:te,agility:ne,delay:Lt,orbit:tt,x:Te,y:Pe,vx:de,vy:he,particles:me,seeds:Ut,total:Ct}=S;for(let u=0;u<Ct;u++){let nt=1-Ut[u*4]*.12*t.depth,ot=X+(f.x-X)*nt,rt=g+(f.y-g)*nt,at=d[u],it=i[u]+Math.sin(O*.7+te[u])*s*.12*t.waveAmplitude,_e=at-ot,Fe=it-rt,Be=Math.sqrt(_e*_e+Fe*Fe),Le=1-P((Be-(x-I))/(I*2),0,1),pe=Le*Le*(3-2*Le),$=tt[u]+U*pe*o;$-=Math.atan2(Math.sin($),Math.cos($))*(1-pe)*Math.min(1,o*2.5),tt[u]=$;let st=at,ct=it;if(pe>0||Math.abs($)>1e-4){let Z=Math.atan2(Fe,_e)+$,Dt=l*(.6*Math.sin(Z*t.waveCount-O*t.waveSpeed*2)+.4*Math.sin(te[u]+O*t.waveSpeed*1.3)),dt=Be+(m+Dt+R[u]*A-Be)*pe;st=ot+Math.cos(Z)*dt,ct=rt+Math.sin(Z)*dt}let ve=V<Lt[u]*.9?0:W*ne[u],lt=1.64*ve,ut=ve*ve,ft=Math.min(4,Math.max(1,Math.ceil(ve*o*2))),xe=o/ft;for(let Z=0;Z<ft;Z++)de[u]+=((st-Te[u])*ut-de[u]*lt)*xe,he[u]+=((ct-Pe[u])*ut-he[u]*lt)*xe,Te[u]+=de[u]*xe,Pe[u]+=he[u]*xe;me[u*4]=Te[u],me[u*4+1]=Pe[u],me[u*4+2]=de[u],me[u*4+3]=he[u]}},Bt=(t,o)=>{if(!S)return;let s=M.height/Ce,m=Math.max(t.magnet,t.ring)*s*1.8,{x,y:A,vx:l,vy:W,agility:U,total:X}=S;for(let g=0;g<X;g++){let I=x[g]-f.x,d=A[g]-f.y,i=Math.sqrt(I*I+d*d)+.001,R=s*110*o*Math.exp(-Math.pow(i/m,2))*U[g];l[g]+=I/i*R,W[g]+=d/i*R}},Se=t=>{if(D=0,!q){if(G||!Q||e.isContextLost())return;if(!e.getProgramParameter(k.program,Q.COMPLETION_STATUS_KHR)){H=Math.max(H,t),le&&ue&&(D=requestAnimationFrame(Se));return}if(q=At(e,k),!q){G=!0;return}}if(Re&&(Re=!1,_t()),G||!S)return;let o=N.current;Tt(o);let s=P((t-H)/1e3||0,0,1/30);H=Math.max(H,t);let m=ee?.3:1;O+=s*m,He+=s*o.colorSpeed*m,V<3&&(V+=s),C=v.down?Math.min(1,C+s/.9):Math.max(0,C-s*4);let x=performance.now()-v.moved>2e3||!v.inside;o.autoAnimate&&!ee&&(x||!o.interactive)?(f.tx=M.width/2+Math.sin(O*.5)*(M.width/4),f.ty=M.height/2+Math.cos(O)*(M.height/4)):o.interactive&&v.inside&&(f.tx=v.x,f.ty=v.y),f.vx+=((f.tx-f.x)*49-f.vx*14)*s,f.vy+=((f.ty-f.y)*49-f.vy*14)*s,f.x+=f.vx*s,f.y+=f.vy*s,Ft(o,s);let A=M.height/Ce;e.viewport(0,0,b.width,b.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(q.program),e.bindVertexArray(Me),e.bindBuffer(e.ARRAY_BUFFER,se),e.bufferSubData(e.ARRAY_BUFFER,0,S.particles);let l=q.uniforms;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,ce),e.uniform1i(l.uPalette,0),e.uniform2f(l.uSize,M.width,M.height),e.uniform1f(l.uPixel,M.ratio),e.uniform2f(l.uCursor,f.x,f.y),e.uniform1f(l.uRing,o.ring*A*(1-.38*C)),e.uniform1f(l.uBand,Math.max(A*6,1)),e.uniform1f(l.uParticle,o.size*A*.6),e.uniform1f(l.uAmbient,o.ambient),e.uniform1f(l.uTime,O),e.uniform1f(l.uPulse,o.pulse),e.uniform1f(l.uVariance,o.variance),e.uniform1f(l.uDepth,o.depth),e.uniform1f(l.uShape,o.shape),e.uniform1f(l.uColorMode,o.colorMode),e.uniform1f(l.uStops,o.palette.length),e.uniform1f(l.uHue,He),e.uniform1f(l.uReveal,V<3?P(V/.6,0,1):1),e.uniform1f(l.uStreak,A*30),e.uniform1f(l.uCharge,C),e.uniform1f(l.uOpacity,o.opacity),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,S.total),le&&ue&&(D=requestAnimationFrame(Se))},K=()=>{D||G||!le||!ue||(H=performance.now(),D=requestAnimationFrame(Se))};we.current=()=>{be(),K()};let Ge=t=>{let o=J.getBoundingClientRect();return{x:t.clientX-o.left,y:t.clientY-o.top,inside:t.clientX>=o.left&&t.clientX<=o.right&&t.clientY>=o.top&&t.clientY<=o.bottom}},Ke=t=>{let o=Ge(t);v.inside=o.inside,o.inside&&(v.x=o.x,v.y=o.y,v.moved=performance.now())},We=t=>{let o=N.current,s=Ge(t);!s.inside||!o.interactive||(v.x=s.x,v.y=s.y,v.inside=!0,v.moved=performance.now(),o.clickBurst&&!ee&&(v.down=!0))},fe=t=>{v.down&&Bt(N.current,.45+C),v.down=!1,t.pointerType!=="mouse"&&(v.inside=!1)},$e=()=>{v.inside=!1,v.down=!1};window.addEventListener("pointermove",Ke,{passive:!0}),window.addEventListener("pointerdown",We,{passive:!0}),window.addEventListener("pointerup",fe,{passive:!0}),window.addEventListener("pointercancel",fe,{passive:!0}),document.documentElement.addEventListener("pointerleave",$e);let Ze=t=>{t.preventDefault(),G=!0,cancelAnimationFrame(D),D=0},je=()=>St(t=>t+1);b.addEventListener("webglcontextlost",Ze),b.addEventListener("webglcontextrestored",je);let Je=new ResizeObserver(()=>{be(),K()});Je.observe(J);let Qe=new IntersectionObserver(t=>{le=t.some(o=>o.isIntersecting),K()});Qe.observe(J);let et=()=>{ue=document.visibilityState!=="hidden",K()};return document.addEventListener("visibilitychange",et),be(),K(),()=>{cancelAnimationFrame(D),we.current=null,Je.disconnect(),Qe.disconnect(),window.removeEventListener("pointermove",Ke),window.removeEventListener("pointerdown",We),window.removeEventListener("pointerup",fe),window.removeEventListener("pointercancel",fe),document.documentElement.removeEventListener("pointerleave",$e),document.removeEventListener("visibilitychange",et),b.removeEventListener("webglcontextlost",Ze),b.removeEventListener("webglcontextrestored",je),e.isContextLost()||(e.deleteBuffer(qe),e.deleteBuffer(se),e.deleteBuffer(Ee),e.deleteTexture(ce),e.deleteVertexArray(Me),b.isConnected?G||gt(e,Q,k):e.getExtension("WEBGL_lose_context")?.loseContext())}},[Ye]),(0,De.jsx)("div",{ref:Oe,className:`antigravity${ze?` ${ze}`:""}`,style:bt,children:(0,De.jsx)("canvas",{ref:Xe,className:"antigravity__canvas","aria-hidden":"true"})})},$t=Wt;export{$t as default};
