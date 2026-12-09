import{a as se}from"../chunks/chunk-LFIZQRGP.js";import{c as N,i as z,k as Xe}from"../chunks/chunk-UWQYACJN.js";z();z();var v=N(Xe(),1),M=N(se(),1),fe=" .'`^\",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",He="'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",$=40,P=64,C=256,O=4,ze=`#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`,Ue=`#version 300 es
precision highp float;
#define RIPPLES ${O}
uniform sampler2D uText;
uniform sampler2D uGlyphs;
uniform vec2 uSize;
uniform vec2 uCell;
uniform float uGlyphCount;
uniform float uTextAspect;
uniform float uPlaneHeight;
uniform vec2 uTilt;
uniform float uTime;
uniform float uWaves;
uniform float uWaveSpeed;
uniform float uChroma;
uniform float uBlocks;
uniform vec3 uColors[3];
uniform float uHue;
uniform vec2 uPointer;
uniform float uHover;
uniform float uScramble;
uniform vec4 uRipples[RIPPLES];
uniform float uIntro;
uniform float uLight;
uniform float uReady;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 hueRotate(vec3 color, float angle) {
  const vec3 axis = vec3(0.57735);
  float c = cos(angle);
  return color * c + cross(axis, color) * sin(angle) + axis * dot(axis, color) * (1.0 - c);
}

vec4 scene(vec2 pixel) {
  vec2 ndc = vec2(pixel.x / uSize.x * 2.0 - 1.0, 1.0 - pixel.y / uSize.y * 2.0);
  float tanHalf = 0.41421356;
  vec3 dir = normalize(vec3(ndc.x * tanHalf * uSize.x / uSize.y, ndc.y * tanHalf, -1.0));
  vec3 origin = vec3(0.0, 0.0, 30.0);
  float cx = cos(uTilt.x);
  float sx = sin(uTilt.x);
  float cy = cos(uTilt.y);
  float sy = sin(uTilt.y);
  mat3 rotation = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx) * mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
  vec3 normal = rotation * vec3(0.0, 0.0, 1.0);
  float facing = dot(dir, normal);
  if (abs(facing) < 0.0001) return vec4(0.0);
  vec3 hit = origin + dir * (-dot(origin, normal) / facing);
  vec3 local = transpose(rotation) * hit;
  float planeHeight = 24.8528 * uPlaneHeight;
  float planeWidth = planeHeight * uTextAspect;
  float wave = 5.0 * sin(uTime * uWaveSpeed);
  local.x -= sin(wave + local.y) * 0.5 * uWaves;
  local.y -= cos(wave) * 0.15 * uWaves;
  local.xy /= 1.0 + sin(wave + local.x) * uWaves / 30.0;
  vec2 uv = vec2(local.x / planeWidth + 0.5, 0.5 - local.y / planeHeight);
  float t = sin(uTime);
  float red = texture(uText, uv + cos(t + uv.x) * 0.01 * uChroma).r;
  float green = texture(uText, uv + clamp(tan(uv.x - t * 0.5), -3.0, 3.0) * 0.01 * uChroma).g;
  float blue = texture(uText, uv - cos(t * 3.0 + uv.y) * 0.01 * uChroma).b;
  vec4 base = texture(uText, uv);
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  return vec4(red, green, blue, base.a) * inside;
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 cell = floor(pixel / uCell);
  vec2 local = fract(pixel / uCell);
  vec2 center = (cell + 0.5) * uCell;
  float tick = floor(uTime * 18.0);

  float ring = 0.0;
  vec2 push = vec2(0.0);
  for (int i = 0; i < RIPPLES; i++) {
    vec4 ripple = uRipples[i];
    if (ripple.w <= 0.0) continue;
    float radius = ripple.z * max(uSize.x, uSize.y) * 0.75;
    float gap = abs(distance(center, ripple.xy) - radius);
    float band = max(uCell.y * 3.0, 24.0);
    float strength = (1.0 - smoothstep(0.0, 1.2, ripple.z)) * (1.0 - smoothstep(0.0, band, gap));
    ring = max(ring, strength);
    push += normalize(center - ripple.xy + 0.001) * strength * uCell.y * 1.5;
  }

  vec4 base = scene(center - push);
  float content = step(0.02, base.a);
  float gray = clamp(dot(base.rgb, vec3(0.3, 0.6, 0.1)), 0.0, 1.0);
  float index = content > 0.0 ? max(1.0, floor(gray * (uGlyphCount - 1.0) + 0.5)) : 0.0;
  float randomGlyph = 1.0 + floor(hash(cell * 1.7 + tick * 0.37) * (uGlyphCount - 1.0));

  float reach = uSize.y * 0.18 * (0.5 + uScramble);
  float scramble = uHover * uScramble * (1.0 - smoothstep(reach * 0.35, reach, distance(center, uPointer)));
  if (content > 0.0 && hash(cell + tick * 7.13) < scramble * 0.8) index = randomGlyph;
  if (hash(cell + tick * 3.1) < ring) index = randomGlyph;
  float decoding = step(hash(cell * 0.37 + 2.1), uIntro);
  if (content > 0.0 && decoding > 0.0) index = randomGlyph;

  float mask = texture(uGlyphs, vec2((index + local.x) / uGlyphCount, local.y)).a;
  float glyphAlpha = mask * max(content * (1.0 - decoding * 0.35), ring * 0.75);

  float spread = length((pixel - uSize * 0.5) / (uSize * 0.5)) * 0.7071;
  vec3 tint = mix(mix(uColors[0], uColors[1], smoothstep(0.0, 0.5, spread)), uColors[2], smoothstep(0.5, 1.0, spread));
  float blockAlpha = base.a * uBlocks * (1.0 - uIntro);
  vec3 under = base.rgb * blockAlpha;
  vec3 color = mix(under, abs(tint - under), glyphAlpha);
  float alpha = max(blockAlpha, glyphAlpha) * uReady;
  color = clamp(hueRotate(color, uHue), 0.0, 1.0) * uReady;
  if (uLight > 0.5) color = vec3(alpha) - color;
  fragColor = vec4(color, alpha);
}`,E=(i,f,c)=>Math.min(c,Math.max(f,i)),he=(i,f,c)=>{let n=i.createShader(f);return n?(i.shaderSource(n,c),i.compileShader(n),i.getShaderParameter(n,i.COMPILE_STATUS)?n:(i.deleteShader(n),null)):null},ke=i=>{let f=document.createElement("canvas").getContext("2d");if(!f)return[1,1,1];f.fillStyle="#ffffff",f.fillStyle=i;let c=String(f.fillStyle);if(c.startsWith("#")){let u=parseInt(c.slice(1,7),16);return[(u>>16&255)/255,(u>>8&255)/255,(u&255)/255]}let n=c.match(/[\d.]+/g)?.map(Number)??[255,255,255];return[n[0]/255,n[1]/255,n[2]/255]},De=(i,f,c,n)=>{let u=document.createElement("canvas"),h=u.getContext("2d");if(!h)return null;let R=`${c} ${C}px ${f}`;h.font=R;let _=Math.max(C*.6,h.measureText(i||" ").width);return u.width=Math.ceil(_+C*.3),u.height=Math.ceil(C*1.3),h.font=R,h.fillStyle=n,h.textAlign="center",h.textBaseline="middle",h.fillText(i,u.width/2,u.height/2),u},Ye=(i,f)=>{let c=document.createElement("canvas"),n=c.getContext("2d");return n?(c.width=i.length*$,c.height=P,n.font=`500 ${P*.74}px ${f}`,n.fillStyle="#ffffff",n.textAlign="center",n.textBaseline="middle",Array.from(i).forEach((u,h)=>{n.fillText(u,h*$+$/2,P/2+P*.04)}),c):null};function pe({text:i="Hey!",asciiFontSize:f=8,charset:c=fe,fontFamily:n=He,fontWeight:u=600,textColor:h="#fdf9f3",colors:R=["#ff6188","#fc9867","#ffd866"],textScale:_=1,blocks:me=.9,waves:de=1,waveSpeed:ve=1,chroma:xe=1,tilt:ge=1,hueShift:Te=1,scramble:ye=.6,clickRipple:Ee=!0,intro:Re=!0,idle:Se=!0,interactive:be=!0,theme:Ae="dark",className:Pe="",style:Ce}){let K=(0,v.useRef)(null),q=(0,v.useRef)(null),U=(0,v.useRef)(null),[Me,_e]=(0,v.useState)(!1),k=Array.from(c).length>1?c:fe,y=(R?.length?R:["#ffffff"]).slice(0,3),V={cellSize:Math.max(3,f),textScale:E(_,.1,3),blocks:E(me,0,1),waves:Math.max(0,de),waveSpeed:Math.max(0,ve),chroma:Math.max(0,xe),tilt:Math.max(0,ge),hueShift:E(Te,0,2),scramble:E(ye,0,1),clickRipple:Ee,intro:Re,idle:Se,interactive:be,light:Ae==="light",colors:[y[0],y[1]??y[0],y[2]??y[1]??y[0]]},w=(0,v.useRef)(V);return w.current=V,(0,v.useEffect)(()=>{let s=K.current,p=q.current;if(!s||!p)return;let x=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,e=p.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1}),m=null,D=null,L=null,I=null,a={};if(e){let r=he(e,e.VERTEX_SHADER,ze),o=he(e,e.FRAGMENT_SHADER,Ue);if(r&&o&&(m=e.createProgram(),e.attachShader(m,r),e.attachShader(m,o),e.bindAttribLocation(m,0,"position"),e.linkProgram(m),e.deleteShader(r),e.deleteShader(o),e.getProgramParameter(m,e.LINK_STATUS)||(e.deleteProgram(m),m=null)),m){D=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,D),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),L=e.createTexture(),I=e.createTexture();for(let l of["uText","uGlyphs","uSize","uCell","uGlyphCount","uTextAspect","uPlaneHeight","uTilt","uTime","uWaves","uWaveSpeed","uChroma","uBlocks","uColors","uHue","uPointer","uHover","uScramble","uRipples","uIntro","uLight","uReady"])a[l]=e.getUniformLocation(m,l)}}if(!e||!m){_e(!0);return}let j=(r,o,l)=>{e.bindTexture(e.TEXTURE_2D,r),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,o),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,l?e.LINEAR_MIPMAP_LINEAR:e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,l?e.LINEAR:e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)},t={ready:!1,textAspect:1,glyphCount:1,time:0,tiltX:0,tiltY:0,hue:0,hover:0,intro:0,pointerX:0,pointerY:0,targetX:0,targetY:0,inside:!1,visible:!0,ripples:[],introPlayed:!1},Y=new Float32Array(O*4),J=new Float32Array(9),Q="",S=0,B=performance.now(),F=!0,we=(r,o,l,d,g,b)=>{let T=De(r,o,l,d),G=Ye(g,o);!T||!G||(j(L,T,!1),j(I,G,!0),t.textAspect=T.width/T.height,t.glyphCount=Array.from(g).length,t.ready=!0,b&&w.current.intro&&!t.introPlayed&&!x&&(t.introPlayed=!0,t.intro=1))},W=!1,Le=()=>{let r=Math.min(window.devicePixelRatio||1,2),o=Math.max(1,Math.round(s.clientWidth*r)),l=Math.max(1,Math.round(s.clientHeight*r));(p.width!==o||p.height!==l)&&(p.width=o,p.height=l)},Z=()=>{W=!0,X()},ee=r=>{if(S=0,W&&(W=!1,Le()),!F)return;let o=w.current,l=Math.min(.05,Math.max(.001,(r-B)/1e3));B=r,t.time+=x?0:l;let d=p.width/Math.max(1,s.clientWidth),g=0,b=0;o.interactive&&t.inside?(g=t.targetY*.5*o.tilt,b=t.targetX*.5*o.tilt):o.idle&&!x&&(g=Math.sin(t.time*.55)*.12*o.tilt,b=Math.sin(t.time*.4+1.3)*.2*o.tilt);let T=1-Math.exp(-l/.3);t.tiltX+=(g-t.tiltX)*T,t.tiltY+=(b-t.tiltY)*T;let G=Math.atan2(t.targetY,t.targetX),H=(o.interactive&&t.inside?G*o.hueShift:t.hue)-t.hue;H=Math.atan2(Math.sin(H),Math.cos(H)),t.hue+=H*(1-Math.exp(-l/.25)),t.hover+=((o.interactive&&t.inside?1:0)-t.hover)*(1-Math.exp(-l/.2)),t.intro>0&&(t.intro=Math.max(0,t.intro-l/1.4)),Y.fill(0),t.ripples=t.ripples.filter(A=>(A.age+=l)<1.3),t.ripples.slice(-O).forEach((A,Ie)=>{Y.set([A.x*d,A.y*d,A.age,1],Ie*4)});let le=p.width,ce=p.height;e.viewport(0,0,le,ce),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(m),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,L),e.uniform1i(a.uText,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,I),e.uniform1i(a.uGlyphs,1),e.uniform2f(a.uSize,le,ce),e.uniform2f(a.uCell,o.cellSize*.62*d,o.cellSize*d),e.uniform1f(a.uGlyphCount,t.glyphCount),e.uniform1f(a.uTextAspect,t.textAspect),e.uniform1f(a.uPlaneHeight,.5*o.textScale),e.uniform2f(a.uTilt,t.tiltX,t.tiltY),e.uniform1f(a.uTime,t.time),e.uniform1f(a.uWaves,o.waves),e.uniform1f(a.uWaveSpeed,o.waveSpeed),e.uniform1f(a.uChroma,o.chroma),e.uniform1f(a.uBlocks,o.blocks);let ue=o.colors.join();ue!==Q&&(Q=ue,J.set(o.colors.flatMap(ke))),e.uniform3fv(a.uColors,J),e.uniform1f(a.uHue,t.hue),e.uniform2f(a.uPointer,t.pointerX*d,t.pointerY*d),e.uniform1f(a.uHover,t.hover),e.uniform1f(a.uScramble,o.scramble),e.uniform4fv(a.uRipples,Y),e.uniform1f(a.uIntro,t.intro),e.uniform1f(a.uLight,o.light?1:0),e.uniform1f(a.uReady,t.ready?1:0),e.drawArrays(e.TRIANGLES,0,3),t.visible&&(S=requestAnimationFrame(ee))},X=()=>{S||!F||!t.visible||(B=performance.now(),S=requestAnimationFrame(ee))};U.current=(r,o,l,d,g)=>{we(r,o,l,d,g,!0),X()};let te=r=>{let o=s.getBoundingClientRect(),l=r.clientX-o.left,d=r.clientY-o.top;t.pointerX=l,t.pointerY=d,t.targetX=E(l/Math.max(1,o.width)*2-1,-1,1),t.targetY=E(d/Math.max(1,o.height)*2-1,-1,1)},oe=r=>{te(r),t.inside=!0},ne=()=>{t.inside=!1},re=r=>{let o=w.current;!o.interactive||!o.clickRipple||(te(r),t.ripples.push({x:t.pointerX,y:t.pointerY,age:0}))},ae=new ResizeObserver(Z);ae.observe(s);let ie=new IntersectionObserver(r=>{t.visible=r.some(o=>o.isIntersecting),t.visible&&X()});return ie.observe(s),s.addEventListener("pointermove",oe),s.addEventListener("pointerdown",re),s.addEventListener("pointerleave",ne),Z(),X(),()=>{F=!1,cancelAnimationFrame(S),U.current=null,ae.disconnect(),ie.disconnect(),s.removeEventListener("pointermove",oe),s.removeEventListener("pointerdown",re),s.removeEventListener("pointerleave",ne),e.deleteTexture(L),e.deleteTexture(I),e.deleteBuffer(D),e.deleteProgram(m)}},[]),(0,v.useEffect)(()=>{let s=!1,p=()=>{s||U.current?.(i,n,u,h,k)};p();let x=document.fonts;return x?.load&&Promise.all([x.load(`${u} ${C}px ${n}`,i||"A"),x.load(`500 ${P}px ${n}`,k)]).catch(()=>null).then(p),x?.addEventListener?.("loadingdone",p),()=>{s=!0,x?.removeEventListener?.("loadingdone",p)}},[i,n,u,h,k]),(0,M.jsxs)("div",{ref:K,className:Pe,style:{position:"absolute",inset:0,touchAction:"pan-y",...Ce},"aria-label":i,role:"img",children:[(0,M.jsx)("canvas",{ref:q,style:{position:"absolute",inset:0,width:"100%",height:"100%",display:"block"}}),Me&&(0,M.jsx)("div",{style:{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:n,fontWeight:u,fontSize:`${8*_}vw`,color:h},children:i})]})}export{pe as default};
