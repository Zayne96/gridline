import{a as De}from"../chunks/chunk-LFIZQRGP.js";import{c as se,i as j,k as $e}from"../chunks/chunk-UWQYACJN.js";j();j();var w=se($e(),1);var ue=se(De(),1),qe=24e5,He=14e4,Ke=32,J=256,je=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vUv = corners[gl_VertexID] * 0.5 + 0.5;
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,C=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uTexel;
`,Je=`${C}
uniform sampler2D uVelocity;
uniform vec2 uSize;
uniform vec4 uSegment;
uniform vec2 uForce;
uniform float uRadius;

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
  return length(p - a - ab * t);
}

void main() {
  float d = segment(vUv * uSize, uSegment.xy, uSegment.zw) / uRadius;
  vec2 velocity = texture(uVelocity, vUv).xy + uForce * exp(-d * d * 6.0);
  fragColor = vec4(velocity, 0.0, 1.0);
}`,Ze=`${C}
uniform sampler2D uVelocity;
uniform float uAmount;

void main() {
  vec2 center = texture(uVelocity, vUv).xy;
  vec2 around =
    texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).xy +
    texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).xy +
    texture(uVelocity, vUv - vec2(0.0, uTexel.y)).xy +
    texture(uVelocity, vUv + vec2(0.0, uTexel.y)).xy;
  fragColor = vec4(mix(center, around * 0.25, uAmount), 0.0, 1.0);
}`,Qe=`${C}
uniform sampler2D uVelocity;
uniform float uWalls;

void main() {
  vec2 center = texture(uVelocity, vUv).xy;
  float left = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float down = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float up = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  float edge = uWalls > 0.5 ? -1.0 : 0.0;
  if (vUv.x - uTexel.x < 0.0) left = edge * center.x;
  if (vUv.x + uTexel.x > 1.0) right = edge * center.x;
  if (vUv.y - uTexel.y < 0.0) down = edge * center.y;
  if (vUv.y + uTexel.y > 1.0) up = edge * center.y;
  fragColor = vec4(0.5 * (right - left + up - down), 0.0, 0.0, 1.0);
}`,Ve=`
uniform float uWalls;

float pressureAt(sampler2D field, vec2 uv) {
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return texture(field, uv).x * mix(inside.x * inside.y, 1.0, uWalls);
}
`,et=`${C}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
${Ve}
void main() {
  vec2 reach = uTexel * 2.0;
  float sum =
    pressureAt(uPressure, vUv - vec2(reach.x, 0.0)) +
    pressureAt(uPressure, vUv + vec2(reach.x, 0.0)) +
    pressureAt(uPressure, vUv - vec2(0.0, reach.y)) +
    pressureAt(uPressure, vUv + vec2(0.0, reach.y));
  fragColor = vec4(sum * 0.25 - texture(uDivergence, vUv).x, 0.0, 0.0, 1.0);
}`,tt=`${C}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
${Ve}
void main() {
  float left = pressureAt(uPressure, vUv - vec2(uTexel.x, 0.0));
  float right = pressureAt(uPressure, vUv + vec2(uTexel.x, 0.0));
  float down = pressureAt(uPressure, vUv - vec2(0.0, uTexel.y));
  float up = pressureAt(uPressure, vUv + vec2(0.0, uTexel.y));
  vec2 velocity = texture(uVelocity, vUv).xy - 0.5 * vec2(right - left, up - down);
  fragColor = vec4(velocity, 0.0, 1.0);
}`,rt=`${C}
uniform sampler2D uVelocity;
uniform vec2 uStep;
uniform float uKeep;
uniform float uWalls;

vec2 at(vec2 uv) {
  vec2 outside = max(-uv, uv - 1.0) / uTexel;
  float open = clamp(1.0 - max(outside.x, outside.y) / 1.5, 0.0, 1.0);
  return texture(uVelocity, uv).xy * mix(open, 1.0, uWalls);
}

void main() {
  vec2 start = vUv - at(vUv) * uStep;
  vec2 back = start + at(start) * uStep;
  vec2 corrected = vUv - (back - vUv) * 0.5;
  vec2 origin = corrected - at(corrected) * uStep;
  vec2 a = at(origin + vec2(-0.5, -0.5) * uTexel);
  vec2 b = at(origin + vec2(0.5, -0.5) * uTexel);
  vec2 c = at(origin + vec2(-0.5, 0.5) * uTexel);
  vec2 d = at(origin + vec2(0.5, 0.5) * uTexel);
  vec2 velocity = clamp(at(origin), min(min(a, b), min(c, d)), max(max(a, b), max(c, d)));
  fragColor = vec4(velocity * uKeep, 0.0, 1.0);
}`,ot=`${C}
uniform sampler2D uVelocity;
uniform sampler2D uPalette;
uniform vec2 uSimSize;
uniform float uSpeedScale;
uniform float uLight;
uniform vec4 uBackground;

vec2 velocityAt(vec2 uv) {
  vec2 st = uv * uSimSize - 0.5;
  vec2 i = floor(st);
  vec2 f = st - i;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0;
  vec2 w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0;
  vec2 w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / g0) / uSimSize;
  vec2 h1 = (i + 1.5 + w3 / g1) / uSimSize;
  vec2 a = texture(uVelocity, vec2(h0.x, h0.y)).xy;
  vec2 b = texture(uVelocity, vec2(h1.x, h0.y)).xy;
  vec2 c = texture(uVelocity, vec2(h0.x, h1.y)).xy;
  vec2 d = texture(uVelocity, vec2(h1.x, h1.y)).xy;
  return g0.y * (g0.x * a + g1.x * b) + g1.y * (g0.x * c + g1.x * d);
}

void main() {
  float speed = length(velocityAt(vUv)) * uSpeedScale;
  float level = speed < 0.75 ? speed : 0.75 + 0.25 * tanh((speed - 0.75) * 4.0);
  vec3 ink = texture(uPalette, vec2(level, 0.5)).rgb;
  float alpha = level;
  if (uLight > 0.5) {
    float hollow = smoothstep(0.7, 1.6, speed);
    alpha = smoothstep(0.08, 0.5, level) * mix(0.85, 0.1, hollow);
  } else {
    float hot = 1.0 - exp(-max(speed - 0.75, 0.0) * 1.2);
    ink = mix(ink, min(ink * 1.8 + 0.06, vec3(1.0)), hot);
  }
  vec3 color = ink * alpha + uBackground.rgb * uBackground.a * (1.0 - alpha);
  float coverage = alpha + uBackground.a * (1.0 - alpha);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  color += (grain - 0.5) / 255.0 * step(0.002, coverage);
  fragColor = vec4(clamp(color, vec3(0.0), vec3(coverage)), coverage);
}`,y=(i,d,l)=>Math.min(l,Math.max(d,i)),Le=(i,d)=>Math.pow(.5,d/(.35+i*i*12)),Xe=i=>{let d=String(i||"").trim(),l=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(d);if(l){let s=l[1].length===3?l[1].replace(/./g,m=>m+m):l[1];return[0,2,4].map(m=>parseInt(s.slice(m,m+2),16)/255)}let v=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(d);return v?[v[1],v[2],v[3]].map(s=>y(parseFloat(s)/255,0,1)):null},it=i=>i<=.04045?i/12.92:Math.pow((i+.055)/1.055,2.4),nt=i=>{let d=[];i.forEach(s=>{let m=Xe(s);m&&d.push(m)}),d.length||d.push([1,1,1]);let l=d.map(s=>s.map(it)),v=new Uint8Array(J*4);for(let s=0;s<J;s++){let m=y(s/(J-1)*l.length-.5,0,l.length-1),S=Math.min(Math.floor(m),Math.max(l.length-2,0)),P=Math.min(S+1,l.length-1),R=m-S,Z=R*R*(3-2*R);for(let _=0;_<3;_++){let Q=l[S][_]+(l[P][_]-l[S][_])*Z;v[s*4+_]=Math.round(y(Q,0,1)*255)}v[s*4+3]=255}return v},Fe=(i,d,l)=>{let v=i.createShader(d);return v?(i.shaderSource(v,l),i.compileShader(v),i.getShaderParameter(v,i.COMPILE_STATUS)?v:(console.error(i.getShaderInfoLog(v)),i.deleteShader(v),null)):null},I=(i,d)=>{let l=Fe(i,i.VERTEX_SHADER,je),v=Fe(i,i.FRAGMENT_SHADER,d),s=l&&v?i.createProgram():null;if(!l||!v||!s)return l&&i.deleteShader(l),v&&i.deleteShader(v),null;if(i.attachShader(s,l),i.attachShader(s,v),i.linkProgram(s),i.deleteShader(l),i.deleteShader(v),!i.getProgramParameter(s,i.LINK_STATUS))return console.error(i.getProgramInfoLog(s)),i.deleteProgram(s),null;let m={},S=i.getProgramParameter(s,i.ACTIVE_UNIFORMS);for(let P=0;P<S;P++){let R=i.getActiveUniform(s,P);R&&(m[R.name]=i.getUniformLocation(s,R.name))}return{program:s,uniforms:m}},at=({colors:i=["#5227FF","#FF9FFC","#B497CF"],intensity:d=1,mouseForce:l=20,cursorSize:v=100,persistence:s=.75,viscosity:m=0,resolution:S=.5,bounceEdges:P=!1,clickBurst:R=!0,autoDemo:Z=!0,autoSpeed:_=.5,autoIntensity:Q=2.2,autoResumeDelay:Ie=1e3,intro:Ce=!0,lightMode:Ne=!1,backgroundColor:le="transparent",maxDevicePixelRatio:ke=2,className:ve="",style:Be})=>{let fe=(0,w.useRef)(null),de=(0,w.useRef)(null),ee=(0,w.useRef)(null),[me,Oe]=(0,w.useState)(0),he=Array.isArray(i)?i:[i],xe=le==="transparent"?null:Xe(le),pe={colors:he,paletteKey:he.join(","),intensity:Math.max(0,d),force:Math.max(0,l),radius:y(v,4,600),persistence:y(s,0,1),viscosity:y(m,0,1),resolution:y(S,.05,1),walls:P,clickBurst:R,autoDemo:Z,autoSpeed:Math.max(0,_),autoIntensity:Math.max(0,Q),autoResumeDelay:Math.max(0,Ie),intro:Ce,light:Ne,background:xe?[...xe,1]:[0,0,0,0],maxRatio:y(ke,.5,3)},D=(0,w.useRef)(pe);return D.current=pe,(0,w.useEffect)(()=>{ee.current?.()}),(0,w.useEffect)(()=>{let B=fe.current,g=de.current;if(!B||!g)return;let e=g.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!e||!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float"))return;let b={splat:I(e,Je),smooth:I(e,Ze),divergence:I(e,Qe),pressure:I(e,et),project:I(e,tt),advect:I(e,rt),display:I(e,ot)};if(Object.values(b).some(t=>!t))return;let z=window.matchMedia("(prefers-reduced-motion: reduce)").matches,ye=e.createVertexArray(),h={width:1,height:1},E={width:0,height:0},c={},a={x:0,y:0,fromX:0,fromY:0,dx:0,dy:0,inside:!1,ready:!1,moved:!1,last:0},x={phase:Math.random()*100,x:0,y:0,ready:!1,ramp:0},U={active:D.current.intro&&!z&&me===0,time:0},$=[],O=[],N=1,Y=-1/0,L=0,q=0,te=!0,re=document.visibilityState!=="hidden",oe=!1,ge="",H=e.createTexture();e.bindTexture(e.TEXTURE_2D,H),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let Ge=t=>{t.paletteKey!==ge&&(ge=t.paletteKey,e.bindTexture(e.TEXTURE_2D,H),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,J,1,0,e.RGBA,e.UNSIGNED_BYTE,nt(t.colors)))},G=(t,r,o)=>{let u=e.createTexture();e.bindTexture(e.TEXTURE_2D,u),e.texImage2D(e.TEXTURE_2D,0,o===2?e.RG16F:e.R16F,t,r,0,o===2?e.RG:e.RED,e.HALF_FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let n=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,n),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,u,0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{texture:u,framebuffer:n}},Ee=()=>{Object.keys(c).forEach(t=>{e.deleteTexture(c[t].texture),e.deleteFramebuffer(c[t].framebuffer),delete c[t]})},ie=()=>{let t=D.current,r=B.getBoundingClientRect(),o=Math.max(1,r.width),u=Math.max(1,r.height),n=Math.min(window.devicePixelRatio||1,t.maxRatio,Math.sqrt(qe/(o*u))),f=Math.max(1,Math.round(o*n)),A=Math.max(1,Math.round(u*n));(g.width!==f||g.height!==A)&&(g.width=f,g.height=A),h.width=o,h.height=u;let p=t.resolution*.5,k=p*Math.min(1,Math.sqrt(He/(o*u*p*p))),M=y(Math.round(o*k),16,1024),X=y(Math.round(u*k),16,1024);M===E.width&&X===E.height||(Ee(),E.width=M,E.height=X,c.velocity=G(M,X,2),c.velocityNext=G(M,X,2),c.divergence=G(M,X,1),c.pressure=G(M,X,1),c.pressureNext=G(M,X,1),e.bindFramebuffer(e.FRAMEBUFFER,null))},W=(t,r)=>{let o=c[t];c[t]=c[r],c[r]=o},T=(t,r,o)=>{e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r),e.uniform1i(o,t)},F=(t,r,o)=>{e.useProgram(t.program),e.uniform2f(t.uniforms.uTexel,1/E.width,1/E.height),o(t.uniforms),e.bindFramebuffer(e.FRAMEBUFFER,r?r.framebuffer:null),e.drawArrays(e.TRIANGLES,0,3)},We=(t,r)=>{e.viewport(0,0,E.width,E.height);let o=t.walls?1:0;$.forEach(n=>{F(b.splat,c.velocityNext,f=>{T(0,c.velocity.texture,f.uVelocity),e.uniform2f(f.uSize,h.width,h.height),e.uniform4f(f.uSegment,n.ax,n.ay,n.bx,n.by),e.uniform2f(f.uForce,n.vx,n.vy),e.uniform1f(f.uRadius,n.radius)}),W("velocity","velocityNext")}),$.length=0;let u=Math.ceil(t.viscosity*4);for(let n=0;n<u;n++)F(b.smooth,c.velocityNext,f=>{T(0,c.velocity.texture,f.uVelocity),e.uniform1f(f.uAmount,Math.min(1,t.viscosity*4-n)*.9)}),W("velocity","velocityNext");F(b.divergence,c.divergence,n=>{T(0,c.velocity.texture,n.uVelocity),e.uniform1f(n.uWalls,o)});for(let n=0;n<Ke;n++)F(b.pressure,c.pressureNext,f=>{T(0,c.pressure.texture,f.uPressure),T(1,c.divergence.texture,f.uDivergence),e.uniform1f(f.uWalls,o)}),W("pressure","pressureNext");F(b.project,c.velocityNext,n=>{T(0,c.pressure.texture,n.uPressure),T(1,c.velocity.texture,n.uVelocity),e.uniform1f(n.uWalls,o)}),W("velocity","velocityNext"),F(b.advect,c.velocityNext,n=>{T(0,c.velocity.texture,n.uVelocity),e.uniform2f(n.uStep,r/h.width,r/h.height),e.uniform1f(n.uKeep,Le(t.persistence,r)),e.uniform1f(n.uWalls,o)}),W("velocity","velocityNext")},ne=t=>{e.viewport(0,0,g.width,g.height),F(b.display,null,r=>{T(0,c.velocity.texture,r.uVelocity),T(1,H,r.uPalette),e.uniform2f(r.uSimSize,E.width,E.height),e.uniform1f(r.uSpeedScale,1.25*t.intensity/(.84*Math.max(h.width,h.height))),e.uniform1f(r.uLight,t.light?1:0),e.uniform4f(r.uBackground,t.background[0],t.background[1],t.background[2],t.background[3])})},ze=t=>{let r=.62*Math.sin(t*.83+1.3)+.38*Math.sin(t*1.71+.4),o=.6*Math.sin(t*1.07+2.1)+.4*Math.cos(t*.61+.7);return[(.5+.41*r)*h.width,(.5+.41*o)*h.height]},Te=t=>{let r=y(t/1.4,0,1),o=1-Math.pow(1-r,3),u=-.6+o*3.6,n=.08+.3*o;return[(.5+Math.cos(u)*n*1.1)*h.width,(.5+Math.sin(u)*n*(h.width/h.height)*.75)*h.height]},ae=(t,r,o,u,n)=>{$.push({ax:t[0],ay:t[1],bx:r[0],by:r[1],vx:y((r[0]-t[0])/o*u,-6e3,6e3),vy:y((r[1]-t[1])/o*u,-6e3,6e3),radius:n})},we=t=>{if(L=0,oe)return;let r=D.current;Ge(r);let o=y((t-q)/1e3||0,0,1/30);q=Math.max(q,t);let u=Math.min(1,o*60),n=t-Y>r.autoResumeDelay&&!a.inside;if(U.active&&o>0){let p=Te(U.time);U.time+=o;let k=Math.sin(Math.min(1,U.time/1.4)*Math.PI);ae(p,Te(U.time),o,.2*k,r.radius),N=1,U.time>1.4&&(U.active=!1)}else if(r.autoDemo&&!z&&n&&o>0){x.ramp=Math.min(1,x.ramp+o/.8),x.phase+=o*r.autoSpeed*1.6;let p=ze(x.phase);if(x.ready){let k=.3+.7*Math.pow(.5+.5*Math.sin(x.phase*2.6),2),M=r.force/20*.45*r.autoIntensity*x.ramp*x.ramp*k*u;ae([x.x,x.y],p,o,M,r.radius)}x.x=p[0],x.y=p[1],x.ready=!0,N=1}else x.ramp=0;if(a.moved&&o>0){a.moved=!1;let p=Math.max(t-a.last,8)/1e3;ae([a.fromX,a.fromY],[a.x,a.y],p,r.force/20*.15*u,r.radius),a.fromX=a.x,a.fromY=a.y,a.last=t,N=1}let f=O.shift();f&&$.push(f),e.bindVertexArray(ye),e.disable(e.BLEND),o>0&&We(r,o),ne(r),N*=Le(r.persistence,o),(U.active||r.autoDemo&&!z||N>.002||O.length>0||a.moved)&&te&&re&&(L=requestAnimationFrame(we))},V=()=>{L||oe||!te||!re||(q=performance.now(),L=requestAnimationFrame(we))};ee.current=()=>{ie(),ne(D.current),V()};let Re=t=>{let r=B.getBoundingClientRect();return{x:t.clientX-r.left,y:r.bottom-t.clientY,inside:t.clientX>=r.left&&t.clientX<=r.right&&t.clientY>=r.top&&t.clientY<=r.bottom}},be=t=>{let r=Re(t);if(a.inside=r.inside,!r.inside){a.ready=!1;return}Y=performance.now(),U.active=!1,a.ready||(a.fromX=r.x,a.fromY=r.y,a.x=r.x,a.y=r.y,a.last=Y,a.ready=!0);let o=r.x-a.x,u=r.y-a.y;Math.hypot(o,u)>.5&&(a.dx=a.dx*.7+o*.3,a.dy=a.dy*.7+u*.3),a.x=r.x,a.y=r.y,a.moved=!0,V()},Ue=t=>{let r=D.current,o=Re(t);if(!o.inside||(Y=performance.now(),!r.clickBurst||z))return;let u=Math.hypot(a.dx,a.dy)>1?Math.atan2(a.dy,a.dx):Math.random()*Math.PI*2,n=Math.cos(u),f=Math.sin(u),A=r.radius*.5,p=1400*(r.force/20);O.push({ax:o.x-n*A,ay:o.y-f*A,bx:o.x+n*A,by:o.y+f*A,vx:n*p,vy:f*p,radius:r.radius*.9}),O.length>4&&O.shift(),N=1,V()},ce=()=>{a.inside=!1,a.ready=!1},K=t=>{t.pointerType!=="mouse"&&ce()};window.addEventListener("pointermove",be,{passive:!0}),window.addEventListener("pointerdown",Ue,{passive:!0}),window.addEventListener("pointerup",K,{passive:!0}),window.addEventListener("pointercancel",K,{passive:!0}),document.documentElement.addEventListener("pointerleave",ce);let Me=t=>{t.preventDefault(),oe=!0,cancelAnimationFrame(L),L=0},Se=()=>Oe(t=>t+1);g.addEventListener("webglcontextlost",Me),g.addEventListener("webglcontextrestored",Se);let _e=new ResizeObserver(()=>{ie(),ne(D.current),V()});_e.observe(B);let Ae=new IntersectionObserver(t=>{te=t.some(r=>r.isIntersecting),V()});Ae.observe(B);let Pe=()=>{re=document.visibilityState!=="hidden",V()};return document.addEventListener("visibilitychange",Pe),ie(),V(),()=>{cancelAnimationFrame(L),ee.current=null,_e.disconnect(),Ae.disconnect(),window.removeEventListener("pointermove",be),window.removeEventListener("pointerdown",Ue),window.removeEventListener("pointerup",K),window.removeEventListener("pointercancel",K),document.documentElement.removeEventListener("pointerleave",ce),document.removeEventListener("visibilitychange",Pe),g.removeEventListener("webglcontextlost",Me),g.removeEventListener("webglcontextrestored",Se),e.isContextLost()||(Ee(),e.deleteTexture(H),e.deleteVertexArray(ye),Object.values(b).forEach(t=>e.deleteProgram(t.program)))}},[me]),(0,ue.jsx)("div",{ref:fe,className:`liquid-ether${ve?` ${ve}`:""}`,style:Be,children:(0,ue.jsx)("canvas",{ref:de,className:"liquid-ether__canvas","aria-hidden":"true"})})},ct=at;export{ct as default};
