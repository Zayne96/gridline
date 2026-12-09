import{a as ce}from"../chunks/chunk-LFIZQRGP.js";import{c as q,i as U,k as _e}from"../chunks/chunk-UWQYACJN.js";U();U();var x=q(_e(),1);var N=q(ce(),1),Pe=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Se=`#version 300 es
precision highp float;
uniform vec2 uView;
uniform vec2 uScale;
uniform float uZoom;
uniform float uTime;
uniform float uTwist;
uniform float uWave;
uniform float uSharpness;
uniform vec2 uOrbit;
uniform float uDither;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 c = (gl_FragCoord.xy * uScale - 0.5 * uView) / uZoom;
  vec3 rd = normalize(vec3(c, uView.y));
  vec3 ro = vec3(0.0, 0.0, -4.0);
  float cy = cos(uOrbit.x);
  float sy = sin(uOrbit.x);
  float cx = cos(uOrbit.y);
  float sx = sin(uOrbit.y);
  mat3 orbit = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy) * mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
  ro = orbit * ro;
  rd = orbit * rd;
  float z = 0.0;
  float density = 0.0;
  float band = 0.0;
  for (int i = 0; i < 60; i++) {
    vec3 p = ro + rd * z;
    vec3 s = p;
    float d = p.y - uTime;
    p.x += uWave * (1.0 + p.y) * sin(d + p.x * 0.1) * cos(0.34 * d + p.x * 0.05);
    vec2 q = p.xz *= mat2(cos(p.y * uTwist + vec4(0.0, 11.0, 33.0, 0.0) - uTime));
    float shell = abs(sqrt(length(q * q)) - 0.25 * (5.0 + s.y)) / 3.0;
    float stepLength = shell + 0.0008;
    z += stepLength;
    float phase = s.y + p.z * 0.5 + s.z - length(s - p);
    float weight = (1.0 + sin(phase + 8.0)) * exp(-shell * uSharpness) * stepLength;
    density += weight;
    band += weight * (0.5 + 0.5 * sin(phase * 0.5 + 1.0));
  }
  vec2 encoded = sqrt(vec2(density, band) / (1.0 + vec2(density, band)));
  encoded += (vec2(hash(gl_FragCoord.xy), hash(gl_FragCoord.yx + 17.0)) - 0.5) * uDither;
  outColor = vec4(encoded, 0.0, 1.0);
}`,Le=`#version 300 es
precision highp float;
uniform sampler2D uVolume;
uniform vec2 uResolution;
uniform vec3 uColor;
uniform vec3 uHighlight;
uniform vec3 uInk;
uniform float uGain;
uniform float uShine;
uniform float uPresence;
uniform float uGrain;
uniform float uFade;
uniform float uOpacity;
uniform float uTime;
uniform float uLightMode;
uniform vec3 uHeat;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float smootherstep(float edge, float x) {
  float t = clamp(x / max(edge, 0.0001), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 encoded = clamp(texture(uVolume, uv).rg, 0.0, 0.9995);
  encoded *= encoded;
  vec2 volume = encoded / (1.0 - encoded);
  vec2 offset = (gl_FragCoord.xy - uHeat.xy) / uResolution.y;
  float heat = uHeat.z * exp(-dot(offset, offset) / 0.05);
  float density = volume.r * uGain * uPresence * (1.0 + heat * 0.35);
  float band = clamp(volume.g / max(volume.r, 0.00001), 0.0, 1.0);
  vec3 tint = mix(uColor, uHighlight, band * 0.35);
  vec3 hdr = tint * density + uHighlight * density * density * uShine;
  float peak = max(hdr.r, max(hdr.g, hdr.b));
  float level = 1.0 - exp(-peak);
  float hot = smoothstep(1.0, 3.0, peak);
  float edge = uFade * 0.5;
  float mask = smootherstep(edge, uv.x) * smootherstep(edge, 1.0 - uv.x) * smootherstep(edge, uv.y) * smootherstep(edge, 1.0 - uv.y);
  mask *= uOpacity;
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 7.31) * 113.0) - 0.5) * uGrain;
  if (uLightMode > 0.5) {
    vec3 color = mix(uInk, vec3(1.0), hot * 0.75);
    float alpha = clamp(pow(level, 0.8) * 0.9 * (1.0 + grain), 0.0, 1.0) * mask;
    outColor = vec4(color * alpha, alpha);
  } else {
    vec3 hue = hdr / max(peak, 0.0001);
    vec3 color = mix(hue * level, vec3(level), hot * 0.6);
    color = pow(color, vec3(1.0 / 2.2));
    color = clamp(color + grain * level, 0.0, 1.0) * mask;
    outColor = vec4(color, max(color.r, max(color.g, color.b)));
  }
}`,Ce=1.6,se=16e5,V=(i,y,d)=>Math.min(d,Math.max(y,i)),ue=(i,y,d)=>{let m=i.createShader(y);return m?(i.shaderSource(m,d),i.compileShader(m),i.getShaderParameter(m,i.COMPILE_STATUS)?m:(i.deleteShader(m),null)):null},le=(i,y)=>{let d=ue(i,i.VERTEX_SHADER,Pe),m=ue(i,i.FRAGMENT_SHADER,y),l=i.createProgram();if(!d||!m||!l)return null;if(i.attachShader(l,d),i.attachShader(l,m),i.bindAttribLocation(l,0,"aPosition"),i.linkProgram(l),i.deleteShader(d),i.deleteShader(m),!i.getProgramParameter(l,i.LINK_STATUS))return i.deleteProgram(l),null;let _={},D=i.getProgramParameter(l,i.ACTIVE_UNIFORMS);for(let M=0;M<D;M++){let A=i.getActiveUniform(l,M);A&&(_[A.name]=i.getUniformLocation(l,A.name))}return{program:l,uniforms:_}},Ue=({color:i="#a6a3b8",speed:y=1,direction:d="forward",scale:m=1,twist:l=1,wave:_=1,softness:D=.5,shine:M=1,brightness:A=1,grain:fe=.04,quality:me=.75,mouseInteractive:he=!0,intro:de=!0,fade:pe=0,opacity:ve=1,lightMode:ge=!1,paused:xe=!1,dpr:ye,className:z="",...Ee})=>{let W=(0,x.useRef)(null),Y=(0,x.useRef)(null),O=(0,x.useRef)(null),Z={color:String(i),speed:y,direction:d,scale:Math.max(.1,m),twist:l,wave:Math.max(0,_),softness:V(D,0,1),shine:Math.max(0,M),brightness:Math.max(0,A),grain:Math.max(0,fe),quality:V(me,.25,1),mouseInteractive:he,intro:de,fade:V(pe,0,1),opacity:V(ve,0,1),lightMode:ge,paused:xe,dpr:ye},v=(0,x.useRef)(Z);return v.current=Z,(0,x.useEffect)(()=>{let E=W.current,h=Y.current,e=h?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!E||!h||!e)return;let Q=!!e.getExtension("EXT_color_buffer_float"),$=le(e,Se),K=le(e,Le);if(!$||!K)return;let F={volume:$,composite:K},J=e.createBuffer(),I=e.createVertexArray();e.bindVertexArray(I),e.bindBuffer(e.ARRAY_BUFFER,J),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let P=e.createTexture(),X=e.createFramebuffer(),g={width:0,height:0},Te=(t,r)=>{g.width===t&&g.height===r||(g.width=t,g.height=r,e.bindTexture(e.TEXTURE_2D,P),Q?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,t,r,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA,t,r,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,X),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,P,0))},T=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),S=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,k=new Map,we=t=>{if(k.has(t))return k.get(t);let r=[1,1,1];if(T){T.clearRect(0,0,1,1),T.fillStyle="#ffffff",T.fillStyle=t,T.fillRect(0,0,1,1);let[n,a,c]=T.getImageData(0,0,1,1).data;r=[n,a,c].map(s=>Math.pow(s/255,2.2))}return k.set(t,r),r},u={width:1,height:1,volumeWidth:1,volumeHeight:1},f={x:0,y:0,inside:!1},o={clock:0,intro:v.current.intro&&!S?0:1,yaw:0,pitch:0,yawVelocity:0,pitchVelocity:0,heat:0,heatX:0,heatY:0},w=0,b=0,L=!0,be=t=>{let r=o.clock*.4;if(t.direction==="reverse")return-r;if(t.direction!=="pingpong")return r;let n=10,a=o.clock%n/n,c=a*a*(3-2*a);return(Math.floor(o.clock/n)%2===0?c:1-c)*n*.4},G=()=>{let t=v.current,r=o.intro*o.intro*(3-2*o.intro);e.bindVertexArray(I),Te(u.volumeWidth,u.volumeHeight);let n=F.volume,a=n.uniforms;e.bindFramebuffer(e.FRAMEBUFFER,X),e.viewport(0,0,g.width,g.height),e.useProgram(n.program),e.uniform2f(a.uView,u.width,u.height),e.uniform2f(a.uScale,u.width/g.width,u.height/g.height),e.uniform1f(a.uZoom,t.scale),e.uniform1f(a.uTime,be(t)+(1-r)*1.4),e.uniform1f(a.uTwist,t.twist),e.uniform1f(a.uWave,.4*t.wave),e.uniform1f(a.uSharpness,100-t.softness*90),e.uniform2f(a.uOrbit,o.yaw,o.pitch),e.uniform1f(a.uDither,Q?0:1/255),e.drawArrays(e.TRIANGLES,0,3);let c=F.composite,s=c.uniforms,p=we(t.color),H=p.map(C=>C+(1-C)*.85),Re=.2126*p[0]+.7152*p[1]+.0722*p[2],Me=Math.min(1,.16/Math.max(Re,.001)),Ae=p.map(C=>Math.pow(Math.min(1,C*Me),1/2.2));e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,h.width,h.height),e.useProgram(c.program),e.uniform2f(s.uResolution,h.width,h.height),e.uniform3fv(s.uColor,p),e.uniform3fv(s.uHighlight,H),e.uniform3fv(s.uInk,Ae),e.uniform1f(s.uGain,4.8*t.brightness),e.uniform1f(s.uShine,.025*t.shine),e.uniform1f(s.uPresence,r),e.uniform1f(s.uGrain,t.grain),e.uniform1f(s.uFade,t.fade),e.uniform1f(s.uOpacity,t.opacity),e.uniform1f(s.uTime,o.clock%1e3),e.uniform1f(s.uLightMode,t.lightMode?1:0),e.uniform3f(s.uHeat,o.heatX*h.width/u.width,(u.height-o.heatY)*h.height/u.height,o.heat),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,P),e.uniform1i(s.uVolume,0),e.drawArrays(e.TRIANGLES,0,3)},j=t=>{if(w=0,!L||document.hidden)return;let r=v.current,n=b?Math.min(.05,(t-b)/1e3):1/60;b=t;let a=!r.paused&&!S;a&&(o.clock+=n*r.speed),!r.intro||S?o.intro=1:o.intro<1&&(o.intro=Math.min(1,o.intro+n/Ce));let c=r.mouseInteractive&&f.inside&&!S,s=c?(f.x/u.width-.5)*.9:0,p=c?(f.y/u.height-.5)*.18:0;o.yawVelocity+=(40*(s-o.yaw)-11*o.yawVelocity)*n,o.pitchVelocity+=(40*(p-o.pitch)-11*o.pitchVelocity)*n,o.yaw+=o.yawVelocity*n,o.pitch+=o.pitchVelocity*n,o.heat+=((c?1:0)-o.heat)*(1-Math.exp(-n*(c?4:2))),o.heatX+=(f.x-o.heatX)*(1-Math.exp(-n*8)),o.heatY+=(f.y-o.heatY)*(1-Math.exp(-n*8)),G();let H=o.intro<1||Math.abs(s-o.yaw)>5e-4||Math.abs(o.yawVelocity)>5e-4||Math.abs(p-o.pitch)>5e-4||Math.abs(o.pitchVelocity)>5e-4||Math.abs((c?1:0)-o.heat)>.002;a||H?w=requestAnimationFrame(j):b=0},R=()=>{!w&&L&&!document.hidden&&(w=requestAnimationFrame(j))},B=()=>{let t=v.current,r=Math.max(1,E.clientWidth),n=Math.max(1,E.clientHeight),a=Math.min(t.dpr||window.devicePixelRatio||1,2);u.width=r,u.height=n,h.width=Math.max(1,Math.round(r*a)),h.height=Math.max(1,Math.round(n*a));let c=t.quality;r*n*c*c>se&&(c=Math.sqrt(se/(r*n))),u.volumeWidth=Math.max(1,Math.round(r*c)),u.volumeHeight=Math.max(1,Math.round(n*c)),G(),R()},ee=t=>{let r=E.getBoundingClientRect();f.x=t.clientX-r.left,f.y=t.clientY-r.top,f.inside=f.x>=0&&f.y>=0&&f.x<=r.width&&f.y<=r.height,R()},te=()=>{f.inside=!1,R()},oe=()=>{b=0,R()},re=new ResizeObserver(B);re.observe(E);let ie=new IntersectionObserver(t=>{L=t.some(r=>r.isIntersecting),L&&(b=0,R())});ie.observe(E),window.addEventListener("pointermove",ee,{passive:!0}),document.documentElement.addEventListener("pointerleave",te),document.addEventListener("visibilitychange",oe),B();let ne=v.current.quality,ae=v.current.dpr;return O.current=()=>{let t=v.current;if(t.quality!==ne||t.dpr!==ae){ne=t.quality,ae=t.dpr,B();return}w||G(),R()},()=>{cancelAnimationFrame(w),O.current=null,re.disconnect(),ie.disconnect(),window.removeEventListener("pointermove",ee),document.documentElement.removeEventListener("pointerleave",te),document.removeEventListener("visibilitychange",oe),e.deleteTexture(P),e.deleteFramebuffer(X),e.deleteProgram(F.volume.program),e.deleteProgram(F.composite.program),e.deleteBuffer(J),e.deleteVertexArray(I),h.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,x.useEffect)(()=>{O.current?.()}),(0,N.jsx)("div",{ref:W,className:`plasma-container${z?` ${z}`:""}`,...Ee,children:(0,N.jsx)("canvas",{ref:Y,className:"plasma-canvas","aria-hidden":"true"})})},Ve=Ue;export{Ve as default};
