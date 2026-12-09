import{a as ue}from"../chunks/chunk-LFIZQRGP.js";import{c as $,i as O,k as Fe}from"../chunks/chunk-UWQYACJN.js";O();O();var R=$(Fe(),1);var H=$(ue(),1),k=12,Ee={lines:0,dots:1,cross:2},Te=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,ke=`#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uRatio;
uniform float uCell;
uniform float uLineWidth;
uniform float uGlow;
uniform float uTilt;
uniform float uFocal;
uniform vec2 uTurn;
uniform vec4 uRipples[${k}];
uniform int uRippleCount;
uniform float uWaveLength;
uniform float uWaveSpeed;
uniform float uStrength;
uniform vec3 uPointer;
uniform vec3 uColor;
uniform vec3 uInk;
uniform float uPresence;
uniform float uReveal;
uniform float uFade;
uniform float uOpacity;
uniform float uLightMode;
uniform int uVariant;
out vec4 outColor;

float smootherstep(float edge, float x) {
  float t = clamp(x / max(edge, 0.0001), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 css = gl_FragCoord.xy / uRatio;
  vec2 screen = vec2(css.x - uView.x * 0.5, uView.y * 0.5 - css.y);
  vec2 plane = screen;
  float horizon = 1.0;
  if (uTilt > 0.0001) {
    float depth = uFocal + screen.y * tan(uTilt);
    horizon = smoothstep(0.0, uFocal * 0.35, depth);
    float scale = uFocal / max(depth, 0.001);
    plane = vec2(screen.x * scale, screen.y * scale / cos(uTilt));
  }

  vec2 push = vec2(0.0);
  float lift = 0.0;
  for (int i = 0; i < ${k}; i++) {
    if (i >= uRippleCount) break;
    vec4 ripple = uRipples[i];
    vec2 delta = plane - ripple.xy;
    float dist = length(delta);
    float x = (dist - ripple.z * uWaveSpeed) / uWaveLength;
    float packet = exp(-x * x * 1.8);
    float spread = 1.0 / (1.0 + dist / (uWaveLength * 5.0));
    float calm = smoothstep(0.0, uWaveLength * 0.9, dist);
    float wave = sin(x * 6.28318) * packet * spread * calm * ripple.w;
    push += (dist > 0.001 ? delta / dist : vec2(0.0)) * wave;
    lift += wave;
  }

  vec2 bent = plane + push * uStrength * uCell * 0.22;
  vec2 grid = mat2(uTurn.x, uTurn.y, -uTurn.y, uTurn.x) * bent / uCell;
  vec2 fw = max(fwidth(grid), vec2(0.00001));
  vec2 offset = abs(fract(grid - 0.5) - 0.5);
  vec2 dist = offset / fw;
  float width = max(uLineWidth * uRatio, 1.0);
  float thin = min(uLineWidth * uRatio, 1.0);
  float shape = 0.0;
  float edge = min(dist.x, dist.y);
  if (uVariant == 1) {
    edge = length(dist);
    shape = (1.0 - smoothstep(width * 1.7 - 0.5, width * 1.7 + 0.5, edge)) * thin * 1.8;
  } else if (uVariant == 2) {
    float arm = 0.16;
    vec2 cover = (1.0 - smoothstep(width * 0.5 - 0.5, width * 0.5 + 0.5, dist)) * thin;
    vec2 reach = 1.0 - smoothstep(arm - fw * 0.5, arm + fw * 0.5, offset);
    shape = max(cover.x * reach.y, cover.y * reach.x);
    edge = max(min(dist.x, dist.y), length(max(offset - arm, 0.0) / fw));
  } else {
    vec2 cover = (1.0 - smoothstep(width * 0.5 - 0.5, width * 0.5 + 0.5, dist)) * thin;
    shape = max(cover.x, cover.y);
  }
  float halo = exp(-edge / (uRatio * 2.4)) * uGlow;
  float far = 1.0 - smoothstep(0.18, 0.5, max(fw.x, fw.y));

  vec2 toPointer = (plane - uPointer.xy) / (uCell * 3.2);
  float near = uPointer.z * exp(-dot(toPointer, toPointer));
  float shine = max(1.0 + lift * 3.4 * uStrength, 0.25) * (1.0 + near * 1.6);

  float radius = length(plane);
  float reveal = 1.0 - smoothstep(uReveal - uCell * 4.0, uReveal, radius);
  vec2 uv = gl_FragCoord.xy / (uView * uRatio);
  float edgeFade = uFade * 0.5;
  float mask = smootherstep(edgeFade, uv.x) * smootherstep(edgeFade, 1.0 - uv.x) * smootherstep(edgeFade, uv.y) * smootherstep(edgeFade, 1.0 - uv.y);
  mask *= horizon * far * reveal * uPresence * uOpacity;

  float level = (shape * 0.26 + halo * 0.1) * shine * mask;
  float dither = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  if (uLightMode > 0.5) {
    float alpha = clamp(level * 1.2 + dither, 0.0, 1.0);
    outColor = vec4(uInk * alpha, alpha);
  } else {
    float alpha = clamp(level + dither, 0.0, 1.0);
    vec3 color = mix(uColor, vec3(1.0), clamp(level - 0.7, 0.0, 1.0));
    outColor = vec4(color * alpha, alpha);
  }
}`,Ie=1.6,q=(o,m,v)=>Math.min(v,Math.max(m,o)),fe=(o,m,v)=>{let l=o.createShader(m);return l?(o.shaderSource(l,v),o.compileShader(l),o.getShaderParameter(l,o.COMPILE_STATUS)?l:(o.deleteShader(l),null)):null},Ve=o=>{let m=fe(o,o.VERTEX_SHADER,Te),v=fe(o,o.FRAGMENT_SHADER,ke),l=o.createProgram();if(!m||!v||!l)return null;if(o.attachShader(l,m),o.attachShader(l,v),o.bindAttribLocation(l,0,"aPosition"),o.linkProgram(l),o.deleteShader(m),o.deleteShader(v),!o.getProgramParameter(l,o.LINK_STATUS))return o.deleteProgram(l),null;let I={},X=o.getProgramParameter(l,o.ACTIVE_UNIFORMS);for(let F=0;F<X;F++){let C=o.getActiveUniform(l,F);C&&(I[C.name.replace("[0]","")]=o.getUniformLocation(l,C.name))}return{program:l,uniforms:I}},We=({color:o="#ffffff",variant:m="lines",cellSize:v=48,lineWidth:l=1,glow:I=.6,rippleStrength:X=1,rippleSpeed:F=1,rippleSize:C=1,autoRipple:de="center",rippleInterval:he=2.6,tilt:pe=0,rotation:me=0,mouseInteraction:ve=!0,clickRipple:ge=!0,intro:we=!0,fade:xe=.5,opacity:Me=1,lightMode:Re=!1,paused:ye=!1,dpr:Se,className:K="",...Ae})=>{let J=(0,R.useRef)(null),Q=(0,R.useRef)(null),N=(0,R.useRef)(null),Z={color:String(o),variant:Ee[m]??0,cellSize:Math.max(8,v),lineWidth:Math.max(.25,l),glow:Math.max(0,I),rippleStrength:Math.max(0,X),rippleSpeed:Math.max(.05,F),rippleSize:Math.max(.2,C),autoRipple:de,rippleInterval:Math.max(.3,he),tilt:q(pe,0,80),rotation:me,mouseInteraction:ve,clickRipple:ge,intro:we,fade:q(xe,0,1),opacity:q(Me,0,1),lightMode:Re,paused:ye,dpr:Se},p=(0,R.useRef)(Z);return p.current=Z,(0,R.useEffect)(()=>{let y=J.current,g=Q.current,e=g?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!y||!g||!e)return;let V=Ve(e);if(!V)return;let a=V.uniforms,j=e.createBuffer(),Y=e.createVertexArray();e.bindVertexArray(Y),e.bindBuffer(e.ARRAY_BUFFER,j),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let P=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),w=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,B=new Map,Pe=t=>{if(B.has(t))return B.get(t);let n=[1,1,1];if(P){P.clearRect(0,0,1,1),P.fillStyle="#ffffff",P.fillStyle=t,P.fillRect(0,0,1,1);let[r,s,i]=P.getImageData(0,0,1,1).data;n=[r,s,i].map(u=>Math.pow(u/255,2.2))}return B.set(t,n),n},h={width:1,height:1,ratio:1},f={x:0,y:0,inside:!1,planeX:0,planeY:0,lastX:0,lastY:0,travel:0},c={clock:0,intro:p.current.intro&&!w?0:1,glow:0,nextAuto:.4},x=[],E=new Float32Array(k*4),b=0,L=0,W=!0,ee=()=>h.height*1.15,D=(t,n)=>{let r=p.current,s=t-h.width/2,i=n-h.height/2,u=r.tilt*Math.PI/180;if(u<=1e-4)return[s,i];let d=ee(),M=d+i*Math.tan(u);if(M<=d*.05)return null;let z=d/M;return[s*z,i*z/Math.cos(u)]},T=(t,n,r)=>{x.push({x:t,y:n,born:c.clock,strength:r}),x.length>k&&x.shift()},G=()=>{let t=p.current,n=c.intro*c.intro*(3-2*c.intro),r=t.cellSize*2.4*t.rippleSize,s=240*t.rippleSpeed,i=0;for(let A=x.length-1;A>=0&&i<k;A--){let _=x[A],ce=c.clock-_.born;E[i*4]=_.x,E[i*4+1]=_.y,E[i*4+2]=ce,E[i*4+3]=_.strength*Math.exp(-ce*.55),i++}let u=t.rotation*Math.PI/180,d=Pe(t.color),M=.2126*d[0]+.7152*d[1]+.0722*d[2],z=Math.min(1,.12/Math.max(M,.001)),be=d.map(A=>Math.pow(Math.min(1,A*z),1/2.2)),Le=Math.hypot(h.width,h.height);e.bindVertexArray(Y),e.viewport(0,0,g.width,g.height),e.useProgram(V.program),e.uniform2f(a.uView,h.width,h.height),e.uniform1f(a.uRatio,h.ratio),e.uniform1f(a.uCell,t.cellSize),e.uniform1f(a.uLineWidth,t.lineWidth),e.uniform1f(a.uGlow,t.glow),e.uniform1f(a.uTilt,t.tilt*Math.PI/180),e.uniform1f(a.uFocal,ee()),e.uniform2f(a.uTurn,Math.cos(u),Math.sin(u)),e.uniform4fv(a.uRipples,E),e.uniform1i(a.uRippleCount,i),e.uniform1f(a.uWaveLength,r),e.uniform1f(a.uWaveSpeed,s),e.uniform1f(a.uStrength,t.rippleStrength),e.uniform3f(a.uPointer,f.planeX,f.planeY,c.glow),e.uniform3fv(a.uColor,d.map(A=>Math.pow(A,1/2.2))),e.uniform3fv(a.uInk,be),e.uniform1f(a.uPresence,Math.min(1,n*1.6)),e.uniform1f(a.uReveal,t.intro&&!w?n*Le*1.4+t.cellSize*4:1e6),e.uniform1f(a.uFade,t.fade),e.uniform1f(a.uOpacity,t.opacity),e.uniform1f(a.uLightMode,t.lightMode?1:0),e.uniform1i(a.uVariant,t.variant),e.drawArrays(e.TRIANGLES,0,3)},te=t=>{if(b=0,!W||document.hidden)return;let n=p.current,r=L?Math.min(.05,(t-L)/1e3):1/60;L=t;let s=!n.paused&&!w;if(s&&(c.clock+=r),!n.intro||w?c.intro=1:c.intro<1&&(c.intro=Math.min(1,c.intro+r/Ie)),s&&n.autoRipple!=="none"&&c.clock>=c.nextAuto){if(n.autoRipple==="random"){let M=D(Math.random()*h.width,h.height*(.2+Math.random()*.7));M&&T(M[0],M[1],.75)}else T(0,0,1);c.nextAuto=c.clock+n.rippleInterval}let i=9/Math.max(.2,n.rippleSpeed);for(;x.length&&c.clock-x[0].born>i;)x.shift();let u=n.mouseInteraction&&f.inside&&!w;c.glow+=((u?1:0)-c.glow)*(1-Math.exp(-r*(u?6:2.5))),G();let d=c.intro<1||Math.abs((u?1:0)-c.glow)>.002;s||d?b=requestAnimationFrame(te):L=0},S=()=>{!b&&W&&!document.hidden&&(b=requestAnimationFrame(te))},U=()=>{let t=p.current,n=Math.max(1,y.clientWidth),r=Math.max(1,y.clientHeight),s=Math.min(t.dpr||window.devicePixelRatio||1,2);h.width=n,h.height=r,g.width=Math.max(1,Math.round(n*s)),g.height=Math.max(1,Math.round(r*s)),h.ratio=g.width/n,G(),S()},ne=t=>{let n=y.getBoundingClientRect(),r=t.clientX-n.left,s=t.clientY-n.top;f.inside=r>=0&&s>=0&&r<=n.width&&s<=n.height;let i=f.inside?D(r,s):null;if(i){let u=p.current,d=Math.hypot(i[0]-f.planeX,i[1]-f.planeY);f.planeX=i[0],f.planeY=i[1],u.mouseInteraction&&!w&&d<u.cellSize*6&&(f.travel+=d,f.travel>u.cellSize*1.6&&(f.travel=0,T(i[0],i[1],.32)))}else f.inside=!1;f.x=r,f.y=s,S()},oe=t=>{if(!p.current.clickRipple||w)return;let r=y.getBoundingClientRect(),s=t.clientX-r.left,i=t.clientY-r.top;if(s<0||i<0||s>r.width||i>r.height)return;let u=D(s,i);u&&T(u[0],u[1],1.2),S()},ie=()=>{f.inside=!1,S()},re=()=>{L=0,S()},ae=new ResizeObserver(U);ae.observe(y);let se=new IntersectionObserver(t=>{W=t.some(n=>n.isIntersecting),W&&(L=0,S())});se.observe(y),window.addEventListener("pointermove",ne,{passive:!0}),window.addEventListener("pointerdown",oe,{passive:!0}),document.documentElement.addEventListener("pointerleave",ie),document.addEventListener("visibilitychange",re),p.current.intro&&!w&&T(0,0,1.1),U();let le=p.current.dpr;return N.current=()=>{let t=p.current;if(t.dpr!==le){le=t.dpr,U();return}b||G(),S()},()=>{cancelAnimationFrame(b),N.current=null,ae.disconnect(),se.disconnect(),window.removeEventListener("pointermove",ne),window.removeEventListener("pointerdown",oe),document.documentElement.removeEventListener("pointerleave",ie),document.removeEventListener("visibilitychange",re),e.deleteProgram(V.program),e.deleteBuffer(j),e.deleteVertexArray(Y),g.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,R.useEffect)(()=>{N.current?.()}),(0,H.jsx)("div",{ref:J,className:`ripple-grid-container${K?` ${K}`:""}`,...Ae,children:(0,H.jsx)("canvas",{ref:Q,className:"ripple-grid-canvas","aria-hidden":"true"})})},ze=We;export{ze as default};
